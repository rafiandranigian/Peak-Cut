"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Topbar } from "@/components/layout/topbar";
import { UploadStep } from "@/components/studio/upload-step";
import { ConfigureStep } from "@/components/studio/configure-step";
import { ProcessingStep, PIPELINE_STAGES } from "@/components/studio/processing-step";
import { ClipCard } from "@/components/studio/clip-card";
import { ClipsTimeline } from "@/components/studio/clips-timeline";
import { AutosaveIndicator } from "@/components/studio/autosave-indicator";
import { SortMenu } from "@/components/studio/sort-menu";
import { BulkExportPanel } from "@/components/studio/bulk-export-panel";
import { useAutosave } from "@/lib/hooks/use-autosave";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClipSortOption, ClippingConfig, DetectedHighlight, ExportSettings, MomentType, StudioStep } from "@/types/studio";
import { CLIP_SORT_OPTIONS, DEFAULT_CLIPPING_CONFIG, MOMENT_TYPE_LABELS } from "@/types/studio";
import { Download, LayoutGrid, GanttChartSquare } from "lucide-react";
import { toast } from "sonner";

// Performance: the clip editor panel pulls in every sub-panel (score
// breakdown, auto-edit, captions, content optimizer, export, version
// history) — code-split it so the initial Studio bundle stays light and
// it only loads once a clip is actually selected.
const ClipEditorPanel = dynamic(
  () => import("@/components/studio/clip-editor-panel").then((m) => m.ClipEditorPanel),
  { loading: () => <Skeleton className="h-[600px] w-full rounded-2xl" />, ssr: false }
);

// Mock highlight generation to power the interactive demo without live
// AI keys. In production this calls POST /api/clips/generate, which runs
// the real transcription + scoring pipeline in src/lib/ai/highlight-detection.ts,
// passing the same ClippingConfig chosen in the Configure step.
function mockHighlights(sourceDuration: number, config: ClippingConfig): DetectedHighlight[] {
  const templates: { title: string; reason: string; score: number; momentType: MomentType }[] = [
    { title: "The moment everything clicked", reason: "Strong emotional hook, self-contained payoff.", score: 91, momentType: "story_highlight" },
    { title: "\"I almost quit right here\"", reason: "Vulnerable admission — high retention potential.", score: 87, momentType: "emotional" },
    { title: "The counterintuitive growth tip", reason: "Clear, quotable advice with a fast payoff.", score: 78, momentType: "educational_highlight" },
    { title: "Audience reaction moment", reason: "Genuine laugh/reaction, works without context.", score: 74, momentType: "reaction" },
    { title: "The hot take on the industry", reason: "Controversial opinion, drives comments.", score: 69, momentType: "argument" },
    { title: "Behind-the-scenes story", reason: "Good pacing but slower build to the hook.", score: 61, momentType: "conversation" },
    { title: "The unexpected plot twist", reason: "Nobody sees this coming — high rewatch value.", score: 88, momentType: "plot_twist" },
    { title: "Crowd goes wild", reason: "Big crowd reaction, huge energy spike.", score: 83, momentType: "crowd_reaction" },
    { title: "The clutch final play", reason: "High-stakes moment with a satisfying payoff.", score: 90, momentType: "clutch_play" },
    { title: "That one-liner everyone quoted", reason: "Extremely meme-able, short and punchy.", score: 85, momentType: "meme" },
    { title: "The rage-quit moment", reason: "Raw, unfiltered reaction — very shareable.", score: 72, momentType: "rage" },
    { title: "Podcast deep-dive highlight", reason: "Dense insight delivered clearly.", score: 66, momentType: "podcast_highlight" },
    { title: "Laugh-out-loud exchange", reason: "Comedic timing lands perfectly.", score: 80, momentType: "funny" },
    { title: "Interview turning point", reason: "The question that changes the conversation.", score: 76, momentType: "interview_highlight" },
    { title: "Jaw-drop surprise", reason: "Genuinely unexpected — strong hook potential.", score: 79, momentType: "surprising_moment" },
    { title: "Scream-worthy jump scare", reason: "Visceral audio reaction, high energy.", score: 70, momentType: "scream" },
    { title: "The knockout blow", reason: "Decisive, dramatic conclusion.", score: 89, momentType: "knockout" },
    { title: "Game-winning goal", reason: "Clean payoff, easy to follow without context.", score: 86, momentType: "goal" },
    { title: "The viral-ready soundbite", reason: "Punchy, quotable, platform-native pacing.", score: 92, momentType: "viral" },
    { title: "Touchdown celebration", reason: "High energy payoff with crowd reaction.", score: 84, momentType: "touchdown" },
  ];

  const filtered =
    config.momentTypeFilter.length > 0
      ? templates.filter((t) => config.momentTypeFilter.includes(t.momentType))
      : templates;

  const pool = filtered.length >= config.clipCount ? filtered : templates;
  const chosen = [...pool].sort((a, b) => b.score - a.score).slice(0, config.clipCount);

  const targetLength = config.clipLength === "custom" ? config.customLengthSeconds ?? 30 : config.clipLength;

  return chosen.map((t, i) => {
    const start = Math.floor((sourceDuration / chosen.length) * i + 10);
    const jitter = Math.floor(Math.random() * 10) - 5;
    const dur = Math.max(10, targetLength + jitter);
    const overallQuality = t.score;
    return {
      id: `clip-${i}`,
      title: t.title,
      startSeconds: start,
      endSeconds: start + dur,
      viralityScore: t.score,
      hookReason: t.reason,
      transcriptPreview: "",
      selected: i < Math.min(4, chosen.length),
      captionStyle: "bold-center",
      cropMode: "auto-face",
      status: "pending",
      renderProgress: 0,
      momentType: t.momentType,
      scores: {
        viralScore: t.score,
        engagementScore: Math.max(20, t.score - 5 + Math.floor(Math.random() * 10)),
        hookScore: Math.max(20, t.score - 8 + Math.floor(Math.random() * 15)),
        emotionalIntensity: ["emotional", "rage", "scream", "surprising_moment"].includes(t.momentType)
          ? Math.min(100, t.score + 5)
          : Math.max(10, t.score - 30),
        comedyRating: ["funny", "meme", "reaction"].includes(t.momentType) ? Math.min(100, t.score) : Math.max(0, t.score - 50),
        actionRating: ["clutch_play", "kill", "goal", "touchdown", "knockout"].includes(t.momentType)
          ? Math.min(100, t.score + 3)
          : Math.max(0, t.score - 45),
        overallQuality,
        storyScore: ["story_highlight", "plot_twist", "interview_highlight"].includes(t.momentType)
          ? Math.min(100, t.score)
          : Math.max(10, t.score - 35),
        educationalScore: ["educational_highlight", "podcast_highlight"].includes(t.momentType)
          ? Math.min(100, t.score)
          : Math.max(0, t.score - 55),
        retentionPrediction: Math.max(20, t.score - 4 + Math.floor(Math.random() * 8)),
        estimatedWatchTimeSeconds: Math.round(dur * (0.55 + Math.random() * 0.35)),
        predictedViewsScore: Math.max(15, t.score - 6 + Math.floor(Math.random() * 12)),
      },
    };
  });
}

export default function StudioPage() {
  const [step, setStep] = useState<StudioStep>("upload");
  const [fileName, setFileName] = useState("");
  const [stageIndex, setStageIndex] = useState(0);
  const [clips, setClips] = useState<DetectedHighlight[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [clippingConfig, setClippingConfig] = useState<ClippingConfig>(DEFAULT_CLIPPING_CONFIG);
  const [resultsView, setResultsView] = useState<"grid" | "timeline">("grid");
  const [sortOption, setSortOption] = useState<ClipSortOption>("most_viral");
  const [bulkExportOpen, setBulkExportOpen] = useState(false);
  const sourceDuration = 1800;

  function startConfigure(name: string) {
    setFileName(name);
    setStep("configure");
  }

  function startPipeline(config: ClippingConfig) {
    setClippingConfig(config);
    setStep("processing");
    setStageIndex(0);
  }

  // Simulate pipeline progress; swap for real polling of project.status via Supabase Realtime.
  useEffect(() => {
    if (step !== "processing") return;
    if (stageIndex >= PIPELINE_STAGES.length) {
      const generated = mockHighlights(sourceDuration, clippingConfig);
      setClips(generated);
      setActiveClipId(generated[0]?.id ?? null);
      setStep("results");
      return;
    }
    const t = setTimeout(() => setStageIndex((i) => i + 1), 1100);
    return () => clearTimeout(t);
  }, [step, stageIndex, clippingConfig]);

  function updateClip(id: string, patch: Partial<DetectedHighlight>) {
    setClips((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function renderClip(id: string) {
    updateClip(id, { status: "rendering", renderProgress: 0 });
    const interval = setInterval(() => {
      setClips((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const next = Math.min(100, c.renderProgress + 20);
          return { ...c, renderProgress: next, status: next >= 100 ? "ready" : "rendering" };
        })
      );
    }, 350);
    setTimeout(() => {
      clearInterval(interval);
      toast.success("Clip rendered and ready to export");
    }, 2000);
  }

  const activeClip = clips.find((c) => c.id === activeClipId) ?? null;
  const selectedCount = clips.filter((c) => c.selected).length;
  const sortedClips = useMemo(() => {
    const scoreKey = CLIP_SORT_OPTIONS.find((o) => o.value === sortOption)?.scoreKey ?? "viralScore";
    return [...clips].sort((a, b) => {
      const scoreA = a.scores?.[scoreKey] ?? a.viralityScore;
      const scoreB = b.scores?.[scoreKey] ?? b.viralityScore;
      return scoreB - scoreA;
    });
  }, [clips, sortOption]);

  function applyBulkExport(settings: ExportSettings) {
    setClips((prev) => prev.map((c) => (c.selected ? { ...c, exportSettings: settings } : c)));
    setBulkExportOpen(false);
    toast.success(`Queued ${selectedCount} clips for export at ${settings.resolution.toUpperCase()}`);
  }

  const saveState = useAutosave(clips, () => {
    // In production: upsert the changed `clips` rows to Supabase here.
  });

  return (
    <>
      <Topbar title="AI Studio" />
      <main className="p-6">
        {step === "upload" && (
          <UploadStep
            onFileSelected={(file) => startConfigure(file.name)}
            onUrlImport={(url) => startConfigure(url.split("/").pop() || "Imported video")}
          />
        )}

        {step === "configure" && (
          <ConfigureStep
            fileName={fileName}
            initialConfig={clippingConfig}
            onContinue={startPipeline}
            onBack={() => setStep("upload")}
          />
        )}

        {step === "processing" && <ProcessingStep activeIndex={stageIndex} fileName={fileName} />}

        {step === "results" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    {clips.length} highlights found
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedCount} selected for export · sorted by {CLIP_SORT_OPTIONS.find((o) => o.value === sortOption)?.label.toLowerCase()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <AutosaveIndicator state={saveState} />
                  <div className="flex gap-1 rounded-lg border border-border p-1">
                    <button
                      onClick={() => setResultsView("grid")}
                      className={`rounded-md p-1.5 ${resultsView === "grid" ? "bg-surface-2" : ""}`}
                      aria-label="Grid view"
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setResultsView("timeline")}
                      className={`rounded-md p-1.5 ${resultsView === "timeline" ? "bg-surface-2" : ""}`}
                      aria-label="Timeline view"
                    >
                      <GanttChartSquare className="h-4 w-4" />
                    </button>
                  </div>
                  <SortMenu value={sortOption} onChange={setSortOption} />
                  <Button size="sm" disabled={selectedCount === 0} onClick={() => setBulkExportOpen(true)}>
                    <Download className="h-4 w-4" /> Export {selectedCount} clips
                  </Button>
                </div>
              </div>

              {resultsView === "timeline" && (
                <div className="mb-4">
                  <ClipsTimeline
                    clips={sortedClips}
                    sourceDurationSeconds={sourceDuration}
                    activeClipId={activeClipId}
                    onSelect={setActiveClipId}
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {sortedClips.map((clip) => (
                  <ClipCard
                    key={clip.id}
                    clip={clip}
                    active={clip.id === activeClipId}
                    onSelect={() => setActiveClipId(clip.id)}
                    onToggleSelected={() => updateClip(clip.id, { selected: !clip.selected })}
                  />
                ))}
              </div>
            </div>

            <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
              {activeClip ? (
                <ClipEditorPanel
                  clip={activeClip}
                  onUpdate={(patch) => updateClip(activeClip.id, patch)}
                  onRender={() => renderClip(activeClip.id)}
                />
              ) : (
                <GlassCard className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                  Select a clip to edit captions, crop, and trim.
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {bulkExportOpen && (
          <BulkExportPanel
            clipCount={selectedCount}
            onClose={() => setBulkExportOpen(false)}
            onApply={applyBulkExport}
          />
        )}
      </main>
    </>
  );
}
