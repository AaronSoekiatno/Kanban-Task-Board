import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Browser-only client: uses the public anon key; RLS enforces access.
 * Never use the service role key or any `VITE_*` variable for it (that would ship to the bundle).
 */

function readPublicEnv(): { url: string; anonKey: string } {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (typeof url !== "string" || typeof anonKey !== "string") {
    console.warn(
      "[supabase] Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the project root .env (see .env.example)."
    );
    return { url: "", anonKey: "" };
  }

  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();

  if (!trimmedUrl || !trimmedKey) {
    console.warn("[supabase] VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be non-empty.");
  }

  return { url: trimmedUrl, anonKey: trimmedKey };
}

const { url, anonKey } = readPublicEnv();

export const supabase: SupabaseClient<Database> = createClient<Database>(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type TypedSupabaseClient = SupabaseClient<Database>;
