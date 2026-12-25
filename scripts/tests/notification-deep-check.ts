import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getFirebaseAdminPushStatus } from "@/lib/notifications/push";
import { EDITORIAL_PUSH_PREFIX } from "@/lib/notifications/editorial-delivery";
import { EDITORIAL_PUSH_TOPICS } from "@/lib/notifications/editorial-topics";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function main() {
  const root = process.cwd();

  // 1. Verify Firebase Admin credentials configuration
  const adminStatus = getFirebaseAdminPushStatus();
  console.log("1. Firebase Admin Status:", JSON.stringify(adminStatus));

  // 2. Verify editorial topics include trending
  assert.ok(EDITORIAL_PUSH_TOPICS.includes("trending"), "EDITORIAL_PUSH_TOPICS must include trending");
  console.log("2. Editorial Topics:", EDITORIAL_PUSH_TOPICS.join(", "));

  // 3. Verify live-news.ts sends for ALL feeds without MAX_STORIES_PER_RUN cap
  const liveNewsSrc = fs.readFileSync(path.join(root, "lib/notifications/live-news.ts"), "utf8");
  assert.ok(!liveNewsSrc.includes("MAX_STORIES_PER_RUN"), "live-news.ts must not cap stories per run");
  assert.ok(!liveNewsSrc.includes(".filter((i) => isLiveNewsNotifyWorthy"), "live-news.ts must not filter out non-priority feeds");
  assert.ok(liveNewsSrc.includes('sendEditorialPush("trending"'), "live-news.ts must call sendEditorialPush('trending', ...)");
  console.log("3. live-news.ts: PASS (all feeds, no story cap, guest push enabled)");

  // 4. Verify blog-published.ts sends guest editorial push
  const blogPubSrc = fs.readFileSync(path.join(root, "lib/notifications/blog-published.ts"), "utf8");
  assert.ok(blogPubSrc.includes('sendEditorialPush("trending"'), "blog-published.ts must call sendEditorialPush('trending', ...)");
  console.log("4. blog-published.ts: PASS (guest editorial push wired)");

  // 5. Verify all publish routes wire dispatchBlogPublishedNotifications
  const publishRoutes = [
    "app/api/admin/blogs/[id]/publish/route.ts",
    "app/api/admin/blogs/[id]/route.ts",
    "lib/seo/publish-article.ts",
    "lib/blogs/publish-scheduled.ts",
    "lib/blogs/publish-adsense-drafts.ts",
  ];
  for (const rel of publishRoutes) {
    const src = fs.readFileSync(path.join(root, rel), "utf8");
    assert.ok(
      src.includes("dispatchBlogPublishedNotifications"),
      `${rel} must call dispatchBlogPublishedNotifications`
    );
  }
  console.log(`5. Publish Routes (${publishRoutes.length}): PASS`);

  // 6. Verify DB counts (read-only) if DB is configured
  if (isDatabaseConfigured()) {
    try {
      const [guestDevices, totalUsers, recentNotifications] = await Promise.all([
        prisma.siteSetting.count({ where: { key: { startsWith: EDITORIAL_PUSH_PREFIX } } }),
        prisma.user.count({ where: { banned: false } }),
        prisma.notification.count({
          where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
        }),
      ]);
      console.log(
        `6. Local DB Read-Only Stats: guestDevices=${guestDevices}, activeUsers=${totalUsers}, notifications24h=${recentNotifications}`
      );
    } catch (err) {
      console.log("6. Local DB check skipped (unreachable):", err instanceof Error ? err.message : String(err));
    } finally {
      await prisma.$disconnect().catch(() => {});
    }
  } else {
    console.log("6. Local DB not configured (skipping DB stats)");
  }

  console.log("ALL_NOTIFICATION_DEEP_CHECKS_PASSED");
}

main().catch((err) => {
  console.error("NOTIFICATION_DEEP_CHECK_FAILED:", err);
  process.exit(1);
});
