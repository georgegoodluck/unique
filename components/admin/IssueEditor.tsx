"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Prose from "@/components/newsletter/Prose";
import { formatDate } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { renderIssueEmail } from "@/lib/newsletter-email";
import { refreshSite } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/client";
import type { NewsletterIssue } from "@/lib/types";

type Values = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover_url: string;
  issue_number: string;
  issue_date: string;
  published: boolean;
};

type Notice = { text: string; error: boolean };
type Busy = "save" | "cover" | "test" | "prepare" | "send" | null;
type Audience = { count: number; summary: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function toValues(issue: NewsletterIssue | null): Values {
  return {
    title: issue?.title ?? "",
    slug: issue?.slug ?? "",
    excerpt: issue?.excerpt ?? "",
    body: issue?.body ?? "",
    cover_url: issue?.cover_url ?? "",
    issue_number: issue?.issue_number != null ? String(issue.issue_number) : "",
    issue_date: issue?.issue_date ?? "",
    published: issue?.published ?? true,
  };
}

export default function IssueEditor({
  issue,
  ownerEmail,
  siteUrl,
}: {
  issue: NewsletterIssue | null;
  ownerEmail: string;
  siteUrl: string;
}) {
  const router = useRouter();
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const [values, setValues] = useState<Values>(() => toValues(issue));
  const [saved, setSaved] = useState<Values | null>(() =>
    issue ? toValues(issue) : null,
  );
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirm, setConfirm] = useState<Audience | null>(null);
  const [view, setView] = useState<"write" | "preview">("write");
  const [previewTab, setPreviewTab] = useState<"website" | "email">("website");

  const dirty = saved === null || JSON.stringify(saved) !== JSON.stringify(values);
  const sentAt = issue?.sent_at ?? null;

  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));
  const say = (text: string, error = false) => setNotice({ text, error });

  const slug = values.slug || slugify(values.title);
  const issueUrl =
    values.published && siteUrl.startsWith("https://") && slug
      ? `${siteUrl}/newsletter/${slug}`
      : null;

  const emailHtml = renderIssueEmail({
    title: values.title || "Your title",
    excerpt: values.excerpt,
    body: values.body || "Start writing…",
    coverUrl: values.cover_url || null,
    issueUrl,
  });

  // ---- writing helpers ----------------------------------------------------
  function insert(before: string, after: string, placeholder: string) {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = el.value.slice(start, end) || placeholder;
    set(
      "body",
      el.value.slice(0, start) + before + selected + after + el.value.slice(end),
    );
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length,
      );
    });
  }

  async function uploadCover(file: File) {
    setBusy("cover");
    try {
      const supabase = createClient();
      const blob = await compressImage(file);
      const path = `newsletter/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      set("cover_url", supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    } catch (err) {
      say(
        err instanceof Error
          ? `Upload failed: ${err.message}`
          : "Upload failed. HEIC photos may need converting to JPG first.",
        true,
      );
    } finally {
      setBusy(null);
    }
  }

  // ---- saving -------------------------------------------------------------
  async function save() {
    if (busy) return;

    const title = values.title.trim();
    if (!title) return say("Add a title first.", true);
    const pageLink = slugify(values.slug || title);
    if (!pageLink) return say("Add a title so a page link can be created.", true);
    if (values.issue_number && Number.isNaN(Number(values.issue_number))) {
      return say("Issue number must be a number.", true);
    }

    const payload = {
      title,
      slug: pageLink,
      excerpt: values.excerpt.trim(),
      body: values.body,
      cover_url: values.cover_url || null,
      issue_number: values.issue_number ? Number(values.issue_number) : null,
      issue_date: values.issue_date || null,
      published: values.published,
    };

    setBusy("save");
    setNotice(null);
    const db = createClient();
    const result = issue
      ? await db.from("newsletter_issues").update(payload).eq("id", issue.id).select("id").single()
      : await db.from("newsletter_issues").insert(payload).select("id").single();
    setBusy(null);

    if (result.error) {
      return say(
        result.error.code === "23505"
          ? "That page link is already used. Change it and try again."
          : result.error.message,
        true,
      );
    }

    const next = { ...values, slug: pageLink };
    setValues(next);
    setSaved(next);
    void refreshSite();

    if (!issue) {
      router.replace(`/admin/newsletter/${result.data.id}`);
    } else {
      say("Saved.");
      router.refresh();
    }
  }

  async function remove() {
    if (!issue) return;
    if (!confirm_("Delete this issue from the website? Emails already sent are not affected.")) return;

    const { error } = await createClient()
      .from("newsletter_issues")
      .delete()
      .eq("id", issue.id);
    if (error) return say(error.message, true);

    void refreshSite();
    router.replace("/admin/newsletter");
    router.refresh();
  }

  // ---- sending ------------------------------------------------------------
  async function run(action: "test" | "prepare" | "send") {
    if (!issue || busy) return;
    setBusy(action);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/newsletter/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueId: issue.id, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      if (action === "test") {
        say(`Test sent to ${data.to}. Check the inbox and the spam folder.`);
      } else if (action === "prepare") {
        setConfirm({ count: data.count, summary: data.summary });
      } else {
        setConfirm(null);
        say(
          data.status === "waiting_approval"
            ? "Queued. Sequenzy is giving it a quick safety check before delivery (usually minutes)."
            : "Sent! It's on its way to your subscribers.",
        );
        router.refresh();
      }
    } catch (err) {
      say(err instanceof Error ? err.message : "Something went wrong.", true);
    } finally {
      setBusy(null);
    }
  }

  const canSend = Boolean(issue) && !dirty && !sentAt && !busy;

  const toolbar = [
    { label: "Heading", run: () => insert("\n\n## ", "\n\n", "Heading") },
    { label: "Quote", run: () => insert("\n\n> ", "\n\n", "A line worth remembering") },
    { label: "Bold", run: () => insert("**", "**", "bold") },
    { label: "Link", run: () => insert("[", "](https://)", "link text") },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link href="/admin/newsletter" className="link-underline text-sm font-medium text-muted">
          ← All issues
        </Link>
        <div className="flex items-center gap-4">
          {dirty && <span className="text-xs text-muted">Unsaved changes</span>}
          <button
            type="button"
            onClick={save}
            disabled={busy !== null}
            className="btn-primary !py-2.5 disabled:opacity-50"
          >
            {busy === "save" ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className={`mb-6 text-sm ${notice.error ? "text-signal" : "text-muted"}`}
        >
          {notice.text}
        </p>
      )}

      <div className="mb-6 flex gap-2 lg:hidden" role="tablist" aria-label="Editor view">
        {(["write", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`rounded-full border px-5 py-2.5 text-sm font-medium capitalize ${
              view === v ? "border-ink bg-ink text-paper" : "border-line"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* ------------------------------ write ------------------------------ */}
        <div className={`space-y-7 ${view === "write" ? "" : "hidden lg:block"}`}>
          <div>
            <label className="eyebrow" htmlFor="issue-title">Title (also the email subject)</label>
            <input
              id="issue-title"
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              className="field font-display text-2xl"
            />
          </div>

          <div>
            <label className="eyebrow" htmlFor="issue-excerpt">Short summary (inbox preview)</label>
            <textarea
              id="issue-excerpt"
              rows={2}
              value={values.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              className="field resize-none"
            />
          </div>

          <div>
            <span className="eyebrow block">Cover image</span>
            {values.cover_url && (
              <div className="relative mb-3 mt-2 h-40 w-64 overflow-hidden rounded-xl bg-cream">
                <Image src={values.cover_url} alt="" fill sizes="256px" className="object-cover" />
              </div>
            )}
            <div className="mt-2 flex items-center gap-4">
              <label className="btn-ghost cursor-pointer !py-2 text-sm">
                {busy === "cover" ? "Uploading…" : values.cover_url ? "Replace" : "Choose image"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={busy !== null}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void uploadCover(file);
                  }}
                />
              </label>
              {values.cover_url && (
                <button type="button" onClick={() => set("cover_url", "")} className="link-underline text-sm">
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="eyebrow" htmlFor="issue-body">The issue</label>
              <div className="flex gap-1">
                {toolbar.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={t.run}
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-medium hover:border-ink"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="issue-body"
              ref={bodyRef}
              rows={18}
              value={values.body}
              onChange={(e) => set("body", e.target.value)}
              className="field mt-1 resize-y leading-relaxed"
            />
            <p className="mt-1 text-xs text-muted">
              A blank line starts a new paragraph. Use the buttons for headings, quotes, bold and links.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="eyebrow" htmlFor="issue-number">Issue number</label>
              <input
                id="issue-number"
                inputMode="numeric"
                value={values.issue_number}
                onChange={(e) => set("issue_number", e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label className="eyebrow" htmlFor="issue-date">Date</label>
              <input
                id="issue-date"
                type="date"
                value={values.issue_date}
                onChange={(e) => set("issue_date", e.target.value)}
                className="field"
              />
            </div>
          </div>

          <div>
            <label className="eyebrow" htmlFor="issue-slug">Page link</label>
            <input
              id="issue-slug"
              value={values.slug}
              placeholder={slugify(values.title) || "Created from the title"}
              onChange={(e) => set("slug", e.target.value)}
              className="field"
            />
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={values.published}
              onChange={(e) => set("published", e.target.checked)}
              className="h-4 w-4 accent-[var(--signal)]"
            />
            Show this issue in the website archive
          </label>

          {/* ------------------------------ send ------------------------------ */}
          <section className="rounded-2xl border border-line p-6">
            <h2 className="text-2xl">Send to subscribers</h2>

            {sentAt ? (
              <p className="mt-2 text-sm text-muted">
                Sent on {formatDate(sentAt)}. A sent issue can&apos;t be sent again,
                but you can still edit its website copy.
              </p>
            ) : !issue ? (
              <p className="mt-2 text-sm text-muted">
                Save this issue first to unlock testing and sending.
              </p>
            ) : (
              <>
                <p className="mt-2 text-sm text-muted">
                  Send yourself a test first ({ownerEmail}), then send it for real.
                  {dirty && " Save your changes before sending."}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => run("test")}
                    disabled={!canSend}
                    className="btn-ghost !py-2.5 disabled:opacity-40"
                  >
                    {busy === "test" ? "Sending test…" : "Send test to me"}
                  </button>
                  <button
                    type="button"
                    onClick={() => run("prepare")}
                    disabled={!canSend}
                    className="btn-primary !py-2.5 disabled:opacity-40"
                  >
                    {busy === "prepare" ? "Checking audience…" : "Send to subscribers…"}
                  </button>
                </div>

                {confirm && (
                  <div className="mt-5 rounded-xl bg-cream p-5 text-sm">
                    <p className="font-semibold">
                      Send “{values.title}” to {confirm.count}{" "}
                      {confirm.count === 1 ? "person" : "people"}?
                    </p>
                    {confirm.summary && <p className="mt-1 text-muted">{confirm.summary}</p>}
                    <p className="mt-2 text-muted">This can&apos;t be undone.</p>
                    <div className="mt-4 flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => run("send")}
                        disabled={busy !== null || confirm.count === 0}
                        className="btn-primary !py-2.5 disabled:opacity-40"
                      >
                        {busy === "send" ? "Sending…" : "Yes, send now"}
                      </button>
                      <button type="button" onClick={() => setConfirm(null)} className="link-underline">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {issue && (
            <button type="button" onClick={remove} className="link-underline text-sm text-signal">
              Delete this issue
            </button>
          )}
        </div>

        {/* ----------------------------- preview ----------------------------- */}
        <div className={`${view === "preview" ? "" : "hidden lg:block"} lg:sticky lg:top-8 lg:self-start`}>
          <div className="mb-4 flex gap-2" role="tablist" aria-label="Preview type">
            {(["website", "email"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={previewTab === t}
                onClick={() => setPreviewTab(t)}
                className={`rounded-full border px-4 py-2 text-sm font-medium capitalize ${
                  previewTab === t ? "border-ink bg-ink text-paper" : "border-line"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {previewTab === "email" ? (
            <iframe
              title="Email preview"
              sandbox=""
              srcDoc={emailHtml}
              className="h-[680px] w-full rounded-2xl border border-line bg-white"
            />
          ) : (
            <article className="max-h-[680px] overflow-y-auto rounded-2xl border border-line p-6 md:p-8">
              <p className="eyebrow">
                {values.issue_number ? `Issue ${values.issue_number.padStart(2, "0")}` : "Newsletter"}
                {values.issue_date ? ` · ${formatDate(values.issue_date)}` : ""}
              </p>
              <h2 className="mt-3 text-4xl">{values.title || "Your title"}</h2>
              {values.excerpt && <p className="mt-4 text-lg text-muted">{values.excerpt}</p>}
              {values.cover_url && (
                <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-sage">
                  <Image src={values.cover_url} alt="" fill sizes="600px" className="object-cover" />
                </div>
              )}
              <div className="mt-8">
                <Prose text={values.body || "Start writing…"} />
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

// Named wrapper so the handler above reads clearly
const confirm_ = (message: string) => window.confirm(message);
