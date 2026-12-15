import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Returns the signed-in admin user, or null. Used by /api/admin/* routes. */
export async function getAdminUser() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  return user;
}
