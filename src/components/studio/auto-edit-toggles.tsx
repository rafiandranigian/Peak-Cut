import type { AutoEditSettings } from "@/types/studio";
import { cn } from "@/lib/utils";
import {
  UserSquare2,
  Users,
  Crop,
  ZoomIn,
  Scissors,
  Sparkles as BlurIcon,
  Volume2,
  Gauge,
  VolumeX,
  Timer,
} from "lucide-react";

const TOGGLES: { key: keyof AutoEditSettings; label: string; desc: string; icon: any }[] = [
  { key: "faceTracking", label: "Face tracking", desc: "Keeps the speaker's face centered in frame", icon: UserSquare2 },
  { key: "speakerTracking", label: "Speaker tracking", desc: "Follows whoever is currently talking", icon: Users },
  { key: "autoReframe", label: "Auto reframe to 9:16", desc: "Converts widescreen footage to vertical", icon: Crop },
  { key: "dynamicZoom", label: "Dynamic zoom", desc: "Subtle Ken Burns-style zoom to add motion", icon: ZoomIn },
  { key: "smoothCuts", label: "Smooth cuts", desc: "Blends cut points so edits don't feel jarring", icon: Scissors },
  { key: "backgroundBlur", label: "Background blur", desc: "Blurs the padded background around the subject", icon: BlurIcon },
  { key: "noiseReduction", label: "Noise reduction", desc: "Removes background hiss and hum from audio", icon: VolumeX },
  { key: "audioLeveling", label: "Audio leveling", desc: "Normalizes loudness so clips sound consistent", icon: Volume2 },
  { key: "silenceRemoval", label: "Silence removal", desc: "Cuts long silent gaps between sentences", icon: Timer },
  { key: "deadSpaceRemoval", label: "Dead space removal", desc: "Trims filler pauses and dead air", icon: Gauge },
];

interface Props {
  settings: AutoEditSettings;
  onChange: (settings: AutoEditSettings) => void;
}

export function AutoEditToggles({ settings, onChange }: Props) {
  return (
    <div className="space-y-1.5">
      {TOGGLES.map((t) => {
        const enabled = settings[t.key];
        return (
          <button
            key={t.key}
            onClick={() => onChange({ ...settings, [t.key]: !enabled })}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
              enabled ? "border-primary/30 bg-primary/5" : "border-border hover:bg-surface-2"
            )}
          >
            <t.icon className={cn("h-4 w-4 shrink-0", enabled ? "text-primary" : "text-muted-foreground")} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{t.label}</div>
              <div className="truncate text-[11px] text-muted-foreground">{t.desc}</div>
            </div>
            <span
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                enabled ? "bg-primary" : "bg-surface-2 border border-border"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
                  enabled ? "translate-x-4" : "translate-x-0.5"
                )}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
