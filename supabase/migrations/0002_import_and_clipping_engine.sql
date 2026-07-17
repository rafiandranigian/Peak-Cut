-- =========================================================
-- Migration 0002: Universal Import + AI Clipping Engine expansion
-- Purely additive — run after supabase/schema.sql. Adds new columns
-- with safe defaults; does not alter or drop anything from the
-- original schema.
-- =========================================================

-- ---------- Universal Video Import: metadata detection ----------
alter table projects add column if not exists platform text;
alter table projects add column if not exists creator text;
alter table projects add column if not exists source_fps numeric;
alter table projects add column if not exists source_resolution text;
alter table projects add column if not exists audio_track_count integer;
alter table projects add column if not exists content_hash text;
alter table projects add column if not exists import_stage text not null default 'complete';
alter table projects add column if not exists import_progress integer not null default 100;
alter table projects add column if not exists import_error text;

-- Duplicate-detection lookup
create index if not exists projects_content_hash_idx on projects(content_hash) where content_hash is not null;

-- ---------- AI Clipping Engine: moment classification ----------
alter table clips add column if not exists moment_type text;

-- ---------- Smart AI Analysis: full score breakdown ----------
-- clips.virality_score already exists in the base schema and is kept as the
-- primary sort key / backward-compatible field. These add the rest of the
-- breakdown surfaced in the clip editor's score panel.
alter table clips add column if not exists engagement_score integer;
alter table clips add column if not exists hook_score integer;
alter table clips add column if not exists emotional_intensity integer;
alter table clips add column if not exists comedy_rating integer;
alter table clips add column if not exists action_rating integer;
alter table clips add column if not exists overall_quality integer;

-- ---------- Auto Editing settings applied at render time ----------
alter table clips add column if not exists auto_edit_settings jsonb not null default '{
  "faceTracking": true,
  "speakerTracking": true,
  "autoReframe": true,
  "dynamicZoom": true,
  "smoothCuts": true,
  "backgroundBlur": false,
  "noiseReduction": true,
  "audioLeveling": true,
  "silenceRemoval": true,
  "deadSpaceRemoval": true
}'::jsonb;

-- ---------- Caption customization layered on top of caption_style ----------
alter table clips add column if not exists caption_customization jsonb not null default '{
  "emojiReactions": false,
  "wordHighlighting": true,
  "fontFamily": "Inter",
  "textColor": "#ffffff",
  "highlightColor": "#7c3aed",
  "position": "bottom",
  "verticalOffsetPercent": 0
}'::jsonb;

-- ---------- Export settings (resolution + platform presets) ----------
alter table clips add column if not exists export_settings jsonb not null default '{
  "resolution": "1080p",
  "platforms": ["tiktok"]
}'::jsonb;

-- ---------- Project-level clipping config chosen at the Configure step ----------
alter table projects add column if not exists clipping_config jsonb;

-- ---------- Autosave bookkeeping ----------
alter table clips add column if not exists last_saved_at timestamptz not null default now();
alter table projects add column if not exists last_saved_at timestamptz not null default now();
