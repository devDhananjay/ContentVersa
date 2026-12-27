import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Coins, Flame, Gamepad2, Newspaper, Sun } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommunityJoinCta } from "@/components/seo/community-join-cta";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { getSilverPriceSnapshot } from "@/lib/goldverse/silver-price";
import { getLiveNewsForHome } from "@/lib/data/live-news";
import { getFinanceTickerDataCached } from "@/lib/finance/data";
import { computeDailyPanchang, DAILY_CITIES } from "@/lib/dailyverse/panchang";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Today in India — Gold Rate, Panchang, Top 5 News & Market Snapshot | ContentVerse",
    description:
      "Bookmarkable daily India hub: today's 22K/24K gold & silver rates, Aaj ka Panchang & Rahu Kaal, top 5 news headlines, market snapshot, and daily quiz.",
    path: "/today",
    keywords: [
      "today india briefing",
      "gold rate today",
      "aaj ka panchang",
      "top 5 india news today",
      "contentverse today",
    ],
  });
}

function formatIstDateKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatIstTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function TodayHubPage() {
  const now = new Date();
  const dateKey = formatIstDateKey(now);
  const [gold, silver, rawNews, finance] = await Promise.all([
    getGoldPriceSnapshot(),
    getSilverPriceSnapshot(),
    getLiveNewsForHome(24).catch(() => []),
    getFinanceTickerDataCached().catch(() => null),
  ]);
  const indiaRe = /\b(india|indian|delhi|mumbai|bengaluru|hyderabad|chennai|kolkata|rbi|sebi|nifty|sensex|rupee|gold|silver|modi|parliament|upsc|ssc|neet|jee|bcci|ipl|railway|pm|cm)\b/i;
  const indiaNews = rawNews.filter((n) => n.feedKey === "india" || indiaRe.test(n.title));
  const seenNews = new Set(indiaNews.map((n) => n.id));
  const news = [...indiaNews, ...rawNews.filter((n) => !seenNews.has(n.id))].slice(0, 5);
  const panchang = computeDailyPanchang(dateKey, DAILY_CITIES[0]);
  const leadGold = gold.rates[0];

  const shareText = [
    `ContentVerse Daily Hub (${panchang.englishDate})`,
    leadGold ? `Gold 24K: ₹${leadGold.gold24k.toLocaleString("en-IN")}/10g | 22K: ₹${leadGold.gold22k.toLocaleString("en-IN")}/10g` : "",
    `Silver: ₹${silver.perKg.toLocaleString("en-IN")}/kg`,
    `Tithi: ${panchang.pakshaEn} ${panchang.tithiEn} | Rahu Kaal: ${panchang.rahuKaal}`,
    `https://contentverse.co.in/today`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <main className="container max-w-6xl space-y-6 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Today in India — Gold Rate, Panchang, Top 5 News & Market Snapshot",
            url: "https://contentverse.co.in/today",
            dateModified: now.toISOString(),
            inLanguage: "en-IN",
          }),
        }}
      />
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div className="space-y-1.5">
          <Badge variant="secondary" className="gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Today in India · {panchang.englishDate}
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Aaj ka India Briefing — Gold, Panchang, Market &amp; Top 5 News
          </h1>
          <p className="text-sm text-muted-foreground">
            One bookmarkable daily page updated in IST ({panchang.city.name} reference).
          </p>
        </div>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          Share Today&apos;s Briefing on WhatsApp
        </a>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Coins className="h-4 w-4 text-amber-500" />
              Gold &amp; Silver Today
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {leadGold ? (
              <>
                <p><strong>24K Gold (10g):</strong> ₹{leadGold.gold24k.toLocaleString("en-IN")}</p>
                <p><strong>22K Gold (10g):</strong> ₹{leadGold.gold22k.toLocaleString("en-IN")}</p>
              </>
            ) : null}
            <p><strong>Silver (1 kg):</strong> ₹{silver.perKg.toLocaleString("en-IN")}</p>
            <p className="text-xs text-muted-foreground">
              Source: {gold.source} · {formatIstTime(gold.updatedAt)} IST
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-primary">
              <Link href="/gold-rate-today" className="hover:underline">Full Gold Rates<InlineForwardArrow /></Link>
              <Link href="/silver-rate-today" className="hover:underline">Silver Rates<InlineForwardArrow /></Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sun className="h-4 w-4 text-orange-500" />
              Aaj ka Panchang ({panchang.city.name})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            <p><strong>Tithi:</strong> {panchang.pakshaEn} {panchang.tithiEn}</p>
            <p><strong>Nakshatra:</strong> {panchang.nakshatraEn}</p>
            <p><strong>Rahu Kaal:</strong> {panchang.rahuKaal}</p>
            <p><strong>Sunrise / Sunset:</strong> {panchang.sunrise} / {panchang.sunset}</p>
            <div className="pt-1 text-xs font-medium text-primary">
              <Link href="/dailyverse" className="hover:underline">City Panchang &amp; Weather<InlineForwardArrow /></Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Flame className="h-4 w-4 text-primary" />
              Market &amp; Daily Quiz
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[finance?.nifty, finance?.sensex].filter(Boolean).map((idx) => (
              <p key={idx!.symbol}>
                <strong>{idx!.name}:</strong> {idx!.price.toLocaleString("en-IN")} ({idx!.changePercent >= 0 ? "+" : ""}{idx!.changePercent.toFixed(2)}%)
              </p>
            ))}
            {!finance?.nifty && !finance?.sensex ? (
              <p className="text-muted-foreground">Live market indices available on Finance hub.</p>
            ) : null}
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-primary">
              <Link href="/finance" className="hover:underline">Finance Hub<InlineForwardArrow /></Link>
              <Link href="/gameverse" className="inline-flex items-center gap-1 hover:underline">
                <Gamepad2 className="h-3.5 w-3.5" /> Play Daily Quiz<InlineForwardArrow />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Newspaper className="h-5 w-5 text-primary" />
            Top 5 India Headlines Today
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {news.length > 0 ? (
            news.slice(0, 5).map((item, i) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                <Link href={item.href} className="font-semibold hover:text-primary hover:underline">
                  {i + 1}. {item.title}
                </Link>
                {item.excerpt ? (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.excerpt}</p>
                ) : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Browse all latest briefings on <Link href="/news" className="text-primary underline">India Live News</Link>.
            </p>
          )}
        </CardContent>
      </Card>

      <CommunityJoinCta />
    </main>
  );
}
