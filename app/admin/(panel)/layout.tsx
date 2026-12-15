import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) redirect("/admin/login");

  // Errors (e.g. the read column not created yet) simply mean "0 unread"
  const { count } = await db
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("read", false);

  return (
    <AdminShell email={user.email ?? ""} unread={count ?? 0}>
      {children}
    </AdminShell>
  );
}
