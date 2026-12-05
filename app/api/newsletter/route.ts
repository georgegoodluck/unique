import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { email?: string; website?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot tripped: pretend success so bots learn nothing
  if (body.website) {
    return NextResponse.json({ message: "You're in. Thank you!" });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const db = createAdminClient();
  const { error } = await db.from("newsletter_subscribers").insert({ email });

  if (error) {
    // 23505 = unique violation: already subscribed
    if (error.code === "23505") {
      return NextResponse.json({ message: "You're already on the list." });
    }
    console.error("[newsletter]", error.message);
    return NextResponse.json(
      { error: "Couldn't subscribe right now. Please try again." },
      { status: 500 },
    );
  }

  // Welcome email is best-effort: a failure must not undo the signup
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.RESEND_FROM ?? "Unique <onboarding@resend.dev>",
        to: email,
        subject: "Welcome. Glad you're here.",
        html: `
          <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#14110f">
            <h1 style="font-weight:500">Welcome.</h1>
            <p>Thanks for joining. I'll share what I'm building, the conversations I'm having, and the lessons along the way where health, young people and social change meet.</p>
            <p>- Unique</p>
          </div>`,
      });
    } catch (err) {
      console.error("[newsletter:welcome-email]", err);
    }
  }

  return NextResponse.json({ message: "You're in. Thank you!" });
}
