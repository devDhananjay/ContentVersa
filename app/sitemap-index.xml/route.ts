import { SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 300;

/** GET /sitemap-index.xml — Module sitemap index covering main, news, sports, finance and tools sitemaps */
export async function GET() {
  const base = SITE.url.replace(/\/+$/, "");
  const maps = [`${base}/sitemap.xml`, `${base}/news-sitemap.xml`, `${base}/sports-sitemap.xml`, `${base}/finance-sitemap.xml`, `${base}/tools-sitemap.xml`];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${maps
    .map((loc) => `<sitemap><loc>${loc}</loc></sitemap>`)
    .join("")}</sitemapindex>`;
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
