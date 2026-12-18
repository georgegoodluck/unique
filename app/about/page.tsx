import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import DocumentsList from "@/components/DocumentsList";
import Recognitions from "@/components/Recognitions";
import SectionHeading from "@/components/SectionHeading";
import { getDocuments, getRecognitions, getReviews } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Nurse, changemaker, youth advocate and communications strategist working where health, young people and social change meet.",
};

// Draft copy built from Unique's brief. She should rewrite this in her own voice.
const pillars = [
  {
    title: "Health",
    text: "Nursing gives me a grounded, practical view of what young people actually need to stay well.",
  },
  {
    title: "Youth",
    text: "I build initiatives and lead communities that help young people become more informed and more empowered.",
  },
  {
    title: "Communications",
    text: "Storytelling and conversation are how I turn ideas into action people can see and join.",
  },
];

export default async function AboutPage() {
  const [recognitions, documents, reviews] = await Promise.all([
    getRecognitions(),
    getDocuments(),
    getReviews(),
  ]);

  return (
    <>
      <section className="container-x grid items-start gap-12 pb-20 pt-16 md:grid-cols-12 md:pt-24">
        <div className="md:col-span-7">
          <SectionHeading
            as="h1"
            eyebrow="About"
            title="There's a real person behind the work."
          />
          <div className="mt-10 max-w-2xl space-y-6 text-lg leading-relaxed">
            <p>
              I&apos;m a nurse, changemaker, youth advocate, communications
              strategist, and founder of HI4Y, working at the intersection of
              health, youth development, social impact, and storytelling.
            </p>
            <p>
              Through my work I build initiatives, lead communities, communicate
              ideas and create practical solutions that help young people become
              healthier, more informed and more empowered to create change.
            </p>
            <p>
              My focus is on turning ideas into action and impact, and on being
              honest about what worked.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              Work with me
            </Link>
            <a
              href={siteConfig.hi4yUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              Visit HI4Y ↗
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream">
            <Image
              src="/me.jpg"
              alt="Portrait of Unique Okewoye"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-10 border-t border-ink pt-10 md:grid-cols-3">
          {pillars.map((p, i) => (
            <div key={p.title}>
              <p className="text-xs font-semibold text-signal">0{i + 1}</p>
              <h2 className="mt-2 text-3xl">{p.title}</h2>
              <p className="mt-3 text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {reviews.length > 0 && (
        <section id="reviews" className="container-x scroll-mt-24 py-16">
          <SectionHeading
            eyebrow="In their words"
            title="What people say."
            className="mb-12"
          />
          <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
            {reviews.map((r) => (
              <figure key={r.id} className="border-t border-ink pt-6">
                <blockquote className="font-display text-2xl font-light leading-snug">
                  “{r.quote}”
                </blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-medium">{r.author}</span>
                  {r.role && <span className="text-muted"> · {r.role}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {recognitions.length > 0 && (
        <section className="container-x py-16">
          <SectionHeading
            eyebrow="Recognition"
            title="Seen, heard and recognised."
            className="mb-12"
          />
          <Recognitions items={recognitions} />
        </section>
      )}

      {documents.length > 0 && (
        <section className="container-x py-16">
          <SectionHeading
            eyebrow="Downloads"
            title="Take it with you."
            className="mb-10"
          />
          <DocumentsList docs={documents} />
        </section>
      )}
    </>
  );
}
