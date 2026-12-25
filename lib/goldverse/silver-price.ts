import { cache } from "@/lib/redis";
import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

const TROY_OZ_GRAMS = 31.1034768;
const SILVER_FUTURES = "SI=F";
const USD_INR = "INR=X";
const CACHE_KEY = "goldverse:silver:yahoo";
const CACHE_TTL = 300;

export type SilverPriceSnapshot = {
  perGram: number;
  per10g: number;
  perKg: number;
  usdPerOz: number;
  usdInr: number;
  currency: "INR";
  updatedAt: string;
  fetchedAt: string | null;
  marketTime: string | null;
  isIndicative: boolean;
  source: "yahoo" | "indicative";
};

/** Offline fallback ≈ ₹/g when feeds fail (updated periodically). */
const INDICATIVE_SILVER_PER_GRAM = 95;
const INDICATIVE_SILVER_BENCHMARK_ISO = "2026-12-10T00:00:00.000Z";

export async function getSilverPriceSnapshot(): Promise<SilverPriceSnapshot> {
  const hit = await cache.get<SilverPriceSnapshot>(CACHE_KEY);
  if (hit && typeof hit.isIndicative === "boolean") return hit;

  try {
    const [silver, inr] = await Promise.all([
      yahooFinance.quote(SILVER_FUTURES),
      yahooFinance.quote(USD_INR),
    ]);
    const usdPerOz = silver.regularMarketPrice;
    const usdInr = inr.regularMarketPrice;
    if (usdPerOz && usdInr && usdPerOz > 0 && usdInr > 0) {
      const perGram = Math.round(((usdPerOz * usdInr) / TROY_OZ_GRAMS) * 100) / 100;
      if (!Number.isFinite(perGram) || perGram < 45 || perGram > 3500) {
        console.warn(`[goldverse] Sanity check rejected anomalous silver rate: ${perGram}/g`);
        throw new Error("Silver rate failed sanity check");
      }
      const nowIso = new Date().toISOString();
      const rawTime = (silver as { regularMarketTime?: unknown }).regularMarketTime;
      const marketTime =
        rawTime instanceof Date && Number.isFinite(rawTime.getTime())
          ? rawTime.toISOString()
          : null;
      const snapshot: SilverPriceSnapshot = {
        perGram,
        per10g: Math.round(perGram * 10),
        perKg: Math.round(perGram * 1000),
        usdPerOz,
        usdInr,
        currency: "INR",
        updatedAt: marketTime ?? nowIso,
        fetchedAt: nowIso,
        marketTime,
        isIndicative: false,
        source: "yahoo",
      };
      await cache.set(CACHE_KEY, snapshot, CACHE_TTL);
      return snapshot;
    }
  } catch {
    /* fall through */
  }

  const perGram = INDICATIVE_SILVER_PER_GRAM;
  return {
    perGram,
    per10g: perGram * 10,
    perKg: perGram * 1000,
    usdPerOz: 0,
    usdInr: 0,
    currency: "INR",
    updatedAt: INDICATIVE_SILVER_BENCHMARK_ISO,
    fetchedAt: null,
    marketTime: null,
    isIndicative: true,
    source: "indicative",
  };
}
