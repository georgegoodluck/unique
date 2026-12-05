import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-cream">
        {project.cover_url ? (
          <Image
            src={project.cover_url}
            alt={project.title}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-end bg-sage p-6">
            <span className="font-display text-3xl text-ink/70">
              {project.title}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{project.category}</p>
          <h3 className="mt-1 text-2xl transition-colors group-hover:text-signal">
            {project.title}
          </h3>
        </div>
        <span
          aria-hidden
          className="mt-6 text-xl transition-transform group-hover:translate-x-1"
        >
          →
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-muted">{project.summary}</p>
    </Link>
  );
}
