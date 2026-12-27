import { SITE } from "@/lib/seo";
import { isRedirectedPath } from "@/lib/seo/content-redirects";
import { getSitemapRedirectSources } from "@/lib/data/sitemap-urls";

type SitemapPage = { path: string; lastModified?: string; languages?: Record<string, string> };

const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (character) =>
  ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[character]!);

export async function sectionSitemap(pages: SitemapPage[]) {
  const redirects = await getSitemapRedirectSources().catch(() => new Set<string>());
  const entries = [...new Map(pages.map((page) => [page.path, page])).values()]
    .filter(({ path }) => !isRedirectedPath(path) && !redirects.has(path));
  const included = new Set(entries.map(({ path }) => new URL(path, SITE.url).href));
  const xml = entries.map(({ path, lastModified, languages }) => {
    const location = escapeXml(new URL(path, SITE.url).href);
    const modified = lastModified ? Date.parse(lastModified) : Number.NaN;
    const date = Number.isFinite(modified) && modified <= Date.now() ? `<lastmod>${new Date(modified).toISOString()}</lastmod>` : "";
    const alternates = Object.entries(languages ?? {}).filter(([, href]) => included.has(href))
      .map(([language, href]) => `<xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(href)}"/>`).join("");
    return `  <url><loc>${location}</loc>${date}${alternates}</url>`;
  }).join("\n");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xml}\n</urlset>`, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
