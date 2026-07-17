import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Sparkles } from "lucide-react";

const TEMPLATES = [
  { name: "Bold Impact", desc: "Big uppercase captions with punchy color pops.", tier: "free", grad: "from-violet-600 to-fuchsia-500" },
  { name: "Clean Minimal", desc: "Subtle white captions, no distractions.", tier: "free", grad: "from-slate-600 to-slate-400" },
  { name: "Karaoke Yellow", desc: "Word-by-word highlight, high retention.", tier: "free", grad: "from-amber-500 to-yellow-300" },
  { name: "Podcast Split", desc: "Dual-speaker layout for interview clips.", tier: "pro", grad: "from-sky-600 to-cyan-400" },
  { name: "Gaming HUD", desc: "Kill-feed style captions for gameplay VODs.", tier: "pro", grad: "from-emerald-600 to-lime-400" },
  { name: "Brand Kit", desc: "Use your own fonts, colors, and logo watermark.", tier: "studio", grad: "from-rose-600 to-orange-400" },
];

const TIER_LABEL: Record<string, string> = { free: "Free", pro: "Pro", studio: "Studio" };

export default function TemplatesPage() {
  return (
    <>
      <Topbar title="Templates" />
      <main className="p-6">
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          Apply a style to every clip in a project with one click.
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <Card key={t.name} className="group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-glow">
              <div className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${t.grad}`}>
                <div className="rounded-lg bg-black/40 px-3 py-1 text-lg font-extrabold uppercase text-white backdrop-blur">
                  Preview Text
                </div>
                {t.tier !== "free" && (
                  <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs text-white backdrop-blur">
                    <Lock className="h-3 w-3" /> {TIER_LABEL[t.tier]}
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-semibold">{t.name}</h3>
                  <Badge variant={t.tier === "free" ? "success" : "primary"}>{TIER_LABEL[t.tier]}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                <Button variant="secondary" className="mt-4 w-full" size="sm">
                  Use template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}
