import { BlogStatus } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";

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

function absUrl(url: string | null | undefined, base: string): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${base}${url.startsWith("/") ? url : `/${url}`}`;
}

/** GET /news-feed.xml — Standard RSS 2.0 feed for Google Publisher Center & RSS readers. */
export async function GET() {
  const base = SITE.url.replace(/\/+$/, "");
  const rows = isDatabaseConfigured()
    ? await prisma.blog.findMany({
        where: {
          status: BlogStatus.PUBLISHED,
          metaKeywords: { contains: "toi-rewrite" },
        },
        orderBy: { publishedAt: "desc" },
        take: 50,
        select: {
          slug: true,
          title: true,
          excerpt: true,
          coverImage: true,
          ogImage: true,
          publishedAt: true,
        },
      })
    : [];

  const itemsXml = rows
    .map((b) => {
      const link = `${base}/blog/${b.slug}`;
      const pubDate = (b.publishedAt ?? new Date()).toUTCString();
      const img = absUrl(b.ogImage || b.coverImage, base);
      const mediaTag = img ? `<media:content url="${esc(img)}" medium="image" />` : "";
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
