import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Calculator, Coins, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CommunityJoinCta } from "@/components/seo/community-join-cta";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Gold Rate Today in India (22K, 24K, 18K) — City-Wise Price | ContentVerse",
    description:
      "Check today's 22K, 24K, and 18K gold rate in India per 10 grams and per gram across major Indian cities, with source attribution, making charge calculator, and HUID verification.",
    path: "/gold-rate-today",
    keywords: ["gold rate today", "22k gold rate today india", "24k gold price today", "gold rate per gram"],
  });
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

export default async function GoldRateTodayPage() {
  const snapshot = await getGoldPriceSnapshot();
  const lead = snapshot.rates[0];

  const faqs = [
    {
      q: "What is the difference between 24K and 22K gold?",
      a: "24K gold is 99.9% pure gold used mainly for coins and bars. 22K gold (91.6% purity, 916 hallmark) is alloyed with metals for strength and used for Indian jewellery.",
    },
    {
      q: "How is GST applied on gold jewellery in India?",
      a: "Gold jewellery purchases attract 3% GST on the combined gold value plus making charges.",
    },
    {
      q: "How can I verify BIS Hallmark HUID?",
      a: "Every hallmarked piece carries a 6-character alphanumeric HUID code that can be verified via the BIS Care app or ContentVerse HUID verification guide.",
    },
  ];

  return (
    <main className="container max-w-5xl space-y-6 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Gold Rate Today in India (22K, 24K & 18K)",
            url: "https://contentverse.co.in/gold-rate-today",
            dateModified: snapshot.updatedAt,
            inLanguage: "en-IN",
          }),
        }}
      />
      <header className="space-y-2 border-b pb-5">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Gold Rate Today in India (22K, 24K &amp; 18K)
        </h1>
        <p className="text-sm text-muted-foreground">
          Source: <strong>{snapshot.source}</strong> ({snapshot.isIndicative ? "Indicative Benchmark" : "Live Feed"}) · Last updated:{" "}
          <strong>{formatIstTime(snapshot.updatedAt)} IST</strong>
        </p>
      </header>

      {lead ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-amber-500/30 bg-amber-500/[0.04]">
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-muted-foreground">24K Gold (999) · 10g</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">₹{lead.gold24k.toLocaleString("en-IN")}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-muted-foreground">22K Gold (916) · 10g</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">₹{lead.gold22k.toLocaleString("en-IN")}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-sm text-muted-foreground">18K Gold (750) · 10g</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">₹{lead.gold18k.toLocaleString("en-IN")}</CardContent>
          </Card>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Coins className="h-5 w-5 text-amber-500" />
            City-Wise Gold Rate Today (Per 10 Grams)
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-muted-foreground">
                <th className="py-2 pr-4">City</th>
                <th className="py-2 pr-4">24K (10g)</th>
                <th className="py-2 pr-4">22K (10g)</th>
                <th className="py-2">18K (10g)</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.rates.map((r) => (
                <tr key={r.city} className="border-b last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{r.city}</td>
                  <td className="py-2.5 pr-4 tabular-nums">₹{r.gold24k.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-4 tabular-nums">₹{r.gold22k.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 tabular-nums">₹{r.gold18k.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 text-sm font-medium">
        <Link href="/tools/goldverse/jewellery-price-bill" className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 hover:border-primary">
          <Calculator className="h-4 w-4 text-primary" /> Jewellery Bill &amp; Making Charge Calculator
        </Link>
        <Link href="/huid-verification" className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 hover:border-primary">
          <ShieldCheck className="h-4 w-4 text-emerald-600" /> Verify BIS HUID Hallmark
        </Link>
        <Link href="/silver-rate-today" className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 hover:border-primary">
          Silver Rate Today<InlineForwardArrow />
        </Link>
        <Link href="/tools/alerts" className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-amber-700 dark:text-amber-300 hover:border-amber-500">
          <Bell className="h-4 w-4" /> Get Daily Gold Rate Alerts
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <Card key={f.q}>
              <CardHeader className="pb-1">
                <CardTitle className="text-base">{f.q}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{f.a}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <CommunityJoinCta compact />
    </main>
  );
}
