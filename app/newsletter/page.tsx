import type { Metadata } from "next";
import NewsletterForm from "@/components/NewsletterForm";
import IssueRow from "@/components/newsletter/IssueRow";
import { getIssues } from "@/lib/content";
import { newsletterConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Newsletter",
  description: newsletterConfig.promise,
};

const pillars = [
  {
    title: "Ideas",
    text: "What I'm building and thinking about, in plain language.",
  },
  {
    title: "Conversations",
    text: "Lessons from the people I talk to and learn from.",
  },
  {
    title: "Impact",
    text: "Evidence from the field: what worked, what didn't, what's next.",
  },
];

export default async function NewsletterPage() {
  const issues = await getIssues();

  return (
    <>
      <section className="container-x pb-16 pt-16 md:pt-24">
        <p className="eyebrow mb-6">{newsletterConfig.name}</p>
        <h1 className="max-w-4xl text-h1">
          Ideas, conversations and <em className="text-signal">impact</em>,
          straight to you.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          {newsletterConfig.promise}
        </p>

        <div className="mt-12 rounded-[2rem] bg-cream p-6 md:p-12">
          <div className="max-w-3xl">
            <NewsletterForm />
            <p className="mt-5 text-xs text-muted">
              No spam. Unsubscribe any time.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-10 border-t border-ink pt-10 md:grid-cols-3">
          {pillars.map((p, i) => (
            <div key={p.title}>
              <p className="text-xs font-semibold text-signal">0{i + 1}</p>
              <h2 className="mt-2 text-3xl">{p.title}</h2>
              <p className="mt-3 text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <p className="eyebrow mb-6">Past issues</p>
        {issues.length === 0 ? (
          <p className="border-t border-ink pt-8 text-muted">
            The first issue is on its way. Subscribe above so you don&apos;t
            miss it.
          </p>
        ) : (
          <div className="border-t border-ink">
            {issues.map((issue) => (
              <IssueRow key={issue.id} issue={issue} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
