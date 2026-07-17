import type { ClipSelectionEvidence } from "@/types/studio";
import { formatDuration } from "@/lib/utils";
import { Quote } from "lucide-react";

export function WhyThisClip({ evidence }: { evidence: ClipSelectionEvidence[] }) {
  if (evidence.length === 0) {
    return <p className="text-xs text-muted-foreground">No detailed evidence recorded for this clip yet.</p>;
  }

  return (
    <div className="space-y-2">
      {evidence.map((e, i) => (
        <div key={i} className="rounded-lg border border-border bg-surface-2/40 p-2.5">
          <div className="flex items-start gap-2">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs font-medium italic">"{e.quote}"</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{e.reason}</p>
            </div>
            <span className="ml-auto shrink-0 rounded bg-surface px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {formatDuration(e.timestampSeconds)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
