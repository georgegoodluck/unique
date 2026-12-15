import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { addSubscriber } from "@/lib/sequenzy";
import { createAdminClient } from "@/lib/supabase/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const reply = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status });

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`newsletter:${ip}`)) {
    return reply(
      { error: "Too many attempts. Please try again in a few minutes." },
      429,
    );
  }

  let body: { email?: unknown; firstName?: unknown; website?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }

  // Honeypot tripped: pretend success so bots learn nothing
  if (body.website) {
    return reply({ status: "subscribed", message: "You're on the list." });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const firstName =
    typeof body.firstName === "string" ? body.firstName.trim().slice(0, 60) : "";

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return reply({ error: "Please enter a valid email address." }, 400);
  }

  const db = createAdminClient();

  const { data: existing, error: lookupError } = await db
    .from("newsletter_subscribers")
    .select("id, status, synced")
    .eq("email", email)
    .maybeSingle();

  if (lookupError) {
    console.error("[newsletter:lookup]", lookupError.message);
    return reply({ error: "Couldn't subscribe right now. Please try again." }, 500);
  }

  if (existing?.synced) {
    return reply({
      status: existing.status === "pending" ? "pending" : "subscribed",
      message: "You're already on the list.",
      already: true,
    });
  }

  let id: string | undefined = existing?.id;

  if (!existing) {
    const { data, error } = await db
      .from("newsletter_subscribers")
      .insert({ email, first_name: firstName || null, source: "website" })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return reply({
          status: "subscribed",
          message: "You're already on the list.",
          already: true,
        });
      }
      console.error("[newsletter:insert]", error.message);
      return reply({ error: "Couldn't subscribe right now. Please try again." }, 500);
    }
    id = data.id;
  }

  // Push to Sequenzy. A failure here never loses the signup.
  const result = await addSubscriber({
    email,
    firstName: firstName || undefined,
  });

  let status: "pending" | "subscribed" = "subscribed";

  if (result.ok) {
    status = result.pendingConfirmation ? "pending" : "subscribed";
    await db
      .from("newsletter_subscribers")
      .update({ synced: true, sync_error: null, status })
      .eq("id", id);
  } else {
    console.error("[newsletter:sequenzy]", result.error);
    await db
      .from("newsletter_subscribers")
      .update({ sync_error: result.error.slice(0, 300) })
      .eq("id", id);
  }

  return reply({
    status,
    message:
      status === "pending"
        ? "Almost there. Check your inbox to confirm your subscription."
        : "You're on the list. Thank you for joining.",
  });
}
