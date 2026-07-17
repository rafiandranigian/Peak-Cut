"use client";

import { useState } from "react";
import { LandingNavbar } from "@/components/landing/navbar";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import Link from "next/link";

const PLANS = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    tagline: "Try it out",
    credits: "20 AI credits / month",
    features: ["3 clips per video", "720p exports", "Watermark included", "1 project folder"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Creator",
    monthly: 19,
    yearly: 15,
    tagline: "For solo creators",
    credits: "150 AI credits / month",
    features: ["6 clips per video", "1080p exports", "No watermark", "All caption styles", "Unlimited folders"],
    cta: "Start Creator",
    highlight: false,
  },
  {
    name: "Pro",
    monthly: 49,
    yearly: 39,
    tagline: "For power users",
    credits: "500 AI credits / month",
    features: ["10 clips per video", "4K exports", "Auto face tracking", "Priority rendering", "Analytics dashboard"],
    cta: "Start Pro",
    highlight: true,
  },
  {
    name: "Studio",
    monthly: 129,
    yearly: 99,
    tagline: "For teams",
    credits: "Unlimited AI credits",
    features: ["20 clips per video", "Team workspaces", "Brand kit templates", "Version history", "Priority support"],
    cta: "Start Studio",
    highlight: false,
  },
];

export default function PricingPage() {
  const [yearly, setYearly] = useState(true);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-50 blur-3xl" />
      <LandingNavbar />
      <main className="mx-auto max-w-6xl px-6 pb-32 pt-40">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            Simple pricing, <span className="text-gradient">serious output</span>
          </h1>
          <p className="mt-4 text-muted-foreground">
            Every plan includes AI highlight detection, auto captions, and smart reframing.
          </p>
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-border bg-surface-2/60 p-1">
            <button
              onClick={() => setYearly(false)}
              className={cn("rounded-full px-4 py-1.5 text-sm font-medium transition-colors", !yearly && "bg-primary text-primary-foreground")}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={cn("rounded-full px-4 py-1.5 text-sm font-medium transition-colors", yearly && "bg-primary text-primary-foreground")}
            >
              Yearly <span className="opacity-75">(save 20%)</span>
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <GlassCard
              key={plan.name}
              className={cn(
                "flex flex-col p-6",
                plan.highlight && "border-primary/40 shadow-glow ring-1 ring-primary/20"
              )}
            >
              {plan.highlight && (
                <span className="mb-3 w-fit rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-lg font-semibold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground">{plan.tagline}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-semibold">
                  ${yearly ? plan.yearly : plan.monthly}
                </span>
                <span className="text-sm text-muted-foreground">/mo</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{plan.credits}</p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="mt-6">
                <Button variant={plan.highlight ? "primary" : "secondary"} className="w-full">
                  {plan.cta}
                </Button>
              </Link>
            </GlassCard>
          ))}
        </div>
      </main>
    </div>
  );
}
