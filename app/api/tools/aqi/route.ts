import { NextResponse } from "next/server";
import { cache } from "@/lib/redis";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const CITIES: Record<string, { lat: number; lon: number; label: string }> = {
  delhi: { lat: 28.6139, lon: 77.209, label: "New Delhi" },
  mumbai: { lat: 19.076, lon: 72.8777, label: "Mumbai" },
  bengaluru: { lat: 12.9716, lon: 77.5946, label: "Bengaluru" },
  kolkata: { lat: 22.5726, lon: 88.3639, label: "Kolkata" },
  chennai: { lat: 13.0827, lon: 80.2707, label: "Chennai" },
  hyderabad: { lat: 17.385, lon: 78.4867, label: "Hyderabad" },
  pune: { lat: 18.5204, lon: 73.8567, label: "Pune" },
  ahmedabad: { lat: 23.0225, lon: 72.5714, label: "Ahmedabad" },
  jaipur: { lat: 26.9124, lon: 75.7873, label: "Jaipur" },
  lucknow: { lat: 26.8467, lon: 80.9462, label: "Lucknow" },
};

export async function GET(req: Request) {
  const limit = await checkRateLimitAsync(`aqi:${clientIpFromRequest(req)}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const cityKey = (new URL(req.url).searchParams.get("city") || "delhi").trim().toLowerCase();
  const coords = CITIES[cityKey] ?? CITIES.delhi;
  const cacheKey = `aqi:v1:${cityKey}`;
  const cached = await cache.get(cacheKey);
  if (cached) return NextResponse.json(cached);

  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coords.lat}&longitude=${coords.lon}&current=pm2_5,pm10,us_aqi`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000), cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      current?: { time?: string; pm2_5?: number; pm10?: number; us_aqi?: number };
    };
    const payload = {
      ok: true,
      city: coords.label,
      source: "Open-Meteo Air Quality API",
      fetchedAt: new Date().toISOString(),
      marketTime: json.current?.time ?? null,
      usAqi: json.current?.us_aqi ?? null,
      pm25: json.current?.pm2_5 ?? null,
      pm10: json.current?.pm10 ?? null,
    };
    await cache.set(cacheKey, payload, 900);
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        city: coords.label,
        error: "Live AQI feed unavailable right now. Check official CPCB Sameer portal for real-time Indian station readings.",
        officialUrl: "https://airquality.cpcb.gov.in/ccr/",
      },
      { status: 502 },
    );
  }
}
