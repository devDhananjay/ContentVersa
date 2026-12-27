import { cache } from "@/lib/redis";
import { FINANCE_MARKET_REFRESH_SECONDS } from "./constants";
import { fetchYahooQuotes, getMarketStockQuotes } from "./yahoo";
import type { StockQuote } from "./types";

export async function fetchQuotesCached(symbols: string[]): Promise<StockQuote[]> {
  const unique = [...new Set(symbols.map((s) => s.trim()).filter(Boolean))];
  if (!unique.length) return [];

  const shared = await getMarketStockQuotes(unique);
  const bySymbol = new Map(shared.map((quote) => [quote.symbol, quote]));
  const missing = unique.filter((symbol) => !bySymbol.has(symbol)).sort();
  if (missing.length) {
    const fallback = await cache.wrap(`finance:quotes:v2:${missing.join(",")}`, FINANCE_MARKET_REFRESH_SECONDS, () =>
      fetchYahooQuotes(missing),
    );
    for (const quote of fallback) bySymbol.set(quote.symbol, quote);
  }
  return unique.flatMap((symbol) => bySymbol.get(symbol) ?? []);
}
