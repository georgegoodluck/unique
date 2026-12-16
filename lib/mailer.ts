import "server-only";
import { Resend } from "resend";

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  idempotencyKey?: string;
  trackAs?: string;
};

export type MailResult =
  | { ok: true; provider: "sequenzy" | "resend" }
  | { ok: false; error: string };

const SEQUENZY_SEND_URL = "https://api.sequenzy.com/api/v1/transactional/send";

async function viaSequenzy(mail: MailInput): Promise<MailResult> {
  const apiKey = process.env.SEQUENZY_API_KEY;
  if (!apiKey) return { ok: false, error: "SEQUENZY_API_KEY is not set." };

  try {
    const res = await fetch(SEQUENZY_SEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(mail.idempotencyKey
          ? { "Idempotency-Key": mail.idempotencyKey }
          : {}),
      },
      body: JSON.stringify({
        to: mail.to,
        subject: mail.subject,
        body: mail.html,
        // Must be a domain verified in Sequenzy, otherwise Sequenzy ignores it
        // and uses the default sender profile.
        from: process.env.SEQUENZY_FROM || undefined,
        replyTo: mail.replyTo,
        trackAs: mail.trackAs,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const data = (await res.json().catch(() => null)) as {
      success?: boolean;
      error?: string;
    } | null;

    if (!res.ok || !data?.success) {
      return {
        ok: false,
        error: data?.error ?? `Sequenzy responded with status ${res.status}.`,
      };
    }
    return { ok: true, provider: "sequenzy" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Sequenzy.",
    };
  }
}

async function viaResend(mail: MailInput): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "RESEND_API_KEY is not set." };

  try {
    const resend = new Resend(apiKey);
    // Resend returns { data, error } instead of throwing
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM ?? "Unique <onboarding@resend.dev>",
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      replyTo: mail.replyTo,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, provider: "resend" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Resend.",
    };
  }
}

/** Tries Sequenzy first (if configured), then Resend. Never throws. */
export async function sendMail(mail: MailInput): Promise<MailResult> {
  const errors: string[] = [];

  if (process.env.SEQUENZY_API_KEY) {
    const result = await viaSequenzy(mail);
    if (result.ok) return result;
    errors.push(`Sequenzy: ${result.error}`);
  }

  if (process.env.RESEND_API_KEY) {
    const result = await viaResend(mail);
    if (result.ok) return result;
    errors.push(`Resend: ${result.error}`);
  }

  if (errors.length === 0) {
    errors.push(
      "No email provider configured. Set SEQUENZY_API_KEY or RESEND_API_KEY.",
    );
  }
  return { ok: false, error: errors.join(" | ") };
}
