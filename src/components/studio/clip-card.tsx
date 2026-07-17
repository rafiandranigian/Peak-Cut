"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatDuration } from "@/lib/utils";
import type { DetectedHighlight } from "@/types/studio";
import { MOMENT_TYPE_LABELS } from "@/types/studio";
import { Play, TrendingUp, CheckCircle2, Circle, Loader2, Tag } from "lucide-react";

interface Props {
  clip: DetectedHighlight;
  active: boolean;
  onSelect: () => void;
  onToggleSelected: () => void;
}

function scoreColor(score: number) {
  if (score >= 80) return "success";
  if (score >= 60) return "primary";
  return "warning";
}

export function ClipCard({ clip, active, onSelect, onToggleSelected }: Props) {
  const duration = clip.endSeconds - clip.startSeconds;

  return (
    <Card
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer gap-3 overflow-hidden p-3 transition-all hover:border-primary/30",
        active && "border-primary shadow-glow"
      )}
    >
      <div className="relative flex aspect-[9/16] w-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-surface-2 to-surface">
        <Play className="h-5 w-5 text-muted-foreground" />
        <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 text-[10px] text-white">
          {formatDuration(duration)}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between py-0.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="line-clamp-2 text-sm font-medium leading-snug">{clip.title}</h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelected();
              }}
              className="shrink-0 text-muted-foreground hover:text-primary"
              aria-label="Toggle selection for export"
            >
              {clip.selected ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{clip.hookReason}</p>
          {clip.momentType && (
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-accent">
              <Tag className="h-2.5 w-2.5" /> {MOMENT_TYPE_LABELS[clip.momentType]}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <Badge variant={scoreColor(clip.viralityScore)} className="gap-1">
            <TrendingUp className="h-3 w-3" /> {clip.viralityScore}/100
          </Badge>
          {clip.status === "rendering" && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> {clip.renderProgress}%
            </span>
          )}
          {clip.status === "ready" && (
            <span className="text-[11px] font-medium text-success">Ready</span>
          )}
        </div>
      </div>
    </Card>
  );
}
