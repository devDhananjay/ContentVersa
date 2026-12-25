import type { GoldPriceSnapshot } from "./types";
import { fetch5paisaGoldRates } from "./gold-5paisa-fetch";
import {
  INDICATIVE_GOLD_RATES,
  roundGold10g,
  rowWithCarats,
} from "./gold-utils";
import { fetchYahooGoldRatesCached } from "./gold-yahoo";
import { cache } from "@/lib/redis";

const INDIA_CACHE_KEY = "goldverse:gold:5paisa";
const INDIA_CACHE_TTL = 1800;
const INDICATIVE_BENCHMARK_ISO = "2026-12-10T00:00:00.000Z";

async function fetchIndiaGoldCached(): Promise<GoldPriceSnapshot | null> {
  const hit = await cache.get<GoldPriceSnapshot>(INDIA_CACHE_KEY);
  if (hit && typeof hit.isIndicative === "boolean") return hit;

  const rates = await fetch5paisaGoldRates();
  if (!rates?.length) return null;
  const lead24k = rates[0]?.gold24k ?? 0;
  if (!Number.isFinite(lead24k) || lead24k < 45000 || lead24k > 250000) {
    console.warn(`[goldverse] Sanity check rejected anomalous 5paisa 24K rate: ${lead24k}`);
    return null;
  }

  const nowIso = new Date().toISOString();
  const snapshot: GoldPriceSnapshot = {
    rates,
    unit: "per 10g",
    currency: "INR",
    updatedAt: nowIso,
    fetchedAt: nowIso,
    marketTime: null,
    isIndicative: false,
    dataReliability: "live_city",
    source: "5paisa",
  };

  await cache.set(INDIA_CACHE_KEY, snapshot, INDIA_CACHE_TTL);
  return snapshot;
}

/** India retail gold rates (per 10g) via 5paisa, with explicit freshness & indicative fallback separation. */
export async function getGoldPriceSnapshot(): Promise<GoldPriceSnapshot> {
  const india = await fetchIndiaGoldCached();
  if (india) return india;

  const yahoo = await fetchYahooGoldRatesCached();
  if (yahoo) {
    const nowIso = new Date().toISOString();
    return {
      rates: yahoo.rates,
      unit: "per 10g",
      currency: "INR",
      updatedAt: yahoo.spot.marketTime ?? nowIso,
      fetchedAt: nowIso,
      marketTime: yahoo.spot.marketTime ?? null,
      isIndicative: false,
      dataReliability: "derived_spread",
      source: "yahoo",
    };
  }

  const apiKey = process.env.METALPRICE_API_KEY?.trim();
  const base =
    process.env.METALPRICE_API_BASE?.trim() || "https://api.metalpriceapi.com/v1";

  if (apiKey) {
    try {
      const url = `${base}/latest?api_key=${apiKey}&base=INR&currencies=XAU`;
      const res = await fetch(url, { next: { revalidate: 1800 } });
      if (res.ok) {
        const json = (await res.json()) as { timestamp?: number; rates?: { XAU?: number } };
        const xauInr = json.rates?.XAU;
        if (xauInr && xauInr > 0) {
          const perGram24k = 1 / xauInr;
          const per10g24k = roundGold10g(perGram24k * 10);
          const rates = INDICATIVE_GOLD_RATES.map((row) => {
            const spread = row.gold24k - INDICATIVE_GOLD_RATES[0].gold24k;
            return rowWithCarats(per10g24k + spread, row.city);
          });
          const nowIso = new Date().toISOString();
          const marketTime =
            typeof json.timestamp === "number" && Number.isFinite(json.timestamp)
              ? new Date(json.timestamp * 1000).toISOString()
              : null;
          return {
            rates,
            unit: "per 10g",
            currency: "INR",
            updatedAt: marketTime ?? nowIso,
            fetchedAt: nowIso,
            marketTime,
            isIndicative: false,
            dataReliability: "derived_spread",
            source: "api",
          };
        }
      }
    } catch {
      /* fall through */
    }
  }

  return {
    rates: INDICATIVE_GOLD_RATES,
    unit: "per 10g",
    currency: "INR",
    updatedAt: INDICATIVE_BENCHMARK_ISO,
    fetchedAt: null,
    marketTime: null,
    isIndicative: true,
    dataReliability: "indicative",
    source: "indicative",
  };
}
