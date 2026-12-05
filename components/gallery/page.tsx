import type { Metadata } from "next";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import SectionHeading from "@/components/SectionHeading";
import { getGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Moments from programmes, outreaches, speaking engagements, events and community work.",
};

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <section className="container-x pb-8 pt-16 md:pt-24">
      <SectionHeading
        as="h1"
        eyebrow="Gallery"
        title="The work, in moments."
        description="Programmes, outreaches, stages and communities."
        className="mb-14"
      />
      <GalleryGrid items={items} />
    </section>
  );
}
