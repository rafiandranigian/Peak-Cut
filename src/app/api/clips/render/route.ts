import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  clipId: z.string().uuid(),
  captionStyle: z.enum(["bold-center", "clean-minimal", "karaoke-yellow", "brand-kit"]),
  cropMode: z.enum(["auto-face", "center", "custom"]),
});

/**
 * Enqueues a render job. In production this pushes to a queue (e.g. a
 * Cloudflare Queue, SQS, or a Postgres-backed job table polled by a
 * worker) since FFmpeg + Remotion rendering must run on a long-lived
 * worker process, not inside a serverless function with a short timeout.
 *
 * The worker, on pickup:
 *   1. Downloads the source video from R2
 *   2. Runs extractAndReframeClip() (see lib/ffmpeg/clip-extract.ts)
 *   3. Renders the Remotion <CaptionedClip /> composition over the
 *      extracted clip to burn in animated captions
 *   4. Uploads the final MP4 back to R2 and updates the `clips` row
 */
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { clipId, captionStyle, cropMode } = parsed.data;

  const { error } = await supabase
    .from("clips")
    .update({ status: "rendering", caption_style: captionStyle })
    .eq("id", clipId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // TODO: publish to render queue, e.g.:
  // await renderQueue.send({ clipId, captionStyle, cropMode, requestedBy: user.id });

  return NextResponse.json({ status: "queued", clipId });
}
