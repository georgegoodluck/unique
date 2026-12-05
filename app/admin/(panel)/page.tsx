import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";

const tables = [
  { key: "projects", label: "Projects" },
  { key: "gallery_items", label: "Gallery photos" },
  { key: "speaking", label: "Speaking" },
  { key: "events", label: "Events" },
  { key: "reviews", label: "Reviews" },
  { key: "newsletter_subscribers", label: "Subscribers" },
] as const;

export default async function AdminDashboard() {
  const db = await createClient();

  const [counts, messages] = await Promise.all([
    Promise.all(
      tables.map(async (t) => {
        const { count } = await db
          .from(t.key)
          .select("*", { count: "exact", head: true });
        return { ...t, count: count ?? 0 };
      }),
    ),
    db
      .from("messages")
      .select("id, kind, name, email, subject, message, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <div className="space-y-14">
      <section>
        <h1 className="mb-8 text-h2">Dashboard</h1>
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {counts.map((c) => (
            <div key={c.key} className="rounded-2xl border border-line p-5">
              <dd className="font-display text-4xl">{c.count}</dd>
              <dt className="mt-1 text-sm text-muted">{c.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="mb-6 text-3xl">Recent messages</h2>
        {!messages.data || messages.data.length === 0 ? (
          <p className="text-muted">No messages yet.</p>
        ) : (
          <ul className="border-t border-ink">
            {messages.data.map((m) => (
              <li key={m.id} className="border-b border-line py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    {m.name}{" "}
                    <a
                      href={`mailto:${m.email}`}
                      className="font-normal text-muted underline"
                    >
                      {m.email}
                    </a>
                  </p>
                  <p className="text-xs text-muted">
                    <span className="mr-2 rounded-full bg-cream px-2 py-0.5 uppercase tracking-wide">
                      {m.kind}
                    </span>
                    {formatDate(m.created_at)}
                  </p>
                </div>
                {m.subject && <p className="mt-1 text-sm">{m.subject}</p>}
                <p className="mt-2 whitespace-pre-wrap text-muted">
                  {m.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
