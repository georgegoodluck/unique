import type { Metadata } from "next";
import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { getEvents } from "@/lib/content";
import { formatDate } from "@/lib/format";
import type { SiteEvent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past events, programmes and appearances.",
};

function EventCard({ event }: { event: SiteEvent }) {
  const body = (
    <article className="group">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-sage">
        {event.image_url && (
          <Image
            src={event.image_url}
            alt={event.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
      </div>
      <p className="eyebrow mt-4">
        {formatDate(event.event_date)}
        {event.location ? ` · ${event.location}` : ""}
      </p>
      <h3 className="mt-1 text-2xl transition-colors group-hover:text-signal">
        {event.title}
      </h3>
      {event.description && (
        <p className="mt-2 line-clamp-3 text-muted">{event.description}</p>
      )}
    </article>
  );

  return event.link ? (
    <a href={event.link} target="_blank" rel="noopener noreferrer" className="block">
      {body}
    </a>
  ) : (
    body
  );
}

export default async function EventsPage() {
  const events = await getEvents();
  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.event_date).getTime() >= now);
  const past = events
    .filter((e) => new Date(e.event_date).getTime() < now)
    .reverse();

  return (
    <section className="container-x pb-8 pt-16 md:pt-24">
      <SectionHeading
        as="h1"
        eyebrow="Events"
        title="Where to find me."
        className="mb-14"
      />

      {events.length === 0 && (
        <p className="text-muted">No events listed yet. Check back soon.</p>
      )}

      {upcoming.length > 0 && (
        <div className="mb-20">
          <p className="eyebrow mb-6">Upcoming</p>
          <div className="grid gap-10 md:grid-cols-2">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <p className="eyebrow mb-6">Past</p>
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {past.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
