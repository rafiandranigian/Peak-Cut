"use client";

import type { DetectedHighlight } from "@/types/studio";
import { MOMENT_TYPE_LABELS } from "@/types/studio";
import { formatDuration, cn } from "@/lib/utils";

interface Props {
  clips: DetectedHighlight[];
  sourceDurationSeconds: number;
  activeClipId: string | null;
  onSelect: (id: string) => void;
}

function scoreColor(score: number) {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-primary";
  if (score >= 40) return "bg-warning";
  return "bg-danger";
}

export function ClipsTimeline({ clips, sourceDurationSeconds, activeClipId, onSelect }: Props) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>0:00</span>
        <span>Source video · {formatDuration(sourceDurationSeconds)}</span>
        <span>{formatDuration(sourceDurationSeconds)}</span>
      </div>
      <div className="relative h-16 w-full rounded-lg bg-surface-2">
        {clips.map((clip) => {
          const leftPercent = (clip.startSeconds / sourceDurationSeconds) * 100;
          const widthPercent = Math.max(
            0.8,
            ((clip.endSeconds - clip.startSeconds) / sourceDurationSeconds) * 100
          );
          const score = clip.scores?.overallQuality ?? clip.viralityScore;
          return (
            <button
              key={clip.id}
              onClick={() => onSelect(clip.id)}
              title={`${clip.title} · ${score}/100`}
              style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
              className={cn(
                "group absolute top-1 h-14 rounded-md transition-all hover:z-10 hover:-translate-y-0.5",
                scoreColor(score),
                clip.id === activeClipId ? "ring-2 ring-white ring-offset-2 ring-offset-surface-2" : "opacity-80 hover:opacity-100"
              )}
            >
              <span className="absolute -top-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                {clip.title}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
        <LegendDot className="bg-success" label="80-100" />
        <LegendDot className="bg-primary" label="60-79" />
        <LegendDot className="bg-warning" label="40-59" />
        <LegendDot className="bg-danger" label="< 40" />
      </div>
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", className)} /> {label}
    </span>
  );
}
