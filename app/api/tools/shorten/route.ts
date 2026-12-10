import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const schema = z.object({
  url: z.string().trim().min(8).max(1500),
});

const BLOCKED_HOST_RE =
  /^(?:localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|0\.0\.0\.0|\[?::1\]?|.*\.local|.*\.internal)$/i;

const SUSPICIOUS_RE =
  /\b(?:phish|login-verify|wallet-drain|free-nitro|stealer|apk-download)\b|\.exe$|\.scr$|\.bat$/i;

function validateTargetUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password) return null;
    if (BLOCKED_HOST_RE.test(parsed.hostname)) return null;
    if (SUSPICIOUS_RE.test(parsed.href)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const ip = clientIpFromRequest(req);
  const limit = await checkRateLimitAsync(`shorten:${ip}`, 10, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many short-link requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database storage is unavailable." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid http/https URL." }, { status: 400 });
  }

  const safeUrl = validateTargetUrl(parsed.data.url);
  if (!safeUrl) {
    return NextResponse.json(
      { error: "URL rejected by safety policy (only public http/https URLs are permitted)." },
      { status: 400 },
    );
  }

  const code = randomBytes(4).toString("base64url").slice(0, 6);
  const key = `shorturl.${code}`;
  await prisma.siteSetting.create({
    data: {
      key,
      valueJson: {
        code,
        targetUrl: safeUrl.toString(),
        clicks: 0,
        active: true,
        createdAt: new Date().toISOString(),
      },
    },
  });

  return NextResponse.json({
    ok: true,
    code,
    shortPath: `/s/${code}`,
    targetUrl: safeUrl.toString(),
  });
}
