"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CLIP_COUNT_OPTIONS,
  CLIP_LENGTH_OPTIONS,
  MOMENT_TYPE_LABELS,
  type ClippingConfig,
  type ClipCountOption,
  type ClipLengthOption,
  type MomentType,
} from "@/types/studio";
import { Sparkles, Scissors, Tags, ArrowRight } from "lucide-react";

interface Props {
  fileName: string;
  initialConfig: ClippingConfig;
  onContinue: (config: ClippingConfig) => void;
  onBack: () => void;
}

export function ConfigureStep({ fileName, initialConfig, onContinue, onBack }: Props) {
  const [clipCount, setClipCount] = useState<ClipCountOption>(initialConfig.clipCount);
  const [clipLength, setClipLength] = useState<ClipLengthOption>(initialConfig.clipLength);
  const [customLength, setCustomLength] = useState(initialConfig.customLengthSeconds ?? 40);
  const [momentTypeFilter, setMomentTypeFilter] = useState<MomentType[]>(initialConfig.momentTypeFilter);

  function toggleMomentType(type: MomentType) {
    setMomentTypeFilter((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <h1 className="font-display text-2xl font-semibold">Configure your clips</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tell the AI clipping engine what to look for in "{fileName}" before it analyzes the video.
        </p>
      </div>

      <GlassCard className="space-y-8 p-6">
        {/* Clip count */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Scissors className="h-4 w-4 text-primary" /> How many clips?
          </div>
          <div className="grid grid-cols-4 gap-2">
            {CLIP_COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => setClipCount(n)}
                className={cn(
                  "rounded-xl border py-3 text-center transition-colors",
                  clipCount === n ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-surface-2"
                )}
              >
                <div className="font-display text-lg font-semibold">{n}</div>
                <div className="text-[11px] text-muted-foreground">Best {n}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Clip length */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Scissors className="h-4 w-4 text-primary" /> Clip length
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {CLIP_LENGTH_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                onClick={() => setClipLength(opt.value)}
                className={cn(
                  "rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition-colors",
                  clipLength === opt.value ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-surface-2"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {clipLength === "custom" && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="range"
                min={10}
                max={180}
                value={customLength}
                onChange={(e) => setCustomLength(Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <span className="w-16 shrink-0 text-right text-sm font-medium">{customLength}s</span>
            </div>
          )}
        </div>

        {/* Moment type filter */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Tags className="h-4 w-4 text-primary" /> Look for specific moments
            <span className="text-xs font-normal text-muted-foreground">(optional — leave empty to detect anything)</span>
          </div>
          <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto scrollbar-thin">
            {(Object.entries(MOMENT_TYPE_LABELS) as [MomentType, string][]).map(([type, label]) => (
              <button
                key={type}
                onClick={() => toggleMomentType(type)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  momentTypeFilter.includes(type)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-surface-2"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={() =>
            onContinue({
              clipCount,
              clipLength,
              customLengthSeconds: clipLength === "custom" ? customLength : undefined,
              momentTypeFilter,
            })
          }
        >
          Analyze video <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
