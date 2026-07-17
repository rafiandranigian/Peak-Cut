"use client";

import { useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Users, Bell, Palette, ShieldAlert, User as UserIcon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const TABS = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "workspace", label: "Workspace & Team", icon: Users },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "danger", label: "Danger Zone", icon: ShieldAlert },
];

export default function SettingsPage() {
  const [tab, setTab] = useState("profile");
  const { theme, setTheme } = useTheme();

  return (
    <>
      <Topbar title="Settings" />
      <main className="flex gap-6 p-6">
        <aside className="w-56 shrink-0 space-y-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                tab === t.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-surface-2"
              )}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </aside>

        <div className="max-w-2xl flex-1 space-y-6">
          {tab === "profile" && (
            <Card className="p-6">
              <h2 className="mb-4 font-display font-semibold">Profile</h2>
              <div className="mb-6 flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-accent" />
                <Button variant="secondary" size="sm">Change avatar</Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" defaultValue="Jordan Reyes" />
                <Field label="Email" defaultValue="jordan@studio.co" type="email" />
              </div>
              <Button className="mt-6">Save changes</Button>
            </Card>
          )}

          {tab === "workspace" && (
            <Card className="p-6">
              <h2 className="mb-4 font-display font-semibold">Workspace & Team</h2>
              <Field label="Workspace name" defaultValue="Jordan's Workspace" />
              <div className="mt-6">
                <div className="mb-2 text-sm font-medium">Members</div>
                {["jordan@studio.co (Owner)", "alex@studio.co (Editor)"].map((m) => (
                  <div key={m} className="flex items-center justify-between border-b border-border py-2 text-sm">
                    {m}
                    <Button variant="ghost" size="sm">Remove</Button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" className="mt-3">Invite member</Button>
              </div>
            </Card>
          )}

          {tab === "notifications" && (
            <Card className="p-6">
              <h2 className="mb-4 font-display font-semibold">Notifications</h2>
              {["Clip render complete", "Weekly performance summary", "Billing & invoices", "Product updates"].map((n) => (
                <div key={n} className="flex items-center justify-between border-b border-border py-3 text-sm last:border-0">
                  {n}
                  <input type="checkbox" defaultChecked className="h-4 w-8 rounded-full" />
                </div>
              ))}
            </Card>
          )}

          {tab === "appearance" && (
            <Card className="p-6">
              <h2 className="mb-4 font-display font-semibold">Appearance</h2>
              <div className="flex gap-3">
                {(["light", "dark"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={cn(
                      "flex-1 rounded-xl border p-4 text-sm capitalize transition-colors",
                      theme === t ? "border-primary bg-primary/5" : "border-border hover:bg-surface-2"
                    )}
                  >
                    {t} mode
                  </button>
                ))}
              </div>
            </Card>
          )}

          {tab === "danger" && (
            <Card className="border-danger/30 p-6">
              <h2 className="mb-4 font-display font-semibold text-danger">Danger Zone</h2>
              <div className="flex items-center justify-between rounded-xl border border-danger/20 p-4">
                <div>
                  <div className="text-sm font-medium">Delete account</div>
                  <div className="text-xs text-muted-foreground">Permanently deletes all projects and clips.</div>
                </div>
                <Button variant="danger" size="sm">Delete account</Button>
              </div>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}

function Field({ label, defaultValue, type = "text" }: { label: string; defaultValue: string; type?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="h-10 w-full rounded-xl border border-border bg-surface-2/50 px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
      />
    </div>
  );
}
