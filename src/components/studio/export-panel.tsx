import type { ExportSettings } from "@/types/studio";
import { EXPORT_PLATFORM_PRESETS, EXPORT_RESOLUTIONS } from "@/types/studio";
import { cn } from "@/lib/utils";
import { Monitor } from "lucide-react";

interface Props {
  settings: ExportSettings;
  onChange: (settings: ExportSettings) => void;
}

export function ExportPanel({ settings, onChange }: Props) {
  function togglePlatform(id: ExportSettings["platforms"][number]) {
    const platforms = settings.platforms.includes(id)
      ? settings.platforms.filter((p) => p !== id)
      : [...settings.platforms, id];
    onChange({ ...settings, platforms });
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Monitor className="h-3.5 w-3.5" /> Resolution
        </label>
        <div className="grid grid-cols-4 gap-2">
          {EXPORT_RESOLUTIONS.map((r) => (
            <button
              key={r.value}
              onClick={() => onChange({ ...settings, resolution: r.value })}
              className={cn(
                "rounded-lg border py-2 text-center text-xs font-medium transition-colors",
                settings.resolution === r.value
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:bg-surface-2"
              )}
            >
              {r.value.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-medium text-muted-foreground">Platform presets</label>
        <div className="space-y-1.5">
          {EXPORT_PLATFORM_PRESETS.map((p) => {
            const active = settings.platforms.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => togglePlatform(p.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors",
                  active ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-surface-2"
                )}
              >
                <span>{p.label}</span>
                <span className="text-[11px] text-muted-foreground">
                  {p.aspectRatio} · max {p.maxDurationSeconds}s
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
