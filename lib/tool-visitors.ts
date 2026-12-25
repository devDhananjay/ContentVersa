import "server-only";

import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { isValidVisitorKey } from "@/lib/site-visitors";

const TOOL_PATH_RE = /^\/[a-z0-9][a-z0-9\-/_]{0,180}$/i;

export function normalizeToolPath(path: string): string | null {
  const raw = path.trim().split("?")[0]?.split("#")[0] ?? "";
  if (!TOOL_PATH_RE.test(raw)) return null;
  // Strip locale prefix (/hi/...) so EN/HI share one counter.
  const stripped = raw.replace(/^\/(hi)(?=\/|$)/, "") || "/";
  return stripped.length > 1 && stripped.endsWith("/") ? stripped.slice(0, -1) : stripped;
}

export async function recordToolVisit(input: {
  toolPath: string;
  visitorKey: string;
}) {
  const toolPath = normalizeToolPath(input.toolPath);
  if (!toolPath || !isValidVisitorKey(input.visitorKey) || !isDatabaseConfigured()) {
    throw new Error("Tool visitor recording is unavailable");
  }

  const visitor = { toolPath, visitorKey: input.visitorKey };
  const inserted = await prisma.toolVisitor.createMany({ data: visitor, skipDuplicates: true });
  const isNew = inserted.count > 0;
  if (!isNew) {
    await prisma.toolVisitor.update({
      where: { toolPath_visitorKey: visitor },
      data: { visits: { increment: 1 } },
    });
  }
  const uniqueVisitors = await prisma.toolVisitor.count({ where: { toolPath } });
  return { uniqueVisitors, isNew, toolPath };
}

export async function getToolVisitorCount(toolPath: string): Promise<number> {
  const path = normalizeToolPath(toolPath);
  if (!path || !isDatabaseConfigured()) throw new Error("Tool visitor count is unavailable");
  return prisma.toolVisitor.count({ where: { toolPath: path } });
}
