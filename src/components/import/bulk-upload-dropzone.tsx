"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud, Files } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onFilesSelected: (files: File[]) => void;
}

export function BulkUploadDropzone({ onFilesSelected }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("video/"));
      if (files.length > 0) onFilesSelected(files);
    },
    [onFilesSelected]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
        dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Files className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-medium">Drop multiple video files to bulk import</p>
        <p className="text-xs text-muted-foreground">Each file becomes its own project — keep working while they import</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) onFilesSelected(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
