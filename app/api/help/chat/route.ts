import { after, NextResponse } from "next/server";
import { z } from "zod";
import { respondToHelpChat } from "@/lib/help/chat-respond";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";
import { issueVersieSpeechTicket } from "@/lib/mascot/reply-voice";
import { VERSIE_GREETING } from "@/lib/mascot/versie-recording";
import { ChatRequestError, readChatJson, versieChatFields } from "@/lib/versie/request";
import type { VersieEvent } from "@/lib/versie/protocol";

const bodySchema = z.object({
  ...versieChatFields,
  message: z.string().max(2000).optional(),
  welcome: z.boolean().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
  pagePath: z.string().max(200).optional(),
  locale: z.enum(["en", "hi"]).optional(),
  replyLocale: z.enum(["en", "hi"]).optional(),
  voice: z.boolean().optional(),
}).refine(data => data.versie === 2 ? !data.welcome : (data.message?.length ?? 0) <= 500 && !data.attachment);

export async function POST(req: Request) {
  try {
    const json = await readChatJson(req);
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (!parsed.data.welcome && !parsed.data.message?.trim()) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    if (!parsed.data.welcome) {
      const user = await getCurrentUser();
      const identity = user ? `user:${user.sub}` : `ip:${clientIpFromRequest(req)}`;
      const burst = await checkRateLimitAsync(`ai-chat:burst:${identity}`, 15, 5 * 60_000);
      const limit = burst.allowed
        ? await checkRateLimitAsync(`ai-chat:day:${identity}`, user ? 80 : 25, 24 * 60 * 60_000)
        : burst;
      if (!limit.allowed) {
        return NextResponse.json(
          { error: burst.allowed ? "Daily AI message limit reached." : "Too many AI requests. Please wait a few minutes." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
        );
      }
      if (parsed.data.versie === 2) {
        const workload = await checkRateLimitAsync("versie:global:minute", 240, 60_000);
        if (!workload.allowed) {
          return NextResponse.json({ error: "Versie is busy. Try again shortly." }, {
            status: 429, headers: { "Retry-After": String(workload.retryAfterSec) },
          });
        }
      }
      if (parsed.data.attachment) {
        const uploads = await checkRateLimitAsync(`versie:attachment:day:${identity}`, user ? 12 : 5, 24 * 60 * 60_000);
        if (!uploads.allowed) {
          return NextResponse.json({ error: "Daily attachment limit reached." }, {
            status: 429, headers: { "Retry-After": String(uploads.retryAfterSec) },
          });
        }
      }
    }

    if (parsed.data.versie === 2) {
      const { respondToVersie } = await import("@/lib/versie/respond");
      const cancellation = new AbortController();
      const signal = AbortSignal.any([req.signal, cancellation.signal]);
      const telemetry: Array<() => Promise<void>> = [];
      const started = Date.now();
      after(async () => { await Promise.all(telemetry.map(work => work())); });
      const input = {
        message: parsed.data.message!.trim(),
        history: parsed.data.history,
        pagePath: parsed.data.pagePath,
        language: parsed.data.language ?? parsed.data.replyLocale ?? "auto",
        attachment: parsed.data.attachment,
        dictated: parsed.data.dictated,
        track: (work: () => Promise<void>) => telemetry.push(work),
      };
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          const write = (event: VersieEvent) => {
            if (!signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
          };
          try {
            const result = await respondToVersie(input, text => write({ type: "delta", text }), signal);
            write({ type: "done", result });
          } catch {
            if (process.env.VERSIE_METRICS === "true" && !signal.aborted) {
              const latencyMs = Date.now() - started;
              telemetry.push(async () => {
                const { recordVersieMetrics } = await import("@/lib/versie/metrics");
                await recordVersieMetrics({ source: "interrupted", latencyMs, dictated: Boolean(input.dictated), attachment: Boolean(input.attachment) });
              });
            }
            write({ type: "error" });
          } finally {
            if (!cancellation.signal.aborted) controller.close();
          }
        },
        cancel() { cancellation.abort(); },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "private, no-store, no-transform",
          "X-Accel-Buffering": "no",
        },
      });
    }

    const result = await respondToHelpChat({
      message: parsed.data.message?.trim() ?? "",
      welcome: parsed.data.welcome,
      history: parsed.data.history,
      pagePath: parsed.data.pagePath,
      locale: parsed.data.locale,
      replyLocale: parsed.data.replyLocale,
    });

    return NextResponse.json({
      ok: true,
      reply: result.reply,
      source: result.source,
      links: result.links ?? [],
      voiceTicket: parsed.data.voice && parsed.data.replyLocale
        ? await issueVersieSpeechTicket(
            parsed.data.welcome ? VERSIE_GREETING[parsed.data.replyLocale] : result.reply,
            parsed.data.replyLocale,
          )
        : undefined,
    });
  } catch (err) {
    if (err instanceof ChatRequestError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[help/chat] request failed");
    return NextResponse.json({ error: "Help chat failed" }, { status: 500 });
  }
}
