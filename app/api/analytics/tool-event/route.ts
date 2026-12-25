import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  RECOMMENDATION_BUCKET_PREFIX, RECOMMENDATION_SOURCES, RECOMMENDATION_VIEW_SLUG,
  type RecommendationBucket, type RecommendationSource,
} from "@/lib/analytics/content-recommendations";
import { CONTENT_RECOMMENDATION_TARGETS } from "@/lib/seo/content-recommendations";
import { TOOLS_DIRECTORY_RECOMMENDATION } from "@/lib/seo/popular-tool-recommendations";
import { directoryTools } from "@/lib/tools/directory";
import { checkRateLimitAsync } from "@/lib/tools/rate-limit";

const analyticsEventSchema = z.object({
  event: z.enum([
    "module_view",
    "content_recommendation_view",
    "content_recommendation_click",
    "tool_view",
    "tool_start",
    "tool_success",
    "tool_error",
    "tool_download",
    "tool_copy_result",
    "tool_share",
    "related_tool_click",
    "favorite_tool_added",
    "daily_quiz_started",
    "daily_quiz_completed",
    "typing_test_completed",
    "game_completed",
    "pwa_install",
    "search_result_clicked",
    "audience_entry_clicked",
    "tool_opened",
    "tool_started",
    "tool_completed",
    "tool_failed",
    "result_copied",
    "file_downloaded",
    "related_tool_clicked",
    "favorite_added",
    "tool_favourited",
    "official_apply_clicked",
    "alert_signup_submitted",
    "calendar_reminder_downloaded",
    "quote_shared",
    "search_performed",
    "search_no_results",
    "reminder_created",
    "user_returned",
  ]),
  tool_slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9/_-]+$/),
  module_hub: z
    .string()
    .trim()
    .min(1)
    .max(40)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
  duration_ms: z.number().int().min(0).max(600000).optional(),
});

interface DailyToolBucket {
  events: Record<string, number>;
  tools: Record<
    string,
    {
      opens: number;
      starts?: number;
      completions: number;
      failures: number;
      downloads: number;
      totalDurationMs: number;
      durationSamples: number;
    }
  >;
  searches: number;
  zeroResultSearches: number;
}

const recommendationDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const sourceSchema = z.enum(RECOMMENDATION_SOURCES);
const recommendationTargets = new Set([
  ...CONTENT_RECOMMENDATION_TARGETS.map(({ href }) => href.slice(1)),
  ...directoryTools.map(({ path }) => path.slice(1)),
  TOOLS_DIRECTORY_RECOMMENDATION.href.slice(1),
]);

async function recordRecommendation(source: RecommendationSource, event: "impressions" | "clicks") {
  const key = RECOMMENDATION_BUCKET_PREFIX + recommendationDay.format(Date.now());
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
    const previous = await tx.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
    const bucket = (previous?.valueJson ?? {}) as RecommendationBucket;
    const counts = bucket[source] ?? { impressions: 0, clicks: 0 };
    const valueJson = { ...bucket, [source]: { ...counts, [event]: counts[event] + 1 } };
    await tx.siteSetting.upsert({
      where: { key },
      create: { key, valueJson },
      update: { valueJson },
    });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const rl = await checkRateLimitAsync(`analytics:tool:${ip}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid analytics payload" }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  const { event, tool_slug, duration_ms } = parsed.data;
  if (event === "content_recommendation_view" || event === "content_recommendation_click") {
    const source = sourceSchema.safeParse(parsed.data.module_hub);
    const isView = event === "content_recommendation_view";
    const validTarget = isView ? tool_slug === RECOMMENDATION_VIEW_SLUG : recommendationTargets.has(tool_slug);
    if (!source.success || !validTarget) {
      return NextResponse.json({ ok: false, error: "Invalid recommendation payload" }, { status: 400 });
    }
    try {
      await recordRecommendation(source.data, isView ? "impressions" : "clicks");
      return NextResponse.json({ ok: true, persisted: true });
    } catch (error) {
      console.error("[analytics content recommendation]", error);
      return NextResponse.json({ ok: true, persisted: false });
    }
  }
  const dateKey = new Date().toISOString().slice(0, 10);
  const settingKey = `analytics.tools.daily.${dateKey}`;

  try {
    await prisma.$transaction(async (tx) => {
      // Serialize the read and write for this UTC bucket, including its first insert.
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${settingKey}, 0))`;
      const existing = await tx.siteSetting.findUnique({ where: { key: settingKey } });
      let bucket: DailyToolBucket = {
        events: {},
        tools: {},
        searches: 0,
        zeroResultSearches: 0,
      };

      if (existing?.valueJson && typeof existing.valueJson === "object" && !Array.isArray(existing.valueJson)) {
        const loaded = existing.valueJson as Partial<DailyToolBucket>;
        bucket = {
          events: loaded.events ?? {},
          tools: loaded.tools ?? {},
          searches: typeof loaded.searches === "number" ? loaded.searches : 0,
          zeroResultSearches:
            typeof loaded.zeroResultSearches === "number" ? loaded.zeroResultSearches : 0,
        };
      }

      bucket.events[event] = (bucket.events[event] ?? 0) + 1;
      if (event === "search_performed") bucket.searches += 1;
      if (event === "search_no_results") bucket.zeroResultSearches += 1;

      const knownTool = Object.hasOwn(bucket.tools, tool_slug);
      if (event !== "audience_entry_clicked" && event !== "search_result_clicked" &&
        tool_slug !== "universal-search" && tool_slug !== "universal-tool-search" && tool_slug !== "tools/all" &&
          (knownTool || Object.keys(bucket.tools).length < 400)) {
        const current = (knownTool ? bucket.tools[tool_slug] : undefined) ?? {
          opens: 0,
          completions: 0,
          failures: 0,
          downloads: 0,
          totalDurationMs: 0,
          durationSamples: 0,
        };
        if (event === "tool_opened" || event === "tool_view" || event === "module_view") current.opens += 1;
        if (event === "tool_started" || event === "tool_start") current.starts = (current.starts ?? 0) + 1;
        if (event === "tool_completed" || event === "tool_success") current.completions += 1;
        if (event === "tool_failed" || event === "tool_error") current.failures += 1;
        if (event === "file_downloaded" || event === "tool_download") current.downloads += 1;
        if (typeof duration_ms === "number" && duration_ms >= 0) {
          current.totalDurationMs += duration_ms;
          current.durationSamples += 1;
        }
        bucket.tools = { ...bucket.tools, [tool_slug]: current };
      }

      const jsonPayload = bucket as unknown as Prisma.InputJsonValue;
      await tx.siteSetting.upsert({
        where: { key: settingKey },
        update: { valueJson: jsonPayload },
        create: { key: settingKey, valueJson: jsonPayload },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });

    return NextResponse.json({ ok: true, persisted: true });
  } catch (err) {
    console.error("[analytics tool-event]", err);
    return NextResponse.json({ ok: true, persisted: false });
  }
}
