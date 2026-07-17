import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  transcribeVideo,
  segmentTranscript,
  scoreSegmentsParallel,
  rankAndDedupe,
  clippingConfigToLengthWindow,
} from "@/lib/ai/highlight-detection";
import { MOMENT_TAXONOMY } from "@/lib/ai/highlight-detection";

const CREDIT_COST_PER_MINUTE_SOURCE = 1;
const TIER_MAX_CLIPS: Record<string, number> = {
  free: 3,
  creator: 6,
  pro: 10,
  studio: 20,
};

const bodySchema = z.object({
  projectId: z.string().uuid(),
  sourceUrl: z.string().url(),
  sourceDurationSeconds: z.number().positive(),
  // Smart AI Analysis config from the Configure step — optional so existing
  // callers that don't pass it keep getting the previous tier-based defaults.
  clippingConfig: z
    .object({
      clipCount: z.union([z.literal(3), z.literal(5), z.literal(10), z.literal(20)]),
      clipLength: z.union([
        z.literal(15),
        z.literal(30),
        z.literal(45),
        z.literal(60),
        z.literal(90),
        z.literal("custom"),
      ]),
      customLengthSeconds: z.number().positive().optional(),
      momentTypeFilter: z.array(z.enum(MOMENT_TAXONOMY as [string, ...string[]])).default([]),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { projectId, sourceUrl, sourceDurationSeconds, clippingConfig } = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("ai_credits_remaining, subscription_tier")
    .eq("id", user.id)
    .single();

  const creditCost = Math.ceil((sourceDurationSeconds / 60) * CREDIT_COST_PER_MINUTE_SOURCE);

  if (!profile || profile.ai_credits_remaining < creditCost) {
    return NextResponse.json(
      { error: "Not enough AI credits for a video this long. Upgrade your plan." },
      { status: 402 }
    );
  }

  await supabase.from("projects").update({ status: "processing" }).eq("id", projectId);

  try {
    const words = await transcribeVideo(sourceUrl);
    const lengthWindow = clippingConfig ? clippingConfigToLengthWindow(clippingConfig as any) : undefined;
    const segments = segmentTranscript(words, lengthWindow);
    const scored = await scoreSegmentsParallel(segments, {
      momentTypeFilter: clippingConfig?.momentTypeFilter as any,
    });
    const requestedClipCount = clippingConfig?.clipCount ?? TIER_MAX_CLIPS[profile.subscription_tier] ?? 3;
    const tierCap = TIER_MAX_CLIPS[profile.subscription_tier] ?? 3;
    const maxClips = Math.min(requestedClipCount, tierCap);
    const top = rankAndDedupe(scored, maxClips);

    const { data: clips, error: clipError } = await supabase
      .from("clips")
      .insert(
        top.map((h) => ({
          project_id: projectId,
          title: h.title,
          start_seconds: h.startSeconds,
          end_seconds: h.endSeconds,
          virality_score: h.viralityScore,
          hook_reason: h.hookReason,
          caption_style: "bold-center",
          status: "pending" as const,
          moment_type: h.momentType ?? null,
          engagement_score: h.scores?.engagementScore ?? null,
          hook_score: h.scores?.hookScore ?? null,
          emotional_intensity: h.scores?.emotionalIntensity ?? null,
          comedy_rating: h.scores?.comedyRating ?? null,
          action_rating: h.scores?.actionRating ?? null,
          overall_quality: h.scores?.overallQuality ?? null,
          story_score: h.scores?.storyScore ?? null,
          educational_score: h.scores?.educationalScore ?? null,
          retention_prediction: h.scores?.retentionPrediction ?? null,
          estimated_watch_time_seconds: h.scores?.estimatedWatchTimeSeconds ?? null,
          predicted_views_score: h.scores?.predictedViewsScore ?? null,
          selection_evidence: h.selectionEvidence ?? [],
        }))
      )
      .select();

    if (clipError) throw new Error(clipError.message);

    await supabase
      .from("profiles")
      .update({ ai_credits_remaining: profile.ai_credits_remaining - creditCost })
      .eq("id", user.id);

    await supabase.from("projects").update({ status: "ready" }).eq("id", projectId);

    return NextResponse.json({ clips });
  } catch (err: any) {
    await supabase.from("projects").update({ status: "failed" }).eq("id", projectId);
    return NextResponse.json({ error: err.message ?? "Highlight generation failed" }, { status: 500 });
  }
}
