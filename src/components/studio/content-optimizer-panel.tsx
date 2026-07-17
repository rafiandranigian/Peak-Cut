"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Sparkles, Image as ImageIcon, Check } from "lucide-react";

export interface ContentVariant {
  id: string;
  label: string;
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  seoScore: number;
  thumbnailSuggestion: string;
}

interface Props {
  clipTitle: string;
  momentType?: string;
  onSelect?: (variant: ContentVariant) => void;
}

/**
 * In production this posts to /api/content/generate (wired to
 * src/lib/ai/content-optimizer.ts). Simulated here with the same three
 * stylistic approaches so the panel is fully interactive without a live key.
 */
function simulateVariants(clipTitle: string): ContentVariant[] {
  return [
    {
      id: "curiosity",
      label: "Curiosity Hook",
      title: `You won't believe what happened when ${clipTitle.toLowerCase()}`,
      description: "Wait for the ending — this took a turn nobody expected. Full story in comments.",
      hashtags: ["fyp", "viral", "storytime", "trending", "youwontbelieve"],
      keywords: ["surprising moment", "plot twist clip", "viral story"],
      seoScore: 74,
      thumbnailSuggestion: "Freeze on the widest-eyed reaction frame with bold 'WAIT FOR IT' text overlay.",
    },
    {
      id: "direct",
      label: "Direct & Clear",
      title: clipTitle,
      description: "The exact moment it happened, no fluff. Full video linked in bio.",
      hashtags: ["clip", "highlights", "mustwatch", "shorts", "reels"],
      keywords: [clipTitle.toLowerCase(), "highlight clip", "best moments"],
      seoScore: 68,
      thumbnailSuggestion: "Clean center-framed still with a simple bold title card matching the clip title.",
    },
    {
      id: "bold",
      label: "Bold & Punchy",
      title: `${clipTitle.toUpperCase()} 🔥`,
      description: "This is INSANE. Drop a comment if you've ever felt this.",
      hashtags: ["insane", "fire", "goated", "fyp", "viral", "mindblown"],
      keywords: ["insane moment", "must see clip", "viral trend"],
      seoScore: 81,
      thumbnailSuggestion: "High-contrast close-up with a red circle/arrow pointing at the key reaction.",
    },
  ];
}

export function ContentOptimizerPanel({ clipTitle, momentType, onSelect }: Props) {
  const [variants, setVariants] = useState<ContentVariant[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function generate() {
    setLoading(true);
    setTimeout(() => {
      const result = simulateVariants(clipTitle);
      setVariants(result);
      setLoading(false);
    }, 1200);
  }

  return (
    <div className="space-y-3">
      <Button onClick={generate} loading={loading} variant="secondary" className="w-full">
        <Sparkles className="h-4 w-4" /> {variants ? "Regenerate" : "Generate titles & hashtags"}
      </Button>

      {variants && (
        <div className="space-y-2.5">
          {variants.map((v) => {
            const active = selectedId === v.id;
            return (
              <button
                key={v.id}
                onClick={() => {
                  setSelectedId(v.id);
                  onSelect?.(v);
                }}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-colors",
                  active ? "border-primary bg-primary/5" : "border-border hover:bg-surface-2"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {v.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={v.seoScore >= 75 ? "success" : v.seoScore >= 55 ? "primary" : "warning"}>
                      SEO {v.seoScore}
                    </Badge>
                    {active && <Check className="h-3.5 w-3.5 text-primary" />}
                  </div>
                </div>
                <div className="mt-1.5 text-sm font-medium">{v.title}</div>
                <p className="mt-1 text-xs text-muted-foreground">{v.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {v.hashtags.map((h) => (
                    <span key={h} className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-muted-foreground">
                      #{h}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex items-start gap-1.5 text-[11px] text-muted-foreground">
                  <ImageIcon className="mt-0.5 h-3 w-3 shrink-0" /> {v.thumbnailSuggestion}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
