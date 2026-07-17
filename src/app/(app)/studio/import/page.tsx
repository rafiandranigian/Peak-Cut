"use client";

import { Topbar } from "@/components/layout/topbar";
import { GlassCard } from "@/components/ui/card";
import { PlatformGrid } from "@/components/import/platform-grid";
import { ImportUrlInput } from "@/components/import/import-url-input";
import { BulkUploadDropzone } from "@/components/import/bulk-upload-dropzone";
import { ImportQueue } from "@/components/import/import-queue";
import { useImportQueueStore } from "@/lib/stores/import-queue-store";
import { Sparkles } from "lucide-react";

export default function ImportCenterPage() {
  const jobs = useImportQueueStore((s) => s.jobs);
  const enqueueUrl = useImportQueueStore((s) => s.enqueueUrl);
  const enqueueFiles = useImportQueueStore((s) => s.enqueueFiles);
  const resumeJob = useImportQueueStore((s) => s.resumeJob);
  const dismissJob = useImportQueueStore((s) => s.dismissJob);

  return (
    <>
      <Topbar title="Import Center" />
      <main className="mx-auto max-w-4xl space-y-8 p-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">Import a video</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste a link or drop files — imports run in the background, so you can keep working
            in AI Studio while they finish. Interrupted imports resume automatically.
          </p>
        </div>

        <GlassCard className="p-6">
          <ImportUrlInput onImport={(url) => enqueueUrl(url)} />
        </GlassCard>

        <BulkUploadDropzone onFilesSelected={(files) => enqueueFiles(files)} />

        <ImportQueue jobs={jobs} onResume={resumeJob} onDismiss={dismissJob} />

        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Supported platforms
          </div>
          <PlatformGrid />
          <p className="mt-3 text-xs text-muted-foreground">
            "Full import" platforms bring in the actual video file directly. "Preview only" platforms
            show title/thumbnail instantly via their public preview APIs, but the file itself needs a
            connected account or a direct link, per that platform's terms of service.
          </p>
        </div>
      </main>
    </>
  );
}
