"use client";

import { useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Search,
  Wand2,
  CreditCard,
  Users,
  Shield,
  MessageCircle,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { icon: Wand2, label: "Getting started", count: 8 },
  { icon: CreditCard, label: "Billing & plans", count: 6 },
  { icon: Users, label: "Teams & workspaces", count: 4 },
  { icon: Shield, label: "Privacy & security", count: 5 },
];

const FAQS = [
  {
    q: "How does AI highlight detection decide which moments to clip?",
    a: "Peakcut transcribes your video, then scores every candidate 30-60 second window for hook strength, emotional peaks, and whether it makes sense without earlier context. The highest-scoring, non-overlapping windows become your clips.",
  },
  {
    q: "How many AI credits does a video cost?",
    a: "Roughly 1 credit per minute of source video for highlight detection. Re-rendering a clip with a new caption style or crop doesn't cost additional credits.",
  },
  {
    q: "Can I use my own captions instead of AI-generated ones?",
    a: "Yes — open any clip in the editor panel and you can edit the caption text, style, and timing directly before exporting.",
  },
  {
    q: "What video formats and lengths are supported?",
    a: "MP4, MOV, and WebM up to 4GB per upload. Source videos can be up to 4 hours long on Pro and Studio plans.",
  },
  {
    q: "How do I invite teammates to my workspace?",
    a: "Go to Settings → Workspace & Team and click Invite member. Team seats are available on the Studio plan.",
  },
];

export default function HelpPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <Topbar title="Help Center" />
      <main className="p-6">
        <Card className="mb-8 flex flex-col items-center gap-4 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5 p-10 text-center">
          <h1 className="font-display text-2xl font-semibold">How can we help?</h1>
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Search articles, guides, FAQs..."
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </Card>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Card key={c.label} className="cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-glow">
              <c.icon className="mb-3 h-5 w-5 text-primary" />
              <div className="font-medium">{c.label}</div>
              <div className="text-xs text-muted-foreground">{c.count} articles</div>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="divide-y divide-border p-2">
            {FAQS.map((f, i) => (
              <div key={f.q} className="p-4">
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="flex w-full items-center justify-between text-left text-sm font-medium"
                >
                  {f.q}
                  <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", openIndex === i && "rotate-180")} />
                </button>
                {openIndex === i && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                )}
              </div>
            ))}
          </Card>

          <Card className="flex flex-col items-start gap-3 p-6">
            <MessageCircle className="h-6 w-6 text-primary" />
            <div className="font-display font-semibold">Still need help?</div>
            <p className="text-sm text-muted-foreground">
              Our support team typically replies within a few hours.
            </p>
            <Button className="w-full">Contact support</Button>
          </Card>
        </div>
      </main>
    </>
  );
}
