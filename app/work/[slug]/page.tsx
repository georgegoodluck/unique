import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug, getProjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Not found" };

  return {
    title: project.title,
    description: project.summary,
    openGraph: project.cover_url ? { images: [project.cover_url] } : undefined,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, all] = await Promise.all([
    getProjectBySlug(slug),
    getProjects(),
  ]);

  if (!project) notFound();

  const index = all.findIndex((p) => p.id === project.id);
  const next = all.length > 1 ? all[(index + 1) % all.length] : null;
  const paragraphs = project.body.split(/\n{2,}/).filter(Boolean);

  return (
    <article>
      {/* Header */}
      <header className="container-x pb-12 pt-16 md:pt-24">
        <Link
          href="/work"
          className="link-underline text-sm font-medium text-muted"
        >
          ← All work
        </Link>

        <p className="eyebrow mb-4 mt-10">
          {project.category}
          {project.year ? ` · ${project.year}` : ""}
        </p>
        <h1 className="max-w-4xl text-h1">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-xl text-muted">{project.summary}</p>
      </header>

      {/* Cover */}
      <div className="container-x">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-sage">
          {project.cover_url && (
            <Image
              src={project.cover_url}
              alt={project.title}
              fill
              priority
              sizes="(min-width: 1320px) 1240px, 100vw"
              className="object-cover"
            />
          )}
        </div>
      </div>

      {/* Outcomes */}
      {project.outcomes.length > 0 && (
        <section className="container-x mt-16">
          <p className="eyebrow mb-6">Outcomes</p>
          <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
            {project.outcomes.map((o) => (
              <div
                key={o.label}
                className="border-b border-line py-8 pr-6 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
              >
                <dd className="font-display text-5xl">{o.value}</dd>
                <dt className="mt-2 text-sm text-muted">{o.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Story */}
      <section className="container-x mt-16">
        <div className="max-w-2xl space-y-6 text-lg leading-relaxed">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </section>

      {/* Next project */}
      {next && (
        <section className="container-x mt-28">
          <Link
            href={`/work/${next.slug}`}
            className="group block border-t border-ink pt-8"
          >
            <p className="eyebrow">Next project</p>
            <p className="mt-3 flex items-baseline justify-between gap-6 font-display text-h2 transition-colors group-hover:text-signal">
              {next.title}
              <span
                aria-hidden
                className="transition-transform group-hover:translate-x-2"
              >
                →
              </span>
            </p>
          </Link>
        </section>
      )}
    </article>
  );
}
