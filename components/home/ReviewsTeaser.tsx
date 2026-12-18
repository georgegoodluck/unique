import Link from "next/link";
import type { Review } from "@/lib/types";

export default function ReviewsTeaser({ reviews }: { reviews: Review[] }) {
  const [feature] = reviews;
  if (!feature) return null;

  return (
    <section className="container-x py-24 md:py-36">
      <figure className="reveal mx-auto max-w-4xl">
        <blockquote className="font-display text-3xl font-light leading-[1.2] tracking-[-0.02em] md:text-4xl">
          “{feature.quote}”
        </blockquote>
        <figcaption className="mt-8 text-sm">
          <span className="font-medium">{feature.author}</span>
          {feature.role && <span className="text-muted"> · {feature.role}</span>}
        </figcaption>

        {reviews.length > 1 && (
          <Link
            href="/about#reviews"
            className="link-underline mt-8 inline-block text-sm font-medium"
          >
            More voices →
          </Link>
        )}
      </figure>
    </section>
  );
}
