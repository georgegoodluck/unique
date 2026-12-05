import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import WorkGrid from "@/components/WorkGrid";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Initiatives and projects across youth health, education, community development and social change.",
};

export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <section className="container-x pb-8 pt-16 md:pt-24">
      <SectionHeading
        as="h1"
        eyebrow="Work & impact"
        title="Ideas turned into action."
        description="Each project is a case study: the problem, what was built, and what changed."
        className="mb-14"
      />
      <WorkGrid projects={projects} />
    </section>
  );
}
