import MailTestButton from "@/components/admin/MailTestButton";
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

  const undelivered = rows.filter((m) => m.notified === false);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-h2">Messages</h1>
        <MailTestButton />
      </div>

      {error && (
        <p className="mb-6 rounded-2xl bg-cream p-5 text-sm">
          Couldn&apos;t load messages: {error.message}
        </p>
      )}

      {undelivered.length > 0 && (
        <div className="mb-8 rounded-2xl bg-cream p-5 text-sm">
          <p className="font-semibold">
            {undelivered.length} message{undelivered.length === 1 ? "" : "s"}{" "}
            didn&apos;t send an email alert.
          </p>
          <p className="mt-1 text-muted">
            Nothing is lost, they&apos;re all here. Latest error:{" "}
            {undelivered[0].notify_error ?? "unknown"}
          </p>
        </div>
      )}

      <MessagesInbox messages={rows} />
    </div>
  );
}
