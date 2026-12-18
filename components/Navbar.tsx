"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navLinks, siteConfig } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  // The menu is "open for" one specific path, so it closes itself on navigation
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const open = openFor === pathname;

  // Lock body scroll and allow Escape to close while the menu is open
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hairline appears once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Blur lives on its own layer so it can't trap the fixed mobile menu */}
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 border-b bg-paper/80 backdrop-blur-md transition-colors ${
          scrolled || open ? "border-line" : "border-transparent"
        }`}
      />

      <nav className="container-x flex h-[68px] items-center justify-between">
        <Link
          href="/"
          className="font-display text-xl tracking-tight"
          aria-label={`${siteConfig.name} home`}
        >
          Unique<span className="text-signal">.</span>
        </Link>

        <ul className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[13px] tracking-wide transition-colors ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="ml-1.5 inline-block h-1 w-1 rounded-full bg-signal align-middle" />
                  )}
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/contact" className="btn-ghost !px-5 !py-2">
              Contact
            </Link>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => setOpenFor(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-px w-6 bg-ink transition-transform ${
              open ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-6 bg-ink transition-transform ${
              open ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[68px] z-40 h-[calc(100dvh-68px)] overflow-y-auto bg-paper md:hidden"
        >
          <ul className="container-x flex flex-col pb-10 pt-6">
            {[...navLinks, { label: "Contact", href: "/contact" }].map(
              (link, i) => (
                <li
                  key={link.href}
                  className="animate-rise"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <Link
                    href={link.href}
                    className="block border-b border-line py-4 font-display text-4xl font-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
