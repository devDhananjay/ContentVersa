import { NotificationType } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  createUserNotificationsBulk,
} from "@/lib/notifications/create";
import { sendEmailBulk } from "@/lib/email/mailer";
import {
  trendingArticleEmail,
  weeklyDigestEmail,
  notificationEmail,
  creatorWeeklyDigestEmail,
  morningBriefingEmail,
} from "@/lib/email/templates";
import { newsletterUnsubscribeUrl } from "@/lib/newsletter/subscribe";
import { sendEditorialPush } from "@/lib/notifications/editorial-delivery";
import { sendPushToAllSubscribers } from "@/lib/notifications/push";
import { istDateKey } from "@/lib/notifications/alert-dispatch";
import { buildPersonalizedDigestArticles } from "@/lib/notifications/weekly-digest-personal";
import { stripHtml } from "@/lib/feeds/link-preview";

const INACTIVE_DAYS_MIN = 3;
const INACTIVE_DAYS_MAX = 7;

function articlePushCopy(
  article: { title: string; excerpt: string | null },
  label: string,
  fallback: string,
) {
  const headline = stripHtml(article.title);
  const excerpt = stripHtml(article.excerpt ?? "");
  const body = excerpt && excerpt.toLowerCase() !== headline.toLowerCase() ? excerpt : fallback;
  const trim = (text: string, max: number) => {
    const characters = Array.from(text);
    if (characters.length <= max) return text;
    const shortened = characters.slice(0, max - 1).join("");
    const lastSpace = shortened.lastIndexOf(" ");
    return (lastSpace >= shortened.length * 0.8 ? shortened.slice(0, lastSpace) : shortened) + "…";
  };
  return { title: trim(`${label} · ${headline}`, 105), body: trim(body, 155) };
}
const USER_BATCH = 100;

export async function sendInactiveReaderReminders() {
  if (!isDatabaseConfigured()) return { sent: 0, emails: 0 };

  const now = Date.now();
  const from = new Date(now - INACTIVE_DAYS_MAX * 86400000);
  const to = new Date(now - INACTIVE_DAYS_MIN * 86400000);

  const inactiveUsers = await prisma.user.findMany({
    where: {
      profile: {
        lastActiveAt: { gte: from, lte: to },
      },
    },
    select: { id: true, email: true },
    take: USER_BATCH,
  });

  if (!inactiveUsers.length) return { sent: 0, emails: 0 };

  const latest = await prisma.blog.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: { title: true, slug: true, excerpt: true },
  });
  if (!latest) return { sent: 0, emails: 0 };

  const link = `/blog/${latest.slug}`;
  const since = new Date(now - 86400000);

  const payloads = [];
  const emailRecipients: string[] = [];

  for (const u of inactiveUsers) {
    const dup = await prisma.notification.findFirst({
      where: {
        userId: u.id,
        type: NotificationType.INACTIVE_REMINDER,
        createdAt: { gte: since },
      },
    });
    if (dup) continue;
    payloads.push({
      userId: u.id,
      type: NotificationType.INACTIVE_REMINDER,
      title: "We've published new content you may like",
      message: `Catch up with “${latest.title}” and more on ContentVerse India.`,
      link,
    });
    if (u.email) emailRecipients.push(u.email);
  }

  const sent = await createUserNotificationsBulk(payloads);

  const emails = await sendEmailBulk(emailRecipients, (to) => {
    const { subject, html } = notificationEmail({
      title: "We miss you on ContentVerse India",
      message: `New article: “${latest.title}” — come back and catch up.`,
      link,
    });
    return { to, subject, html };
  });

  return { sent, emails };
}

export async function sendTrendingArticleAlert() {
  if (!isDatabaseConfigured()) return { sent: 0, emails: 0 };

  const since = new Date(Date.now() - 24 * 3600000);
  const trending = await prisma.blog.findFirst({
    where: { status: "PUBLISHED", publishedAt: { gte: since } },
    orderBy: [{ views: "desc" }, { likesCount: "desc" }],
    select: { id: true, title: true, slug: true, excerpt: true },
  });

  const blog =
    trending ??
    (await prisma.blog.findFirst({
      where: { status: "PUBLISHED" },
      orderBy: { views: "desc" },
      select: { id: true, title: true, slug: true, excerpt: true },
    }));

  if (!blog) return { sent: 0, emails: 0 };

  const link = `/blog/${blog.slug}`;
  const push = await sendPushToAllSubscribers(
    { ...articlePushCopy(blog, "Trending", "Read the full story on ContentVerse."), link },
    "trending",
  );
  const activity = await notifyTrending(blog, since);
  return { ...activity, push, pushSkipped: null };
}

async function notifyTrending(
  blog: { id: string; title: string; slug: string; excerpt: string | null },
  since: Date,
) {
  const link = `/blog/${blog.slug}`;

  const already = await prisma.notification.findMany({
    where: {
      type: NotificationType.TRENDING,
      link,
      createdAt: { gte: since },
    },
    select: { userId: true },
  });
  const exclude = new Set(already.map((a) => a.userId));

  let sent = 0;
  let cursor: string | undefined;
  for (;;) {
    const users = await prisma.user.findMany({
      where: { banned: false },
      select: { id: true },
      orderBy: { id: "asc" },
      take: USER_BATCH,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    });
    if (!users.length) break;

    const payloads = users
      .filter((u) => !exclude.has(u.id))
      .map((u) => ({
        userId: u.id,
        type: NotificationType.TRENDING,
        title: "This article is trending today",
        message: `“${blog.title}” is getting lots of attention — take a look.`,
        link,
      }));

    if (payloads.length) {
      sent += await createUserNotificationsBulk(payloads, { sendPush: false, sendEmail: false });
    }
    cursor = users[users.length - 1]!.id;
    if (users.length < USER_BATCH) break;
  }

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: { weeklyDigest: true },
    select: { email: true, id: true },
  });

  const emails = await sendEmailBulk(
    subscribers.map((s) => s.email),
    (email) => {
      const sub = subscribers.find((s) => s.email === email);
      const { subject, html } = trendingArticleEmail({
        title: blog.title,
        slug: blog.slug,
        excerpt: blog.excerpt,
        unsubscribeUrl: sub ? newsletterUnsubscribeUrl(sub.id) : "#",
      });
      return { to: email, subject, html };
    }
  );

  return { sent, emails };
}

export async function sendWeeklyDigest() {
  if (!isDatabaseConfigured()) return { sent: 0, emails: 0 };

  const [feature] = await buildPersonalizedDigestArticles({ limit: 1 });
  const date = new Date(`${istDateKey()}T12:00:00Z`);
  const daysSinceFriday = (date.getUTCDay() + 2) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceFriday);
  const push = feature
    ? await sendPushToAllSubscribers(
        {
          ...articlePushCopy(feature, "Weekly newsletter", "Read this week’s featured article on ContentVerse."),
          link: `/blog/${feature.slug}`,
        },
        "newsletter",
      )
    : null;

  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const digestSince = new Date(Date.now() - 6 * 86400000);

  const users = await prisma.user.findMany({
    where: {
      profile: {
        lastActiveAt: { gte: weekAgo },
      },
    },
    select: { id: true },
    take: USER_BATCH,
  });

  const payloads = [];
  for (const u of users) {
    const dup = await prisma.notification.findFirst({
      where: {
        userId: u.id,
        type: NotificationType.WEEKLY_DIGEST,
        createdAt: { gte: digestSince },
      },
    });
    if (dup) continue;

    const articles = await buildPersonalizedDigestArticles({
      userId: u.id,
      limit: 5,
    });
    if (!articles.length) continue;

    const titles = articles.map((b) => b.title).join(" · ");
    payloads.push({
      userId: u.id,
      type: NotificationType.WEEKLY_DIGEST,
      title: "Your weekly reading digest",
      message: `Picked for you: ${titles}`,
      link: "/blogs",
    });
  }

  const sent = await createUserNotificationsBulk(payloads, { sendPush: false, sendEmail: false });

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: { weeklyDigest: true },
    select: { email: true, id: true },
  });

  const emailJobs = (
    await Promise.all(
      subscribers.map(async (s) => {
        const articles = await buildPersonalizedDigestArticles({
          email: s.email,
          limit: 5,
        });
        if (!articles.length) return null;
        return { email: s.email, subId: s.id, articles };
      })
    )
  ).filter((j): j is NonNullable<typeof j> => Boolean(j));

  const emails = await sendEmailBulk(emailJobs.map((j) => j.email), (email) => {
    const job = emailJobs.find((j) => j.email === email)!;
    const { subject, html } = weeklyDigestEmail({
      articles: job.articles,
      unsubscribeUrl: newsletterUnsubscribeUrl(job.subId),
    });
    return { to: email, subject, html };
  });

  return { sent, emails, push, pushSkipped: feature ? null : "no_featured_article" };
}

/** Weekly stats for writers — views, new followers, top comment. */
export async function sendCreatorWeeklyDigest() {
  if (!isDatabaseConfigured()) return { sent: 0, emails: 0 };

  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const digestSince = new Date(Date.now() - 6 * 86400000);
  const CREATOR_TITLE = "Your creator weekly report";

  const authors = await prisma.user.findMany({
    where: {
      blogs: { some: { status: "PUBLISHED" } },
    },
    select: {
      id: true,
      email: true,
      name: true,
      blogs: {
        where: { status: "PUBLISHED" },
        select: { id: true, title: true, slug: true },
      },
    },
    take: USER_BATCH,
  });

  const payloads = [];
  const emailJobs: {
    email: string;
    name: string | null;
    views: number;
    newFollowers: number;
    topComment: {
      content: string;
      blogTitle: string;
      blogSlug: string;
    } | null;
  }[] = [];

  for (const author of authors) {
    const blogIds = author.blogs.map((b) => b.id);
    if (!blogIds.length) continue;

    const dup = await prisma.notification.findFirst({
      where: {
        userId: author.id,
        type: NotificationType.SYSTEM,
        title: CREATOR_TITLE,
        createdAt: { gte: digestSince },
      },
    });
    if (dup) continue;

    const [views, newFollowers, topComment] = await Promise.all([
      prisma.readingHistory.count({
        where: {
          blogId: { in: blogIds },
          updatedAt: { gte: weekAgo },
        },
      }),
      prisma.follower.count({
        where: {
          followingId: author.id,
          createdAt: { gte: weekAgo },
        },
      }),
      prisma.comment.findFirst({
        where: {
          blogId: { in: blogIds },
          isHidden: false,
          createdAt: { gte: weekAgo },
          userId: { not: author.id },
        },
        orderBy: [{ likes: "desc" }, { createdAt: "desc" }],
        select: {
          content: true,
          blog: { select: { title: true, slug: true } },
        },
      }),
    ]);

    const top = topComment
      ? {
          content: topComment.content,
          blogTitle: topComment.blog.title,
          blogSlug: topComment.blog.slug,
        }
      : null;

    const message = `${views.toLocaleString("en-IN")} reads · ${newFollowers} new followers${
      top ? ` · top comment on “${top.blogTitle}”` : ""
    }`;

    payloads.push({
      userId: author.id,
      type: NotificationType.SYSTEM,
      title: CREATOR_TITLE,
      message,
      link: "/dashboard",
    });

    if (author.email) {
      emailJobs.push({
        email: author.email,
        name: author.name,
        views,
        newFollowers,
        topComment: top,
      });
    }
  }

  const sent = await createUserNotificationsBulk(payloads);

  const emails = await sendEmailBulk(
    emailJobs.map((j) => j.email),
    (email) => {
      const job = emailJobs.find((j) => j.email === email)!;
      const { subject, html } = creatorWeeklyDigestEmail(job);
      return { to: email, subject, html };
    }
  );

  return { sent, emails };
}

/** Short daily briefing — sports / finance / careers toppers for newsletter subscribers. */
export async function sendMorningBriefing() {
  if (!isDatabaseConfigured()) return { sent: 0, emails: 0 };

  const since = new Date(Date.now() - 20 * 3600000);
  const hubs: { slug: string; label: string }[] = [
    { slug: "sports", label: "Sports" },
    { slug: "finance", label: "Finance" },
    { slug: "careers", label: "Jobs" },
  ];

  const items: { title: string; slug: string; hub: string }[] = [];
  for (const hub of hubs) {
    const cat = await prisma.category.findUnique({
      where: { slug: hub.slug },
      select: { id: true },
    });
    if (!cat) continue;
    const blog = await prisma.blog.findFirst({
      where: {
        status: "PUBLISHED",
        categoryId: cat.id,
        publishedAt: { gte: since },
      },
      orderBy: [{ views: "desc" }, { publishedAt: "desc" }],
      select: { title: true, slug: true },
    });
    if (blog) items.push({ ...blog, hub: hub.label });
  }

  if (items.length < 2) {
    const fallback = await prisma.blog.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: { title: true, slug: true, category: { select: { name: true } } },
    });
    for (const b of fallback) {
      if (items.length >= 3) break;
      if (items.some((i) => i.slug === b.slug)) continue;
      items.push({
        title: b.title,
        slug: b.slug,
        hub: b.category?.name ?? "Today",
      });
    }
  }

  if (!items.length) return { sent: 0, emails: 0 };

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: { weeklyDigest: true },
    select: { email: true, id: true },
    take: 500,
  });

  const emails = await sendEmailBulk(
    subscribers.map((s) => s.email),
    (email) => {
      const sub = subscribers.find((s) => s.email === email)!;
      const { subject, html } = morningBriefingEmail({
        items,
        unsubscribeUrl: newsletterUnsubscribeUrl(sub.id),
      });
      return { to: email, subject, html };
    }
  );

  const push = await sendPushToAllSubscribers(
    {
      title: `Morning Briefing · ${items[0].hub}`,
      body: items.map((i) => i.title).slice(0, 2).join(" | ").slice(0, 155),
      link: `/blog/${items[0].slug}`,
    },
    "trending",
  );

  return { sent: 0, emails, push };
}
