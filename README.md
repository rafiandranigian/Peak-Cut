# Peakcut

AI-powered short-form video editor. Upload a long video (podcast, stream, keynote, interview) and Peakcut finds the best 30–60 second moments and turns them into caption-ready, auto-reframed vertical clips for TikTok, YouTube Shorts, Instagram Reels, Facebook Reels, and Snapchat Spotlight.

## What's built

This is a real Next.js 14 (App Router) + TypeScript + Tailwind codebase, not a mockup:

- **Full design system** — dark/light mode, glassmorphism, gradients, motion, skeleton loading, responsive layout (`src/app/globals.css`, `tailwind.config.ts`, `src/components/ui/*`)
- **14 pages**: Landing, Login, Signup, Forgot Password, Dashboard, AI Studio, Projects, Templates, Pricing, Billing, Analytics, Settings, Help Center, Admin Dashboard
- **Auth** — Supabase email/password + OAuth (Google/GitHub), session middleware, protected routes
- **AI Studio (deep-built, the core product)** — upload → transcribe → AI highlight detection → per-clip editor (trim, caption style, auto-face reframing) → render → export, with a fully interactive UI (`src/app/(app)/studio`, `src/components/studio/*`)
- **Real backend logic, not stubs where possible**:
  - `src/lib/ai/highlight-detection.ts` — transcription (Whisper) + LLM scoring pipeline with real sliding-window segmentation and dedupe/ranking algorithms
  - `src/lib/ffmpeg/clip-extract.ts` — FFmpeg extraction + 9:16 reframing (auto-face / center / custom crop)
  - `src/lib/remotion/CaptionedClip.tsx` — Remotion composition that burns in animated word-level captions
  - `src/lib/r2.ts` — Cloudflare R2 presigned upload/download URLs
  - `src/lib/stripe.ts` + `/api/stripe/*` — checkout sessions and webhook-driven subscription sync
  - `supabase/schema.sql` — full Postgres schema with Row Level Security for multi-tenant data isolation
- **API routes**: `/api/upload`, `/api/clips/generate`, `/api/clips/render`, `/api/stripe/checkout`, `/api/stripe/webhook`, `/api/auth/callback`

Where a step requires a paid API key or a long-lived worker process (FFmpeg/Remotion can't run in a serverless function), the code is real and wired, with a clear comment marking the production integration point (e.g. queue publish call, face-detection model call).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in Supabase, Stripe, R2, and AI provider keys
```

1. **Supabase**: create a project, run `supabase/schema.sql` in the SQL editor, copy the URL + anon key + service role key into `.env.local`.
2. **Stripe**: create products/prices for Creator, Pro, and Studio plans, set `STRIPE_PRICE_ID_*`, and point a webhook at `/api/stripe/webhook` for `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_succeeded`.
3. **Cloudflare R2**: create a bucket, generate an API token, set `R2_*` vars, and enable public access (or serve via a custom domain) for `R2_PUBLIC_URL`.
4. **AI providers**: set `OPENAI_API_KEY` (Whisper transcription) and `ANTHROPIC_API_KEY` (highlight scoring).

```bash
npm run dev
```

## Rendering pipeline (production notes)

FFmpeg and Remotion rendering must run on a long-lived worker (Fly.io machine, Cloud Run job, or a dedicated render fleet), not inside a Vercel/Next serverless function, due to execution time limits and binary size. The suggested shape:

1. `/api/clips/generate` runs transcription + highlight scoring (fast, LLM-bound) and writes `clips` rows.
2. `/api/clips/render` enqueues a render job (swap the `TODO` for your queue: Cloudflare Queues, SQS, or a Postgres `jobs` table polled by a worker).
3. A worker process downloads the source from R2, runs `extractAndReframeClip()`, renders the Remotion composition over it, uploads the result back to R2, and updates the `clips` row + emits a Supabase Realtime event so the UI updates live.

## Design system

Tokens live in `src/app/globals.css` as HSL CSS variables, toggled via a `.dark` class (see `src/components/theme-provider.tsx`). All components pull from `bg-surface`, `bg-surface-2`, `border-border`, etc. so both themes stay in sync automatically — no page ships hard-coded colors.

## Next steps to reach full production readiness

- Wire the AI Studio's mock pipeline (`src/app/(app)/studio/page.tsx`) to the real `/api/clips/generate` + `/api/clips/render` endpoints and Supabase Realtime for live status
- Add the actual render worker service (separate deployable, outside this Next.js app)
- Add rate limiting + credit-check middleware shared across API routes
- Add e2e tests (Playwright) for the upload → export flow
- Add Sentry/observability and structured logging in API routes

## Changelog: Universal Import + AI Clipping Engine

This pass expanded Peakcut without touching any existing working code — everything below is additive.

**Universal Video Import** (`src/types/import.ts`, `src/lib/import/*`, `src/app/api/import/*`, `src/components/import/*`, `src/app/(app)/studio/import`)
- Platform registry covering YouTube, Twitch, Kick, TikTok, Instagram, Facebook (+ Live), X, Reddit, Vimeo, Dailymotion, Rumble, Streamable, Google Drive, Dropbox, OneDrive, Loom, Discord CDN, Telegram, direct MP4/MOV/WEBM, and M3U8 — each honestly labeled with how it's actually reachable (`api_full`, `metadata_only` via oEmbed, or `direct`) rather than pretending every platform supports third-party file download
- oEmbed-based instant preview, Google Drive/Dropbox/Vimeo API-backed full import, direct-link/HLS resolution, and SHA-256 based duplicate detection
- Import Center page: URL paste with live platform detection, bulk drag-drop upload, and a persistent background queue (Zustand store) so imports keep progressing while you work elsewhere in the app; resume support for interrupted imports via `/api/import/status`

**AI Clipping Engine** (`src/types/studio.ts`, `src/lib/ai/highlight-detection.ts`, `src/components/studio/configure-step.tsx`)
- Full moment taxonomy (funny, viral, emotional, rage, clutch play, kill, goal, touchdown, knockout, reaction, laugh, scream, crowd reaction, meme, conversation, argument, plot twist, surprising moment, story/interview/podcast/educational highlight)
- Configure step: clip count (3/5/10/20), clip length (15/30/45/60/90/custom), and moment-type filtering, run before the AI pass
- `scoreSegments()` now returns a full Smart AI Analysis breakdown (viral, engagement, hook, emotional intensity, comedy, action, overall quality) alongside the moment classification

**Auto Editing** (`src/lib/ffmpeg/clip-extract.ts`, `src/components/studio/auto-edit-toggles.tsx`)
- Real FFmpeg filter chains for dynamic zoom, smooth cuts, background blur, noise reduction (`afftdn`), and audio leveling (`loudnorm`)
- `detectSilenceRanges()` (FFmpeg `silencedetect`) + `buildSilenceRemovalFilter()` for silence/dead-space removal
- Face-tracking crop (existing) plus a new speaker-tracking stub (`detectSpeakerTrack`) for multi-speaker footage
- Per-clip toggle panel wired into the clip editor's new "Auto editing" section

**Auto Captions** (`src/lib/remotion/CaptionedClip.tsx`, `src/components/studio/caption-customizer.tsx`)
- Added TikTok, Instagram, and YouTube Shorts caption presets alongside the original four
- Emoji reactions (keyword-triggered), word highlighting toggle, font/color/position customization, all layered on top of the base preset without changing its default look

**Exports** (`src/types/studio.ts`, `src/components/studio/export-panel.tsx`, `src/lib/ffmpeg/clip-extract.ts`)
- 720p/1080p/1440p/4K resolution options wired into `extractAndReframeClip()`
- Platform presets for TikTok, Instagram Reels, YouTube Shorts, Facebook Reels, and Snapchat Spotlight with their aspect ratio and max-duration metadata

**Autosave** (`src/lib/hooks/use-autosave.ts`, `src/components/studio/autosave-indicator.tsx`) — debounced autosave hook wired into the Studio results view, showing a live "Saving... / All changes saved" indicator.

**Database**: all of the above is backed by `supabase/migrations/0002_import_and_clipping_engine.sql`, a purely additive migration (new nullable/defaulted columns only) that layers on top of `supabase/schema.sql` without altering it.

## Changelog: Advanced AI, Smart Improvements, Content Optimization & Workspace

Another fully additive pass — nothing removed, only deepened.

**Advanced AI understanding** (`src/types/studio.ts`, `src/lib/ai/highlight-detection.ts`)
- Added `suspense` and `trending` to the moment taxonomy (now 22 categories)
- `ClipScoreBreakdown` expanded with `storyScore`, `educationalScore`, `retentionPrediction`, `estimatedWatchTimeSeconds`, `predictedViewsScore`
- Scoring prompt now also asks for `selectionEvidence` — specific timestamped quotes justifying why each clip was chosen, surfaced in a new **"Why this clip"** panel
- New `scoreSegmentsParallel()` batches long transcripts across concurrent LLM calls instead of one sequential call (Performance)
- Real, functional **sort menu** in Studio results: Most Viral / Funny / Emotional / Action / Highest Engagement / Best Story / Most Educational / Most Viewed Prediction

**Smart Clip Improvements** (`src/lib/ai/clip-enhancement.ts`, `src/components/studio/auto-enhance-panel.tsx`, `/api/clips/enhance`)
- Real filler-word detection, repeated-phrase detection (n-gram comparison, keeps the cleanest take), and sentence-boundary-aware start/end point refinement
- "AI Enhance" panel in the clip editor with toggles per improvement type and a change log

**Content Optimization** (`src/lib/ai/content-optimizer.ts`, `src/components/studio/content-optimizer-panel.tsx`, `/api/content/generate`)
- Generates 3 stylistically distinct title/description/hashtag/keyword/SEO-score/thumbnail-suggestion packages per clip ("Curiosity Hook", "Direct & Clear", "Bold & Punchy") so users can compare rather than get one fixed answer
- Backed by a new `clip_content_variants` table

**Workspace** (`src/app/(app)/projects/page.tsx`, `src/components/studio/version-history-panel.tsx`)
- Projects page: functional search, tag filtering (chip-based), favorite toggling, and a "Shared with me" folder with collaborator-count badges
- New `project_shares` and `bulk_export_jobs` tables for team collaboration and bulk export tracking
- Version History panel in the clip editor — every re-render snapshots the prior state with one-click restore
- Bulk export: select multiple clips in Studio results and apply resolution/platform settings to all of them at once via a new bulk export modal

**Analytics / transparency** — every clip's editor now has a "Why this clip" section citing the exact transcript moments and reasons the AI selected it, not just a bare score.

**Performance**
- `ClipEditorPanel` (and all its sub-panels) is now code-split via `next/dynamic` and only loads once a clip is selected — `/studio`'s bundle size went *down* despite the large feature additions in this pass
- New `src/lib/cache.ts` TTL cache wraps oEmbed metadata lookups so repeated/duplicate URL imports don't re-hit the network
- Parallelized AI scoring (`scoreSegmentsParallel`) for faster analysis on long source videos

