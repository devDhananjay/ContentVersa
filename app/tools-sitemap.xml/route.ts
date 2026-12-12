import { buildSitemapEntries } from "@/lib/data/sitemap-urls";

export const dynamic = "force-dynamic";
export const revalidate = 300;

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** GET /tools-sitemap.xml — Module-specific XML sitemap for ContentVerse Tools & Verse hubs */
export async function GET() {
  const all = await buildSitemapEntries();
  const toolEntries = all.filter(({ url }) =>
    /^\/(?:tools|hi\/tools|jobs\/tools|goldverse\/calculators|(?:hi\/)?(?:documentverse|dailyverse|examverse|bhashaverse|salaryverse|businessverse|gameverse|yojanaverse|travelverse|cyberverse))(?:\/|$)/.test(new URL(url).pathname)
  );
  const body = toolEntries
    .map((entry) => {
      const lastmod = entry.lastModified instanceof Date
        ? entry.lastModified.toISOString().slice(0, 10)
        : entry.lastModified
          ? String(entry.lastModified).slice(0, 10)
          : "";
      return `<url><loc>${escapeXml(entry.url)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}${entry.changeFrequency ? `<changefreq>${entry.changeFrequency}</changefreq>` : ""}${entry.priority != null ? `<priority>${entry.priority}</priority>` : ""}</url>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
