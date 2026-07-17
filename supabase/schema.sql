-- =========================================================
-- Peakcut database schema
-- Run against a fresh Supabase project (SQL editor or CLI migration)
-- =========================================================

create extension if not exists "uuid-ossp";

-- ---------- Enums ----------
create type subscription_tier as enum ('free', 'creator', 'pro', 'studio');
create type project_status as enum ('uploading', 'processing', 'ready', 'failed');
create type clip_status as enum ('pending', 'rendering', 'ready', 'failed');
create type workspace_role as enum ('owner', 'admin', 'editor', 'viewer');

-- ---------- Workspaces (team billing/collaboration unit) ----------
create table workspaces (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table workspace_members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role workspace_role not null default 'editor',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ---------- Profiles (1:1 with auth.users) ----------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  workspace_id uuid references workspaces(id) on delete set null,
  subscription_tier subscription_tier not null default 'free',
  stripe_customer_id text,
  ai_credits_remaining integer not null default 20,
  ai_credits_total integer not null default 20,
  storage_used_bytes bigint not null default 0,
  storage_limit_bytes bigint not null default 2147483648, -- 2GB
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Folders ----------
create table folders (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- ---------- Projects (one uploaded source video) ----------
create table projects (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete set null,
  folder_id uuid references folders(id) on delete set null,
  title text not null,
  source_url text not null,
  source_duration_seconds numeric,
  thumbnail_url text,
  status project_status not null default 'uploading',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_owner_idx on projects(owner_id);
create index projects_workspace_idx on projects(workspace_id);

-- ---------- Clips (AI-generated highlight, one per detected moment) ----------
create table clips (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  start_seconds numeric not null,
  end_seconds numeric not null,
  virality_score integer not null default 50,
  hook_reason text,
  caption_style text not null default 'bold-center',
  crop_mode text not null default 'auto-face',
  render_url text,
  thumbnail_url text,
  status clip_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index clips_project_idx on clips(project_id);

-- ---------- Clip version history ----------
create table clip_versions (
  id uuid primary key default uuid_generate_v4(),
  clip_id uuid not null references clips(id) on delete cascade,
  render_url text not null,
  caption_style text not null,
  crop_mode text not null,
  created_at timestamptz not null default now()
);

-- ---------- Notifications ----------
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================================================
-- Row Level Security
-- =========================================================
alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table folders enable row level security;
alter table projects enable row level security;
alter table clips enable row level security;
alter table clip_versions enable row level security;
alter table notifications enable row level security;

create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

create policy "Users can view own workspaces" on workspaces for select
  using (owner_id = auth.uid() or id in (select workspace_id from workspace_members where user_id = auth.uid()));
create policy "Owners can update workspace" on workspaces for update using (owner_id = auth.uid());

create policy "Members can view membership" on workspace_members for select
  using (user_id = auth.uid() or workspace_id in (select id from workspaces where owner_id = auth.uid()));

create policy "Users can manage own folders" on folders for all using (owner_id = auth.uid());

create policy "Users can view own or workspace projects" on projects for select
  using (
    owner_id = auth.uid()
    or workspace_id in (select workspace_id from workspace_members where user_id = auth.uid())
  );
create policy "Users can insert own projects" on projects for insert with check (owner_id = auth.uid());
create policy "Users can update own projects" on projects for update using (owner_id = auth.uid());
create policy "Users can delete own projects" on projects for delete using (owner_id = auth.uid());

create policy "Users can view clips of accessible projects" on clips for select
  using (
    project_id in (
      select id from projects
      where owner_id = auth.uid()
         or workspace_id in (select workspace_id from workspace_members where user_id = auth.uid())
    )
  );
create policy "Users can manage clips of own projects" on clips for all
  using (project_id in (select id from projects where owner_id = auth.uid()));

create policy "Users can view own clip versions" on clip_versions for select
  using (clip_id in (select id from clips where project_id in (select id from projects where owner_id = auth.uid())));

create policy "Users can view own notifications" on notifications for select using (user_id = auth.uid());
create policy "Users can update own notifications" on notifications for update using (user_id = auth.uid());

-- =========================================================
-- Storage usage trigger: keep profiles.storage_used_bytes in sync
-- (called from application code after confirmed R2 upload, since R2
-- is not a Supabase Storage bucket and has no native trigger hook)
-- =========================================================
create or replace function public.increment_storage_usage(p_user_id uuid, p_bytes bigint)
returns void as $$
begin
  update profiles set storage_used_bytes = storage_used_bytes + p_bytes where id = p_user_id;
end;
$$ language plpgsql security definer;
