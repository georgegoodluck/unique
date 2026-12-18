import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { getOwnerEmail, sendMail } from "@/lib/sequenzy";

export const maxDuration = 30;

export async function POST() {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const to = getOwnerEmail();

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
  return NextResponse.json({ ok: true, to });
}
