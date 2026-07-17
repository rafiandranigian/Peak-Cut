import type { ClipVersionEntry } from "@/types/studio";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
import { History, RotateCcw } from "lucide-react";

interface Props {
  versions: ClipVersionEntry[];
  onRestore: (version: ClipVersionEntry) => void;
}

export function VersionHistoryPanel({ versions, onRestore }: Props) {
  if (versions.length === 0) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <History className="h-3.5 w-3.5" /> No previous versions yet — edits are snapshotted automatically as you work.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {versions.map((v) => (
        <div key={v.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs">
          <div>
            <div className="font-medium">{v.label}</div>
            <div className="text-[11px] text-muted-foreground">
              {formatDuration(v.startSeconds)}–{formatDuration(v.endSeconds)} · {new Date(v.createdAt).toLocaleString()}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onRestore(v)}>
            <RotateCcw className="h-3 w-3" /> Restore
          </Button>
        </div>
      ))}
    </div>
  );
}
