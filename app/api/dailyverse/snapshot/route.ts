import { NextResponse } from "next/server";
import { DAILY_CITIES } from "@/lib/dailyverse/panchang";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { getSilverPriceSnapshot } from "@/lib/goldverse/silver-price";
import { getFuelPriceByCity } from "@/lib/tools/fuel-price";
import { getSportsTeaserData } from "@/lib/sports/data";
import { getLiveNewsForHome } from "@/lib/data/live-news";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cityId = searchParams.get("city") || "delhi";
  const city = DAILY_CITIES.find((c) => c.id === cityId) ?? DAILY_CITIES[0];

  const [gold, silver, fuel, sports, news, weatherAqi] = await Promise.all([
    getGoldPriceSnapshot().catch(() => null),
    getSilverPriceSnapshot().catch(() => null),
    getFuelPriceByCity(city.name, city.state).catch(() => null),
    getSportsTeaserData().catch(() => null),
    getLiveNewsForHome(5).catch(() => []),
    (async () => {
      try {
        const [wRes, aRes] = await Promise.all([
          fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=Asia%2FKolkata`,
            { signal: AbortSignal.timeout(2500) },
          ),
          fetch(
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=us_aqi,pm2_5,pm10&timezone=Asia%2FKolkata`,
            { signal: AbortSignal.timeout(2500) },
          ),
        ]);
        const w = wRes.ok ? await wRes.json() : null;
        const a = aRes.ok ? await aRes.json() : null;
        return {
          available: Boolean(w?.current || a?.current),
          tempC: w?.current?.temperature_2m ?? null,
          humidityPct: w?.current?.relative_humidity_2m ?? null,
          windKmh: w?.current?.wind_speed_10m ?? null,
          usAqi: a?.current?.us_aqi ?? null,
          pm25: a?.current?.pm2_5 ?? null,
          source: "Open-Meteo",
        };
      } catch {
        return { available: false, tempC: null, humidityPct: null, windKmh: null, usAqi: null, pm25: null, source: "Unavailable" };
      }
    })(),
  ]);

  const goldCity =
    gold?.rates?.find((r) => r.city.toLowerCase().includes(city.name.toLowerCase())) ??
    gold?.rates?.[0] ??
    null;

  return NextResponse.json({
    fetchedAt: new Date().toISOString(),
    city: city.name,
    gold: goldCity
      ? {
          city: goldCity.city,
          gold22k: goldCity.gold22k,
          gold24k: goldCity.gold24k,
          isIndicative: gold?.isIndicative ?? true,
          fetchedAt: gold?.fetchedAt ?? null,
        }
      : null,
    silver: silver
      ? {
          per10g: silver.per10g,
          perKg: silver.perKg,
          isIndicative: silver.isIndicative,
          fetchedAt: silver.fetchedAt,
        }
      : null,
    fuel: fuel
      ? {
          city: fuel.city,
          rates: fuel.rates,
          date: fuel.date ?? null,
          source: fuel.source ?? "Snapshot",
        }
      : null,
    weatherAqi,
    matches: [...(sports?.live ?? []), ...(sports?.upcoming ?? [])].slice(0, 4),
    news: news.slice(0, 5).map((n) => ({
      title: n.title,
      href: n.href,
      publishedAt: n.publishedAt,
    })),
  });
}
