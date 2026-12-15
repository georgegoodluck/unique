const topics = [
  "Youth health",
  "Mental wellbeing",
  "Menstrual health",
  "School retention",
  "Community development",
  "Storytelling",
  "Leadership",
  "Communications",
];

export default function Marquee() {
  // Duplicated once so the -50% translate loops seamlessly
  const items = [...topics, ...topics];

  return (
    <section
      aria-label="Areas of focus"
      className="overflow-hidden bg-ink py-6 text-paper"
    >
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {items.map((t, i) => (
          <span
            key={`${t}-${i}`}
            aria-hidden={i >= topics.length}
            className="flex items-center gap-10 font-display text-3xl md:text-4xl"
          >
            {t}
            <span className="text-signal">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}
