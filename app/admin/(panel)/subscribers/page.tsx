import SyncButton from "@/components/admin/SyncButton";
import { formatDate } from "@/lib/format";
import { isSequenzyConfigured } from "@/lib/sequenzy";
import { createClient } from "@/lib/supabase/server";
import type { NewsletterSubscriber } from "@/lib/types";

export default async function AdminSubscribersPage() {
  const db = await createClient();

  const [list, total, waiting] = await Promise.all([
    db
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    db.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
    db
      .from("newsletter_subscribers")
      .select("*", { count: "exact", head: true })
      .eq("synced", false),
  ]);

  const subscribers = (list.data ?? []) as NewsletterSubscriber[];
  const totalCount = total.count ?? 0;
  const waitingCount = waiting.count ?? 0;
  const configured = isSequenzyConfigured();

  return (
    <div>
      <h1 className="mb-8 text-h2">Subscribers</h1>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Subscribers", value: totalCount },
          { label: "Synced to Sequenzy", value: totalCount - waitingCount },
          { label: "Waiting to sync", value: waitingCount },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line p-5">
            <dd className="font-display text-4xl">{s.value}</dd>
            <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      {!configured && (
        <p className="mt-6 rounded-2xl bg-cream p-5 text-sm">
          Sequenzy isn&apos;t connected yet. Add <code>SEQUENZY_API_KEY</code>{" "}
          to the environment variables. Signups are still being saved here.
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-6">
        <SyncButton disabled={!configured || waitingCount === 0} />
        <a href="/api/admin/newsletter/export" className="link-underline text-sm font-medium">
          Export CSV
        </a>
        <a
          href="https://www.sequenzy.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline text-sm font-medium"
        >
          Open Sequenzy ↗
        </a>
      </div>

      <h2 className="mb-4 mt-14 text-3xl">Latest signups</h2>
      {subscribers.length === 0 ? (
        <p className="text-muted">No subscribers yet.</p>
      ) : (
        <ul className="border-t border-ink">
          {subscribers.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line py-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{s.email}</p>
                {s.first_name && (
                  <p className="text-sm text-muted">{s.first_name}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-cream px-3 py-1 uppercase tracking-wide">
                  {s.status === "pending" ? "Pending confirmation" : s.status}
                </span>
                <span
                  title={s.sync_error ?? undefined}
                  className={s.synced ? "text-muted" : "text-signal"}
                >
                  {s.synced ? "Synced" : s.sync_error ? "Sync failed" : "Not synced"}
                </span>
                <span className="text-muted">{formatDate(s.created_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
