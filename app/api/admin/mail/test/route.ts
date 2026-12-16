import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { sendMail } from "@/lib/mailer";

export const maxDuration = 30;

export async function POST() {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const to = process.env.CONTACT_TO_EMAIL;
  if (!to) {
    return NextResponse.json(
      { error: "CONTACT_TO_EMAIL is not set." },
      { status: 400 },
    );
  }

  const result = await sendMail({
    to,
    subject: "Test email from your website",
    html: "<p>If you can read this, email notifications from your website are working.</p>",
    idempotencyKey: `test-${Date.now()}`,
    trackAs: "site-test",
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }
  return NextResponse.json({ ok: true, provider: result.provider, to });
}
