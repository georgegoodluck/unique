import { notFound } from "next/navigation";
import IssueEditor from "@/components/admin/IssueEditor";
import { getOwnerEmail } from "@/lib/sequenzy";
import { createClient } from "@/lib/supabase/server";
import type { NewsletterIssue } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Props = { params: Promise<{ id: string }> };

export default async function AdminIssuePage({ params }: Props) {
  const { id } = await params;

  let issue: NewsletterIssue | null = null;
  if (id !== "new") {
    if (!UUID.test(id)) notFound();
    const db = await createClient();
    const { data } = await db
      .from("newsletter_issues")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    issue = data as NewsletterIssue;
  }

  return (
    <IssueEditor
      key={issue?.id ?? "new"}
      issue={issue}
      ownerEmail={getOwnerEmail()}
      siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ""}
    />
  );
}
