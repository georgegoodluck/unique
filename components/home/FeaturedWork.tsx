import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import SectionHeading from "@/components/SectionHeading";
import { stagger } from "@/lib/style";
import type { Project } from "@/lib/types";

// Editorial rhythm: wide, narrow (dropped), wide (offset)
const layout = [
  "md:col-span-7",
  "md:col-span-5 md:mt-24",
  "md:col-span-7 md:col-start-3",
];

export default function FeaturedWork({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="container-x py-24 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow="Selected work"
          title="Evidence of impact, not just intent."
        />
        <Link href="/work" className="link-underline text-sm font-medium">
          All work →
        </Link>
      </div>

      <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-12">
        {projects.map((p, i) => (
          <div
            key={p.id}
            className={`reveal ${layout[i] ?? "md:col-span-4"}`}
            style={stagger(i)}
          >
            <ProjectCard project={p} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}
