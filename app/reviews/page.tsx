import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import { getReviews } from "@/lib/content";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "What collaborators, mentors, partners and communities say about working together.",
};

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <section className="container-x pb-8 pt-16 md:pt-24">
      <SectionHeading
        as="h1"
        eyebrow="Reviews"
        title="In their words."
        description="Short, honest notes from people I've worked with and led."
        className="mb-14"
      />

      {reviews.length === 0 ? (
        <p className="text-muted">Reviews are coming soon.</p>
      ) : (
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="border-t border-ink pt-6">
              <blockquote className="font-display text-2xl leading-snug">
                “{r.quote}”
              </blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="font-semibold">{r.author}</span>
                {r.role && <span className="text-muted"> · {r.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
