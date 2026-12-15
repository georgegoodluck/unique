import "server-only";

const BASE_URL = "https://api.sequenzy.com/api/v1";

type SubscribeInput = {
  email: string;
  firstName?: string;
  tags?: string[];
};

export type SubscribeResult =
  | { ok: true; pendingConfirmation: boolean }
  | { ok: false; error: string };

type SubscribeResponse = {
  success?: boolean;
  error?: string;
  optIn?: { required?: boolean; emailQueued?: boolean };
};

export function isSequenzyConfigured(): boolean {
  return Boolean(process.env.SEQUENZY_API_KEY);
}

/**
 * Creates (or merges) a subscriber in Sequenzy.
 * Consent follows the workspace double opt-in setting (optInMode: "default").
 */
export async function addSubscriber({
  email,
  firstName,
  tags = ["website"],
}: SubscribeInput): Promise<SubscribeResult> {
  const apiKey = process.env.SEQUENZY_API_KEY;
  if (!apiKey) return { ok: false, error: "SEQUENZY_API_KEY is not set." };

  const listId = process.env.SEQUENZY_LIST_ID;

  try {
    const res = await fetch(`${BASE_URL}/subscribers`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        firstName, // undefined values are dropped by JSON.stringify
        tags,
        lists: listId ? [listId] : undefined,
        duplicateStrategy: "merge",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    const data = (await res.json().catch(() => null)) as SubscribeResponse | null;

    if (!res.ok || !data?.success) {
      return {
        ok: false,
        error: data?.error ?? `Sequenzy responded with status ${res.status}.`,
      };
    }

    return { ok: true, pendingConfirmation: data.optIn?.required === true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Sequenzy.",
    };
  }
}
