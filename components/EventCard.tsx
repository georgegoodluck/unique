import Image from "next/image";
import { formatDate } from "@/lib/format";
import type { SiteEvent } from "@/lib/types";

export default function EventCard({ event }: { event: SiteEvent }) {
  const href = event.link?.startsWith("http") ? event.link : null;

  const card = (
    <article className="group">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-sage">
        {event.image_url && (
          <Image
            src={event.image_url}
            alt={event.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="eyebrow mt-5">
        {formatDate(event.event_date)}
        {event.location ? ` · ${event.location}` : ""}
      </p>
      <h3 className="mt-2 text-2xl transition-colors group-hover:text-signal md:text-3xl">
        {event.title}
      </h3>
      {event.description && (
        <p className="mt-2 line-clamp-3 max-w-md text-muted">
          {event.description}
        </p>
      )}
    </article>
  );

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block">
      {card}
    </a>
  ) : (
    card
  );
}
