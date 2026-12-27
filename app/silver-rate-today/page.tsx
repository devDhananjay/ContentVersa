import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Coins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CommunityJoinCta } from "@/components/seo/community-join-cta";
import { getSilverPriceSnapshot } from "@/lib/goldverse/silver-price";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Silver Rate Today in India (Per Gram, 10g & 1 Kg) | ContentVerse",
    description:
      "Check today's silver price in India per gram, 10 grams, and 1 kilogram in INR with source attribution, last updated IST timestamp, and silver purity guides.",
    path: "/silver-rate-today",
    keywords: ["silver rate today", "silver price per kg india", "chandi ka bhav aaj"],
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

export default async function SilverRateTodayPage() {
  const silver = await getSilverPriceSnapshot();

  return (
    <main className="container max-w-4xl space-y-6 py-8">
      <header className="space-y-2 border-b pb-5">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Silver Rate Today in India (Chandi ka Bhav)
        </h1>
        <p className="text-sm text-muted-foreground">
          Source: <strong>{silver.source}</strong> ({silver.isIndicative ? "Indicative Benchmark" : "Live Spot + USD/INR"}) · Last updated:{" "}
          <strong>{formatIstTime(silver.updatedAt)} IST</strong>
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-slate-400/40 bg-slate-500/[0.04]">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm text-muted-foreground">Silver · 1 Gram</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">₹{silver.perGram.toLocaleString("en-IN")}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm text-muted-foreground">Silver · 10 Grams</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">₹{silver.per10g.toLocaleString("en-IN")}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm text-muted-foreground">Silver · 1 Kilogram</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">₹{silver.perKg.toLocaleString("en-IN")}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Coins className="h-4 w-4 text-primary" />
            Silver Buying Notes (India)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Retail silver jewellery and coins in India include 3% GST and local jeweller making/premium spreads over international spot prices.</p>
          <div className="flex flex-wrap gap-4 pt-2 font-medium text-primary">
            <Link href="/gold-rate-today" className="hover:underline">Gold Rate Today<InlineForwardArrow /></Link>
            <Link href="/goldverse" className="hover:underline">GoldVerse Hub<InlineForwardArrow /></Link>
            <Link href="/tools/alerts" className="inline-flex items-center gap-1 hover:underline">
              <Bell className="h-3.5 w-3.5" /> Get Gold/Silver Alerts<InlineForwardArrow />
            </Link>
          </div>
        </CardContent>
      </Card>

      <CommunityJoinCta compact />
    </main>
  );
}
