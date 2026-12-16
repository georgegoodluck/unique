import "server-only";
import { siteConfig } from "@/lib/site";

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  idempotencyKey?: string;
  trackAs?: string;
};

export type MailResult = { ok: true } | { ok: false; error: string };

const SEND_URL = "https://api.sequenzy.com/api/v1/transactional/send";

/** Where owner alerts go: CONTACT_TO_EMAIL, or the site's public email. */
export function getOwnerEmail(): string {
  return process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;
}

/** Sends one transactional email through Sequenzy. Never throws. */
export async function sendMail(mail: MailInput): Promise<MailResult> {
  const apiKey = process.env.SEQUENZY_API_KEY;
  if (!apiKey) return { ok: false, error: "SEQUENZY_API_KEY is not set." };

  try {
    const res = await fetch(SEND_URL, {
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
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Sequenzy.",
    };
  }
}
