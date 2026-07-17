import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditCard, Download, Zap, HardDrive } from "lucide-react";

const INVOICES = [
  { id: "INV-0042", date: "Jul 1, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-0031", date: "Jun 1, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-0022", date: "May 1, 2026", amount: "$49.00", status: "Paid" },
];

export default function BillingPage() {
  return (
    <>
      <Topbar title="Billing" />
      <main className="grid gap-6 p-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Current plan</div>
                <div className="mt-1 font-display text-2xl font-semibold">Pro — $49/mo</div>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Renews on August 1, 2026</p>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary">Change plan</Button>
              <Button variant="outline">Cancel subscription</Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex items-center gap-2 font-medium">
              <CreditCard className="h-4 w-4" /> Payment method
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-12 items-center justify-center rounded bg-surface-2 text-xs font-bold">
                  VISA
                </div>
                <div>
                  <div className="text-sm font-medium">•••• •••• •••• 4242</div>
                  <div className="text-xs text-muted-foreground">Expires 08/28</div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Update
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4 font-medium">Invoice history</div>
            <div className="divide-y divide-border">
              {INVOICES.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-medium">{inv.id}</div>
                    <div className="text-xs text-muted-foreground">{inv.date}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">{inv.amount}</span>
                    <Badge variant="success">{inv.status}</Badge>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4 text-primary" /> AI Credits
            </div>
            <div className="font-display text-2xl font-semibold">340 / 500</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-primary to-accent" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Resets Aug 1, 2026</p>
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <HardDrive className="h-4 w-4 text-accent" /> Storage
            </div>
            <div className="font-display text-2xl font-semibold">42 GB / 100 GB</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="h-full w-[42%] rounded-full bg-gradient-to-r from-accent to-primary" />
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
