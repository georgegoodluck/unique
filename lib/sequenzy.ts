import "server-only";
import { siteConfig } from "@/lib/site";

const BASE_URL = "https://api.sequenzy.com/api/v1";

export type Failure = {
  ok: false;
  error: string;
  status?: number;
  code?: string;
};

type Envelope = { success?: boolean; error?: string; code?: string };
type ApiResult<T> = { ok: true; data: T & Envelope } | Failure;

async function request<T extends object = object>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT";
    body?: unknown;
    idempotencyKey?: string;
    timeoutMs?: number;
  } = {},
): Promise<ApiResult<T>> {
  const apiKey = process.env.SEQUENZY_API_KEY;
  if (!apiKey) return { ok: false, error: "SEQUENZY_API_KEY is not set." };

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(options.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...(options.idempotencyKey
          ? { "Idempotency-Key": options.idempotencyKey }
          : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(options.timeoutMs ?? 10000),
    });

    const data = (await res.json().catch(() => null)) as
      | (T & Envelope)
      | null;

    if (!res.ok || !data?.success) {
      return {
        ok: false,
        error: data?.error ?? `Sequenzy responded with status ${res.status}.`,
        status: res.status,
        code: data?.code,
      };
    }
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Sequenzy.",
    };
  }
}

export function isSequenzyConfigured(): boolean {
  return Boolean(process.env.SEQUENZY_API_KEY);
}

/** Where owner alerts and test emails go: CONTACT_TO_EMAIL, or the site email. */
export function getOwnerEmail(): string {
  return process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.email;
}

// ------------------------------------------------------------- subscribers
export type SubscribeResult =
  | { ok: true; pendingConfirmation: boolean }
  | { ok: false; error: string };

/** Creates or merges a subscriber. Consent follows the workspace opt-in setting. */
export async function addSubscriber(input: {
  email: string;
  firstName?: string;
  tags?: string[];
}): Promise<SubscribeResult> {
  const listId = process.env.SEQUENZY_LIST_ID;

  const res = await request<{ optIn?: { required?: boolean } }>("/subscribers", {
    method: "POST",
    timeoutMs: 8000,
    body: {
      email: input.email,
      firstName: input.firstName,
      tags: input.tags ?? ["website"],
      lists: listId ? [listId] : undefined,
      duplicateStrategy: "merge",
    },
  });

  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, pendingConfirmation: res.data.optIn?.required === true };
}

// ----------------------------------------------------------- transactional
export type MailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  idempotencyKey?: string;
  trackAs?: string;
};

export type MailResult = { ok: true } | { ok: false; error: string };

/** Sends one transactional email. Never throws. */
export async function sendMail(mail: MailInput): Promise<MailResult> {
  const res = await request("/transactional/send", {
    method: "POST",
    idempotencyKey: mail.idempotencyKey,
    body: {
      to: mail.to,
      subject: mail.subject,
      body: mail.html,
      // Must be a domain verified in Sequenzy, otherwise it is ignored
      from: process.env.SEQUENZY_FROM || undefined,
      replyTo: mail.replyTo,
      trackAs: mail.trackAs,
    },
  });
  return res.ok ? { ok: true } : { ok: false, error: res.error };
}

// --------------------------------------------------------------- campaigns
export type CampaignDraft = {
  name: string;
  subject: string;
  previewText: string;
  html: string;
};

type CampaignPayload = { campaign?: { id: string; status?: string } };

/** Creates the campaign draft, or updates the one this issue already has. */
export async function saveCampaignDraft(
  existingId: string | null | undefined,
  draft: CampaignDraft,
): Promise<{ ok: true; id: string } | Failure> {
  const listId = process.env.SEQUENZY_LIST_ID;
  const body = {
    name: draft.name,
    subject: draft.subject,
    previewText: draft.previewText.trim() || undefined,
    html: draft.html,
    ...(listId ? { listIds: [listId] } : {}),
  };

  if (existingId) {
    const updated = await request<CampaignPayload>(`/campaigns/${existingId}`, {
      method: "PUT",
      body,
    });
    if (updated.ok && updated.data.campaign) {
      return { ok: true, id: updated.data.campaign.id };
    }
    // Deleted inside Sequenzy: fall through and create a fresh draft
    if (!updated.ok && updated.status !== 404) return updated;
  }

  const created = await request<CampaignPayload>("/campaigns", {
    method: "POST",
    body,
  });
  if (!created.ok) return created;
  if (!created.data.campaign) {
    return { ok: false, error: "Sequenzy did not return a campaign." };
  }
  return { ok: true, id: created.data.campaign.id };
}

export async function sendCampaignTest(campaignId: string, to: string) {
  return request(`/campaigns/${campaignId}/test`, {
    method: "POST",
    body: { to },
  });
}

/** Live recipient count, so the owner confirms exactly who gets it. */
export async function getCampaignAudience(
  campaignId: string,
): Promise<{ ok: true; count: number; summary: string } | Failure> {
  const res = await request<{
    recipientCount?: number;
    audience?: { summary?: string };
  }>(`/campaigns/${campaignId}/audience`);

  if (!res.ok) return res;
  return {
    ok: true,
    count: res.data.recipientCount ?? 0,
    summary: res.data.audience?.summary ?? "",
  };
}

export async function sendCampaignNow(
  campaignId: string,
): Promise<{ ok: true; status: string } | Failure> {
  const res = await request<{ campaign?: { status?: string } }>(
    `/campaigns/${campaignId}/send`,
    { method: "POST", body: {} },
  );
  if (!res.ok) return res;
  return { ok: true, status: res.data.campaign?.status ?? "scheduled" };
}
