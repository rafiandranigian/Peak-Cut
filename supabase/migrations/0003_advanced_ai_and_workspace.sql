-- =========================================================
-- Migration 0003: Advanced AI scoring, Smart Clip Improvements,
-- Content Optimization, and Workspace (tags/version history) expansion.
-- Purely additive — run after 0002_import_and_clipping_engine.sql.
-- =========================================================

-- ---------- Advanced AI: extra score dimensions ----------
alter table clips add column if not exists story_score integer;
alter table clips add column if not exists educational_score integer;
alter table clips add column if not exists retention_prediction integer;
alter table clips add column if not exists estimated_watch_time_seconds integer;
alter table clips add column if not exists predicted_views_score integer;

-- ---------- Analytics: why the AI selected this clip ----------
alter table clips add column if not exists selection_evidence jsonb not null default '[]'::jsonb;

-- ---------- Smart Clip Improvements: applied enhancement log ----------
alter table clips add column if not exists enhancements jsonb not null default '[]'::jsonb;

-- ---------- Content Optimization: generated titles/descriptions/hashtags/etc ----------
create table if not exists clip_content_variants (
  id uuid primary key default uuid_generate_v4(),
  clip_id uuid not null references clips(id) on delete cascade,
  label text not null,
  title text not null,
  description text not null,
  hashtags text[] not null default '{}',
  keywords text[] not null default '{}',
  seo_score integer not null default 0,
  thumbnail_suggestion text,
  is_selected boolean not null default false,
  created_at timestamptz not null default now()
);

alter table clip_content_variants enable row level security;
create policy "Users can manage content variants of own clips" on clip_content_variants for all
  using (clip_id in (select id from clips where project_id in (select id from projects where owner_id = auth.uid())));

-- ---------- Workspace: tags ----------
alter table clips add column if not exists tags text[] not null default '{}';
alter table projects add column if not exists tags text[] not null default '{}';
create index if not exists clips_tags_idx on clips using gin(tags);
create index if not exists projects_tags_idx on projects using gin(tags);

-- ---------- Workspace: project sharing ----------
create table if not exists project_shares (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references projects(id) on delete cascade,
  shared_with_user_id uuid references auth.users(id) on delete cascade,
  shared_with_email text, -- for shares to people without an account yet
  role text not null default 'viewer' check (role in ('viewer', 'editor')),
  created_at timestamptz not null default now()
);

alter table project_shares enable row level security;
create policy "Owners can manage shares" on project_shares for all
  using (project_id in (select id from projects where owner_id = auth.uid()));
create policy "Recipients can view their shares" on project_shares for select
  using (shared_with_user_id = auth.uid());

-- ---------- Workspace: bulk export jobs ----------
create table if not exists bulk_export_jobs (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  clip_ids uuid[] not null,
  resolution text not null default '1080p',
  platforms text[] not null default '{}',
  status text not null default 'queued' check (status in ('queued', 'processing', 'complete', 'failed')),
  progress integer not null default 0,
  created_at timestamptz not null default now()
);

alter table bulk_export_jobs enable row level security;
create policy "Users can manage own bulk export jobs" on bulk_export_jobs for all using (owner_id = auth.uid());
