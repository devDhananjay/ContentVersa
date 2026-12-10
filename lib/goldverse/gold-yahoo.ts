import YahooFinance from "yahoo-finance2";
import { cache } from "@/lib/redis";
import type { GoldRateRow } from "./types";
import { cityGoldSpreads, roundGold10g, rowWithCarats } from "./gold-utils";

const yahooFinance = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

/** Troy ounce → grams */
const TROY_OZ_GRAMS = 31.1034768;

const GOLD_FUTURES = "GC=F";
const USD_INR = "INR=X";
const CACHE_KEY = "goldverse:gold:yahoo";
const CACHE_TTL = 300;

export type YahooGoldSpot = {
  goldUsdPerOz: number;
  usdInr: number;
  base24kPer10g: number;
  marketTime: string | null;
};

function toIsoTime(val: unknown): string | null {
  if (val instanceof Date && Number.isFinite(val.getTime())) return val.toISOString();
  if (typeof val === "number" && Number.isFinite(val)) {
    const ms = val > 1e12 ? val : val * 1000;
    const d = new Date(ms);
    return Number.isFinite(d.getTime()) ? d.toISOString() : null;
  }
  if (typeof val === "string") {
    const d = new Date(val);
    return Number.isFinite(d.getTime()) ? d.toISOString() : null;
  }
  return null;
}

export async function fetchYahooGoldSpot(): Promise<YahooGoldSpot | null> {
  try {
    const [gold, inr] = await Promise.all([
      yahooFinance.quote(GOLD_FUTURES),
      yahooFinance.quote(USD_INR),
    ]);

    const goldUsdPerOz = gold.regularMarketPrice;
    const usdInr = inr.regularMarketPrice;

    if (!goldUsdPerOz || !usdInr || goldUsdPerOz <= 0 || usdInr <= 0) {
      return null;
    }

    const inrPerGram24k = (goldUsdPerOz * usdInr) / TROY_OZ_GRAMS;
    const base24kPer10g = roundGold10g(inrPerGram24k * 10);
    const marketTime = toIsoTime((gold as { regularMarketTime?: unknown }).regularMarketTime);

    return { goldUsdPerOz, usdInr, base24kPer10g, marketTime };
  } catch {
    return null;
  }
}

export async function fetchYahooGoldRatesCached(): Promise<{
  rates: GoldRateRow[];
  spot: YahooGoldSpot;
} | null> {
  const hit = await cache.get<{ rates: GoldRateRow[]; spot: YahooGoldSpot }>(CACHE_KEY);
  if (hit) return hit;

  const spot = await fetchYahooGoldSpot();
  if (!spot) return null;

  const rates = cityGoldSpreads().map(({ city, spread }) =>
    rowWithCarats(spot.base24kPer10g + spread, city)
  );

  const payload = { rates, spot };
  await cache.set(CACHE_KEY, payload, CACHE_TTL);
  return payload;
}
