import { fetchVersieSpeech } from "@/lib/mascot/reply-voice";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  const ticket = body && typeof body === "object" && "ticket" in body ? body.ticket : undefined;
  if (typeof ticket !== "string" || !ticket || ticket.length > 60_000) {
    return new Response(null, { status: 400 });
  }
  const limit = await checkRateLimitAsync(`versie:voice:${clientIpFromRequest(req)}`, 15, 5 * 60_000);
  if (!limit.allowed) {
    return new Response(null, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }
  return fetchVersieSpeech(ticket, req.signal);
}
