"use client";

import { GlassCard } from "@/components/ui/card";
import { Check, Loader2, FileAudio, Sparkles, Scissors, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PipelineStage {
  key: string;
  label: string;
  detail: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  { key: "upload", label: "Uploading video", detail: "Sending to secure cloud storage" },
  { key: "transcribe", label: "Transcribing audio", detail: "Generating word-level timestamps" },
  { key: "detect", label: "Detecting highlights", detail: "Scoring moments for hook & pacing" },
  { key: "assemble", label: "Preparing clips", detail: "Framing candidates for your review" },
];

const ICONS: Record<string, any> = {
  upload: UploadCloud,
  transcribe: FileAudio,
  detect: Sparkles,
  assemble: Scissors,
};

export function ProcessingStep({ activeIndex, fileName }: { activeIndex: number; fileName: string }) {
  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-semibold">Analyzing "{fileName}"</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This usually takes 1-3 minutes depending on video length.
        </p>
      </div>
      <GlassCard className="p-6">
        <div className="space-y-1">
          {PIPELINE_STAGES.map((stage, i) => {
            const Icon = ICONS[stage.key];
            const done = i < activeIndex;
            const active = i === activeIndex;
            return (
              <div
                key={stage.key}
                className={cn(
                  "flex items-center gap-4 rounded-xl p-3 transition-colors",
                  active && "bg-primary/5"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                    done && "border-success/30 bg-success/10 text-success",
                    active && "border-primary/30 bg-primary/10 text-primary",
                    !done && !active && "border-border text-muted-foreground"
                  )}
                >
                  {done ? (
                    <Check className="h-5 w-5" />
                  ) : active ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className={cn("text-sm font-medium", !done && !active && "text-muted-foreground")}>
                    {stage.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{stage.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
