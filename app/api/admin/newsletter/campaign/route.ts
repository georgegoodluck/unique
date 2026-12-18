import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { renderIssueEmail } from "@/lib/newsletter-email";
import {
  getCampaignAudience,
  getOwnerEmail,
  saveCampaignDraft,
  sendCampaignNow,
  sendCampaignTest,
} from "@/lib/sequenzy";
import { createAdminClient } from "@/lib/supabase/admin";
import type { NewsletterIssue } from "@/lib/types";

export const maxDuration = 60;

const ACTIONS = ["test", "prepare", "send"] as const;

const reply = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status });

export async function POST(req: Request) {
  if (!(await getAdminUser())) return reply({ error: "Unauthorized." }, 401);

  let input: { issueId?: unknown; action?: unknown };
  try {
    input = await req.json();
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }

  const issueId = typeof input.issueId === "string" ? input.issueId : "";
  const action = ACTIONS.find((a) => a === input.action);
  if (!issueId || !action) return reply({ error: "Invalid request." }, 400);

  const db = createAdminClient();
  const { data, error } = await db
    .from("newsletter_issues")
    .select("*")
    .eq("id", issueId)
    .maybeSingle();

  if (error || !data) return reply({ error: "Issue not found." }, 404);
  if (!("campaign_id" in data)) {
    return reply(
      { error: "Run supabase/newsletter-send.sql in Supabase first." },
      500,
    );
  }

  const issue = data as NewsletterIssue;
  if (issue.sent_at) {
    return reply({ error: "This issue has already been sent." }, 409);
  }
  if (!issue.title.trim() || !issue.body.trim()) {
    return reply({ error: "Add a title and some content before sending." }, 400);
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const draft = await saveCampaignDraft(issue.campaign_id, {
    name: `${issue.issue_number ? `No. ${issue.issue_number} - ` : ""}${issue.title}`,
    subject: issue.title,
    previewText: issue.excerpt,
    html: renderIssueEmail({
      title: issue.title,
      excerpt: issue.excerpt,
      body: issue.body,
      coverUrl: issue.cover_url,
      issueUrl:
        issue.published && base.startsWith("https://")
          ? `${base}/newsletter/${issue.slug}`
          : null,
    }),
  });
  if (!draft.ok) return reply({ error: draft.error }, 502);

  if (draft.id !== issue.campaign_id) {
    await db
      .from("newsletter_issues")
      .update({ campaign_id: draft.id })
      .eq("id", issue.id);
  }

  if (action === "test") {
    const to = getOwnerEmail();
    const test = await sendCampaignTest(draft.id, to);
    if (!test.ok) return reply({ error: test.error }, 502);
    return reply({ ok: true, to });
  }

  if (action === "prepare") {
    const audience = await getCampaignAudience(draft.id);
    if (!audience.ok) return reply({ error: audience.error }, 502);
    return reply({ ok: true, count: audience.count, summary: audience.summary });
  }

  // action === "send": claim the issue first so a double click can't send twice
  const claimed = await db
    .from("newsletter_issues")
    .update({ sent_at: new Date().toISOString() })
    .eq("id", issue.id)
    .is("sent_at", null)
    .select("id");

  if (claimed.error || !claimed.data?.length) {
    return reply({ error: "This issue has already been sent." }, 409);
  }

  const sent = await sendCampaignNow(draft.id);
  if (!sent.ok && sent.code !== "ALREADY_QUEUED") {
    await db
      .from("newsletter_issues")
      .update({ sent_at: null })
      .eq("id", issue.id);
    return reply({ error: sent.error }, 502);
  }

  return reply({ ok: true, status: sent.ok ? sent.status : "scheduled" });
}
