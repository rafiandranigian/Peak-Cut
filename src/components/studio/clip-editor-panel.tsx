"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatDuration } from "@/lib/utils";
import type { CaptionStyle, ClipVersionEntry, DetectedHighlight } from "@/types/studio";
import { toast } from "sonner";
import {
  DEFAULT_AUTO_EDIT_SETTINGS,
  DEFAULT_CAPTION_CUSTOMIZATION,
  DEFAULT_EXPORT_SETTINGS,
  MOMENT_TYPE_LABELS,
} from "@/types/studio";
import { ScoreBreakdownPanel } from "@/components/studio/score-breakdown";
import { AutoEditToggles } from "@/components/studio/auto-edit-toggles";
import { CaptionCustomizer } from "@/components/studio/caption-customizer";
import { ExportPanel } from "@/components/studio/export-panel";
import { WhyThisClip } from "@/components/studio/why-this-clip";
import { AutoEnhancePanel } from "@/components/studio/auto-enhance-panel";
import { ContentOptimizerPanel } from "@/components/studio/content-optimizer-panel";
import { VersionHistoryPanel } from "@/components/studio/version-history-panel";
import {
  Play,
  Download,
  RefreshCw,
  Scan,
  User,
  Crop,
  TrendingUp,
  ChevronDown,
  Gauge,
  Wand2,
  Type,
  Share2,
  MessageCircleQuestion,
  History,
  FileText,
} from "lucide-react";

const CAPTION_STYLES: { id: CaptionStyle; label: string; preview: string }[] = [
  { id: "bold-center", label: "Bold Impact", preview: "THIS IS INSANE" },
  { id: "clean-minimal", label: "Clean Minimal", preview: "this is insane" },
  { id: "karaoke-yellow", label: "Karaoke", preview: "THIS IS INSANE" },
  { id: "brand-kit", label: "Brand Kit", preview: "This Is Insane" },
  { id: "tiktok", label: "TikTok", preview: "this is insane" },
  { id: "instagram", label: "Instagram", preview: "this is insane" },
  { id: "youtube-shorts", label: "YouTube Shorts", preview: "This Is Insane" },
];

const CROP_MODES: { id: DetectedHighlight["cropMode"]; label: string; icon: any }[] = [
  { id: "auto-face", label: "Auto (face tracking)", icon: User },
  { id: "center", label: "Center crop", icon: Scan },
  { id: "custom", label: "Custom", icon: Crop },
];

interface Props {
  clip: DetectedHighlight;
  onUpdate: (patch: Partial<DetectedHighlight>) => void;
  onRender: () => void;
}

export function ClipEditorPanel({ clip, onUpdate, onRender }: Props) {
  const duration = clip.endSeconds - clip.startSeconds;

  return (
    <GlassCard className="flex h-full flex-col overflow-hidden">
      {/* Preview */}
      <div className="relative flex aspect-[9/16] w-full max-w-[220px] shrink-0 items-center justify-center self-center rounded-2xl bg-black">
        <button className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur">
          <Play className="h-5 w-5 text-white" fill="white" />
        </button>
        <div className="absolute inset-x-3 bottom-3 rounded-lg bg-black/50 px-2 py-1 text-center text-[11px] font-semibold uppercase text-white">
          {clip.captionStyle === "clean-minimal" ? "captions preview" : "CAPTIONS PREVIEW"}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-5 scrollbar-thin">
        <div>
          <input
            value={clip.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="w-full rounded-lg border border-transparent bg-transparent font-display text-lg font-semibold outline-none transition hover:border-border focus:border-primary"
          />
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="primary" className="gap-1">
              <TrendingUp className="h-3 w-3" /> {clip.viralityScore}/100 virality
            </Badge>
            {clip.momentType && <Badge variant="default">{MOMENT_TYPE_LABELS[clip.momentType]}</Badge>}
            <span className="text-xs text-muted-foreground">{formatDuration(duration)}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{clip.hookReason}</p>
        </div>

        {/* Trim */}
        <div>
          <label className="mb-2 block text-xs font-medium text-muted-foreground">Trim</label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={Math.round(clip.startSeconds)}
              onChange={(e) => onUpdate({ startSeconds: Number(e.target.value) })}
              className="h-9 w-20 rounded-lg border border-border bg-surface-2/50 px-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
            <span className="text-muted-foreground">to</span>
            <input
              type="number"
              value={Math.round(clip.endSeconds)}
              onChange={(e) => onUpdate({ endSeconds: Number(e.target.value) })}
              className="h-9 w-20 rounded-lg border border-border bg-surface-2/50 px-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
            <span className="text-xs text-muted-foreground">seconds</span>
          </div>
        </div>

        {/* Caption style */}
        <div>
          <label className="mb-2 block text-xs font-medium text-muted-foreground">Caption style</label>
          <div className="grid grid-cols-2 gap-2">
            {CAPTION_STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => onUpdate({ captionStyle: s.id })}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  clip.captionStyle === s.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-surface-2"
                )}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {s.label}
                </div>
                <div className="mt-1 truncate text-sm font-bold">{s.preview}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Crop mode */}
        <div>
          <label className="mb-2 block text-xs font-medium text-muted-foreground">Reframe (9:16)</label>
          <div className="space-y-2">
            {CROP_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => onUpdate({ cropMode: m.id })}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                  clip.cropMode === m.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border hover:bg-surface-2"
                )}
              >
                <m.icon className="h-4 w-4" />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Smart AI Analysis score breakdown */}
        {clip.scores && (
          <CollapsibleSection title="Smart AI Analysis" icon={Gauge} defaultOpen>
            <ScoreBreakdownPanel scores={clip.scores} />
          </CollapsibleSection>
        )}

        {/* Why this clip: AI selection transparency */}
        <CollapsibleSection title="Why this clip" icon={MessageCircleQuestion}>
          <WhyThisClip evidence={clip.selectionEvidence ?? []} />
        </CollapsibleSection>

        {/* Smart Clip Improvements */}
        <CollapsibleSection title="AI Enhance" icon={Wand2}>
          <AutoEnhancePanel
            enhancements={clip.enhancements ?? []}
            onApply={(enhancements) => onUpdate({ enhancements: [...(clip.enhancements ?? []), ...enhancements] })}
          />
        </CollapsibleSection>

        {/* Auto editing */}
        <CollapsibleSection title="Auto editing" icon={Wand2}>
          <AutoEditToggles
            settings={clip.autoEdit ?? DEFAULT_AUTO_EDIT_SETTINGS}
            onChange={(autoEdit) => onUpdate({ autoEdit })}
          />
        </CollapsibleSection>

        {/* Captions Pro customization */}
        <CollapsibleSection title="Captions: fonts, colors & position" icon={Type}>
          <CaptionCustomizer
            customization={clip.captionCustomization ?? DEFAULT_CAPTION_CUSTOMIZATION}
            onChange={(captionCustomization) => onUpdate({ captionCustomization })}
          />
        </CollapsibleSection>

        {/* Content Optimization */}
        <CollapsibleSection title="Titles, hashtags & SEO" icon={FileText}>
          <ContentOptimizerPanel clipTitle={clip.title} momentType={clip.momentType} />
        </CollapsibleSection>

        {/* Export */}
        <CollapsibleSection title="Export settings" icon={Share2}>
          <ExportPanel
            settings={clip.exportSettings ?? DEFAULT_EXPORT_SETTINGS}
            onChange={(exportSettings) => onUpdate({ exportSettings })}
          />
        </CollapsibleSection>

        {/* Version history */}
        <CollapsibleSection title="Version history" icon={History}>
          <VersionHistoryPanel
            versions={clip.versionHistory ?? []}
            onRestore={(v) =>
              onUpdate({ startSeconds: v.startSeconds, endSeconds: v.endSeconds, captionStyle: v.captionStyle, cropMode: v.cropMode })
            }
          />
        </CollapsibleSection>
      </div>

      <div className="flex gap-2 border-t border-border p-4">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => {
            const snapshot: ClipVersionEntry = {
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              label: `Before re-render #${(clip.versionHistory?.length ?? 0) + 1}`,
              captionStyle: clip.captionStyle,
              cropMode: clip.cropMode,
              startSeconds: clip.startSeconds,
              endSeconds: clip.endSeconds,
            };
            onUpdate({ versionHistory: [snapshot, ...(clip.versionHistory ?? [])] });
            onRender();
          }}
        >
          <RefreshCw className="h-4 w-4" /> Re-render
        </Button>
        <Button
          className="flex-1"
          disabled={clip.status !== "ready"}
          onClick={() => toast.success(`Exporting "${clip.title}" at ${clip.exportSettings?.resolution ?? "1080p"}...`)}
        >
          <Download className="h-4 w-4" /> Export
        </Button>
      </div>
    </GlassCard>
  );
}

function CollapsibleSection({
  title,
  icon: Icon,
  defaultOpen = false,
  children,
}: {
  title: string;
  icon: any;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2.5 text-left"
      >
        <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> {title}
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="border-t border-border p-3">{children}</div>}
    </div>
  );
}
