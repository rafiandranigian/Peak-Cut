import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-50 blur-3xl" />
      <Link
        href="/"
        className="absolute left-6 top-6 flex items-center gap-2 font-display text-lg font-semibold"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        Peakcut
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
