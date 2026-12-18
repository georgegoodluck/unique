"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SignOutButton from "@/components/admin/SignOutButton";

type Item = { label: string; href: string; badge?: number };
type Group = { title: string; items: Item[] };

export default function AdminShell({
  email,
  unread,
  children,
}: {
  email: string;
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The drawer is "open for" one path, so it closes itself on navigation
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;

  const groups: Group[] = [
    {
      title: "Overview",
      items: [
        { label: "Dashboard", href: "/admin" },
        { label: "Messages", href: "/admin/messages", badge: unread },
      ],
    },
    {
      title: "Content",
      items: [
        { label: "Projects", href: "/admin/projects" },
        { label: "Gallery", href: "/admin/gallery" },
        { label: "Speaking", href: "/admin/speaking" },
        { label: "Conversations", href: "/admin/conversations" },
        { label: "Events", href: "/admin/events" },
        { label: "Reviews", href: "/admin/reviews" },
        { label: "Stats", href: "/admin/stats" },
        { label: "Recognition", href: "/admin/recognitions" },
        { label: "Documents", href: "/admin/documents" },
      ],
    },
    {
      title: "Newsletter",
      items: [
        { label: "Write and send", href: "/admin/newsletter" },
        { label: "Subscribers", href: "/admin/subscribers" },
      ],
    },
  ];

  // Lock page scroll and allow Escape to close while the drawer is open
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

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-7">
        <Link href="/admin" className="font-display text-xl font-semibold">
          Unique<span className="text-signal">.</span>
        </Link>
        <span className="eyebrow">Admin</span>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-4 py-6">
        {groups.map((group) => (
          <div key={group.title} className="mb-8">
            <p className="eyebrow mb-3 px-3">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? "bg-ink text-paper" : "hover:bg-cream"
                      }`}
                    >
                      {item.label}
                      {item.badge ? (
                        <span className="rounded-full bg-signal px-2 py-0.5 text-xs font-semibold text-paper">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-line px-7 py-5 text-sm">
        <Link href="/" target="_blank" className="link-underline font-medium">
          View live site ↗
        </Link>
        <p className="truncate text-xs text-muted">{email}</p>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-paper lg:block">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-5 backdrop-blur lg:hidden">
        <Link href="/admin" className="font-display text-lg font-semibold">
          Unique<span className="text-signal">.</span>
          <span className="eyebrow ml-3">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenFor(pathname)}
          aria-expanded={open}
          aria-controls="admin-drawer"
          className="-mr-2 flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium"
        >
          Menu
          {unread > 0 && (
            <span className="rounded-full bg-signal px-2 py-0.5 text-xs font-semibold text-paper">
              {unread}
            </span>
          )}
        </button>
      </header>

      {/* Mobile drawer (sibling of the header so blur can't trap it) */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpenFor(null)}
            className="absolute inset-0 bg-ink/40"
          />
          <div
            id="admin-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
            className="absolute inset-y-0 left-0 w-[85%] max-w-xs animate-rise bg-paper shadow-xl"
          >
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-5 py-8 md:px-10 md:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
