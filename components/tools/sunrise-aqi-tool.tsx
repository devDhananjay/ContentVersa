"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useState } from "react";
import { ExternalLink, Sun, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const INDIA_CITIES = [
  { id: "delhi", label: "New Delhi", lat: 28.6139, lon: 77.209 },
  { id: "mumbai", label: "Mumbai", lat: 19.076, lon: 72.8777 },
  { id: "bengaluru", label: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { id: "kolkata", label: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { id: "chennai", label: "Chennai", lat: 13.0827, lon: 80.2707 },
  { id: "hyderabad", label: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { id: "pune", label: "Pune", lat: 18.5204, lon: 73.8567 },
  { id: "ahmedabad", label: "Ahmedabad", lat: 23.0225, lon: 72.5714 },
  { id: "jaipur", label: "Jaipur", lat: 26.9124, lon: 75.7873 },
  { id: "lucknow", label: "Lucknow", lat: 26.8467, lon: 80.9462 },
];

/** NOAA solar approximation for sunrise & sunset in IST (UTC+5:30). */
function computeSunriseSunsetIst(lat: number, lon: number, dateStr: string) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (!Number.isFinite(d.getTime())) return null;
  const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
  const rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma);
  const zen = 90.833 * rad;
  const cosHa = Math.cos(zen) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl);
  if (cosHa < -1 || cosHa > 1) return null;
  const haDeg = Math.acos(cosHa) / rad;
  const sunriseMinUtc = 720 - 4 * (lon + haDeg) - eqTime;
  const sunsetMinUtc = 720 - 4 * (lon - haDeg) - eqTime;
  const fmt = (utcMin: number) => {
    const istMin = ((utcMin + 330) % 1440 + 1440) % 1440;
    const h = Math.floor(istMin / 60);
    const m = Math.round(istMin % 60) % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} IST`;
  };
  return { sunrise: fmt(sunriseMinUtc), sunset: fmt(sunsetMinUtc) };
}

export function SunriseAqiTool() {
  const [cityId, setCityId] = useState("delhi");
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [aqiData, setAqiData] = useState<{
    ok: boolean;
    source?: string;
    fetchedAt?: string;
    usAqi?: number | null;
    pm25?: number | null;
    pm10?: number | null;
    error?: string;
    officialUrl?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const city = INDIA_CITIES.find((c) => c.id === cityId) ?? INDIA_CITIES[0];
  const solar = computeSunriseSunsetIst(city.lat, city.lon, dateStr);

  async function loadAqi(id: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/tools/aqi?city=${encodeURIComponent(id)}`);
      const json = await res.json();
      setAqiData(json);
      if (json.ok) trackToolEvent("tool_completed", { tool_slug: "sunrise-sunset-aqi", module_hub: "india" });
    } catch {
      setAqiData({ ok: false, error: "Network error loading AQI." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAqi(cityId);
  }, [cityId]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium space-y-1">
              <span>Indian City</span>
              <GlassSelect value={cityId} onChange={(e) => setCityId(e.target.value)} className="h-10 w-full px-3 text-sm">
                {INDIA_CITIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </GlassSelect>
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Date (for Sunrise &amp; Sunset)</span>
              <Input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border bg-muted/20 p-4 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                <Sun className="h-4 w-4" /> Solar Timings ({city.label})
              </p>
              <p className="text-sm">Sunrise: <strong>{solar?.sunrise ?? "—"}</strong></p>
              <p className="text-sm">Sunset: <strong>{solar?.sunset ?? "—"}</strong></p>
              <p className="text-[11px] text-muted-foreground">Calculated locally using NOAA solar equations.</p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-500">
                  <Wind className="h-4 w-4" /> Air Quality (AQI)
                </p>
                <Button type="button" size="sm" variant="outline" onClick={() => loadAqi(cityId)} disabled={loading} className="h-7 px-2 text-xs">
                  {loading ? "Loading…" : "Refresh"}
                </Button>
              </div>
              {aqiData?.ok ? (
                <>
                  <p className="text-lg font-bold">US AQI: {aqiData.usAqi ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">PM2.5: {aqiData.pm25 ?? "—"} µg/m³ · PM10: {aqiData.pm10 ?? "—"} µg/m³</p>
                  <p className="text-[11px] text-muted-foreground">
                    Source: {aqiData.source} · Fetched {aqiData.fetchedAt ? new Date(aqiData.fetchedAt).toLocaleTimeString("en-IN") : ""} IST
                  </p>
                </>
              ) : (
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>{aqiData?.error || "Checking AQI…"}</p>
                  <a href={aqiData?.officialUrl ?? "https://airquality.cpcb.gov.in/ccr/"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                    CPCB Official AQI <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
