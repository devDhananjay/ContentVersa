import { cache } from "react";
import { cookies } from "next/headers";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

const SITE_VISITOR_COOKIE = "cv_site";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const VISITOR_KEY_RE = /^s_[a-z0-9]{8,64}$/i;

export function newSiteVisitorKey() {
  return `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function isValidVisitorKey(value: unknown): value is string {
  return typeof value === "string" && VISITOR_KEY_RE.test(value);
}

export async function recordSiteVisit(input: {
  visitorKey: string;
  userId?: string | null;
}) {
  if (!isDatabaseConfigured()) return { uniqueVisitors: 0, isNew: false };

  const existing = await prisma.siteVisitor.findUnique({
    where: { visitorKey: input.visitorKey },
    select: { id: true },
  });

  if (!existing) {
    await prisma.siteVisitor.create({
      data: {
        visitorKey: input.visitorKey,
        userId: input.userId ?? null,
      },
    });
    const count = await prisma.siteVisitor.count();
    return { uniqueVisitors: count, isNew: true };
  }

  // Same device / cookie: bump visit tally only — unique count stays flat.
  await prisma.siteVisitor.update({
    where: { visitorKey: input.visitorKey },
    data: {
      visits: { increment: 1 },
      ...(input.userId ? { userId: input.userId } : {}),
    },
  });

  const count = await prisma.siteVisitor.count();
  return { uniqueVisitors: count, isNew: false };
}

/** Unique device/browser visitors only — never pageview or blog-view totals. */
export async function getSiteVisitorCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;

  try {
    return await prisma.siteVisitor.count();
  } catch {
    /* SiteVisitor table may not exist yet on older DBs */
    return 0;
  }
}

export const getSiteVisitorCountCached = cache(getSiteVisitorCount);

export async function ensureSiteVisitorCookie(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(SITE_VISITOR_COOKIE)?.value;
  if (existing && isValidVisitorKey(existing)) return existing;
  return newSiteVisitorKey();
}

export { SITE_VISITOR_COOKIE, COOKIE_MAX_AGE };
