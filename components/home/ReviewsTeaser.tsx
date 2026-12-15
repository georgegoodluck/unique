import Link from "next/link";
import { stagger } from "@/lib/style";
import type { Review } from "@/lib/types";

export default function ReviewsTeaser({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="container-x py-24 md:py-32">
      <p className="eyebrow mb-10">What people say</p>

      <div className="grid gap-12 md:grid-cols-3">
        {reviews.slice(0, 3).map((r, i) => (
          <figure
            key={r.id}
            className="reveal border-t border-ink pt-6"
            style={stagger(i)}
          >
            <span
              aria-hidden
              className="block font-display text-6xl leading-none text-signal"
            >
              “
            </span>
            <blockquote className="-mt-2 font-display text-2xl leading-snug">
              {r.quote}
            </blockquote>
            <figcaption className="mt-5 text-sm">
              <span className="font-semibold">{r.author}</span>
              {r.role && <span className="text-muted"> · {r.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>

      <Link
        href="/reviews"
        className="link-underline mt-12 inline-block text-sm font-medium"
      >
        More voices →
      </Link>
    </section>
  );
}
