import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewsletterForm from "@/components/NewsletterForm";
import Prose from "@/components/newsletter/Prose";
import { getIssueBySlug, getIssues } from "@/lib/content";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const issue = await getIssueBySlug(slug);
  if (!issue) return { title: "Not found" };

  return {
    title: issue.title,
    description: issue.excerpt,
    openGraph: issue.cover_url ? { images: [issue.cover_url] } : undefined,
  };
}

export default async function IssuePage({ params }: Props) {
  const { slug } = await params;
  const [issue, all] = await Promise.all([getIssueBySlug(slug), getIssues()]);
  if (!issue) notFound();

  const index = all.findIndex((i) => i.id === issue.id);
  const newer = index > 0 ? all[index - 1] : null;
  const older = index < all.length - 1 ? all[index + 1] : null;

  const label = issue.issue_number
    ? `Issue ${String(issue.issue_number).padStart(2, "0")}`
    : "Newsletter";

  return (
    <article>
      <header className="container-x pb-12 pt-16 md:pt-24">
        <Link href="/newsletter" className="link-underline text-sm font-medium text-muted">
          ← All issues
        </Link>
        <p className="eyebrow mb-4 mt-10">
          {label} · {formatDate(issue.issue_date ?? issue.created_at)}
        </p>
        <h1 className="max-w-4xl text-h1">{issue.title}</h1>
        <p className="mt-6 max-w-2xl text-xl text-muted">{issue.excerpt}</p>
      </header>

      {issue.cover_url && (
        <div className="container-x">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-sage">
            <Image
              src={issue.cover_url}
              alt={issue.title}
              fill
              priority
              sizes="(min-width: 1320px) 1240px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      )}

      <section className="container-x mt-16">
        <div className="max-w-2xl">
          <Prose text={issue.body} />
        </div>
      </section>

      <section className="container-x mt-24">
        <div className="rounded-[2rem] bg-cream p-6 md:p-12">
          <p className="eyebrow mb-4">Enjoyed this?</p>
          <h2 className="mb-8 max-w-2xl text-h2">
            Get the next one in your inbox.
          </h2>
          <div className="max-w-3xl">
            <NewsletterForm />
          </div>
        </div>
      </section>

      {(newer || older) && (
        <nav className="container-x mt-16 grid gap-6 border-t border-ink pt-8 md:grid-cols-2">
          {older ? (
            <Link href={`/newsletter/${older.slug}`} className="group">
              <p className="eyebrow">← Older</p>
              <p className="mt-2 font-display text-2xl transition-colors group-hover:text-signal">
                {older.title}
              </p>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link href={`/newsletter/${newer.slug}`} className="group md:text-right">
              <p className="eyebrow">Newer →</p>
              <p className="mt-2 font-display text-2xl transition-colors group-hover:text-signal">
                {newer.title}
              </p>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
