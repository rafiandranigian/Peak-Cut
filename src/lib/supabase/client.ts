import { createBrowserClient } from "@supabase/ssr";

// Note: once you run `supabase gen types typescript --project-id <id> > src/types/database.ts`,
// pass that generated Database type here as a generic for fully typed queries.
// The hand-written src/types/database.ts is kept as a reference schema/shape only.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key"
  );
}
