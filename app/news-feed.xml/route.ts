import { BlogStatus } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";
import { toiNonReportingBriefingFilters } from "@/lib/seo/toi-article-fetch";
import { getNewsEditorialCover, getNewsSourceUrl } from "@/lib/seo/news-editorial-cover";

export const dynamic = "force-dynamic";
export const revalidate = 300;

function esc(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** GET /news-feed.xml — Standard RSS 2.0 feed for Google Publisher Center & RSS readers. */
export async function GET() {
  const base = SITE.url.replace(/\/+$/, "");
  const rows = isDatabaseConfigured()
    ? await prisma.blog.findMany({
        where: {
          status: BlogStatus.PUBLISHED,
          metaKeywords: { contains: "toi-rewrite" },
          NOT: toiNonReportingBriefingFilters,
        },
        orderBy: { publishedAt: "desc" },
        take: 50,
        select: {
          slug: true,
          title: true,
          excerpt: true,
          coverImage: true,
          metaKeywords: true,
          category: { select: { slug: true } },
          publishedAt: true,
        },
      })
    : [];

  const itemsXml = rows
    .map((b) => {
      const link = `${base}/blog/${b.slug}`;
      const pubDate = (b.publishedAt ?? new Date()).toUTCString();
      const cover = getNewsEditorialCover({ title: b.title, category: b.category?.slug, sourceUrl: getNewsSourceUrl(b.metaKeywords), coverImage: b.coverImage });
      const mediaTag = `<media:content url="${esc(new URL(cover, base).href)}" medium="image" />`;
      return `<item><title>${esc(b.title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid><pubDate>${esc(pubDate)}</pubDate><description>${esc(b.excerpt || b.title)}</description>${mediaTag}</item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ContentVerse India — Live News</title><link>${esc(base)}/news</link><description>Live India news briefings, gold rates, sarkari updates and explainers from ContentVerse.</description><language>en-in</language><atom:link href="${esc(base)}/news-feed.xml" rel="self" type="application/rss+xml" />${itemsXml}</channel></rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
