import { cache } from "@/lib/redis";
import { fetchGoogleNewsByQuery } from "@/lib/seo/google-news-trends";
import { displaySymbol } from "./transformers";

export type StockNewsLink = { title: string; href: string; source: string; publishedAt: string };

const companyNames: Record<string, string> = {
  RELIANCE: "Reliance Industries",
  TCS: "Tata Consultancy Services",
  ITC: "ITC",
  MRF: "MRF",
  TMPV: "Tata Motors Passenger Vehicles",
  TMCV: "Tata Motors Commercial Vehicles",
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

export async function getStockNews(symbol: string, shortName: string): Promise<StockNewsLink[]> {
  const ticker = displaySymbol(symbol);
  const company = companyNames[ticker] ?? shortName.replace(/\b(?:limited|ltd|inc|corporation|corp)\.?$/i, "").trim();
  const terms = [normalize(company), normalize(ticker)].filter((term) => term.length >= 3);
  if (!terms.length) return [];
  const key = `finance:stock-news:v1:${symbol}`;

  return cache.wrap(key, 15 * 60, async () => {
    const queryName = company.replace(/[^a-z0-9 .&-]/gi, "").slice(0, 90);
    if (!queryName) return [];
    const items = await fetchGoogleNewsByQuery(`"${queryName}" (stock OR shares OR results OR company) when:14d`, 24, "stock-news", 4_500);
    const seen = new Set<string>();
    const boundary = Date.now() - 14 * 86_400_000;
    const news: StockNewsLink[] = [];
    for (const item of items) {
      const date = Date.parse(item.publishedAt ?? "");
      const normalized = normalize(item.title);
      if (!item.link || !item.source || !Number.isFinite(date) || date < boundary || date > Date.now() ||
          seen.has(normalized) || !terms.some((term) => ` ${normalized} `.includes(` ${term} `))) continue;
      let href: URL;
      try { href = new URL(item.link); } catch { continue; }
      if (href.origin !== "https://news.google.com" || !href.pathname.startsWith("/rss/articles/")) continue;
      seen.add(normalized);
      news.push({ title: item.title, source: item.source, publishedAt: new Date(date).toISOString(), href: href.href });
    }
    return news.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 5);
  });
}
