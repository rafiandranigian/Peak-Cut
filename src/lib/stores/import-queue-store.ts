"use client";

import { create } from "zustand";
import type { ImportJob, ImportStage } from "@/types/import";
import { detectPlatform } from "@/lib/import/platforms";

interface ImportQueueState {
  jobs: ImportJob[];
  enqueueUrl: (url: string) => Promise<void>;
  enqueueFiles: (files: File[]) => void;
  resumeJob: (jobId: string) => void;
  dismissJob: (jobId: string) => void;
  activeCount: () => number;
}

const IN_PROGRESS_STAGES: ImportStage[] = ["queued", "fetching_metadata", "downloading", "transcoding", "hashing"];

function advanceStage(stage: ImportStage): { stage: ImportStage; progressBump: number } {
  switch (stage) {
    case "queued":
      return { stage: "fetching_metadata", progressBump: 5 };
    case "fetching_metadata":
      return { stage: "downloading", progressBump: 10 };
    case "downloading":
      return { stage: "transcoding", progressBump: 25 };
    case "transcoding":
      return { stage: "hashing", progressBump: 20 };
    case "hashing":
      return { stage: "complete", progressBump: 15 };
    default:
      return { stage, progressBump: 0 };
  }
}

/**
 * Client-side simulation of the background import pipeline for the
 * interactive demo. In production, `enqueueUrl`/`enqueueFiles` call
 * POST /api/import/start (already wired — see src/app/api/import/start),
 * and this store instead polls GET /api/import/status on an interval per
 * job, which is real, DB-backed, and survives a full page reload (resume
 * support), unlike this in-memory simulation which only survives
 * client-side navigation within the same tab session.
 */
export const useImportQueueStore = create<ImportQueueState>((set, get) => {
  let ticking = false;

  function ensureTicker() {
    if (ticking) return;
    ticking = true;
    setInterval(() => {
      set((state) => {
        let changed = false;
        const jobs = state.jobs.map((job) => {
          if (!IN_PROGRESS_STAGES.includes(job.stage)) return job;
          changed = true;
          const { stage, progressBump } = advanceStage(job.stage);
          const progress = Math.min(100, job.progress + progressBump);
          return {
            ...job,
            stage,
            progress: stage === "complete" ? 100 : progress,
            durationSeconds: job.durationSeconds ?? Math.floor(200 + Math.random() * 2000),
            resolution: job.resolution ?? "1920x1080",
            fps: job.fps ?? 30,
            audioTrackCount: job.audioTrackCount ?? 1,
          };
        });
        return changed ? { jobs } : state;
      });
    }, 900);
  }

  return {
    jobs: [],

    activeCount: () => get().jobs.filter((j) => IN_PROGRESS_STAGES.includes(j.stage)).length,

    enqueueUrl: async (url: string) => {
      const platform = detectPlatform(url);
      const job: ImportJob = {
        id: crypto.randomUUID(),
        sourceUrl: url,
        platform: platform?.id ?? "direct_file",
        stage: "queued",
        progress: 0,
        title: url.split("/").pop() || url,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({ jobs: [job, ...state.jobs] }));
      ensureTicker();
    },

    enqueueFiles: (files: File[]) => {
      const newJobs: ImportJob[] = files.map((file) => ({
        id: crypto.randomUUID(),
        sourceUrl: URL.createObjectURL(file),
        platform: "direct_file",
        stage: "queued",
        progress: 0,
        title: file.name,
        fileSizeBytes: file.size,
        createdAt: new Date().toISOString(),
      }));
      set((state) => ({ jobs: [...newJobs, ...state.jobs] }));
      ensureTicker();
    },

    resumeJob: (jobId: string) => {
      set((state) => ({
        jobs: state.jobs.map((j) =>
          j.id === jobId ? { ...j, stage: "downloading", progress: Math.max(j.progress, 10), error: undefined } : j
        ),
      }));
      ensureTicker();
    },

    dismissJob: (jobId: string) => {
      set((state) => ({ jobs: state.jobs.filter((j) => j.id !== jobId) }));
    },
  };
});
