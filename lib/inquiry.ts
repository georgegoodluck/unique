import "server-only";
import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { createAdminClient } from "@/lib/supabase/admin";

export type InquiryKind = "contact" | "speaking";

type Payload = {
  name?: unknown;
  email?: unknown;
  organisation?: unknown;
  subject?: unknown;
  message?: unknown;
  event_date?: unknown;
  website?: unknown; // honeypot
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

// Escapes HTML, plus braces so visitor text is never read as {{variables}}
const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function handleInquiry(req: Request, kind: InquiryKind) {
  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  // Honeypot tripped: pretend success so bots learn nothing
  if (body.website) {
    return NextResponse.json({ message: "Message sent. Thank you!" });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 254).toLowerCase();
  const organisation = clean(body.organisation, 160);
  const subject = clean(body.subject, 160);
  const message = clean(body.message, 5000);
  const eventDate = clean(body.event_date, 120);

  if (!name || !message) return fail("Please add your name and a message.", 400);
  if (!EMAIL_RE.test(email)) return fail("Please enter a valid email.", 400);

  const db = createAdminClient();
  const { data: saved, error } = await db
    .from("messages")
    .insert({
      kind,
      name,
      email,
      organisation: organisation || null,
      subject: subject || null,
      message,
      event_date: eventDate || null,
    })
    .select("id")
    .single();

  if (error || !saved) {
    console.error("[inquiry]", error?.message);
    return fail("Couldn't send your message. Please try again.", 500);
  }

  // The message is safely stored. Now tell the owner, and record the outcome.
  const label = kind === "speaking" ? "Speaking inquiry" : "New message";
  const to = process.env.CONTACT_TO_EMAIL;

  let notified = false;
  let notifyError: string | null = null;

  if (!to) {
    notifyError = "CONTACT_TO_EMAIL is not set.";
  } else {
    const result = await sendMail({
      to,
      subject: `${label}: ${subject || name}`.replace(/[\r\n]+/g, " "),
      replyTo: email,
      idempotencyKey: `inquiry-${saved.id}`,
      trackAs: kind === "speaking" ? "speaking-inquiry" : "contact-message",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;color:#14110f">
          <h2 style="margin:0 0 16px">${label}</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${organisation ? `<p><strong>Organisation:</strong> ${escapeHtml(organisation)}</p>` : ""}
          ${eventDate ? `<p><strong>Event date:</strong> ${escapeHtml(eventDate)}</p>` : ""}
          <p style="white-space:pre-wrap;border-left:3px solid #e8552d;padding-left:12px">${escapeHtml(message)}</p>
        </div>`,
    });

    notified = result.ok;
    notifyError = result.ok ? null : result.error.slice(0, 500);
  }

  if (notifyError) console.error("[inquiry:email]", notifyError);

  // Fails quietly if the notified column hasn't been created yet
  await db
    .from("messages")
    .update({ notified, notify_error: notifyError })
    .eq("id", saved.id);

  return NextResponse.json({ message: "Message sent. Thank you!" });
}
