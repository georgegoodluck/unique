import Link from "next/link";
import { formatDateTime, todayLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { AdminMessage } from "@/lib/types";

type Db = Awaited<ReturnType<typeof createClient>>;

const head = (db: Db, table: string) =>
  db.from(table).select("*", { count: "exact", head: true });

function Stat({
  label,
  value,
  href,
  alert = false,
}: {
  label: string;
  value: number;
  href: string;
  alert?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group bg-paper px-6 py-7 transition-colors hover:bg-cream/60 first:pl-0"
    >
      <p
        className={`font-display text-5xl font-light ${alert ? "text-signal" : ""}`}
      >
        {value}
      </p>
      <p className="mt-2 text-sm text-muted transition-colors group-hover:text-ink">
        {label}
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

  return (
    <div className="space-y-16">
      <header>
        <p className="eyebrow mb-3">{todayLabel()}</p>
        <h1 className="text-h2">Welcome back.</h1>
      </header>

      <section
        aria-label="Overview"
        className="grid grid-cols-2 gap-px border-y border-line bg-line lg:grid-cols-4"
      >
        <Stat
          label="Unread messages"
          value={n(unread)}
          href="/admin/messages"
          alert={n(unread) > 0}
        />
        <Stat label="Subscribers" value={n(subscribers)} href="/admin/subscribers" />
        <Stat label="Projects" value={n(projects)} href="/admin/projects" />
        <Stat label="Gallery photos" value={n(gallery)} href="/admin/gallery" />
      </section>

      {n(waiting) > 0 && (
        <Link
          href="/admin/subscribers"
          className="-mt-6 block border-l-2 border-signal pl-4 text-sm"
        >
          <span className="font-semibold">
            {n(waiting)} subscriber{n(waiting) === 1 ? "" : "s"} waiting to sync
            to Sequenzy.
          </span>{" "}
          <span className="text-muted">Open Subscribers to sync them →</span>
        </Link>
      )}

      <div className="grid gap-16 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-2xl">Recent messages</h2>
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
                        <span className="font-medium">{m.name}</span>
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

        <section className="lg:col-span-2">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-2xl">Getting started</h2>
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
  );
}
