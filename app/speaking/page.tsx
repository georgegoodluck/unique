import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import EventCard from "@/components/EventCard";
import SectionHeading from "@/components/SectionHeading";
import { getEvents, getSpeaking } from "@/lib/content";
import { formatDate, isUpcoming } from "@/lib/format";
import { stagger } from "@/lib/style";

export const metadata: Metadata = {
  title: "Speaking & events",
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

type PastRow = {
  id: string;
  date: string | null;
  title: string;
  detail: string;
  link: string | null;
};

export default async function SpeakingPage() {
  const [speaking, events] = await Promise.all([getSpeaking(), getEvents()]);

  const upcoming = events.filter((e) => isUpcoming(e.event_date));

  // Past talks and past events share one timeline
  const past: PastRow[] = [
    ...speaking.map((s) => ({
      id: `s-${s.id}`,
      date: s.event_date,
      title: s.title,
      detail: [s.event_name, s.location].filter(Boolean).join(" · "),
      link: s.link,
    })),
    ...events
      .filter((e) => !isUpcoming(e.event_date))
      .map((e) => ({
        id: `e-${e.id}`,
        date: e.event_date,
        title: e.title,
        detail: e.location ?? "",
        link: e.link,
      })),
  ].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  return (
    <>
      <section className="container-x pb-16 pt-16 md:pt-24">
        <SectionHeading
          as="h1"
          eyebrow="Speaking & events"
          title="Conversations that move people to act."
          description="Keynotes, panels, workshops and fireside conversations."
        />
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted">
          {topics.join(" · ")}
        </p>
      </section>

      {upcoming.length > 0 && (
        <section className="container-x pb-16">
          <p className="eyebrow mb-8">Upcoming</p>
          <div className="grid gap-12 md:grid-cols-2">
            {upcoming.map((e, i) => (
              <div key={e.id} className="reveal" style={stagger(i % 2)}>
                <EventCard event={e} />
              </div>
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="container-x py-12">
          <p className="eyebrow mb-6">Past</p>
          <ul className="border-t border-ink">
            {past.map((row) => {
              const href = row.link?.startsWith("http") ? row.link : null;
              const content = (
                <div className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline">
                  <p className="text-sm text-muted md:col-span-2">
                    {formatDate(row.date, { month: "short", year: "numeric" })}
                  </p>
                  <h3 className="text-2xl md:col-span-6">{row.title}</h3>
                  <p className="text-sm text-muted md:col-span-4">
                    {row.detail}
                  </p>
                </div>
              );
              return (
                <li key={row.id} className="border-b border-line">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block transition-colors hover:text-signal"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section id="inquire" className="container-x mt-24 scroll-mt-24">
        <div className="grid gap-12 border-t border-line pt-16 md:grid-cols-12">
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
