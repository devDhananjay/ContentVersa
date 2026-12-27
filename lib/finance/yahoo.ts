import YahooFinance from "yahoo-finance2";
import { cache } from "@/lib/redis";
import type { MarketCandle, MarketChartData, MarketChartRange } from "./chart-types";
import {
  FINANCE_CACHE_TTL,
  FINANCE_MARKET_REFRESH_SECONDS,
  NIFTY50_SYMBOLS,
  NIFTY_INDEX,
  SENSEX_INDEX,
  TOP10_STOCKS,
} from "./constants";
import { fetchNiftyFromNse, fetchSensexFromBse } from "./indian-indices";
import {
  sortGainers,
  sortLosers,
  toStockQuote,
} from "./transformers";
import type {
  FinanceHubData,
  FinanceMarketState,
  FinanceTickerData,
  IndexQuote,
  StockChartPoint,
  StockDetailData,
  StockQuote,
} from "./types";

const yahooFinance = new YahooFinance({
  suppressNotices: ["yahooSurvey"],
  fetch: (input, init) => {
    const timeout = AbortSignal.timeout(2_500);
    return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
  },
});

async function fetchQuote(symbol: string) {
  return yahooFinance.quote(symbol);
}

async function fetchQuotes(symbols: string[]): Promise<StockQuote[]> {
  if (symbols.length === 0) return [];
  try {
    const raw = await yahooFinance.quote([...symbols]);
    const rows = Array.isArray(raw) ? raw : [raw];
    return rows.map(toStockQuote).filter((q): q is StockQuote => q !== null);
  } catch {
    return [];
  }
}

/** Batch quotes for watchlist alert cron */
export async function fetchYahooQuotes(symbols: string[]): Promise<StockQuote[]> {
  return fetchQuotes(symbols);
}

/** Fresh Nifty 50 movers for market alert emails (no cache). */
export async function fetchNifty50TopMovers(limit = 5): Promise<{
  gainers: StockQuote[];
  losers: StockQuote[];
}> {
  const quotes = await fetchQuotes([...NIFTY50_SYMBOLS]);
  return {
    gainers: sortGainers(quotes).slice(0, limit),
    losers: sortLosers(quotes).slice(0, limit),
  };
}

type MarketSnapshot = {
  nifty: IndexQuote;
  sensex: IndexQuote;
  stocks: StockQuote[];
  updatedAt: string;
  marketState: FinanceMarketState;
  stale: boolean;
};

const marketKey = "finance:market-snapshot:v1";
const lastGoodKey = `${marketKey}:last-good`;
const marketSymbols = [...new Set([NIFTY_INDEX, SENSEX_INDEX, ...NIFTY50_SYMBOLS, ...TOP10_STOCKS])];
const stockSymbols = new Set<string>(marketSymbols.slice(2));

function toIndex(quote: StockQuote, name: string): IndexQuote {
  const { symbol, price, change, changePercent, quotedAt } = quote;
  return { symbol, name, price, change, changePercent, quotedAt };
}

async function refreshMarketSnapshot(): Promise<MarketSnapshot> {
  const raw = await yahooFinance.quote(marketSymbols).catch(() => []);
  const rows = Array.isArray(raw) ? raw : [raw];
  const quotes = rows.map(toStockQuote).filter((quote): quote is StockQuote => quote !== null);
  const indexQuotes = new Map(quotes.map((quote) => [quote.symbol, quote]));
  const nifty = indexQuotes.get(NIFTY_INDEX);
  const sensex = indexQuotes.get(SENSEX_INDEX);
  const stocks = quotes.filter(({ symbol }) => stockSymbols.has(symbol));
  const [niftyIndex, sensexIndex] = await Promise.all([
    nifty ? toIndex(nifty, "Nifty 50") : fetchNiftyFromNse(),
    sensex ? toIndex(sensex, "Sensex") : fetchSensexFromBse(),
  ]);

  if (!niftyIndex?.price || !sensexIndex?.price || !stocks.length) {
    throw new Error("Incomplete market snapshot");
  }
  const states = rows.filter(({ symbol }) => symbol === NIFTY_INDEX || symbol === SENSEX_INDEX)
    .map(({ marketState }) => marketState);
  const marketState = states.includes("REGULAR") ? "open" :
    states.length > 0 && states.every((state) => state && ["CLOSED", "PRE", "PREPRE", "POST", "POSTPOST"].includes(state))
      ? "closed" : "unknown";
  return { nifty: niftyIndex, sensex: sensexIndex, stocks, marketState, stale: false, updatedAt: new Date().toISOString() };
}

async function getMarketSnapshot(): Promise<MarketSnapshot> {
  return cache.wrap(marketKey, FINANCE_MARKET_REFRESH_SECONDS, async () => {
    const previous = await cache.get<MarketSnapshot>(lastGoodKey);
    try {
      const next = await refreshMarketSnapshot();
      const latest = (value: MarketSnapshot) => Math.max(0, ...[value.nifty, value.sensex, ...value.stocks]
        .map(({ quotedAt }) => quotedAt ? Date.parse(quotedAt) : 0));
      if (previous && latest(previous) > latest(next)) return { ...previous, stale: true };
      await cache.set(lastGoodKey, next, 7 * 86_400);
      return next;
    } catch (error) {
      if (previous) return { ...previous, stale: true };
      throw error;
    }
  });
}

function projectTicker(snapshot: MarketSnapshot): FinanceTickerData {
  const { nifty, sensex, stocks, updatedAt } = snapshot;
  return {
    nifty, sensex, updatedAt,
    topGainers: sortGainers(stocks).filter(({ changePercent }) => changePercent > 0).slice(0, 10),
  };
}

export async function getFinanceTickerData(): Promise<FinanceTickerData> {
  return projectTicker(await getMarketSnapshot());
}

export async function getFinanceHubData(): Promise<FinanceHubData> {
  const snapshot = await getMarketSnapshot();
  const { stocks, stale, marketState } = snapshot;
  const ticker = projectTicker(snapshot);
  const top10 = TOP10_STOCKS.flatMap((symbol) => stocks.find((stock) => stock.symbol === symbol) ?? []);
  const advancing = stocks.filter(({ changePercent }) => changePercent > 0).length;
  const declining = stocks.filter(({ changePercent }) => changePercent < 0).length;
  const quoteTime = [ticker.nifty, ticker.sensex, ...stocks].map(({ quotedAt }) => quotedAt ?? "").sort().at(-1);
  return {
    ...ticker, top10, marketState, stale, quoteTime: quoteTime || undefined,
    topLosers: sortLosers(stocks).filter(({ changePercent }) => changePercent < 0).slice(0, 10),
    breadth: { advancing, declining, unchanged: stocks.length - advancing - declining },
  };
}

export async function getMarketStockQuotes(symbols: string[]): Promise<StockQuote[]> {
  if (!symbols.some((symbol) => stockSymbols.has(symbol))) return [];
  const snapshot = await getMarketSnapshot().catch(() => null);
  return snapshot?.stocks.filter(({ symbol }) => symbols.includes(symbol)) ?? [];
}

export async function getStockDetail(
  symbol: string
): Promise<StockDetailData | null> {
  const cacheKey = `finance:stock:${symbol}`;
  return cache.wrap(cacheKey, FINANCE_CACHE_TTL, async () => {
    try {
      const [quote, history] = await Promise.all([
        getMarketStockQuotes([symbol]).then(async ([shared]) => shared ?? toStockQuote(await fetchQuote(symbol))),
        getMarketChart(symbol, "3M").catch(() => null),
      ]);
      if (!quote) return null;
      const chart: StockChartPoint[] = (history?.candles ?? []).map(({ time, close }) => ({
        date: new Date(time * 1000).toISOString().slice(0, 10), close,
      }));

      return { quote, chart };
    } catch {
      return null;
    }
  });
}

const chartSessionDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", dateStyle: "short" });

const chartWindows = {
  "1D": { days: 10, interval: "5m", sessions: 1 },
  "5D": { days: 16, interval: "15m", sessions: 5 },
  "1M": { days: 30, interval: "1d", sessions: 0 },
  "3M": { days: 90, interval: "1d", sessions: 0 },
} as const;

export async function getMarketChart(symbol: string, range: MarketChartRange): Promise<MarketChartData> {
  const { days, interval, sessions } = chartWindows[range];
  const key = `finance:chart:v1:${symbol}:${range}`;
  return cache.wrap(key, sessions ? FINANCE_MARKET_REFRESH_SECONDS : FINANCE_CACHE_TTL, async () => {
    const previous = await cache.get<MarketChartData>(`${key}:last-good`);
    try {
      const end = new Date();
      const period1 = new Date(end.getTime() - days * 86_400_000);
      const result = await yahooFinance.chart(symbol, { period1, period2: end, interval });
      const ordered = new Map<number, MarketCandle>();
      for (const { date, open, high, low, close } of result.quotes ?? []) {
        const seconds = Math.floor(new Date(date).getTime() / 1000);
        if (!(seconds > 0) || seconds > Math.floor(end.getTime() / 1000) ||
            open == null || high == null || low == null || close == null ||
            ![open, high, low, close].every((value) => Number.isFinite(value) && value > 0)) continue;
        ordered.set(seconds, { time: seconds, open, high, low, close });
      }
      const all = [...ordered.values()].sort((a, b) => a.time - b.time);
      let candles = all;
      if (sessions) {
        const dates = [...new Set(all.map(({ time }) => chartSessionDate.format(time * 1000)))];
        const visible = new Set(dates.slice(-sessions));
        candles = all.filter(({ time }) => visible.has(chartSessionDate.format(time * 1000)));
      }
      if (!candles.length) throw new Error("Chart quotes unavailable");
      if (previous && previous.candles.at(-1)!.time > candles.at(-1)!.time) return { ...previous, stale: true };
      const data = { candles, stale: false, updatedAt: end.toISOString() };
      await cache.set(`${key}:last-good`, data, 7 * 86_400);
      return data;
    } catch (error) {
      if (previous) return { ...previous, stale: true };
      throw error;
    }
  });
}
