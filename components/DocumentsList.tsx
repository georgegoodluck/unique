import type { SiteDocument } from "@/lib/types";

export default function DocumentsList({ docs }: { docs: SiteDocument[] }) {
  if (docs.length === 0) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {docs.map((d) => (
        <a
          key={d.id}
          href={d.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-6 rounded-2xl border border-line p-6 transition-colors hover:border-ink hover:bg-cream"
        >
          <div>
            <p className="font-display text-2xl">{d.title}</p>
            {d.description && (
              <p className="mt-1 text-sm text-muted">{d.description}</p>
            )}
          </div>
          <span
            aria-hidden
            className="text-xl transition-transform group-hover:translate-y-1"
          >
            ↓
          </span>
        </a>
      ))}
    </div>
  );
}
