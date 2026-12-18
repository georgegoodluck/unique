import { createClient } from "@supabase/supabase-js";

/**
 * Anonymous, cookie-free client for public pages. Because it never touches
 * cookies, pages can be cached instead of rendered on every request.
 * Reads are cached for 5 minutes at most; admin edits refresh the site
 * instantly through /api/admin/revalidate.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 300 } } as RequestInit),
      },
    },
  );
}
