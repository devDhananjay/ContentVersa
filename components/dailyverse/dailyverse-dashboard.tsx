"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { GlassSelect } from "@/components/ui/glass-select";
import { ListenAudioButton } from "@/components/ui/listen-audio-button";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ArrowRight,
  Clock,
  Compass,
  Copy,
  Flame,
  Fuel,
  Gem,
  Moon,
  Newspaper,
  Share2,
  Sun,
  Trophy,
  Wind } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  computeDailyPanchang,
  DAILY_CITIES,
  getDailyWisdomAndHistory,
  getIstTodayDateString,
  INDIAN_FESTIVALS_2026_2027,
  isSecondOrFourthSaturday,
  RASHI_LIST,
  STOCK_MARKET_HOLIDAYS_2026,
} from "@/lib/dailyverse/panchang";
import { fallbackIndiaHolidays } from "@/lib/tools/india-holidays";
import type { DailyQuiz } from "@/lib/quizzes/catalog";

interface LiveSnapshot {
  fetchedAt: string;
  city: string;
  gold: { city: string; gold22k: number; gold24k: number; isIndicative: boolean; fetchedAt: string | null } | null;
  silver: { per10g: number; perKg: number; isIndicative: boolean; fetchedAt: string | null } | null;
  fuel: { city: string; rates: Array<{ fuel: string; price: number }>; date: string | null; source: string } | null;
  weatherAqi: { available: boolean; tempC: number | null; humidityPct: number | null; windKmh: number | null; usAqi: number | null; pm25: number | null; source: string };
  matches: Array<{ id: string; title: string; status: string; venue?: string }>;
  news: Array<{ title: string; href: string; publishedAt: string }>;
}

const FAV_KEY = "cv_dailyverse_favorites_v1";
const REMINDER_KEY = "cv_dailyverse_reminder_v1";

function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function DailyVerseDashboard({ dailyQuizzes }: { dailyQuizzes: DailyQuiz[] }) {
  const [stateFilter, setStateFilter] = useState("ALL");
  const [cityId, setCityId] = useState("delhi");
  const statesList = useMemo(() => [...new Set(DAILY_CITIES.map((c) => c.state))], []);
  const visibleCities = useMemo(
    () => (stateFilter === "ALL" ? DAILY_CITIES : DAILY_CITIES.filter((c) => c.state === stateFilter)),
    [stateFilter],
  );
  const [dateStr, setDateStr] = useState(() => getIstTodayDateString());
  const [lang, setLang] = useState<"both" | "hi" | "en">("both");
  const [snapshot, setSnapshot] = useState<LiveSnapshot | null>(null);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [selectedRashi, setSelectedRashi] = useState<string>("mesha");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [favSections, setFavSections] = useState<string[]>([]);
  const [reminderSaved, setReminderSaved] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  const city = useMemo(() => DAILY_CITIES.find((c) => c.id === cityId) ?? DAILY_CITIES[0], [cityId]);
  const panchang = useMemo(() => computeDailyPanchang(dateStr, city), [dateStr, city]);
  const brief = useMemo(() => getDailyWisdomAndHistory(dateStr), [dateStr]);

  const yearNum = Number(dateStr.slice(0, 4)) || 2026;
  const monthPrefix = dateStr.slice(0, 7);
  const yearHolidays = useMemo(() => fallbackIndiaHolidays(yearNum), [yearNum]);
  const todayHoliday = useMemo(() => yearHolidays.find((h) => h.date === dateStr), [yearHolidays, dateStr]);
  const todayMarketHoliday = useMemo(() => STOCK_MARKET_HOLIDAYS_2026.find((h) => h.date === dateStr), [dateStr]);
  const isBankSat = useMemo(() => isSecondOrFourthSaturday(dateStr), [dateStr]);

  // Compute month vrat dates (Ekadashi, Purnima, Amavasya, Chaturthi)
  const monthVrats = useMemo(() => {
    const [y, m] = monthPrefix.split("-").map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const out: Array<{ date: string; labels: string[] }> = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const ds = `${monthPrefix}-${String(day).padStart(2, "0")}`;
      const p = computeDailyPanchang(ds, city);
      if (p.vratTags.length > 0) out.push({ date: ds, labels: p.vratTags });
    }
    return out;
  }, [monthPrefix, city]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) setFavSections(JSON.parse(raw) as string[]);
      setReminderSaved(localStorage.getItem(REMINDER_KEY) === "1");
    } catch {
      // ignore storage errors
    }
    trackToolEvent("tool_opened", { tool_slug: "dailyverse", module_hub: "dailyverse" });
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingSnap(true);
      try {
        const res = await fetch(`/api/dailyverse/snapshot?city=${encodeURIComponent(cityId)}`);
        if (!res.ok) throw new Error("Snapshot failed");
        const data = (await res.json()) as LiveSnapshot;
        if (active) setSnapshot(data);
      } catch {
        if (active) setSnapshot(null);
      } finally {
        if (active) setLoadingSnap(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [cityId]);

  function toggleFav(id: string) {
    const next = favSections.includes(id) ? favSections.filter((x) => x !== id) : [...favSections, id];
    setFavSections(next);
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function toggleReminder() {
    const next = !reminderSaved;
    setReminderSaved(next);
    try {
      localStorage.setItem(REMINDER_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    if (next) trackToolEvent("reminder_created", { tool_slug: "dailyverse-morning", module_hub: "dailyverse" });
  }

  const shareText = `DailyVerse (${panchang.englishDate} / ${panchang.city.name}):\nTithi: ${panchang.pakshaEn} ${panchang.tithiEn} (${panchang.tithiHi})\nNakshatra: ${panchang.nakshatraEn} | Rahu Kaal: ${panchang.rahuKaal}\nSunrise: ${panchang.sunrise} | Sunset: ${panchang.sunset}\nSuvichar: ${brief.suvicharEn}\nhttps://contentverse.co.in/dailyverse`;

  async function copyDailyCard() {
    await navigator.clipboard.writeText(shareText);
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 1600);
    trackToolEvent("result_copied", { tool_slug: "dailyverse-card", module_hub: "dailyverse" });
  }

  const showEn = lang !== "hi";
  const showHi = lang !== "en";
  const rashiInfo = RASHI_LIST.find((r) => r.id === selectedRashi) ?? RASHI_LIST[0];

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5 sm:p-5">
          <label className="text-xs font-medium space-y-1">
            <span>State (India)</span>
            <GlassSelect
              aria-label="Select Indian State"
              value={stateFilter}
              onChange={(e) => {
                const st = e.target.value;
                setStateFilter(st);
                const first = st === "ALL" ? DAILY_CITIES[0] : DAILY_CITIES.find((c) => c.state === st);
                if (first) setCityId(first.id);
              }}
              className="h-10 w-full px-3 text-sm"
            >
              <option value="ALL">All States</option>
              {statesList.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </GlassSelect>
          </label>

          <label className="text-xs font-medium space-y-1">
            <span>City</span>
            <GlassSelect
              aria-label="Select Indian City"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className="h-10 w-full px-3 text-sm"
            >
              {visibleCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.nameHi})
                </option>
              ))}
            </GlassSelect>
          </label>

          <div className="text-xs font-medium space-y-1">
            <span>Date (Asia/Kolkata IST)</span>
            <div className="flex items-center gap-1.5">
              <Button type="button" size="icon" variant="outline" aria-label="Previous day" onClick={() => setDateStr((d) => shiftDate(d, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Input type="date" value={dateStr} onChange={(e) => e.target.value && setDateStr(e.target.value)} className="h-10" />
              <Button type="button" size="icon" variant="outline" aria-label="Next day" onClick={() => setDateStr((d) => shiftDate(d, 1))}>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="text-xs font-medium space-y-1">
            <span>Language Display</span>
            <div className="flex gap-1.5 pt-0.5">
              {(["both", "en", "hi"] as const).map((m) => (
                <Button key={m} type="button" size="sm" variant={lang === m ? "default" : "outline"} onClick={() => setLang(m)} className="flex-1">
                  {m === "both" ? "EN + HI" : m.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setDateStr(getIstTodayDateString())}>
              Today (IST)
            </Button>
            <Button type="button" size="sm" variant={reminderSaved ? "default" : "outline"} onClick={toggleReminder}>
              <Bell className="mr-1.5 h-3.5 w-3.5" />
              {reminderSaved ? "Daily Reminder On" : "Set Daily Reminder"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Date & Holiday Banner */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardContent className="p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                {showEn && <p className="text-xl font-bold">{panchang.weekdayEn}, {panchang.englishDate}</p>}
                {showHi && <p className="text-base font-semibold text-primary">{panchang.weekdayHi}, {panchang.hindiDate}</p>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">Vikram Samvat {panchang.vikramSamvat}</Badge>
                <Badge variant="outline">Shaka {panchang.shakaSamvat}</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {panchang.vratTags.map((v) => <Badge key={v}>{v}</Badge>)}
              {todayHoliday && <Badge variant="destructive">Govt/Bank Holiday: {todayHoliday.name}</Badge>}
              {isBankSat && <Badge variant="secondary">RBI 2nd/4th Saturday Bank Holiday</Badge>}
              {todayMarketHoliday && <Badge variant="secondary">NSE/BSE Holiday: {todayMarketHoliday.name}</Badge>}
              {!todayHoliday && !isBankSat && <Badge variant="outline">Banks Open (Check state holidays)</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Share Daily Card</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Share today&apos;s Panchang, Rahu Kaal, Sunrise &amp; Suvichar for {city.name}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={copyDailyCard}>
                {copiedCard ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                {copiedCard ? "Copied" : "Copy Card"}
              </Button>
              <Button asChild size="sm" variant="outline">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackToolEvent("quote_shared", { tool_slug: "dailyverse-whatsapp", module_hub: "dailyverse" })}
                >
                  <Share2 className="mr-1.5 h-3.5 w-3.5" /> WhatsApp
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panchang + Solar/Lunar + Kaal */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sun className="h-5 w-5 text-amber-500" />
              {showHi ? "आज का पंचांग (Aaj ka Panchang)" : "Aaj ka Panchang"}
            </CardTitle>
            <div className="flex items-center gap-1.5">
              <ListenAudioButton
                text={shareText.replace(/https?:\/\/\S+/g, "")}
                lang={showHi ? "hi-IN" : "en-IN"}
                label={showHi ? "पंचांग सुनें" : "Listen"}
              />
              <Button type="button" size="icon" variant="ghost" aria-label="Favorite Panchang" onClick={() => toggleFav("panchang")}>
                <Bookmark className={`h-4 w-4 ${favSections.includes("panchang") ? "fill-current text-primary" : ""}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 text-sm">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Tithi (तिथि)</p>
              <p className="font-semibold">{panchang.pakshaEn} {panchang.tithiEn}</p>
              {showHi && <p className="text-xs text-primary">{panchang.pakshaHi} · {panchang.tithiHi}</p>}
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Nakshatra (नक्षत्र)</p>
              <p className="font-semibold">{panchang.nakshatraEn}</p>
              {showHi && <p className="text-xs text-primary">{panchang.nakshatraHi}</p>}
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Yoga (योग)</p>
              <p className="font-semibold">{panchang.yogaEn}</p>
              {showHi && <p className="text-xs text-primary">{panchang.yogaHi}</p>}
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Karana (करण)</p>
              <p className="font-semibold">{panchang.karanaEn}</p>
              {showHi && <p className="text-xs text-primary">{panchang.karanaHi}</p>}
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Sunrise / Sunset (सूर्योदय / सूर्यास्त)</p>
              <p className="font-semibold">{panchang.sunrise} / {panchang.sunset}</p>
              <p className="text-xs text-muted-foreground">Daylight: {panchang.dayDuration}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Moonrise / Moonset (चंद्रोदय / चंद्रास्त est.)</p>
              <p className="font-semibold">{panchang.moonriseApprox} / {panchang.moonsetApprox}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              Muhurat &amp; Kaal ({city.name})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between rounded-lg border bg-emerald-500/5 p-2.5">
              <span className="font-medium">Abhijit Muhurat (शुभ)</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{panchang.abhijitMuhurat}</span>
            </div>
            <div className="flex justify-between rounded-lg border bg-rose-500/5 p-2.5">
              <span className="font-medium">Rahu Kaal (राहु काल)</span>
              <span className="font-semibold text-rose-600 dark:text-rose-400">{panchang.rahuKaal}</span>
            </div>
            <div className="flex justify-between rounded-lg border p-2.5">
              <span className="text-muted-foreground">Gulika Kaal (गुलिक)</span>
              <span className="font-medium">{panchang.gulikaKaal}</span>
            </div>
            <div className="flex justify-between rounded-lg border p-2.5">
              <span className="text-muted-foreground">Yamaganda (यमगण्ड)</span>
              <span className="font-medium">{panchang.yamaganda}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Computed from astronomical solar/lunar longitudes (Lahiri ayanamsa) &amp; {city.name} coordinates in IST.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Live Rates, Weather/AQI, Cricket & News */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Live India Snapshot ({city.name})</h2>
          {snapshot?.fetchedAt && (
            <span className="text-xs text-muted-foreground">
              Last refreshed: {new Date(snapshot.fetchedAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST
            </span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Gem className="h-4 w-4 text-amber-500" /> Gold &amp; Silver
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {snapshot?.gold ? (
                <>
                  <p>22K ({snapshot.gold.city}): <strong>₹{snapshot.gold.gold22k.toLocaleString("en-IN")}/10g</strong></p>
                  <p>24K: <strong>₹{snapshot.gold.gold24k.toLocaleString("en-IN")}/10g</strong></p>
                  {snapshot.silver && <p>Silver: <strong>₹{snapshot.silver.per10g.toLocaleString("en-IN")}/10g</strong></p>}
                  <p className="text-[11px] text-muted-foreground">
                    {snapshot.gold.isIndicative ? "Indicative benchmark" : "Live market feed"} ·{" "}
                    <Link href="/goldverse" className="text-primary hover:underline">GoldVerse<InlineForwardArrow /></Link>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">{loadingSnap ? "Loading rates..." : "Unavailable — check GoldVerse"}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Fuel className="h-4 w-4 text-primary" /> Petrol &amp; Diesel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {snapshot?.fuel ? (
                <>
                  {snapshot.fuel.rates.map((r) => (
                    <p key={r.fuel}>{r.fuel}: <strong>₹{r.price.toFixed(2)}/L</strong></p>
                  ))}
                  <p className="text-[11px] text-muted-foreground">
                    {snapshot.fuel.source} · <Link href="/tools/fuel-price" className="text-primary hover:underline">All cities<InlineForwardArrow /></Link>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {loadingSnap ? "Loading fuel rates..." : <Link href="/tools/fuel-price" className="text-primary hover:underline">Check city fuel rates<InlineForwardArrow /></Link>}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Wind className="h-4 w-4 text-sky-500" /> Weather &amp; AQI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {snapshot?.weatherAqi?.available ? (
                <>
                  <p>Temp: <strong>{snapshot.weatherAqi.tempC ?? "—"}°C</strong> · Wind: {snapshot.weatherAqi.windKmh ?? "—"} km/h</p>
                  <p>US AQI: <strong>{snapshot.weatherAqi.usAqi ?? "—"}</strong> · PM2.5: {snapshot.weatherAqi.pm25 ?? "—"}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Source: {snapshot.weatherAqi.source} · <Link href="/tools/india/sunrise-sunset-aqi" className="text-primary hover:underline">Full AQI<InlineForwardArrow /></Link>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {loadingSnap ? "Fetching Open-Meteo..." : "Live Weather/AQI unavailable offline."}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Trophy className="h-4 w-4 text-emerald-500" /> Upcoming Cricket
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs">
              {snapshot?.matches?.length ? (
                snapshot.matches.slice(0, 3).map((m) => (
                  <p key={m.id} className="truncate font-medium">• {m.title} <span className="text-muted-foreground">({m.status})</span></p>
                ))
              ) : (
                <p className="text-muted-foreground">Check <Link href="/sports" className="text-primary hover:underline">Sports Hub</Link> for schedule.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Namaz Timings + Calendar & Holidays */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Moon className="h-5 w-5 text-primary" />
              Namaz / Prayer Timings ({city.name})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 text-sm">
            {[
              ["Fajr", panchang.namaz.fajr],
              ["Sunrise", panchang.namaz.sunrise],
              ["Dhuhr", panchang.namaz.dhuhr],
              ["Asr (Std)", panchang.namaz.asrStandard],
              ["Asr (Hanafi)", panchang.namaz.asrHanafi],
              ["Maghrib", panchang.namaz.maghrib],
              ["Isha", panchang.namaz.isha],
            ].map(([label, time]) => (
              <div key={label} className="rounded-lg border p-2.5">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="font-semibold">{time}</p>
              </div>
            ))}
            <p className="col-span-full text-[11px] text-muted-foreground">
              Calculated at 18° Fajr/Isha (Karachi convention) for {city.lat.toFixed(2)}°N, {city.lon.toFixed(2)}°E. Confirm exact congregation times at your local masjid.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Vrat, Festivals, Bank &amp; Market Holidays ({monthPrefix})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <p className="font-semibold mb-1.5">Computed Hindu Vrats this month (Ekadashi / Purnima / Amavasya / Chaturthi)</p>
              <div className="flex flex-wrap gap-1.5">
                {monthVrats.map((v) => (
                  <Badge key={v.date} variant="outline">{v.date.slice(5)}: {v.labels.join(", ")}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold mb-1.5">Upcoming Indian Festivals &amp; {yearNum} Holidays</p>
              <ul className="max-h-44 space-y-1 overflow-auto pr-1 text-muted-foreground">
                {INDIAN_FESTIVALS_2026_2027.filter((f) => f.date >= dateStr).slice(0, 8).map((f) => (
                  <li key={`${f.date}-${f.name}`} className="flex justify-between border-b pb-1 last:border-0">
                    <span className="font-medium text-foreground">{f.name} ({f.nameHi})</span>
                    <span>{f.date}</span>
                  </li>
                ))}
                {yearHolidays.slice(0, 6).map((h) => (
                  <li key={`${h.date}-${h.name}`} className="flex justify-between border-b pb-1 last:border-0">
                    <span className="font-medium text-foreground">{h.name} (Govt/Bank)</span>
                    <span>{h.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Suvichar, Word of the Day, History, Facts & Daily GK Quiz */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Flame className="h-5 w-5 text-orange-500" />
              Suvichar, Word of the Day &amp; Aaj ka Itihas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl border bg-muted/20 p-3.5 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aaj ka Suvichar</p>
              {showEn && <p className="font-medium">&ldquo;{brief.suvicharEn}&rdquo;</p>}
              {showHi && <p className="text-primary font-medium">&ldquo;{brief.suvicharHi}&rdquo;</p>}
            </div>
            <div className="rounded-xl border p-3.5 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Word of the Day</p>
              <p className="font-bold">{brief.wordOfDay.word}</p>
              <p className="text-xs text-muted-foreground">{brief.wordOfDay.meaningEn} · {brief.wordOfDay.meaningHi}</p>
              <p className="text-xs italic">Example: {brief.wordOfDay.example}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aaj ka Itihas &amp; Daily Fact</p>
              {brief.historyEvents.map((ev, i) => <p key={i} className="text-xs">• {ev}</p>)}
              <p className="text-xs text-muted-foreground pt-1"><strong>Fact:</strong> {brief.fact}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Daily GK &amp; Current Affairs Quiz</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {dailyQuizzes.map((q, qi) => {
              const picked = quizAnswers[q.key];
              return (
                <div key={q.key} className="space-y-2 rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{qi + 1}. {q.question}</p>
                    <Badge variant="outline" className="text-[10px] shrink-0">{q.category}</Badge>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const chosen = picked === opt.id;
                      const correct = picked !== undefined && opt.id === q.correctOptionId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setQuizAnswers((prev) => ({ ...prev, [q.key]: opt.id }));
                            trackToolEvent("tool_completed", { tool_slug: "dailyverse-gk-quiz", module_hub: "dailyverse" });
                          }}
                          className={`rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                            correct
                              ? "border-emerald-500 bg-emerald-500/15 font-semibold"
                              : chosen
                                ? "border-rose-500 bg-rose-500/15"
                                : "hover:border-primary"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && <p className="text-xs text-muted-foreground">{q.explanation}</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* News Briefing & Belief-Based Horoscope */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Newspaper className="h-5 w-5 text-primary" /> India News Briefing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {snapshot?.news?.length ? (
              <ul className="space-y-2">
                {snapshot.news.map((n) => (
                  <li key={n.href} className="border-b pb-2 last:border-0">
                    <Link href={n.href} className="font-medium hover:text-primary hover:underline">
                      {n.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Browse latest updates in <Link href="/news" className="text-primary hover:underline">ContentVerse News</Link>.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2 text-lg">
              <span className="inline-flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary" /> Daily Rashifal / Horoscope
              </span>
              <Badge variant="outline" className="text-[10px]">Belief-Based Content</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-1.5">
              {RASHI_LIST.map((r) => (
                <Button key={r.id} type="button" size="sm" variant={selectedRashi === r.id ? "default" : "outline"} onClick={() => setSelectedRashi(r.id)} className="h-7 px-2.5 text-xs">
                  {r.hi}
                </Button>
              ))}
            </div>
            <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
              <p className="font-semibold">{rashiInfo.name} ({rashiInfo.hi})</p>
              <p className="text-muted-foreground text-xs">{rashiInfo.note}</p>
              <p className="text-[11px] text-muted-foreground pt-1">
                Disclaimer: Horoscope/Rashifal reflections are belief-based traditional content for general inspiration, not factual predictions or advice.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
