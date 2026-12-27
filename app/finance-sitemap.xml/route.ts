import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { MONEY_TOPIC_SLUGS, moneyTopicPath } from "@/lib/finance/money-topics";
import { guideSitemapEntries } from "@/lib/guides/registry";
import { isNoindexFinanceTopic } from "@/lib/seo/content-redirects";
import { sectionSitemap } from "@/lib/seo/section-sitemap";

export const dynamic = "force-dynamic";

export function GET() {
  const { languages } = buildHreflangAlternates("/finance");
  return sectionSitemap([
    { path: "/finance", languages },
    { path: "/hi/finance", languages },
    ...guideSitemapEntries().filter(({ path }) => path === "/guides/money" || path.startsWith("/guides/money/")),
    ...MONEY_TOPIC_SLUGS.filter((slug) => !isNoindexFinanceTopic(slug))
      .map((slug) => ({ path: moneyTopicPath(slug) })),
  ]);
}
