import Link from "next/link";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/admin/SignOutButton";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  robots: { index: false, follow: false },
};

const sections = [
  { label: "Dashboard", href: "/admin" },
  { label: "Gallery", href: "/admin/gallery" },
];

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) redirect("/admin/login");

  return (
    <div className="container-x py-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <nav className="flex gap-6">
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="link-underline text-sm font-medium"
            >
              {s.label}
            </Link>
          ))}
        </nav>
        <SignOutButton />
      </div>
      {children}
    </div>
  );
}
