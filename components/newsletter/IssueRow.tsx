import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { NewsletterIssue } from "@/lib/types";

export default function IssueRow({ issue }: { issue: NewsletterIssue }) {
  const label = issue.issue_number
    ? `No. ${String(issue.issue_number).padStart(2, "0")}`
    : "Issue";

  return (
    <Link
      href={`/newsletter/${issue.slug}`}
      className="group grid gap-3 border-b border-line py-8 md:grid-cols-12 md:items-baseline"
    >
      <p className="eyebrow md:col-span-2">{label}</p>
      <div className="md:col-span-8">
        <h3 className="text-2xl transition-colors group-hover:text-signal md:text-3xl">
          {issue.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-muted">{issue.excerpt}</p>
      </div>
      <p className="text-sm text-muted md:col-span-2 md:text-right">
        {formatDate(issue.issue_date ?? issue.created_at)}
      </p>
    </Link>
  );
}
