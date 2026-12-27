import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { biodataDraftSchema } from "@/lib/tools/biodata-draft";

export const dynamic = "force-dynamic";

const responseHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: responseHeaders });
const unavailable = () => reply({ error: "Saved biodata is temporarily unavailable." }, 503);
const maxBytes = 700_000;

async function authorize() {
  if (!isDatabaseConfigured()) return unavailable();
  const session = await getCurrentUser();
  const userId = session && session.role !== "GUEST" && session.sub !== "demo" ? await resolveUserId(session) : null;
  return userId ?? reply({ error: "Sign in to access your saved biodata." }, 401);
}

function isCrossOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return site === "cross-site" || site === "same-site";
}

export async function GET() {
  try {
    const userId = await authorize();
    if (typeof userId !== "string") return userId;
    const saved = await prisma.marriageBiodata.findUnique({ where: { userId } });
    return reply({
      saved: saved ? {
        draft: { data: saved.details, template: saved.template, photo: saved.photo ?? "" },
        updatedAt: saved.updatedAt.toISOString(),
      } : null,
    });
  } catch {
    return unavailable();
  }
}

export async function PUT(request: Request) {
  if (isCrossOrigin(request)) return reply({ error: "Invalid request origin." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply({ error: "Send a JSON biodata draft." }, 415);
  }
  try {
    const userId = await authorize();
    if (typeof userId !== "string") return userId;
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Missing biodata draft." }, 400);
    let bytes = 0;
    let body = "";
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return reply({ error: "This biodata is too large. Try a smaller photo." }, 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    let json: unknown;
    try { json = JSON.parse(body + decoder.decode()); }
    catch { return reply({ error: "Invalid biodata draft." }, 400); }
    const parsed = biodataDraftSchema.safeParse(json);
    if (!parsed.success) return reply({ error: "Check the details and photo before saving." }, 422);
    const { data, template, photo } = parsed.data;
    const entry = { details: data, template, photo: photo || null };
    const saved = await prisma.marriageBiodata.upsert({
      where: { userId }, create: { userId, ...entry }, update: entry, select: { updatedAt: true },
    });
    return reply({ saved: { draft: parsed.data, updatedAt: saved.updatedAt.toISOString() } });
  } catch {
    return unavailable();
  }
}

export async function DELETE(request: Request) {
  if (isCrossOrigin(request)) return reply({ error: "Invalid request origin." }, 403);
  try {
    const userId = await authorize();
    if (typeof userId !== "string") return userId;
    await prisma.marriageBiodata.deleteMany({ where: { userId } });
    return reply({ saved: null });
  } catch {
    return unavailable();
  }
}
