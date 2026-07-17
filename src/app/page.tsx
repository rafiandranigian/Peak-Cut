import { LandingNavbar } from "@/components/landing/navbar";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/card";
import Link from "next/link";
import {
  Scissors,
  Captions,
  Wand2,
  TrendingUp,
  Layers,
  Zap,
  ArrowRight,
  Play,
} from "lucide-react";

const FEATURES = [
  {
    icon: Scissors,
    title: "AI Highlight Detection",
    desc: "Drop in a 20-minute podcast or stream and Peakcut finds the moments people actually stop scrolling for.",
  },
  {
    icon: Captions,
    title: "Auto Captions & Reframing",
    desc: "Word-level animated captions and smart 9:16 reframing that keeps faces centered, automatically.",
  },
  {
    icon: Wand2,
    title: "One-Click Style Presets",
    desc: "Bold, MrBeast-style captions, clean minimal, or your own brand kit — apply to every clip instantly.",
  },
  {
    icon: Layers,
    title: "Batch Export",
    desc: "Generate a dozen ready-to-post clips from one upload, each scored for virality potential.",
  },
  {
    icon: TrendingUp,
    title: "Virality Scoring",
    desc: "Every detected moment is ranked by hook strength, pacing, and emotional peaks — post the winners first.",
  },
  {
    icon: Zap,
    title: "Fast Cloud Rendering",
    desc: "Renders happen in the cloud on Remotion + FFmpeg pipelines — no timeline lag, no local horsepower needed.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-60 blur-3xl" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

      <LandingNavbar />

      {/* Hero */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-44 text-center">
        <div className="mb-6 inline-flex animate-fade-up items-center gap-2 rounded-full border border-border bg-surface-2/60 px-4 py-1.5 text-xs font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-glow" />
          New: Virality scoring for every clip
        </div>
        <h1 className="animate-fade-up font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl [animation-delay:80ms]">
          Long videos in.
          <br />
          <span className="text-gradient">Viral shorts out.</span>
        </h1>
        <p className="mt-6 max-w-xl animate-fade-up text-lg text-muted-foreground [animation-delay:160ms]">
          Peakcut uses AI to find the best 30–60 second moments in your long-form video and
          turns them into caption-ready, perfectly reframed clips for TikTok, Reels, and Shorts.
        </p>
        <div className="mt-10 flex animate-fade-up flex-col gap-3 sm:flex-row [animation-delay:240ms]">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Start clipping for free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button size="lg" variant="glass" className="gap-2">
            <Play className="h-4 w-4" /> Watch demo
          </Button>
        </div>
        <p className="mt-4 animate-fade-up text-xs text-muted-foreground [animation-delay:300ms]">
          No credit card required · 20 free AI credits
        </p>

        {/* Product preview */}
        <div className="relative mt-20 w-full animate-fade-up [animation-delay:360ms]">
          <GlassCard className="mx-auto flex max-w-4xl gap-4 p-4">
            <div className="hidden w-56 shrink-0 flex-col gap-2 sm:flex">
              {["Podcast_Ep42.mp4", "3 highlights found", "Rendering clip 2/3"].map((t, i) => (
                <div key={t} className="rounded-xl border border-border bg-surface-2/60 p-3 text-left text-xs">
                  <div className="mb-1 text-muted-foreground">{i === 0 ? "Source" : i === 1 ? "AI Studio" : "Status"}</div>
                  <div className="font-medium">{t}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-1 items-center justify-center gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-[9/16] w-28 animate-float rounded-xl border border-white/10 bg-gradient-to-b from-surface-2 to-surface shadow-glass sm:w-32"
                  style={{ animationDelay: `${n * 0.4}s` }}
                >
                  <div className="flex h-full flex-col justify-between p-2">
                    <div className="h-1.5 w-8 rounded-full bg-primary/60" />
                    <div className="space-y-1">
                      <div className="h-2 w-full rounded bg-white/20" />
                      <div className="h-2 w-2/3 rounded bg-white/10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Logos strip */}
      <section className="border-y border-border bg-surface-2/30 py-6">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">
          Built for creators, podcasters, and media teams
        </p>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-28">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Everything you need to go from raw footage to posted clip
          </h2>
          <p className="mt-4 text-muted-foreground">
            One upload. A full batch of platform-ready shorts, scored and captioned.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-border bg-surface p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-glow"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 pb-32">
        <GlassCard className="flex flex-col items-center gap-6 p-12 text-center">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Your next viral clip is already in your camera roll
          </h2>
          <p className="max-w-md text-muted-foreground">
            Upload a long-form video and let Peakcut find what's worth posting.
          </p>
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Get started free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </GlassCard>
      </section>

      <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Peakcut. All rights reserved.
      </footer>
    </div>
  );
}
