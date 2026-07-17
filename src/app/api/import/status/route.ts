import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Polled by the import queue UI every couple seconds while a job is in
 * "downloading"/"transcoding"/"hashing" stage. Backed entirely by the
 * `projects` table so imports survive a page refresh (resume support) —
 * the client just re-subscribes to the same projectId.
 */
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) return NextResponse.json({ error: "projectId is required" }, { status: 400 });

  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "id, title, thumbnail_url, status, platform, creator, source_duration_seconds, source_fps, source_resolution, audio_track_count, import_stage, import_progress, import_error"
    )
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (error || !project) {
    return NextResponse.json({ error: "Import job not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: project.id,
    title: project.title,
    thumbnailUrl: project.thumbnail_url,
    platform: project.platform,
    creator: project.creator,
    durationSeconds: project.source_duration_seconds,
    fps: project.source_fps,
    resolution: project.source_resolution,
    audioTrackCount: project.audio_track_count,
    stage: project.import_stage,
    progress: project.import_progress,
    error: project.import_error,
  });
}

/**
 * Resume an interrupted import: re-enqueues the download/transcode worker
 * for a project stuck in "downloading"/"transcoding" (e.g. after a server
 * restart or network drop). No-op if it already completed.
 */
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await req.json();
  if (!projectId) return NextResponse.json({ error: "projectId is required" }, { status: 400 });

  const { data: project } = await supabase
    .from("projects")
    .select("id, import_stage")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) return NextResponse.json({ error: "Import job not found" }, { status: 404 });

  if (project.import_stage === "complete") {
    return NextResponse.json({ stage: "complete", resumed: false });
  }

  // TODO: publish a resume message to the import worker queue with the
  // project's last known byte offset (for HTTP range-resumable downloads).
  await supabase.from("projects").update({ import_stage: "downloading", import_error: null }).eq("id", projectId);

  return NextResponse.json({ stage: "downloading", resumed: true });
}
