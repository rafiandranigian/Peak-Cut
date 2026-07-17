"use client";

import { cn } from "@/lib/utils";
import { Check, Loader2, Cloud } from "lucide-react";

export type SaveState = "idle" | "saving" | "saved";

export function AutosaveIndicator({ state }: { state: SaveState }) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 text-xs transition-colors",
        state === "saved" ? "text-success" : "text-muted-foreground"
      )}
    >
      {state === "saving" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {state === "saved" && <Check className="h-3.5 w-3.5" />}
      {state === "idle" && <Cloud className="h-3.5 w-3.5" />}
      {state === "saving" ? "Saving..." : state === "saved" ? "All changes saved" : "Autosave on"}
    </div>
  );
}
