"use client";

import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Users, DollarSign, Video, Server, Search, MoreHorizontal } from "lucide-react";

const REVENUE = [
  { month: "Feb", mrr: 12400 }, { month: "Mar", mrr: 15800 }, { month: "Apr", mrr: 19200 },
  { month: "May", mrr: 24100 }, { month: "Jun", mrr: 29800 }, { month: "Jul", mrr: 36500 },
];

const USERS = [
  { name: "Jordan Reyes", email: "jordan@studio.co", plan: "Pro", status: "active", joined: "Jan 2026" },
  { name: "Alex Kim", email: "alex@creators.io", plan: "Studio", status: "active", joined: "Feb 2026" },
  { name: "Sam Patel", email: "sam@podnet.com", plan: "Free", status: "trial", joined: "Jul 2026" },
  { name: "Riley Chen", email: "riley@growthlab.co", plan: "Creator", status: "active", joined: "May 2026" },
  { name: "Morgan Lee", email: "morgan@vidwork.io", plan: "Pro", status: "past_due", joined: "Mar 2026" },
];

const STATUS_STYLE: Record<string, "success" | "warning" | "danger"> = {
  active: "success",
  trial: "warning",
  past_due: "danger",
};

const SERVICES = [
  { name: "Render workers (FFmpeg/Remotion)", status: "operational", latency: "1.2s avg" },
  { name: "Transcription queue", status: "operational", latency: "820ms avg" },
  { name: "R2 storage", status: "operational", latency: "98ms avg" },
  { name: "Stripe webhooks", status: "operational", latency: "310ms avg" },
];

export default function AdminPage() {
  return (
    <>
      <Topbar title="Admin Dashboard" />
      <main className="space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Users} label="Total users" value="8,412" trend="+312 this week" />
          <Stat icon={DollarSign} label="MRR" value="$36,500" trend="+22.6% MoM" />
          <Stat icon={Video} label="Clips rendered today" value="1,904" trend="+8% vs yesterday" />
          <Stat icon={Server} label="Render queue depth" value="14" trend="Avg wait 38s" />
        </div>

        <Card className="p-5">
          <h3 className="mb-4 font-display font-semibold">Monthly recurring revenue</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={REVENUE}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip contentStyle={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
              <Line type="monotone" dataKey="mrr" stroke="hsl(262 83% 58%)" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display font-semibold">Users</h3>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  placeholder="Search users..."
                  className="h-9 w-56 rounded-xl border border-border bg-surface-2/60 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Plan</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Joined</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {USERS.map((u) => (
                  <tr key={u.email} className="border-t border-border">
                    <td className="py-3">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </td>
                    <td className="py-3">{u.plan}</td>
                    <td className="py-3">
                      <Badge variant={STATUS_STYLE[u.status]} className="capitalize">
                        {u.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground">{u.joined}</td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card className="p-5">
            <h3 className="mb-4 font-display font-semibold">System health</h3>
            <div className="space-y-3">
              {SERVICES.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.latency}</div>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" /> Operational
                  </span>
                </div>
              ))}
            </div>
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
