import { siteConfig, socialLinks } from "@/lib/site";

export default function JsonLd() {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url,
    jobTitle: "Nurse, Changemaker, Youth Advocate and Communications Strategist",
    description: siteConfig.tagline,
    sameAs: socialLinks.map((l) => l.href).filter((h) => h.startsWith("http")),
  };

  return (
    <script
      type="application/ld+json"
      // "<" is escaped so the JSON can never close the script tag early
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
