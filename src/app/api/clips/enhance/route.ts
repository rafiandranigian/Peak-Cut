import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { buildEnhancementPlan, DEFAULT_ENHANCEMENT_OPTIONS } from "@/lib/ai/clip-enhancement";

const bodySchema = z.object({
  clipId: z.string().uuid(),
  words: z.array(z.object({ text: z.string(), start: z.number(), end: z.number() })),
  silenceRanges: z.array(z.object({ startSeconds: z.number(), endSeconds: z.number() })).default([]),
  clip: z.object({ startSeconds: z.number(), endSeconds: z.number() }),
  options: z
    .object({
      removeFillerWords: z.boolean(),
      removeRepeatedPhrases: z.boolean(),
      removeSilence: z.boolean(),
      improveStartPoint: z.boolean(),
      improveEndPoint: z.boolean(),
      improvePacing: z.boolean(),
      smoothTransitions: z.boolean(),
      improveFraming: z.boolean(),
    })
    .partial()
    .optional(),
});

/**
 * Runs Smart Clip Improvements against a clip's transcript window and
 * returns a concrete plan (new in/out points + internal cut ranges + a
 * human-readable change log). Applying the plan to the actual render is a
 * worker-side FFmpeg concat step (see buildSilenceRemovalFilter in
 * src/lib/ffmpeg/clip-extract.ts), triggered separately via /api/clips/render.
 */
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { clipId, words, silenceRanges, clip, options } = parsed.data;

  const plan = buildEnhancementPlan(words, clip, silenceRanges, {
    ...DEFAULT_ENHANCEMENT_OPTIONS,
    ...options,
  });

  const enhancementLog = plan.steps.map((step) => ({
    id: step.id,
    label: step.label,
    description: step.description,
    appliedAt: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("clips")
    .update({
      start_seconds: plan.newStartSeconds,
      end_seconds: plan.newEndSeconds,
      enhancements: enhancementLog,
    })
    .eq("id", clipId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ plan, enhancementLog });
}
