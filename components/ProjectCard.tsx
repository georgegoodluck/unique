import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";

export default function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index?: number;
}) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-cream">
        {project.cover_url ? (
          <Image
            src={project.cover_url}
            alt={project.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-end bg-sage p-6">
            <span className="font-display text-3xl text-ink/70">
              {project.title}
            </span>
          </div>
        )}

        {index !== undefined && (
          <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold backdrop-blur">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{project.category}</p>
          <h3 className="mt-1 text-2xl transition-colors group-hover:text-signal md:text-3xl">
            {project.title}
          </h3>
        </div>
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/20 text-lg transition-all duration-300 group-hover:border-signal group-hover:bg-signal group-hover:text-paper"
        >
          →
        </span>
      </div>
      <p className="mt-2 line-clamp-2 max-w-md text-muted">{project.summary}</p>
    </Link>
  );
}
