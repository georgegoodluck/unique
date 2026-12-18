import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import { newsletterConfig } from "@/lib/site";

export default function NewsletterSection() {
  return (
    <section className="container-x">
      <div className="grid gap-10 border-y border-line py-16 md:grid-cols-12 md:items-end md:py-20">
        <div className="md:col-span-5">
          <p className="eyebrow mb-4">{newsletterConfig.name}</p>
          <h2 className="text-h2">
            Ideas, conversations and <em className="text-signal">impact</em>,
            in your inbox.
          </h2>
        </div>

        <div className="md:col-span-7">
          <NewsletterForm />
          <p className="mt-5 text-xs text-muted">
            No spam. Unsubscribe any time.{" "}
            <Link
              href="/newsletter"
              className="underline underline-offset-4 hover:text-ink"
            >
              Read past issues
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
