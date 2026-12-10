import { NextResponse } from "next/server";
import { z } from "zod";
import { createBusinessEnquiry, StorageUnavailableError } from "@/lib/tools/alerts-store";
import { checkRateLimit, clientIpFromRequest } from "@/lib/tools/rate-limit";

const enquirySchema = z.object({
  kind: z.enum(["school_erp", "sponsorship", "api_access", "seller_pilot"]),
  institution: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(120),
  studentCount: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(500).optional(),
  consent: z.literal(true),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`enquiry:${clientIpFromRequest(req)}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before submitting again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  try {
    const parsed = enquirySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please complete all required fields and consent." }, { status: 400 });
    }
    const { key } = await createBusinessEnquiry(parsed.data);
    return NextResponse.json({ ok: true, referenceId: key });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json({ error: "Could not record enquiry." }, { status: 500 });
  }
}
