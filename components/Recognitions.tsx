import type { Recognition } from "@/lib/types";

const labels: Record<Recognition["kind"], string> = {
  award: "Awards & recognition",
  press: "In the media",
  publication: "Publications",
};

export default function Recognitions({ items }: { items: Recognition[] }) {
  if (items.length === 0) return null;

  const kinds = (Object.keys(labels) as Recognition["kind"][]).filter((k) =>
    items.some((i) => i.kind === k)
  );

  return (
    <div className="grid gap-14 md:grid-cols-3">
      {kinds.map((kind) => (
        <div key={kind}>
          <p className="eyebrow mb-4">{labels[kind]}</p>
          <ul className="border-t border-ink">
            {items
              .filter((i) => i.kind === kind)
              .map((i) => {
                const content = (
                  <>
                    <span className="block font-display text-xl">{i.title}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {i.source}
                      {i.year ? ` · ${i.year}` : ""}
                    </span>
                  </>
                );
                return (
                  <li key={i.id} className="border-b border-line py-4">
                    {i.link ? (
                      <a
                        href={i.link}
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
        </div>
      ))}
    </div>
  );
}
