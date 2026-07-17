"use client";

import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { TrendingUp, Video, Zap, Clock } from "lucide-react";

const CLIPS_OVER_TIME = [
  { day: "Mon", clips: 4 }, { day: "Tue", clips: 7 }, { day: "Wed", clips: 5 },
  { day: "Thu", clips: 9 }, { day: "Fri", clips: 12 }, { day: "Sat", clips: 6 }, { day: "Sun", clips: 8 },
];

const SCORE_DISTRIBUTION = [
  { range: "0-20", count: 1 }, { range: "20-40", count: 2 }, { range: "40-60", count: 6 },
  { range: "60-80", count: 14 }, { range: "80-100", count: 9 },
];

export default function AnalyticsPage() {
  return (
    <>
      <Topbar title="Analytics" />
      <main className="space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Video} label="Clips generated" value="146" trend="+18% this month" />
          <Stat icon={TrendingUp} label="Avg. virality score" value="76" trend="+4 pts" />
          <Stat icon={Zap} label="Credits used" value="612" trend="of 1,000" />
          <Stat icon={Clock} label="Avg. render time" value="42s" trend="-6s faster" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h3 className="mb-4 font-display font-semibold">Clips generated (7 days)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={CLIPS_OVER_TIME}>
                <defs>
                  <linearGradient id="clipsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(262 83% 58%)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(262 83% 58%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                <Area type="monotone" dataKey="clips" stroke="hsl(262 83% 58%)" fill="url(#clipsGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h3 className="mb-4 font-display font-semibold">Virality score distribution</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={SCORE_DISTRIBUTION}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                <Bar dataKey="count" fill="hsl(199 89% 58%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </main>
    </>
  );
}

function Stat({ icon: Icon, label, value, trend }: { icon: any; label: string; value: string; trend: string }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="font-display text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{trend}</div>
    </Card>
  );
}
