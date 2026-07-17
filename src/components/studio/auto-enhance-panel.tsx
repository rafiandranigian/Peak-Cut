"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ClipEnhancement } from "@/types/studio";
import { DEFAULT_ENHANCEMENT_OPTIONS, type EnhancementPlanOptions } from "@/lib/ai/clip-enhancement";
import { Sparkles, Check, Loader2 } from "lucide-react";

const TOGGLE_LABELS: { key: keyof EnhancementPlanOptions; label: string }[] = [
  { key: "improveStartPoint", label: "Better starting point" },
  { key: "improveEndPoint", label: "Better ending point" },
  { key: "removeFillerWords", label: "Remove filler words" },
  { key: "removeRepeatedPhrases", label: "Remove repeated phrases" },
  { key: "removeSilence", label: "Remove silence" },
  { key: "improvePacing", label: "Improve pacing" },
  { key: "smoothTransitions", label: "Smooth transitions" },
  { key: "improveFraming", label: "Better framing" },
];

interface Props {
  enhancements: ClipEnhancement[];
  onApply: (enhancements: ClipEnhancement[]) => void;
}

/**
 * In production this posts to /api/clips/enhance with the clip's real
 * transcript words + detected silence ranges (see src/lib/ai/clip-enhancement.ts).
 * Here it simulates the same change-log shape so the panel is fully
 * interactive without a live transcript.
 */
function simulateEnhancementRun(options: EnhancementPlanOptions): ClipEnhancement[] {
  const now = new Date().toISOString();
  const log: ClipEnhancement[] = [];
  if (options.improveStartPoint) log.push({ id: "start", label: "Better starting point", description: "Trimmed 0.6s of dead air off the top so the hook lands immediately.", appliedAt: now });
  if (options.improveEndPoint) log.push({ id: "end", label: "Better ending point", description: "Snapped the ending to a full sentence boundary.", appliedAt: now });
  if (options.removeFillerWords) log.push({ id: "filler", label: "Removed filler words", description: "Cut 4 filler words (\"um\", \"like\") for tighter delivery.", appliedAt: now });
  if (options.removeRepeatedPhrases) log.push({ id: "repeats", label: "Removed repeated phrases", description: "Kept the cleanest take of 1 restarted sentence.", appliedAt: now });
  if (options.removeSilence) log.push({ id: "silence", label: "Removed silence", description: "Trimmed 2.1s of dead air across 3 gaps.", appliedAt: now });
  if (options.improvePacing) log.push({ id: "pacing", label: "Improved pacing", description: "Tightened overall rhythm now that filler and dead air are gone.", appliedAt: now });
  if (options.smoothTransitions) log.push({ id: "transitions", label: "Smoothed transitions", description: "Applied a short crossfade at each cut point.", appliedAt: now });
  if (options.improveFraming) log.push({ id: "framing", label: "Improved framing", description: "Re-ran face tracking across the trimmed range.", appliedAt: now });
  return log;
}

export function AutoEnhancePanel({ enhancements, onApply }: Props) {
  const [options, setOptions] = useState<EnhancementPlanOptions>(DEFAULT_ENHANCEMENT_OPTIONS);
  const [running, setRunning] = useState(false);

  function toggle(key: keyof EnhancementPlanOptions) {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function run() {
    setRunning(true);
    setTimeout(() => {
      onApply(simulateEnhancementRun(options));
      setRunning(false);
    }, 1400);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1.5">
        {TOGGLE_LABELS.map((t) => (
          <button
            key={t.key}
            onClick={() => toggle(t.key)}
            className={cn(
              "rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors",
              options[t.key] ? "border-primary/30 bg-primary/5 text-primary" : "border-border text-muted-foreground hover:bg-surface-2"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Button onClick={run} loading={running} className="w-full" variant="secondary">
        <Sparkles className="h-4 w-4" /> {running ? "Enhancing clip..." : "AI Enhance"}
      </Button>

      {enhancements.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-muted-foreground">Applied improvements</div>
          {enhancements.map((e) => (
            <div key={e.id} className="flex items-start gap-2 rounded-lg bg-success/5 p-2 text-xs">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
              <div>
                <div className="font-medium">{e.label}</div>
                <div className="text-[11px] text-muted-foreground">{e.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
