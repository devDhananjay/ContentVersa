import { existsSync } from "node:fs";
import { open, readFile } from "node:fs/promises";
import path from "node:path";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  cardContentIdForSlot,
  contentVerseRoot,
  formatIstSlotTime,
  istDateParts,
  istDayStart,
  listMetaScheduleSlots,
  type MetaScheduleKind,
} from "@/lib/meta/social-schedule";
import { readMetaSchedulePreviewCache } from "@/lib/meta/schedule-preview";

export type PlatformPostStatus = "posted" | "failed" | "pending";
export type SlotOverallStatus = "upcoming" | "waiting" | "posted" | "partial" | "failed" | "missed";

export type MetaSchedulePlatformState = {
  status: PlatformPostStatus;
  permalink: string | null;
  error: string | null;
};

export type MetaScheduleSlotStatus = {
  id: string;
  time: string;
  minute: number;
  kind: MetaScheduleKind;
  label: string;
  title: string;
  contentId: string | null;
  image: string | null;
  content: string | null;
  href: string | null;
  overall: SlotOverallStatus;
  canPublish: boolean;
  facebook: MetaSchedulePlatformState;
  instagram: MetaSchedulePlatformState;
  error: string | null;
};

type ScheduleStateRow = {
  contentId?: string;
  contentType?: string;
  title?: string;
  facebook?: string;
  instagram?: string;
  error?: string;
};

type PublishLogRow = {
  contentId: string;
  contentType: string;
  platform: string;
  permalink: string | null;
  status: string;
  error: string | null;
  publishedBy: string;
  createdAt: Date;
};

const EMPTY_PLATFORM: MetaSchedulePlatformState = {
  status: "pending",
  permalink: null,
  error: null,
};

async function readScheduleState(dateKey: string): Promise<Record<string, ScheduleStateRow> & { _run?: { error?: string | null } }> {
  const file = path.join(contentVerseRoot(), "data/meta-social-schedule", `${dateKey}.json`);
  try {
    const raw = JSON.parse(await readFile(file, "utf8")) as Record<string, ScheduleStateRow> & {
      _run?: { error?: string | null };
    };
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

async function readLatestRunError(dateKey: string, state: { _run?: { error?: string | null } }) {
  if (state._run?.error) return state._run.error;
  const logFile = process.env.META_SOCIAL_LOG || "/home/ec2-user/logs/meta-social.log";
  if (!existsSync(logFile)) return null;
  try {
    const handle = await open(logFile, "r");
    const stat = await handle.stat();
    const size = Math.min(stat.size, 12000);
    const buffer = Buffer.alloc(size);
    await handle.read(buffer, 0, size, Math.max(0, stat.size - size));
    await handle.close();
    const lines = buffer.toString("utf8").split("\n");
    let sawToday = false;
    let lastError: string | null = null;
    for (const line of lines) {
      const cron = line.match(/\[cron\] meta-social (\S+)/);
      if (cron) {
        sawToday = istDateParts(new Date(cron[1])).dateKey === dateKey;
        if (sawToday) lastError = null;
      }
      const failed = line.match(/\[meta-social\] failed (.+)$/);
      if (sawToday && failed) lastError = failed[1].trim();
    }
    return lastError;
  } catch {
    return null;
  }
}

function latestByPlatform(logs: PublishLogRow[], platform: "FACEBOOK" | "INSTAGRAM") {
  const rows = logs.filter((row) => row.platform === platform);
  const success = [...rows].reverse().find((row) => row.status === "SUCCESS");
  if (success) {
    return {
      status: "posted" as const,
      permalink: success.permalink,
      error: null,
    };
  }
  const failed = rows.at(-1);
  if (failed?.status === "FAILED") {
    return {
      status: "failed" as const,
      permalink: null,
      error: failed.error,
    };
  }
  return EMPTY_PLATFORM;
}

function overallStatus(
  nowMinutes: number,
  start: number,
  windowEnd: number,
  facebook: MetaSchedulePlatformState,
  instagram: MetaSchedulePlatformState
): SlotOverallStatus {
  const posted = Number(facebook.status === "posted") + Number(instagram.status === "posted");
  if (posted === 2) return "posted";
  if (posted === 1) return "partial";
  if (nowMinutes < start) return "upcoming";
  if (facebook.status === "failed" || instagram.status === "failed") {
    return nowMinutes >= windowEnd ? "failed" : "failed";
  }
  if (nowMinutes >= windowEnd) return "missed";
  return "waiting";
}

function newsHourForBlog(
  blogId: string,
  logs: PublishLogRow[],
  state: Record<string, ScheduleStateRow>
) {
  const mapped = Object.entries(state).find(
    ([slotId, row]) => slotId.startsWith("news:") && "contentId" in row && row.contentId === blogId
  );
  if (mapped) return Number(mapped[0].slice(5));
  const first = logs
    .filter((row) => row.contentType === "BLOG" && row.contentId === blogId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
  return first ? istDateParts(first.createdAt).hour : null;
}

export async function getTodayMetaSchedule(now = new Date()) {
  const parts = istDateParts(now);
  const slots = listMetaScheduleSlots(now);
  const state = await readScheduleState(parts.dateKey);
  const runError = await readLatestRunError(parts.dateKey, state);
  const previewCache = await readMetaSchedulePreviewCache(parts.dateKey);
  const previews = new Map((previewCache?.payload.slots ?? []).map((slot) => [slot.slotId, slot]));
  const logs = isDatabaseConfigured()
    ? await prisma.metaPublishLog.findMany({
        where: { createdAt: { gte: istDayStart(parts.dateKey) } },
        orderBy: { createdAt: "asc" },
        select: {
          contentId: true,
          contentType: true,
          platform: true,
          permalink: true,
          status: true,
          error: true,
          publishedBy: true,
          createdAt: true,
        },
      })
    : [];

  const blogIds = [
    ...new Set([
      ...logs.filter((row) => row.contentType === "BLOG").map((row) => row.contentId),
      ...Object.entries(state)
        .filter(([slotId]) => slotId !== "_run")
        .map(([, row]) => ("contentId" in row ? row.contentId : undefined))
        .filter((id): id is string => Boolean(id && !id.includes(":"))),
    ]),
  ];
  const blogs = blogIds.length
    ? await prisma.blog.findMany({
        where: { id: { in: blogIds } },
        select: { id: true, title: true },
      })
    : [];
  const blogTitles = new Map(blogs.map((blog) => [blog.id, blog.title]));

  const items: MetaScheduleSlotStatus[] = slots.map((slot) => {
    const saved = state[slot.id];
    let contentId = saved?.contentId ?? null;
    let matched: PublishLogRow[] = [];

    if (slot.kind === "news") {
      const hour = Number(slot.id.slice(5));
      const newsLogs = logs.filter(
        (row) => row.contentType === "BLOG" && (row.publishedBy === "cron-meta-social" || row.publishedBy === "admin-meta-schedule")
      );
      const hourLogs = newsLogs.filter((row) => newsHourForBlog(row.contentId, newsLogs, state) === hour);
      const successful = hourLogs.find((row) => row.status === "SUCCESS")?.contentId;
      const blogId = contentId || successful || hourLogs.at(-1)?.contentId || null;
      contentId = blogId;
      matched = blogId ? logs.filter((row) => row.contentType === "BLOG" && row.contentId === blogId) : [];
      if (!saved?.contentId && !hourLogs.length) matched = [];
    } else {
      const expected = cardContentIdForSlot(slot.id, parts.dateKey);
      if (expected?.endsWith(":")) {
        matched = logs.filter((row) => row.contentId.startsWith(expected));
        contentId = contentId || matched.at(-1)?.contentId || null;
      } else if (expected) {
        contentId = expected;
        matched = logs.filter((row) => row.contentId === expected);
      }
    }

    const facebook = latestByPlatform(matched, "FACEBOOK");
    const instagram = latestByPlatform(matched, "INSTAGRAM");
    let overall = overallStatus(parts.minutes, slot.minute, slot.windowEnd, facebook, instagram);
    const preview = previews.get(slot.id);
    const title =
      preview?.title ||
      saved?.title ||
      (contentId && blogTitles.get(contentId)) ||
      (slot.kind === "tool" && contentId ? contentId.split(":").at(-1) || slot.label : slot.label);
    const slotError = facebook.error || instagram.error || saved?.error || null;
    if (runError && (overall === "missed" || overall === "waiting") && !slotError) {
      overall = "failed";
    }

    return {
      id: slot.id,
      time: formatIstSlotTime(slot.minute),
      minute: slot.minute,
      kind: slot.kind,
      label: slot.label,
      title,
      contentId: preview?.contentId || contentId,
      image: preview?.image ?? null,
      content: preview?.content ?? null,
      href: preview?.href ?? null,
      overall,
      canPublish: overall === "failed" || overall === "partial" || overall === "missed",
      facebook,
      instagram,
      error: slotError || (overall === "failed" ? runError : null),
    };
  });

  return {
    dateKey: parts.dateKey,
    weekday: parts.weekday,
    now: formatIstSlotTime(parts.minutes),
    runError,
    counts: {
      scheduled: items.length,
      posted: items.filter((item) => item.overall === "posted").length,
      failed: items.filter((item) => item.overall === "failed" || item.overall === "partial" || item.overall === "missed")
        .length,
      upcoming: items.filter((item) => item.overall === "upcoming" || item.overall === "waiting").length,
    },
    slots: items,
  };
}
