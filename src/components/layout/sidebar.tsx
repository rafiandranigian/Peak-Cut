"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useImportQueueStore } from "@/lib/stores/import-queue-store";
import {
  LayoutDashboard,
  Wand2,
  FolderOpen,
  LayoutTemplate,
  BarChart3,
  CreditCard,
  Settings,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Plus,
  Zap,
  UploadCloud,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/studio", label: "AI Studio", icon: Wand2 },
  { href: "/studio/import", label: "Import Center", icon: UploadCloud },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

const NAV_BOTTOM = [
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/help", label: "Help Center", icon: HelpCircle },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

export function Sidebar({ creditsRemaining = 20, creditsTotal = 20 }: { creditsRemaining?: number; creditsTotal?: number }) {
  const pathname = usePathname();
  const pct = Math.round((creditsRemaining / creditsTotal) * 100);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface/80 backdrop-blur-xl lg:flex">
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-display text-lg font-semibold">Peakcut</span>
      </div>

      <div className="px-4 pb-2">
        <Link href="/studio">
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-all hover:shadow-glow hover:brightness-110 active:scale-[0.98]">
            <Plus className="h-4 w-4" /> New Project
          </button>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2 scrollbar-thin">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {item.href === "/studio/import" && <ImportActiveBadge />}
            </Link>
          );
        })}

        <div className="my-3 h-px bg-border" />

        {NAV_BOTTOM.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-2xl border border-border bg-surface-2/50 p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <Zap className="h-3.5 w-3.5 text-primary" /> AI Credits
          </span>
          <span className="text-muted-foreground">
            {creditsRemaining}/{creditsTotal}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <Link href="/pricing">
          <button className="mt-3 w-full rounded-lg border border-border py-1.5 text-xs font-medium hover:bg-surface transition-colors">
            Upgrade plan
          </button>
        </Link>
      </div>
    </aside>
  );
}

function ImportActiveBadge() {
  const activeCount = useImportQueueStore((s) => s.activeCount());
  if (activeCount === 0) return null;
  return (
    <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
      {activeCount}
    </span>
  );
}
