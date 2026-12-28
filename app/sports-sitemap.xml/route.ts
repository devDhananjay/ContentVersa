import { guideSitemapEntries } from "@/lib/guides/registry";
import { sectionSitemap } from "@/lib/seo/section-sitemap";
import { getStoredCricketNewsReports } from "@/lib/sports/news-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const reports = await getStoredCricketNewsReports(200).catch(() => []);
  return sectionSitemap([
    { path: "/sports" },
    ...(reports.length ? [{ path: "/sports/news", lastModified: reports[0].addedAt ?? reports[0].publishedAt }] : []),
    { path: "/sports/schedule" },
    { path: "/sports/series" },
    { path: "/sports/teams" },
    { path: "/sports/players" },
    ...guideSitemapEntries().filter(({ path }) => path === "/guides/cricket" || path.startsWith("/guides/cricket/")),
    ...reports.filter(({ id }) => Number.isSafeInteger(id) && id > 0)
      .map(({ id, publishedAt }) => ({ path: `/sports/news/${id}`, lastModified: publishedAt })),
  ]);
}
