import { BlogStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendEditorialPush, EDITORIAL_PUSH_PREFIX } from "@/lib/notifications/editorial-delivery";
import { sendPushToUsersBulk } from "@/lib/notifications/push";

async function main() {
  const offset = Number(process.argv[2] || "0");
  const take = Number(process.argv[3] || "2");
  const tag = process.argv[4] || `trial-${Date.now()}`;

  const guestRows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: EDITORIAL_PUSH_PREFIX } },
    select: { key: true, valueJson: true, updatedAt: true },
  });
  console.log(`Registered guest devices=${guestRows.length}`);
  for (const r of guestRows) {
    const v = r.valueJson as { locale?: string; channels?: string[]; token?: string };
    console.log(
      `  guest key=${r.key.slice(0, 28)}... locale=${v.locale} channels=${JSON.stringify(v.channels)} tokenPrefix=${String(v.token || "").slice(0, 14)}... updated=${r.updatedAt.toISOString()}`
    );
  }

  const userTokenCount = await prisma.pushToken.count();
  console.log(`Registered logged-in PushTokens=${userTokenCount}`);

  const blogs = await prisma.blog.findMany({
    where: { status: BlogStatus.PUBLISHED },
    orderBy: { publishedAt: "desc" },
    skip: offset,
    take,
    select: { id: true, slug: true, title: true },
  });

  if (!blogs.length) {
    console.log("No blogs found for offset", offset);
    return;
  }

  const activeUsers = await prisma.user.findMany({
    where: { banned: false, pushTokens: { some: {} } },
    select: { id: true },
  });
  const userIds = activeUsers.map((u) => u.id);

  for (const b of blogs) {
    const link = `/blog/${b.slug}`;
    const guestRes = await sendEditorialPush("trending", `${tag}:${b.slug}`, {
      en: { title: "ContentVerse Live News", body: b.title, link },
      hi: { title: "ContentVerse ताज़ा खबर", body: b.title, link },
    });
    const userRes = userIds.length
      ? await sendPushToUsersBulk(userIds, { title: "ContentVerse Live News", body: b.title, link })
      : { sent: 0, failed: 0, invalid: 0 };
    console.log(
      `TRIAL_PUSH slug=${b.slug} | guest=${JSON.stringify(guestRes)} | loggedInUsers(${userIds.length})=${JSON.stringify(userRes)}`
    );
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
