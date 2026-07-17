import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Upload,
  Wand2,
  LayoutTemplate,
  Clock,
  HardDrive,
  Zap,
  TrendingUp,
  Play,
  MoreHorizontal,
} from "lucide-react";

const RECENT_PROJECTS = [
  { id: "1", title: "Podcast Ep. 42 — Growth Marketing", clips: 6, duration: "48:12", status: "ready", thumb: "from-violet-500 to-fuchsia-500" },
  { id: "2", title: "Twitch VOD — Ranked Grind", clips: 3, duration: "1:52:00", status: "processing", thumb: "from-sky-500 to-cyan-400" },
  { id: "3", title: "Keynote — Product Launch", clips: 9, duration: "22:40", status: "ready", thumb: "from-rose-500 to-orange-400" },
  { id: "4", title: "Interview — Sarah Chen", clips: 0, duration: "31:05", status: "uploading", thumb: "from-emerald-500 to-teal-400" },
];

const STATUS_STYLE: Record<string, "default" | "primary" | "success" | "warning"> = {
  ready: "success",
  processing: "primary",
  uploading: "warning",
};

const QUICK_ACTIONS = [
  { icon: Wand2, label: "New AI Clip", desc: "Upload & auto-generate", href: "/studio" },
  { icon: Upload, label: "Import Video", desc: "From URL or storage", href: "/studio?import=1" },
  { icon: LayoutTemplate, label: "Browse Templates", desc: "Caption & style presets", href: "/templates" },
];

export default function DashboardPage() {
  return (
    <>
      <Topbar title="Dashboard" />
      <main className="space-y-8 p-6">
        {/* Quick actions */}
        <div className="grid gap-4 sm:grid-cols-3">
          {QUICK_ACTIONS.map((a) => (
            <Link key={a.label} href={a.href}>
              <Card className="group cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-glow">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <a.icon className="h-5 w-5" />
                </div>
                <div className="font-display font-semibold">{a.label}</div>
                <div className="text-sm text-muted-foreground">{a.desc}</div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Usage stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Zap} label="AI Credits" value="14 / 20" sub="Resets in 12 days" accent="primary" />
          <StatCard icon={HardDrive} label="Storage Used" value="2.4 GB / 10 GB" sub="24% used" accent="accent" />
          <StatCard icon={Clock} label="Minutes Processed" value="186 min" sub="This month" accent="success" />
          <StatCard icon={TrendingUp} label="Avg. Virality Score" value="82/100" sub="+6 vs last month" accent="warning" />
        </div>

        {/* Recent projects */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent projects</h2>
            <Link href="/projects" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RECENT_PROJECTS.map((p) => (
              <Card key={p.id} className="group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-glow">
                <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${p.thumb}`}>
                  <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                    <Play className="h-4 w-4 text-white" fill="white" />
                  </button>
                  <Badge variant={STATUS_STYLE[p.status]} className="absolute left-2 top-2 capitalize">
                    {p.status}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-sm font-medium">{p.title}</h3>
                    <button className="shrink-0 text-muted-foreground hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{p.duration}</span>
                    <span>·</span>
                    <span>{p.clips} clips</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Subscription banner */}
        <Card className="flex flex-col items-start justify-between gap-4 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5 p-6 sm:flex-row sm:items-center">
          <div>
            <div className="font-display font-semibold">You're on the Free plan</div>
            <p className="text-sm text-muted-foreground">
              Upgrade to Pro for unlimited AI credits, 4K exports, and team workspaces.
            </p>
          </div>
          <Link href="/pricing">
            <Button>Upgrade to Pro</Button>
          </Link>
        </Card>
      </main>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  sub: string;
  accent: "primary" | "accent" | "success" | "warning";
}) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className={`h-4 w-4 text-${accent}`} />
      </div>
      <div className="font-display text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
    </Card>
  );
}
