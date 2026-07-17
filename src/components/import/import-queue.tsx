"use client";

import type { ImportJob } from "@/types/import";
import { PLATFORMS } from "@/lib/import/platforms";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDuration, cn } from "@/lib/utils";
import {
  Loader2,
  Check,
  AlertTriangle,
  RotateCw,
  Copy,
  Film,
  Gauge,
  AudioLines,
  Clock,
} from "lucide-react";

const STAGE_LABEL: Record<ImportJob["stage"], string> = {
  queued: "Queued",
  fetching_metadata: "Fetching metadata",
  downloading: "Downloading",
  transcoding: "Transcoding",
  hashing: "Checking for duplicates",
  complete: "Ready",
  duplicate: "Duplicate detected",
  failed: "Failed",
  needs_auth: "Connect account required",
};

interface Props {
  jobs: ImportJob[];
  onResume: (jobId: string) => void;
  onDismiss: (jobId: string) => void;
}

export function ImportQueue({ jobs, onResume, onDismiss }: Props) {
  if (jobs.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">Import queue</h3>
      {jobs.map((job) => {
        const platform = PLATFORMS.find((p) => p.id === job.platform);
        return (
          <Card key={job.id} className="flex items-center gap-4 p-3">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-2">
              {job.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={job.thumbnailUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Film className="h-5 w-5 text-muted-foreground" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{job.title ?? job.sourceUrl}</span>
                {platform && (
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-[9px] font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${platform.colorFrom}, ${platform.colorTo})` }}
                  >
                    {platform.label.slice(0, 1)}
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <StageIndicator job={job} />
                {job.durationSeconds && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatDuration(job.durationSeconds)}
                  </span>
                )}
                {job.resolution && (
                  <span className="flex items-center gap-1">
                    <Gauge className="h-3 w-3" /> {job.resolution}
                  </span>
                )}
                {job.audioTrackCount !== undefined && (
                  <span className="flex items-center gap-1">
                    <AudioLines className="h-3 w-3" /> {job.audioTrackCount} audio track{job.audioTrackCount === 1 ? "" : "s"}
                  </span>
                )}
                {job.fileSizeBytes && <span>{formatBytes(job.fileSizeBytes)}</span>}
              </div>

              {(job.stage === "downloading" || job.stage === "transcoding" || job.stage === "hashing") && (
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
              )}

              {job.stage === "duplicate" && (
                <div className="mt-1 flex items-center gap-1.5 text-xs text-warning">
                  <Copy className="h-3.5 w-3.5" /> This looks like a video you already imported.
                </div>
              )}

              {job.stage === "failed" && job.error && (
                <div className="mt-1 text-xs text-danger">{job.error}</div>
              )}
            </div>

            <div className="flex shrink-0 gap-1.5">
              {(job.stage === "failed" || job.stage === "needs_auth") && (
                <Button variant="outline" size="sm" onClick={() => onResume(job.id)}>
                  <RotateCw className="h-3.5 w-3.5" /> Resume
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => onDismiss(job.id)}>
                Dismiss
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function StageIndicator({ job }: { job: ImportJob }) {
  if (job.stage === "complete") {
    return (
      <span className="flex items-center gap-1 text-success">
        <Check className="h-3 w-3" /> {STAGE_LABEL[job.stage]}
      </span>
    );
  }
  if (job.stage === "failed" || job.stage === "duplicate") {
    return (
      <span className={cn("flex items-center gap-1", job.stage === "failed" ? "text-danger" : "text-warning")}>
        <AlertTriangle className="h-3 w-3" /> {STAGE_LABEL[job.stage]}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1">
      <Loader2 className="h-3 w-3 animate-spin" /> {STAGE_LABEL[job.stage]}
      {job.stage !== "queued" && job.stage !== "needs_auth" && ` · ${job.progress}%`}
    </span>
  );
}
