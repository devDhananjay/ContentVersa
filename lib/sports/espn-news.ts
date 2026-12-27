import { cache } from "react";
import { extractRssTag } from "@/lib/seo/rss-xml";
import type { CricketNewsItem } from "./types";

const CRICKET_RSS = "https://www.cricinfo.com/rss/content/story/feeds/0.xml";
const BACKUP_RSS = "https://www.espn.in/espn/rss/cricket/news";

export function parseCricketNews(xml: string): CricketNewsItem[] {
  const items: CricketNewsItem[] = [];
  const seen = new Set<number>();

  for (const [, block] of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const headline = extractRssTag(block, "title");
    const canonical = extractRssTag(block, "url");
    const link = extractRssTag(block, "link");
    const href = canonical?.startsWith("https://www.cricinfo.com/story/") ? canonical : link;
    const date = Date.parse(extractRssTag(block, "pubDate") ?? "");
    if (!headline || !href || !Number.isFinite(date)) continue;

    const storyId =
      href.match(/^https:\/\/www\.cricinfo\.com\/story\/[^/?#]+-(\d+)(?:[?#]|$)/)?.[1] ??
      href.match(/^https:\/\/www\.cricinfo\.com\/ci\/content\/story\/(\d+)\.html(?:[?#]|$)/)?.[1] ??
      href.match(/^https:\/\/www\.espn\.in\/cricket\/(?:story\/|series\/)[^?#]*?\/(?:id|game|scorecard)\/(\d+)(?:\/|$)/)?.[1];
    const id = Number(storyId);
    if (!Number.isSafeInteger(id) || seen.has(id)) continue;
    seen.add(id);

    const intro = (extractRssTag(block, "description") ?? "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 260);
    const image = extractRssTag(block, "coverImages") ??
      block.match(/<media:content\b[^>]*\burl=["']([^"']+)["']/i)?.[1];
    const imageUrl = image?.replace(/^http:/, "https:");
    items.push({
      id,
      headline,
      intro,
      href,
      storyType: "Cricket",
      imageUrl: imageUrl?.startsWith("https://p.imgci.com/db/PICTURES/") ? imageUrl : undefined,
      publishedAt: new Date(date).toISOString(),
    });
  }

  return items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function loadCricketFeed(url: string) {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4_000),
    });
    return response.ok ? parseCricketNews(await response.text()) : [];
  } catch {
    return [];
  }
}

export const getCricketRssNews = cache(async () => {
  const headlines = await loadCricketFeed(CRICKET_RSS);
  return headlines.length ? headlines : loadCricketFeed(BACKUP_RSS);
});
