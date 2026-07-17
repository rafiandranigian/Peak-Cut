"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, Link2, Film, Sparkles } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

interface Props {
  onFileSelected: (file: File) => void;
  onUrlImport: (url: string) => void;
}

export function UploadStep({ onFileSelected, onUrlImport }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const [url, setUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <h1 className="font-display text-3xl font-semibold">AI Studio</h1>
        <p className="mt-2 text-muted-foreground">
          Upload a long-form video. Peakcut will find the best 30–60s moments and turn them into
          ready-to-post vertical clips.
        </p>
      </div>

      <GlassCard
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-4 border-2 border-dashed p-14 text-center transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-border"
        )}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <UploadCloud className="h-8 w-8" />
        </div>
        <div>
          <p className="font-medium">Drag & drop your video here</p>
          <p className="text-sm text-muted-foreground">MP4, MOV, or WebM — up to 4GB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
          }}
        />
        <Button onClick={() => inputRef.current?.click()}>
          <Film className="h-4 w-4" /> Choose a file
        </Button>
      </GlassCard>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        OR IMPORT FROM A LINK
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="YouTube, Twitch VOD, Google Drive, or direct file URL"
            className="h-11 w-full rounded-xl border border-border bg-surface-2/50 pl-10 pr-3 text-sm outline-none ring-primary/40 transition focus:ring-2"
          />
        </div>
        <Button variant="secondary" disabled={!url} onClick={() => onUrlImport(url)}>
          Import
        </Button>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        This will use ~1 AI credit per minute of source video, based on your current plan.
      </p>

      <p className="mt-3 text-center text-xs">
        <Link href="/studio/import" className="text-primary hover:underline">
          Open Import Center
        </Link>{" "}
        <span className="text-muted-foreground">for bulk imports, more platforms, and background import progress.</span>
      </p>
    </div>
  );
}
