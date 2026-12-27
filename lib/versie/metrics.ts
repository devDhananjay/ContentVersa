import { getRedisClient } from "@/lib/redis";
import type { VersieReply } from "./protocol";

const metricsKey = (date: Date) => `versie:metrics:v2:${date.toISOString().slice(0, 10)}`;

type Metrics = {
  source: VersieReply["source"] | "interrupted";
  latencyMs: number;
  attachment: boolean;
  dictated: boolean;
  recommended?: string;
  executed?: boolean;
  model?: string;
  tokens?: number;
};

export async function recordVersieMetrics(event: Metrics) {
  if (process.env.VERSIE_METRICS !== "true") return;
  console.info("[versie]", JSON.stringify(event));
  try {
    const redis = await getRedisClient();
    if (!redis) return;
    const key = metricsKey(new Date());
    const update = redis.multi()
      .hincrby(key, "requests", 1)
      .hincrby(key, "latencyMs", event.latencyMs)
      .hincrby(key, `source:${event.source}`, 1)
      .expire(key, 30 * 24 * 60 * 60);
    if (event.dictated) update.hincrby(key, "dictated", 1);
    if (event.attachment) update.hincrby(key, "attachments", 1);
    if (event.executed) update.hincrby(key, "executions", 1);
    if (event.tokens) update.hincrby(key, "tokens", event.tokens);
    if (event.recommended) update.hincrby(key, `link:${event.recommended}`, 1);
    await update.exec();
  } catch {
    console.warn("[versie] aggregate metrics unavailable");
  }
}

export async function getVersieMetrics() {
  if (process.env.VERSIE_METRICS !== "true") return null;
  try {
    const redis = await getRedisClient();
    if (!redis) return null;
    const days = await Promise.all(Array.from({ length: 7 }, (_, day) =>
      redis.hgetall(metricsKey(new Date(Date.now() - day * 86_400_000)))));
    const totals: Record<string, number> = {};
    for (const day of days) {
      for (const [key, value] of Object.entries(day)) totals[key] = (totals[key] ?? 0) + Number(value);
    }
    return {
      requests: totals.requests ?? 0,
      executions: totals.executions ?? 0,
      dictated: totals.dictated ?? 0,
      unavailable: (totals["source:unavailable"] ?? 0) + (totals["source:interrupted"] ?? 0),
      tokens: totals.tokens ?? 0,
      averageMs: totals.requests ? Math.round(totals.latencyMs / totals.requests) : 0,
      topLinks: Object.entries(totals).filter(([key]) => key.startsWith("link:"))
        .sort(([, left], [, right]) => right - left).slice(0, 5)
        .map(([key, count]) => ({ path: key.slice(5), count })),
    };
  } catch {
    return null;
  }
}
