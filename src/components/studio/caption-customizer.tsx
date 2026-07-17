import type { CaptionCustomization } from "@/types/studio";
import { cn } from "@/lib/utils";
import { Smile, Type } from "lucide-react";

const FONT_OPTIONS = ["Inter", "Poppins", "Montserrat", "Archivo Black", "Sora"];
const POSITIONS: { value: CaptionCustomization["position"]; label: string }[] = [
  { value: "top", label: "Top" },
  { value: "center", label: "Center" },
  { value: "bottom", label: "Bottom" },
];

interface Props {
  customization: CaptionCustomization;
  onChange: (customization: CaptionCustomization) => void;
}

export function CaptionCustomizer({ customization, onChange }: Props) {
  function set<K extends keyof CaptionCustomization>(key: K, value: CaptionCustomization[K]) {
    onChange({ ...customization, [key]: value });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5">
        <div className="flex items-center gap-2 text-sm">
          <Smile className="h-4 w-4 text-primary" /> Emoji reactions
        </div>
        <button
          onClick={() => set("emojiReactions", !customization.emojiReactions)}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors",
            customization.emojiReactions ? "bg-primary" : "bg-surface-2 border border-border"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
              customization.emojiReactions ? "translate-x-4" : "translate-x-0.5"
            )}
          />
        </button>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5">
        <div className="flex items-center gap-2 text-sm">
          <Type className="h-4 w-4 text-primary" /> Word highlighting
        </div>
        <button
          onClick={() => set("wordHighlighting", !customization.wordHighlighting)}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors",
            customization.wordHighlighting ? "bg-primary" : "bg-surface-2 border border-border"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
              customization.wordHighlighting ? "translate-x-4" : "translate-x-0.5"
            )}
          />
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Font</label>
        <select
          value={customization.fontFamily}
          onChange={(e) => set("fontFamily", e.target.value)}
          className="h-9 w-full rounded-lg border border-border bg-surface-2/50 px-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Text color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={customization.textColor}
              onChange={(e) => set("textColor", e.target.value)}
              className="h-9 w-9 cursor-pointer rounded-lg border border-border bg-transparent"
            />
            <span className="text-xs text-muted-foreground">{customization.textColor}</span>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Highlight color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={customization.highlightColor}
              onChange={(e) => set("highlightColor", e.target.value)}
              className="h-9 w-9 cursor-pointer rounded-lg border border-border bg-transparent"
            />
            <span className="text-xs text-muted-foreground">{customization.highlightColor}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Position</label>
        <div className="grid grid-cols-3 gap-2">
          {POSITIONS.map((p) => (
            <button
              key={p.value}
              onClick={() => set("position", p.value)}
              className={cn(
                "rounded-lg border py-1.5 text-xs font-medium transition-colors",
                customization.position === p.value
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:bg-surface-2"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
