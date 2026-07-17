"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CLIP_SORT_OPTIONS, type ClipSortOption } from "@/types/studio";
import { ListFilter, Check } from "lucide-react";

interface Props {
  value: ClipSortOption;
  onChange: (value: ClipSortOption) => void;
}

export function SortMenu({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const activeLabel = CLIP_SORT_OPTIONS.find((o) => o.value === value)?.label ?? "Sort";

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
        <ListFilter className="h-4 w-4" /> {activeLabel}
      </Button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1.5 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-glass">
          {CLIP_SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-surface-2",
                value === opt.value && "text-primary"
              )}
            >
              {opt.label}
              {value === opt.value && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
