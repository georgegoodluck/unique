import MessagesInbox from "@/components/admin/MessagesInbox";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { AdminMessage } from "@/lib/types";

export default async function AdminMessagesPage() {
  const db = await createClient();
  const { data, error } = await db
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  // Dates are formatted here, on the server, so they render identically everywhere
  const rows = ((data ?? []) as AdminMessage[]).map((m) => ({
    ...m,
    read: Boolean(m.read),
    dateLabel: formatDateTime(m.created_at),
  }));

  return (
    <div>
      <h1 className="mb-8 text-h2">Messages</h1>

      {error && (
        <p className="mb-6 rounded-2xl bg-cream p-5 text-sm">
          Couldn&apos;t load messages: {error.message}
        </p>
      )}

      <MessagesInbox messages={rows} />
    </div>
  );
}
