import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import SectionHeading from "@/components/SectionHeading";
import { siteConfig, socialLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Partnerships, speaking, media, consulting and collaborations.",
};

export default function ContactPage() {
  return (
    <section className="container-x grid gap-16 pb-8 pt-16 md:grid-cols-12 md:pt-24">
      <div className="md:col-span-5">
        <SectionHeading
          as="h1"
          eyebrow="Contact"
          title="Let's make something happen."
          description="Partnerships, speaking, media, consulting or a good idea. Tell me what you have in mind."
        />

        <div className="mt-10 space-y-6 text-sm">
          <div>
            <p className="eyebrow mb-1">Email</p>
            <a href={`mailto:${siteConfig.email}`} className="link-underline">
              {siteConfig.email}
            </a>
          </div>
          <div>
            <p className="eyebrow mb-1">Elsewhere</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="md:col-span-7">
        <ContactForm kind="contact" />
      </div>
    </section>
  );
}
