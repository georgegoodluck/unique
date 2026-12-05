import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import SectionHeading from "@/components/SectionHeading";
import { getSpeaking } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Speaking",
  description:
    "Keynotes, panels and workshops on youth health, leadership, communications and social impact.",
};

// Drawn from the focus areas in Unique's brief
const topics = [
  "Youth health and wellbeing",
  "Youth-led changemaking",
  "Storytelling for impact",
  "Leadership and communications",
];

export default async function SpeakingPage() {
  const engagements = await getSpeaking();

  return (
    <>
      <section className="container-x pb-16 pt-16 md:pt-24">
        <SectionHeading
          as="h1"
          eyebrow="Speaking"
          title="Conversations that move people to act."
          description="Keynotes, panels, workshops and fireside conversations."
        />
        <ul className="mt-10 flex flex-wrap gap-2">
          {topics.map((t) => (
            <li key={t} className="rounded-full border border-line px-5 py-2 text-sm">
              {t}
            </li>
          ))}
        </ul>
      </section>

      {engagements.length > 0 && (
        <section className="container-x py-12">
          <p className="eyebrow mb-6">Past engagements</p>
          <ul className="border-t border-ink">
            {engagements.map((e) => {
              const row = (
                <div className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline">
                  <p className="text-sm text-muted md:col-span-2">
                    {formatDate(e.event_date, { month: "short", year: "numeric" })}
                  </p>
                  <h3 className="text-2xl md:col-span-6">{e.title}</h3>
                  <p className="text-sm text-muted md:col-span-4">
                    {e.event_name}
                    {e.location ? ` · ${e.location}` : ""}
                  </p>
                </div>
              );
              return (
                <li key={e.id} className="border-b border-line">
                  {e.link ? (
                    <a
                      href={e.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block transition-colors hover:text-signal"
                    >
                      {row}
                    </a>
                  ) : (
                    row
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section id="inquire" className="container-x mt-16 scroll-mt-24">
        <div className="grid gap-12 rounded-[2rem] bg-cream px-6 py-16 md:grid-cols-12 md:px-14">
          <div className="md:col-span-4">
            <p className="eyebrow mb-4">Book a talk</p>
            <h2 className="text-h2">Have an event in mind?</h2>
          </div>
          <div className="md:col-span-8">
            <ContactForm kind="speaking" />
          </div>
        </div>
      </section>
    </>
  );
}
