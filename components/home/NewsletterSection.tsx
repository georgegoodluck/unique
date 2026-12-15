import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import { newsletterConfig } from "@/lib/site";

export default function NewsletterSection() {
  return (
    <section className="container-x">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-paper md:px-14 md:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-signal/25 blur-3xl"
        />

        <div className="relative max-w-3xl">
          <p className="eyebrow mb-5 !text-paper/60">{newsletterConfig.name}</p>
          <h2 className="text-h1">
            Ideas, conversations and <em className="text-signal">impact</em>.
            In your inbox.
          </h2>
          <p className="mt-5 max-w-xl text-lg text-paper/70">
            {newsletterConfig.promise}
          </p>
        </div>

        <div className="relative mt-12 max-w-3xl">
          <NewsletterForm tone="dark" />
          <p className="mt-5 text-xs text-paper/50">
            No spam. Unsubscribe any time.{" "}
            <Link href="/newsletter" className="underline underline-offset-4 hover:text-paper">
              Read past issues
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
