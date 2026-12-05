import NewsletterForm from "@/components/NewsletterForm";

export default function NewsletterSection() {
  return (
    <section className="container-x">
      <div className="grid items-end gap-10 rounded-[2rem] bg-sage px-6 py-16 md:grid-cols-2 md:px-14 md:py-20">
        <div>
          <p className="eyebrow mb-4 !text-ink/60">The newsletter</p>
          <h2 className="text-h2">
            Ideas, conversations and impact. In your inbox.
          </h2>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}
