import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import SectionHeading from "@/components/SectionHeading";
import { getConversations } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { stagger } from "@/lib/style";
import type { Conversation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Conversations with Unique",
  // TODO: confirm this description with Unique
  description:
    "Interviews and conversations with people shaping health, youth development and social change.",
};

function ConversationCard({ item }: { item: Conversation }) {
  const href = item.link?.startsWith("http") ? item.link : null;
  const meta = [
    item.guest,
    item.conversation_date ? formatDate(item.conversation_date) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const card = (
    <article className="group">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-sage">
        {item.cover_url && (
          <Image
            src={item.cover_url}
            alt={item.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
      </div>
      {meta && <p className="eyebrow mt-5">{meta}</p>}
      <h2 className="mt-1 text-2xl transition-colors group-hover:text-signal md:text-3xl">
        {item.title}
      </h2>
      {item.summary && (
        <p className="mt-2 line-clamp-3 text-muted">{item.summary}</p>
      )}
      {href && <p className="mt-4 text-sm font-medium">Watch or listen →</p>}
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

export default async function ConversationsPage() {
  const items = await getConversations();

  // No empty page on the live site: it appears with the first published item
  if (items.length === 0) notFound();

  return (
    <section className="container-x pb-8 pt-16 md:pt-24">
      <SectionHeading
        as="h1"
        eyebrow="Conversations"
        title="Conversations with Unique."
        description="Interviews and conversations with people shaping health, youth development and social change."
        className="mb-14"
      />

      <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {items.map((item, i) => (
          <div key={item.id} className="reveal" style={stagger(i % 2)}>
            <ConversationCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
