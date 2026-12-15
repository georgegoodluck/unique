import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { addSubscriber, isSequenzyConfigured } from "@/lib/sequenzy";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 30;

const BATCH = 25; // stays well inside Sequenzy's per-minute rate limit

export async function POST() {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!isSequenzyConfigured()) {
    return NextResponse.json(
      { error: "SEQUENZY_API_KEY is not set." },
      { status: 400 },
    );
  }

  const db = createAdminClient();
  const { data, error } = await db
    .from("newsletter_subscribers")
    .select("id, email, first_name")
    .eq("synced", false)
    .neq("status", "unsubscribed")
    .order("created_at", { ascending: true })
    .limit(BATCH);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let synced = 0;
  let failed = 0;

  for (const row of data ?? []) {
    const result = await addSubscriber({
      email: row.email,
      firstName: row.first_name ?? undefined,
    });

    if (result.ok) {
      synced++;
      await db
        .from("newsletter_subscribers")
        .update({
          synced: true,
          sync_error: null,
          status: result.pendingConfirmation ? "pending" : "subscribed",
        })
        .eq("id", row.id);
    } else {
      failed++;
      await db
        .from("newsletter_subscribers")
        .update({ sync_error: result.error.slice(0, 300) })
        .eq("id", row.id);
    }
  }

  const { count } = await db
    .from("newsletter_subscribers")
    .select("*", { count: "exact", head: true })
    .eq("synced", false)
    .neq("status", "unsubscribed");

  return NextResponse.json({ synced, failed, remaining: count ?? 0 });
}
