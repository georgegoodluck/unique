import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cream">
        {project.cover_url ? (
          <Image
            src={project.cover_url}
            alt={project.title}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-end bg-sage p-6">
            <span className="font-display text-3xl font-light text-ink/70">
              {project.title}
            </span>
          </div>
        )}
      </div>

      <div className="mt-5">
        <p className="eyebrow">
          {project.category}
          {project.year ? ` · ${project.year}` : ""}
        </p>
        <h3 className="mt-2 text-2xl transition-colors group-hover:text-signal md:text-3xl">
          {project.title}
        </h3>
        <p className="mt-2 line-clamp-2 max-w-md text-muted">
          {project.summary}
        </p>
        <p className="mt-4 text-sm font-medium text-muted transition-colors group-hover:text-ink">
          View case study →
        </p>
      </div>
    </Link>
  );
}
