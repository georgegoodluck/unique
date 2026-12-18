import Link from "next/link";
import { formatDateTime, todayLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { AdminMessage } from "@/lib/types";

type Db = Awaited<ReturnType<typeof createClient>>;

const head = (db: Db, table: string) =>
  db.from(table).select("*", { count: "exact", head: true });

function StatCard({
  label,
  value,
  href,
  hint,
  accent = false,
}: {
  label: string;
  value: number;
  href: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-2xl border p-5 transition-colors ${
        accent
          ? "border-signal bg-signal/10 hover:bg-signal/15"
          : "border-line hover:border-ink"
      }`}
    >
      <p className="font-display text-5xl">{value}</p>
      <p className="mt-2 text-sm font-medium">{label}</p>
      <p className="mt-1 text-xs text-muted transition-colors group-hover:text-ink">
        {hint} →
      </p>
    </Link>
  );
}

export default async function AdminDashboard() {
  const db = await createClient();

  const [
    unread,
    subscribers,
    waiting,
    projects,
    gallery,
    stats,
    reviews,
    documents,
    speaking,
    recognitions,
    recent,
  ] = await Promise.all([
    head(db, "messages").eq("read", false),
    head(db, "newsletter_subscribers"),
    head(db, "newsletter_subscribers").eq("synced", false),
    head(db, "projects"),
    head(db, "gallery_items"),
    head(db, "stats").eq("published", true),
    head(db, "reviews").eq("published", true),
    head(db, "documents").eq("published", true),
    head(db, "speaking").eq("published", true),
    head(db, "recognitions").eq("published", true),
    db
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const n = (r: { count: number | null }) => r.count ?? 0;
  const messages = (recent.data ?? []) as AdminMessage[];

  const checklist = [
    { label: "Publish your real impact numbers", done: n(stats) > 0, href: "/admin/stats" },
    { label: "Add testimonials", done: n(reviews) > 0, href: "/admin/reviews" },
    { label: "Upload your CV and profile", done: n(documents) >= 2, href: "/admin/documents" },
    { label: "Add photos to the gallery", done: n(gallery) > 0, href: "/admin/gallery" },
    { label: "List a speaking engagement", done: n(speaking) > 0, href: "/admin/speaking" },
    { label: "Add a recognition or press mention", done: n(recognitions) > 0, href: "/admin/recognitions" },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  const quickActions = [
    { label: "Add a project", href: "/admin/projects" },
    { label: "Upload photos", href: "/admin/gallery" },
    { label: "Write a newsletter issue", href: "/admin/newsletter/new" },
  ];

  return (
    <div className="space-y-12">
      <header>
        <p className="eyebrow mb-2">{todayLabel()}</p>
        <h1 className="text-h1">Welcome back.</h1>
      </header>

      <section
        aria-label="Overview"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <StatCard
          label="Unread messages"
          value={n(unread)}
          href="/admin/messages"
          hint="Open inbox"
          accent={n(unread) > 0}
        />
        <StatCard
          label="Newsletter subscribers"
          value={n(subscribers)}
          href="/admin/subscribers"
          hint="View list"
        />
        <StatCard
          label="Projects"
          value={n(projects)}
          href="/admin/projects"
          hint="Manage"
        />
        <StatCard
          label="Gallery photos"
          value={n(gallery)}
          href="/admin/gallery"
          hint="Manage"
        />
      </section>

      {n(waiting) > 0 && (
        <Link
          href="/admin/subscribers"
          className="block rounded-2xl bg-cream p-5 text-sm transition-colors hover:bg-sage/40"
        >
          <span className="font-semibold">
            {n(waiting)} subscriber{n(waiting) === 1 ? "" : "s"} waiting to sync
            to Sequenzy.
          </span>{" "}
          Open Subscribers to sync them →
        </Link>
      )}

      <div className="grid gap-12 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-3xl">Recent messages</h2>
            <Link href="/admin/messages" className="link-underline text-sm font-medium">
              View all
            </Link>
          </div>

          {messages.length === 0 ? (
            <p className="border-t border-ink pt-6 text-muted">
              No messages yet. They&apos;ll appear here when someone uses the
              contact or speaking form.
            </p>
          ) : (
            <ul className="border-t border-ink">
              {messages.map((m) => (
                <li key={m.id} className="border-b border-line">
                  <Link
                    href="/admin/messages"
                    className="flex items-start gap-3 py-4 transition-colors hover:text-signal"
                  >
                    <span
                      aria-label={m.read ? "Read" : "Unread"}
                      className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                        m.read ? "bg-line" : "bg-signal"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="font-semibold">{m.name}</span>
                        <span className="text-xs text-muted">
                          {formatDateTime(m.created_at)}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted">
                        {m.subject || m.message}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-10 lg:col-span-2">
          <section>
            <h2 className="mb-5 text-3xl">Quick actions</h2>
            <div className="flex flex-wrap gap-3">
              {quickActions.map((a) => (
                <Link key={a.href} href={a.href} className="btn-ghost !py-2.5">
                  {a.label}
                </Link>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-baseline justify-between">
              <h2 className="text-3xl">Getting started</h2>
              <p className="text-sm text-muted">
                {doneCount} of {checklist.length}
              </p>
            </div>
            <ul className="border-t border-ink">
              {checklist.map((item) => (
                <li key={item.label} className="border-b border-line">
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 py-3.5 text-sm transition-colors hover:text-signal"
                  >
                    <span
                      aria-hidden
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${
                        item.done
                          ? "border-signal bg-signal text-paper"
                          : "border-line"
                      }`}
                    >
                      {item.done ? "✓" : ""}
                    </span>
                    <span className={item.done ? "text-muted line-through" : ""}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
