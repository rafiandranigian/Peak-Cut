"use client";

import { PLATFORMS } from "@/lib/import/platforms";
import { cn } from "@/lib/utils";
import { Lock, Zap, FileText } from "lucide-react";

const CAPABILITY_BADGE: Record<string, { label: string; icon: any; className: string }> = {
  api_full: { label: "Full import", icon: Zap, className: "text-success" },
  direct: { label: "Direct link", icon: Zap, className: "text-success" },
  metadata_only: { label: "Preview only", icon: FileText, className: "text-muted-foreground" },
  unsupported: { label: "Coming soon", icon: Lock, className: "text-muted-foreground" },
};

interface Props {
  onSelectPlatform?: (platformId: string) => void;
  compact?: boolean;
}

export function PlatformGrid({ onSelectPlatform, compact }: Props) {
  const visible = PLATFORMS.filter((p) => p.domains.length > 0); // hide the synthetic direct_file/hls entries here

  return (
    <div className={cn("grid gap-2.5", compact ? "grid-cols-4 sm:grid-cols-6" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4")}>
      {visible.map((platform) => {
        const badge = CAPABILITY_BADGE[platform.capability];
        return (
          <button
            key={platform.id}
            onClick={() => onSelectPlatform?.(platform.id)}
            disabled={platform.capability === "unsupported"}
            title={platform.note}
            className={cn(
              "group flex flex-col items-start gap-2 rounded-xl border border-border bg-surface p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            )}
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ background: `linear-gradient(135deg, ${platform.colorFrom}, ${platform.colorTo})` }}
            >
              {platform.label.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium">{platform.label}</div>
              <div className={cn("flex items-center gap-1 text-[10px]", badge.className)}>
                <badge.icon className="h-2.5 w-2.5" />
                {badge.label}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
