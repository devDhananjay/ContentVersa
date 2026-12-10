import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { respondToCvAiChat } from "@/lib/ai/cv-ai-respond";
import { CV_AI_MODES } from "@/lib/ai/cv-ai-modes";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const modeSet = new Set(CV_AI_MODES.map((m) => m.id));

const bodySchema = z.object({
  message: z.string().trim().min(1).max(12000),
  mode: z.string().max(40).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(8000),
      })
    )
    .max(12)
    .optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const ip = clientIpFromRequest(req);
  const identity = user ? `user:${user.sub}` : `ip:${ip}`;

  const burst = await checkRateLimitAsync(`ai-chat:burst:${identity}`, 15, 5 * 60_000);
  if (!burst.allowed) {
    return NextResponse.json(
      { error: "Too many AI requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(burst.retryAfterSec) } },
    );
  }

  const dailyMax = user ? 80 : 25;
  const daily = await checkRateLimitAsync(`ai-chat:day:${identity}`, dailyMax, 24 * 60 * 60_000);
  if (!daily.allowed) {
    return NextResponse.json(
      {
        error: user
          ? "Daily AI message limit reached. Please try again tomorrow."
          : "Guest AI limit reached for today. Sign in for higher daily limits.",
      },
      { status: 429, headers: { "Retry-After": String(daily.retryAfterSec) } },
    );
  }

  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const mode =
      parsed.data.mode && modeSet.has(parsed.data.mode as never)
        ? parsed.data.mode
        : "ask";

    const result = await respondToCvAiChat({
      message: parsed.data.message,
      mode,
      history: parsed.data.history,
    });

    return NextResponse.json({
      ok: true,
      reply: result.reply,
      source: result.source,
      links: result.links ?? [],
    });
  } catch (err) {
    console.error("[ai/chat]", err instanceof Error ? err.message : "error");
    return NextResponse.json({ error: "ContentVerse India AI failed" }, { status: 500 });
  }
}
