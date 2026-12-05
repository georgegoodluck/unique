import { handleInquiry } from "@/lib/inquiry";

export async function POST(req: Request) {
  return handleInquiry(req, "speaking");
}
