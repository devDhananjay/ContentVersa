import { z } from "zod";
import { recordPushReceipt } from "@/lib/notifications/push-delivery-metrics";

const receipt = z.object({ id: z.string().uuid(), event: z.enum(["received", "opened"]) }).strict();

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const payload = await request.text();
  if (payload.length > 200) return new Response(null, { status: 413 });

  try {
    const parsed = receipt.safeParse(JSON.parse(payload));
    if (!parsed.success) return new Response(null, { status: 400 });
    await recordPushReceipt(parsed.data.id, parsed.data.event === "opened");
    return new Response(null, { status: 204 });
  } catch (error) {
    return new Response(null, { status: error instanceof SyntaxError ? 400 : 503 });
  }
}
