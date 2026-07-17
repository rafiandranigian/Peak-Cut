"use client";

import { useEffect, useRef, useState } from "react";
import type { SaveState } from "@/components/studio/autosave-indicator";

/**
 * Watches `value` for changes and reports "saving" then "saved" after a
 * debounce window, calling `onSave` once the debounce settles. In
 * production `onSave` is a Supabase upsert (e.g. `clips`/`projects` row
 * update); here it's passed in so this hook stays storage-agnostic.
 */
export function useAutosave<T>(value: T, onSave: (value: T) => void | Promise<void>, debounceMs = 800) {
  const [state, setState] = useState<SaveState>("idle");
  const isFirstRun = useRef(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    setState("saving");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(async () => {
      await onSave(value);
      setState("saved");
    }, debounceMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return state;
}
