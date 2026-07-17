import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { detectPlatform } from "@/lib/import/platforms";
import { fetchOEmbedPreview, resolveDirectMedia, computeSourceHash, requiresConnectedAccount } from "@/lib/import/providers";

const bodySchema = z.object({
  sourceUrl: z.string().url(),
});

/**
 * Starts an import job for a pasted URL. This is intentionally synchronous
 * for the metadata-resolution step (fast: an oEmbed/HEAD call) and returns
 * immediately with a `projects` row in `uploading`/`needs_auth` status; the
 * heavier file transfer + duplicate-hash reconciliation happens in a worker
 * that polls projects with import_stage = 'downloading' and is checked via
 * GET /api/import/status.
 */
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { sourceUrl } = parsed.data;

  const platform = detectPlatform(sourceUrl);
  if (!platform) {
    return NextResponse.json(
      { error: "This URL isn't from a supported platform yet. Try a direct MP4/MOV/WEBM or M3U8 link." },
      { status: 400 }
    );
  }

  if (platform.capability === "unsupported") {
    return NextResponse.json(
      { error: `${platform.label} import isn't available yet: ${platform.note}` },
      { status: 422 }
    );
  }

  if (requiresConnectedAccount(platform.id)) {
    // The UI shows a "Connect account" prompt for these rather than failing silently.
    return NextResponse.json(
      {
        stage: "needs_auth",
        platform: platform.id,
        message: platform.note,
      },
      { status: 200 }
    );
  }

  try {
    const preview =
      platform.capability === "direct"
        ? await resolveDirectMedia(sourceUrl)
        : await fetchOEmbedPreview(platform.id, sourceUrl);

    const contentHash = await computeSourceHash({ canonicalUrl: sourceUrl });

    // Duplicate detection: same content hash already imported by this user.
    const { data: existing } = await supabase
      .from("projects")
      .select("id, title")
      .eq("owner_id", user.id)
      .eq("content_hash", contentHash)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        stage: "duplicate",
        duplicateOfProjectId: existing.id,
        title: existing.title,
      });
    }

    const { data: project, error } = await supabase
      .from("projects")
      .insert({
        owner_id: user.id,
        title: preview?.title ?? sourceUrl.split("/").pop() ?? "Imported video",
        source_url: preview?.fileUrl ?? sourceUrl,
        thumbnail_url: preview?.thumbnailUrl ?? null,
        status: preview?.fileUrl ? "uploading" : "uploading",
        platform: platform.id,
        content_hash: contentHash,
        import_stage: preview?.fileUrl ? "downloading" : "needs_auth",
        import_progress: preview?.fileUrl ? 10 : 0,
      })
      .select()
      .single();

    if (error || !project) {
      return NextResponse.json({ error: error?.message ?? "Could not start import" }, { status: 500 });
    }

    return NextResponse.json({
      stage: project.import_stage,
      projectId: project.id,
      platform: platform.id,
      title: project.title,
      thumbnailUrl: project.thumbnail_url,
      needsFileFallback: !preview?.fileUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Import failed" }, { status: 500 });
  }
}
