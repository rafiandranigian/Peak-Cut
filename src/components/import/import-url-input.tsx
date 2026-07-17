"use client";

import { useMemo, useState } from "react";
import { detectPlatform } from "@/lib/import/platforms";
import { Button } from "@/components/ui/button";
import { Link2, ArrowRight, AlertCircle } from "lucide-react";

interface Props {
  onImport: (url: string) => void;
  loading?: boolean;
}

export function ImportUrlInput({ onImport, loading }: Props) {
  const [url, setUrl] = useState("");
  const platform = useMemo(() => (url.trim() ? detectPlatform(url.trim()) : null), [url]);
  const showUnknown = url.trim().length > 8 && !platform;

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube, Twitch, TikTok, Drive, direct MP4 link..."
            className="h-11 w-full rounded-xl border border-border bg-surface-2/50 pl-10 pr-3 text-sm outline-none ring-primary/40 transition focus:ring-2"
          />
        </div>
        <Button
          disabled={!platform || loading}
          loading={loading}
          onClick={() => {
            onImport(url.trim());
            setUrl("");
          }}
        >
          Import <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {platform && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          <span
            className="flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white"
            style={{ background: `linear-gradient(135deg, ${platform.colorFrom}, ${platform.colorTo})` }}
          >
            {platform.label.slice(0, 1)}
          </span>
          <span className="font-medium">{platform.label}</span>
          <span className="text-muted-foreground">detected · {platform.note}</span>
        </div>
      )}

      {showUnknown && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-warning">
          <AlertCircle className="h-3.5 w-3.5" /> Unrecognized URL — try a direct MP4/MOV/WEBM or M3U8 link.
        </div>
      )}
    </div>
  );
}
