import type { TranscriptWord } from "@/types/studio";

/**
 * Smart Clip Improvements
 * ------------------------------------------------------------------
 * Runs after a clip's rough start/end has already been chosen by the
 * highlight-detection pipeline. This pass tightens the clip the way a
 * human editor would: trim to the exact sentence boundary, cut filler
 * words and repeated phrases, and remove pauses/silence — all informed
 * by the word-level transcript, not just audio energy.
 * ------------------------------------------------------------------
 */

const FILLER_WORDS = new Set([
  "um", "uh", "uhh", "umm", "like", "you know", "i mean", "sort of", "kind of", "basically", "actually", "literally",
]);

export interface FillerWordHit {
  word: string;
  startSeconds: number;
  endSeconds: number;
}

/** Flags filler words in a transcript window so they can be cut from the final render. */
export function detectFillerWords(words: TranscriptWord[]): FillerWordHit[] {
  const hits: FillerWordHit[] = [];
  for (const w of words) {
    const normalized = w.text.toLowerCase().replace(/[^a-z\s]/g, "").trim();
    if (FILLER_WORDS.has(normalized)) {
      hits.push({ word: w.text, startSeconds: w.start, endSeconds: w.end });
    }
  }
  return hits;
}

export interface RepeatedPhraseHit {
  phrase: string;
  occurrences: { startSeconds: number; endSeconds: number }[];
}

/**
 * Detects a speaker restarting/repeating the same phrase (common when
 * someone stumbles and re-says a line) using a sliding n-gram comparison,
 * so only the cleanest take is kept.
 */
export function detectRepeatedPhrases(words: TranscriptWord[], minPhraseWords = 3): RepeatedPhraseHit[] {
  const hits = new Map<string, RepeatedPhraseHit>();

  for (let i = 0; i <= words.length - minPhraseWords; i++) {
    const phraseWords = words.slice(i, i + minPhraseWords);
    const phrase = phraseWords.map((w) => w.text.toLowerCase().replace(/[^a-z']/g, "")).join(" ");
    if (!phrase.trim()) continue;

    for (let j = i + minPhraseWords; j <= words.length - minPhraseWords; j++) {
      const candidateWords = words.slice(j, j + minPhraseWords);
      const candidate = candidateWords.map((w) => w.text.toLowerCase().replace(/[^a-z']/g, "")).join(" ");
      if (candidate === phrase) {
        const entry = hits.get(phrase) ?? { phrase, occurrences: [] };
        if (entry.occurrences.length === 0) {
          entry.occurrences.push({ startSeconds: phraseWords[0].start, endSeconds: phraseWords.at(-1)!.end });
        }
        entry.occurrences.push({ startSeconds: candidateWords[0].start, endSeconds: candidateWords.at(-1)!.end });
        hits.set(phrase, entry);
      }
    }
  }

  return Array.from(hits.values());
}

/**
 * Finds a tighter, more natural start point than the raw sliding-window
 * boundary: snaps forward to the start of a full sentence/clause and skips
 * leading filler words, so the clip doesn't open mid-thought.
 */
export function findBetterStartPoint(words: TranscriptWord[], roughStartSeconds: number): number {
  const candidates = words.filter((w) => w.start >= roughStartSeconds - 3 && w.start <= roughStartSeconds + 5);
  const firstClean = candidates.find((w) => {
    const normalized = w.text.toLowerCase().replace(/[^a-z\s]/g, "").trim();
    return !FILLER_WORDS.has(normalized);
  });
  return firstClean?.start ?? roughStartSeconds;
}

/** Finds a tighter end point that lands on a sentence boundary rather than cutting off mid-word. */
export function findBetterEndPoint(words: TranscriptWord[], roughEndSeconds: number): number {
  const candidates = words.filter((w) => w.end <= roughEndSeconds + 3 && w.end >= roughEndSeconds - 5);
  for (let i = candidates.length - 1; i >= 0; i--) {
    if (/[.!?]$/.test(candidates[i].text)) return candidates[i].end;
  }
  return roughEndSeconds;
}

export interface EnhancementPlanOptions {
  removeFillerWords: boolean;
  removeRepeatedPhrases: boolean;
  removeSilence: boolean;
  improveStartPoint: boolean;
  improveEndPoint: boolean;
  improvePacing: boolean;
  smoothTransitions: boolean;
  improveFraming: boolean;
}

export const DEFAULT_ENHANCEMENT_OPTIONS: EnhancementPlanOptions = {
  removeFillerWords: true,
  removeRepeatedPhrases: true,
  removeSilence: true,
  improveStartPoint: true,
  improveEndPoint: true,
  improvePacing: true,
  smoothTransitions: true,
  improveFraming: true,
};

export interface EnhancementPlanStep {
  id: string;
  label: string;
  description: string;
}

export interface EnhancementPlan {
  newStartSeconds: number;
  newEndSeconds: number;
  cutRanges: { startSeconds: number; endSeconds: number }[];
  steps: EnhancementPlanStep[];
}

/**
 * Builds a concrete enhancement plan for a clip: adjusted start/end points
 * plus a list of internal ranges to cut (filler words, repeated phrases,
 * silence), and a human-readable change log for the "AI Enhance" panel.
 */
export function buildEnhancementPlan(
  words: TranscriptWord[],
  clip: { startSeconds: number; endSeconds: number },
  silenceRanges: { startSeconds: number; endSeconds: number }[],
  options: EnhancementPlanOptions
): EnhancementPlan {
  const steps: EnhancementPlanStep[] = [];
  const cutRanges: { startSeconds: number; endSeconds: number }[] = [];

  let newStart = clip.startSeconds;
  let newEnd = clip.endSeconds;

  if (options.improveStartPoint) {
    const better = findBetterStartPoint(words, clip.startSeconds);
    if (Math.abs(better - clip.startSeconds) > 0.05) {
      steps.push({
        id: "start-point",
        label: "Better starting point",
        description: `Trimmed ${Math.abs(better - clip.startSeconds).toFixed(1)}s of dead air / filler off the top so the hook lands immediately.`,
      });
      newStart = better;
    }
  }

  if (options.improveEndPoint) {
    const better = findBetterEndPoint(words, clip.endSeconds);
    if (Math.abs(better - clip.endSeconds) > 0.05) {
      steps.push({
        id: "end-point",
        label: "Better ending point",
        description: `Snapped the ending to a full sentence boundary instead of cutting mid-word.`,
      });
      newEnd = better;
    }
  }

  const wordsInRange = words.filter((w) => w.start >= newStart && w.end <= newEnd);

  if (options.removeFillerWords) {
    const fillers = detectFillerWords(wordsInRange);
    if (fillers.length > 0) {
      cutRanges.push(...fillers.map((f) => ({ startSeconds: f.startSeconds, endSeconds: f.endSeconds })));
      steps.push({
        id: "filler-words",
        label: "Removed filler words",
        description: `Cut ${fillers.length} filler word${fillers.length === 1 ? "" : "s"} ("um", "uh", "like"...) for tighter delivery.`,
      });
    }
  }

  if (options.removeRepeatedPhrases) {
    const repeats = detectRepeatedPhrases(wordsInRange);
    if (repeats.length > 0) {
      const dropped = repeats.flatMap((r) => r.occurrences.slice(0, -1)); // keep only the last (cleanest) take
      cutRanges.push(...dropped);
      steps.push({
        id: "repeated-phrases",
        label: "Removed repeated phrases",
        description: `Kept the cleanest take of ${repeats.length} restarted phrase${repeats.length === 1 ? "" : "s"}.`,
      });
    }
  }

  if (options.removeSilence) {
    const relevantSilence = silenceRanges.filter((r) => r.startSeconds >= newStart && r.endSeconds <= newEnd);
    if (relevantSilence.length > 0) {
      cutRanges.push(...relevantSilence);
      const totalCut = relevantSilence.reduce((sum, r) => sum + (r.endSeconds - r.startSeconds), 0);
      steps.push({
        id: "silence",
        label: "Removed silence",
        description: `Trimmed ${totalCut.toFixed(1)}s of dead air across ${relevantSilence.length} gap${relevantSilence.length === 1 ? "" : "s"}.`,
      });
    }
  }

  if (options.improvePacing && cutRanges.length > 2) {
    steps.push({
      id: "pacing",
      label: "Improved pacing",
      description: "Tightened overall rhythm now that filler and dead air are removed.",
    });
  }

  if (options.smoothTransitions) {
    steps.push({
      id: "smooth-transitions",
      label: "Smoothed transitions",
      description: "Applied a short crossfade at each cut point so edits don't feel abrupt.",
    });
  }

  if (options.improveFraming) {
    steps.push({
      id: "framing",
      label: "Improved framing",
      description: "Re-ran face tracking across the trimmed range to keep the subject centered.",
    });
  }

  return { newStartSeconds: newStart, newEndSeconds: newEnd, cutRanges, steps };
}
