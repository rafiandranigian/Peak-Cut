"use client";

import { GlassCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExportPanel } from "@/components/studio/export-panel";
import type { ExportSettings } from "@/types/studio";
import { DEFAULT_EXPORT_SETTINGS } from "@/types/studio";
import { useState } from "react";
import { X, Download } from "lucide-react";

interface Props {
  clipCount: number;
  onClose: () => void;
  onApply: (settings: ExportSettings) => void;
}

export function BulkExportPanel({ clipCount, onClose, onApply }: Props) {
  const [settings, setSettings] = useState<ExportSettings>(DEFAULT_EXPORT_SETTINGS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <GlassCard className="w-full max-w-md p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Bulk export {clipCount} clips</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <ExportPanel settings={settings} onChange={setSettings} />
        <div className="mt-6 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={settings.platforms.length === 0}
            onClick={() => onApply(settings)}
          >
            <Download className="h-4 w-4" /> Export all
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
