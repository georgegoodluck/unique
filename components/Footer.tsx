import Link from "next/link";
import { footerLinks, siteConfig, socialLinks } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-32 bg-ink text-paper">
      <div className="container-x py-20">
        <p className="eyebrow !text-paper/60">Let&apos;s build something</p>
        <Link
          href="/contact"
          className="mt-4 block font-display text-hero hover:text-signal transition-colors"
        >
          Say hello<span className="text-signal">.</span>
        </Link>

        <div className="mt-20 grid gap-12 border-t border-paper/15 pt-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-2xl">{siteConfig.name}</p>
            <p className="mt-2 max-w-sm text-paper/60">{siteConfig.tagline}</p>
          </div>

          <div>
            <p className="eyebrow !text-paper/60">Explore</p>
            <ul className="mt-4 space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-underline text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow !text-paper/60">Elsewhere</p>
            <ul className="mt-4 space-y-2">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm"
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
                  className="link-underline text-sm text-marigold"
                >
                  HI4Y ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-2 text-xs text-paper/50 md:flex-row">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <Link href="/admin" className="hover:text-paper">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
