import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { PUSH_OPT_IN_EVENTS } from "@/lib/notifications/opt-in-events";

const schema = z.object({ id: z.string().uuid(), event: z.enum(PUSH_OPT_IN_EVENTS) }).strict();

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (!isDatabaseConfigured()) return new Response(null, { status: 503 });
  const payload = await request.text();
  if (payload.length > 200) return new Response(null, { status: 413 });

  try {
    const parsed = schema.safeParse(JSON.parse(payload));
    if (!parsed.success) return new Response(null, { status: 400 });
    await prisma.$executeRaw`
      INSERT INTO "BrowserPushOptIn" ("day", "browserId", "event")
      VALUES ((now() AT TIME ZONE 'UTC')::date, ${parsed.data.id}::uuid, ${parsed.data.event})
      ON CONFLICT DO NOTHING
    `;
    return new Response(null, { status: 204 });
  } catch (error) {
    return new Response(null, { status: error instanceof SyntaxError ? 400 : 503 });
  }
}
