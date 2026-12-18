import Link from "next/link";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { NewsletterIssue } from "@/lib/types";

export default async function AdminNewsletterPage() {
  const db = await createClient();
  const [issues, subscribers] = await Promise.all([
    db.from("newsletter_issues").select("*").order("created_at", { ascending: false }),
    db.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
  ]);

  const rows = (issues.data ?? []) as NewsletterIssue[];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2">Newsletter</h1>
          <p className="mt-2 text-sm text-muted">
            {subscribers.count ?? 0} subscriber{subscribers.count === 1 ? "" : "s"} ·{" "}
            <Link href="/admin/subscribers" className="link-underline">
              Manage
            </Link>
          </p>
        </div>
        <Link href="/admin/newsletter/new" className="btn-primary">
          Write a new issue
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-cream p-8">
          <p className="font-display text-2xl">Write your first issue.</p>
          <ol className="mt-4 list-inside list-decimal space-y-1 text-sm text-muted">
            <li>Write it here, with a live preview of the page and the email.</li>
            <li>Send yourself a test.</li>
            <li>Send it to your subscribers when it feels right.</li>
          </ol>
        </div>
      ) : (
        <ul className="border-t border-ink">
          {rows.map((issue) => (
            <li key={issue.id} className="border-b border-line">
              <Link
                href={`/admin/newsletter/${issue.id}`}
                className="flex flex-wrap items-center justify-between gap-3 py-5 transition-colors hover:text-signal"
              >
                <span className="min-w-0">
                  <span className="block truncate font-display text-xl">
                    {issue.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    {issue.issue_number ? `No. ${issue.issue_number} · ` : ""}
                    {formatDate(issue.issue_date ?? issue.created_at)}
                  </span>
                </span>
                <span className="flex gap-2 text-xs">
                  {issue.sent_at ? (
                    <span className="rounded-full bg-sage px-3 py-1 font-semibold">
                      Sent {formatDate(issue.sent_at)}
                    </span>
                  ) : (
                    <span className="rounded-full bg-cream px-3 py-1 font-semibold">
                      Draft
                    </span>
                  )}
                  {issue.published && (
                    <span className="rounded-full border border-line px-3 py-1">
                      On website
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
