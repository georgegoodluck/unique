import "server-only";
import { NextResponse } from "next/server";
import { Resend } from "resend";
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

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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
  const { error } = await db.from("messages").insert({
    kind,
    name,
    email,
    organisation: organisation || null,
    subject: subject || null,
    message,
    event_date: eventDate || null,
  });

  if (error) {
    console.error("[inquiry]", error.message);
    return fail("Couldn't send your message. Please try again.", 500);
  }

  // Notification email is best-effort: the message is already saved
  if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const label = kind === "speaking" ? "Speaking inquiry" : "New message";
      await resend.emails.send({
        from: process.env.RESEND_FROM ?? "Unique <onboarding@resend.dev>",
        to: process.env.CONTACT_TO_EMAIL,
        replyTo: email,
        subject: `${label}: ${subject || name}`,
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
    } catch (err) {
      console.error("[inquiry:email]", err);
    }
  }

  return NextResponse.json({ message: "Message sent. Thank you!" });
}
