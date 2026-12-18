import Link from "next/link";
import { siteConfig, socialLinks } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-7">
          <p className="eyebrow mb-5">Get in touch</p>
          <Link
            href="/contact"
            className="font-display text-4xl font-light tracking-tight transition-colors hover:text-signal md:text-6xl"
          >
            Let&apos;s work together<span className="text-signal">.</span>
          </Link>
          <p className="mt-6">
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-underline text-muted"
            >
              {siteConfig.email}
            </a>
          </p>
        </div>

        <div className="md:col-span-5 md:justify-self-end">
          <p className="eyebrow mb-5">Elsewhere</p>
          <ul className="space-y-2.5 text-sm">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={siteConfig.hi4yUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                HI4Y ↗
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-x flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-muted md:flex-row">
        <p>
          © {year} {siteConfig.name}
        </p>
        <Link href="/admin" className="transition-colors hover:text-ink">
          Admin
        </Link>
      </div>
    </footer>
  );
}
