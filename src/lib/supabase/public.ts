import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Stateless public read client (no cookies) so public pages remain
 * eligible for Next.js static rendering & On-Demand ISR revalidation.
 */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}
