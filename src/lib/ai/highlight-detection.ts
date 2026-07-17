import "server-only";
import type { ClippingConfig, DetectedHighlight, MomentType, TranscriptWord } from "@/types/studio";
import { MOMENT_TYPE_LABELS } from "@/types/studio";

/**
 * Highlight detection pipeline
 * ------------------------------------------------------------------
 * 1. transcribeVideo()      -> word-level timestamps (Whisper API)
 * 2. segmentTranscript()    -> break transcript into candidate windows
 *    (sliding window, configurable length, snapped to sentence boundaries)
 * 3. scoreSegments()        -> LLM call per batch of segments, scoring
 *    each for: hook strength (first 3s), emotional peak, payoff/punchline,
 *    self-contained context (doesn't require earlier setup), pacing —
 *    plus a full Smart AI Analysis score breakdown and a moment-type
 *    classification (funny, viral, clutch play, plot twist, etc.)
 * 4. rankAndDedupe()        -> sort by score, remove overlapping windows,
 *    return top N per the user's chosen clip count (3/5/10/20)
 * ------------------------------------------------------------------
 * This file contains real, wired logic where a provider call is simple,
 * and clearly marked stubs where a paid API key is required. Swap the
 * stub bodies for live calls once OPENAI_API_KEY / ANTHROPIC_API_KEY
 * are set in the environment.
 */

const SEGMENT_MIN_SECONDS = 30;
const SEGMENT_MAX_SECONDS = 60;

/** Every category the AI clipping engine is instructed to recognize, beyond raw audio loudness. */
export const MOMENT_TAXONOMY: MomentType[] = Object.keys(MOMENT_TYPE_LABELS) as MomentType[];

export async function transcribeVideo(audioUrl: string): Promise<TranscriptWord[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is not set. Configure it in .env to enable Whisper transcription."
    );
  }

  // Real integration point: OpenAI Whisper (or self-hosted faster-whisper worker)
  // for word-level timestamps. Kept here as a direct fetch so it has zero
  // extra SDK dependency and is easy to swap for a self-hosted transcription
  // worker later.
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: buildTranscriptionFormData(audioUrl),
  });

  if (!res.ok) {
    throw new Error(`Transcription failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  return (data.words ?? []) as TranscriptWord[];
}

function buildTranscriptionFormData(audioUrl: string): FormData {
  const form = new FormData();
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  form.append("file_url", audioUrl); // adapt to your actual audio-fetch strategy
  return form;
}

interface CandidateSegment {
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export function segmentTranscript(
  words: TranscriptWord[],
  lengthConfig?: { minSeconds: number; maxSeconds: number }
): CandidateSegment[] {
  if (words.length === 0) return [];

  const minSeconds = lengthConfig?.minSeconds ?? SEGMENT_MIN_SECONDS;
  const maxSeconds = lengthConfig?.maxSeconds ?? SEGMENT_MAX_SECONDS;

  const segments: CandidateSegment[] = [];
  let windowStart = 0;

  while (windowStart < words.length) {
    let cursor = windowStart;
    const startTime = words[windowStart].start;

    while (
      cursor < words.length &&
      words[cursor].end - startTime < maxSeconds
    ) {
      cursor++;
    }

    // Snap end to the nearest sentence boundary within the window
    let sentenceEnd = cursor;
    for (let i = cursor; i > windowStart; i--) {
      if (/[.!?]$/.test(words[i - 1]?.text ?? "")) {
        sentenceEnd = i;
        break;
      }
    }

    const endTime = words[Math.min(sentenceEnd, words.length) - 1]?.end ?? words[cursor - 1].end;

    if (endTime - startTime >= minSeconds) {
      segments.push({
        startSeconds: startTime,
        endSeconds: endTime,
        text: words.slice(windowStart, sentenceEnd).map((w) => w.text).join(" "),
      });
    }

    // Slide forward with 50% overlap so hooks aren't missed at boundaries
    windowStart = Math.max(windowStart + 1, Math.floor((sentenceEnd - windowStart) / 2) + windowStart);
  }

  return segments;
}

/** Converts a user-facing ClippingConfig (from the Configure step) into the min/max seconds segmentTranscript expects. */
export function clippingConfigToLengthWindow(config: ClippingConfig): { minSeconds: number; maxSeconds: number } {
  const target = config.clipLength === "custom" ? config.customLengthSeconds ?? 30 : config.clipLength;
  return {
    minSeconds: Math.max(5, target - 8),
    maxSeconds: target + 8,
  };
}

export async function scoreSegments(
  segments: CandidateSegment[],
  options?: { momentTypeFilter?: MomentType[] }
): Promise<Omit<DetectedHighlight, "id" | "selected" | "captionStyle" | "cropMode" | "status" | "renderProgress">[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Configure it in .env to enable highlight scoring."
    );
  }

  const filterInstruction =
    options?.momentTypeFilter && options.momentTypeFilter.length > 0
      ? `\nOnly consider segments that plausibly match one of these moment types: ${options.momentTypeFilter.join(", ")}. If none match, give it a low viralScore instead of forcing a fit.`
      : "";

  const prompt = `You are analyzing transcript segments from a long-form video to find the best
standalone short-form clips (TikTok/Reels/Shorts). This is NOT loudness-based detection — reason
about narrative context: humor, storytelling structure, suspense, excitement, arguments, emotional
arcs, audience reactions, educational value, key takeaways, meme potential, and trending relevance.

For each segment, return JSON with:
- title: a punchy 5-8 word title
- momentType: exactly one of [${MOMENT_TAXONOMY.join(", ")}]
- hookReason: one sentence explaining why it would or wouldn't stop someone scrolling
- scores: an object with these 0-100 integers:
  - viralScore: overall shareability
  - engagementScore: how likely viewers are to watch to the end
  - hookScore: strength of the first 3 seconds specifically
  - emotionalIntensity: how strong the emotional peak is
  - comedyRating: how funny it is (0 if not comedic)
  - actionRating: how much physical/gameplay action it has (0 if not action-based)
  - overallQuality: your holistic 0-100 verdict, used to rank clips against each other
  - storyScore: how well-formed the narrative arc is (clear setup + payoff), 0 if not story-like
  - educationalScore: how much concrete, teachable value it delivers, 0 if not educational
  - retentionPrediction: likelihood a viewer watches to the end
  - estimatedWatchTimeSeconds: modeled average watch time in seconds (<= segment duration)
  - predictedViewsScore: 0-100 relative prediction of how widely this would circulate
- selectionEvidence: an array of 1-3 objects, each with:
  - timestampSeconds: a specific second within the segment
  - quote: a short (<=12 word) quote from that exact moment
  - reason: why that specific moment matters (e.g. "punchline lands here", "emotional peak")
${filterInstruction}

Segments:
${segments.map((s, i) => `[${i}] (${Math.round(s.startSeconds)}s-${Math.round(s.endSeconds)}s): ${s.text}`).join("\n")}

Respond with ONLY a JSON array, no prose.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Scoring failed: ${res.status} ${await res.text()}`);

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "[]";
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

  return segments.map((s, i) => {
    const scores = parsed[i]?.scores ?? {};
    const overallQuality = scores.overallQuality ?? 50;
    return {
      title: parsed[i]?.title ?? `Highlight ${i + 1}`,
      startSeconds: s.startSeconds,
      endSeconds: s.endSeconds,
      viralityScore: scores.viralScore ?? overallQuality, // kept for backward compatibility
      hookReason: parsed[i]?.hookReason ?? "",
      transcriptPreview: s.text.slice(0, 140),
      momentType: (parsed[i]?.momentType as MomentType) ?? undefined,
      scores: {
        viralScore: scores.viralScore ?? overallQuality,
        engagementScore: scores.engagementScore ?? overallQuality,
        hookScore: scores.hookScore ?? overallQuality,
        emotionalIntensity: scores.emotionalIntensity ?? 0,
        comedyRating: scores.comedyRating ?? 0,
        actionRating: scores.actionRating ?? 0,
        overallQuality,
        storyScore: scores.storyScore ?? 0,
        educationalScore: scores.educationalScore ?? 0,
        retentionPrediction: scores.retentionPrediction ?? overallQuality,
        estimatedWatchTimeSeconds: scores.estimatedWatchTimeSeconds ?? Math.round((s.endSeconds - s.startSeconds) * 0.6),
        predictedViewsScore: scores.predictedViewsScore ?? overallQuality,
      },
      selectionEvidence: Array.isArray(parsed[i]?.selectionEvidence) ? parsed[i].selectionEvidence : [],
    };
  });
}

/**
 * Performance: for long videos with many candidate segments, scores them in
 * parallel batches instead of one giant sequential LLM call — cuts wall-clock
 * time roughly linearly with batch count while staying under per-request
 * token limits. Falls back to a single batch for short videos.
 */
export async function scoreSegmentsParallel(
  segments: Awaited<ReturnType<typeof segmentTranscript>>,
  options?: { momentTypeFilter?: MomentType[]; batchSize?: number }
) {
  const batchSize = options?.batchSize ?? 8;
  if (segments.length <= batchSize) {
    return scoreSegments(segments, { momentTypeFilter: options?.momentTypeFilter });
  }

  const batches: typeof segments[] = [];
  for (let i = 0; i < segments.length; i += batchSize) {
    batches.push(segments.slice(i, i + batchSize));
  }

  const results = await Promise.all(
    batches.map((batch) => scoreSegments(batch, { momentTypeFilter: options?.momentTypeFilter }))
  );

  return results.flat();
}

/** Removes overlapping segments, keeping the higher-scored one, then returns top N. */
export function rankAndDedupe<T extends { startSeconds: number; endSeconds: number; viralityScore: number }>(
  scored: T[],
  limit: number
): T[] {
  const sorted = [...scored].sort((a, b) => b.viralityScore - a.viralityScore);
  const kept: T[] = [];

  for (const candidate of sorted) {
    const overlaps = kept.some(
      (k) => candidate.startSeconds < k.endSeconds && candidate.endSeconds > k.startSeconds
    );
    if (!overlaps) kept.push(candidate);
    if (kept.length >= limit) break;
  }

  return kept.sort((a, b) => a.startSeconds - b.startSeconds);
}
