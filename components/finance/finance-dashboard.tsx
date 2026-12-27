"use client";

import { Activity, ArrowRight, ListOrdered, RefreshCw, Star, TrendingDown, TrendingUp } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FinanceHubData } from "@/lib/finance/types";
import { cn } from "@/lib/utils";
import { IndexCard } from "./index-card";
import { StockTable } from "./stock-table";
import { WatchlistPanel } from "./watchlist-panel";

const quoteClock = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  timeZone: "Asia/Kolkata", timeZoneName: "short",
});

const panelClass = "min-w-0 rounded-2xl border border-border/70 bg-card px-3 py-3 shadow-sm sm:px-4 sm:py-4";

export function FinanceDashboard({ data, updating, failed, refresh, children }: {
  data: FinanceHubData | null;
  updating: boolean;
  failed: boolean;
  refresh: () => void;
  children?: React.ReactNode;
}) {
  const { t } = useDictionary();
  const hindi = useLocale() === "hi";
  const stale = Boolean(data && (data.stale || failed));
  const status = !data ? (failed ? (hindi ? "डेटा उपलब्ध नहीं" : "Market data unavailable") : (hindi ? "लोड हो रहा है" : "Loading quotes"))
    : stale ? (hindi ? "आखिरी उपलब्ध भाव" : "Last available quotes")
    : data.marketState === "open" ? (hindi ? "बाज़ार खुला है" : "Market open")
    : data.marketState === "closed" ? (hindi ? "बाज़ार बंद है" : "Market closed")
    : (hindi ? "बाज़ार के भाव" : "Market quotes");
  const breadth = data?.breadth;
  const total = breadth ? breadth.advancing + breadth.declining + breadth.unchanged : 0;

  return (
    <section id="finance-markets" aria-labelledby="finance-market-heading" className="min-w-0 scroll-mt-[var(--site-header-offset)] space-y-4">
      <div className="overflow-hidden rounded-[1.5rem] border border-[#dce3ee] bg-[#f2f5fb] shadow-sm dark:border-blue-400/15 dark:bg-[#182336]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-800/10 px-4 py-3 sm:px-5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#293b62] text-white"><Activity className="size-4" aria-hidden="true" /></span>
            <div>
              <h2 id="finance-market-heading" className="font-display text-base font-bold sm:text-lg">{t("hubs.financeMarketsDashboard")}</h2>
              <p className="text-xs text-muted-foreground">{hindi ? "प्रदाता के भाव में देरी संभव है" : "Quotes may be delayed"}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span role="status" className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", stale ? "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200" : "bg-white text-slate-700 dark:bg-white/10 dark:text-slate-100")}>
              <span className={cn("size-1.5 rounded-full", stale ? "bg-amber-600" : data?.marketState === "open" ? "bg-emerald-600 dark:bg-emerald-400" : "bg-slate-400")} aria-hidden="true" />
              {status}
            </span>
            <button type="button" aria-label={hindi ? "भाव रीफ़्रेश करें" : "Refresh quotes"} onClick={refresh} disabled={updating} className="grid size-9 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">
              <RefreshCw aria-hidden="true" className={cn("size-4", updating && "motion-safe:animate-spin")} />
            </button>
          </div>
        </header>

        {data ? (
          <div className="space-y-3 p-3 sm:p-4">
            <div className="grid gap-2.5 min-[380px]:grid-cols-2">
              <IndexCard index={data.nifty} />
              <IndexCard index={data.sensex} />
            </div>
            {data.quoteTime && <p className="px-1 text-xs text-muted-foreground">{hindi ? "नवीनतम भाव" : "Latest quote"} · <time dateTime={data.quoteTime}>{quoteClock.format(new Date(data.quoteTime))}</time></p>}
          </div>
        ) : (
          <p className="px-4 py-8 text-sm text-muted-foreground sm:px-5">{failed ? (hindi ? "भाव फ़ीड फिर से आज़माएँ।" : "The quote feed is unavailable. Use refresh to try again.") : (hindi ? "नवीनतम भाव लोड हो रहे हैं…" : "Checking the latest prices…" )}</p>
        )}
      </div>

      {children}

      {data && (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className={panelClass}>
            <h3 className="flex items-center gap-2 font-display text-base font-bold"><Activity className="size-4 text-[#5274a6] dark:text-blue-200" aria-hidden="true" />{hindi ? "बाज़ार में बदलाव" : "Market movers"}</h3>
            {breadth && total > 0 && (
              <div className="mb-3 mt-2 space-y-1.5">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums">
                  <span className="text-emerald-700 dark:text-emerald-300">{breadth.advancing} {hindi ? "ऊपर" : "up"}</span>
                  <span className="text-rose-700 dark:text-rose-300">{breadth.declining} {hindi ? "नीचे" : "down"}</span>
                  <span className="text-muted-foreground">{breadth.unchanged} {hindi ? "स्थिर" : "flat"}</span>
                </div>
                <div aria-hidden="true" className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="bg-emerald-500/75" style={{ width: `${breadth.advancing / total * 100}%` }} />
                  <span className="bg-rose-500/75" style={{ width: `${breadth.declining / total * 100}%` }} />
                </div>
              </div>
            )}
            <Tabs defaultValue="gainers" className="mt-2">
              <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl bg-muted/65 p-1">
                <TabsTrigger value="gainers" className="gap-1.5 rounded-lg py-1.5 text-xs"><TrendingUp aria-hidden="true" className="size-3.5 text-emerald-600 dark:text-emerald-300" />{t("hubs.financeTopGainers")}</TabsTrigger>
                <TabsTrigger value="losers" className="gap-1.5 rounded-lg py-1.5 text-xs"><TrendingDown aria-hidden="true" className="size-3.5 text-rose-600 dark:text-rose-300" />{t("hubs.financeTopLosers")}</TabsTrigger>
              </TabsList>
              <TabsContent value="gainers" className="mt-2"><StockTable stocks={data.topGainers} /></TabsContent>
              <TabsContent value="losers" className="mt-2"><StockTable stocks={data.topLosers} /></TabsContent>
            </Tabs>
          </div>

          <div className={panelClass}>
            <h3 className="mb-2 flex items-center gap-2 font-display text-base font-bold"><Star className="size-4 text-[#5274a6] dark:text-blue-200" aria-hidden="true" />{t("hubs.financeWatchlist")}</h3>
            <WatchlistPanel defaultQuotes={data.top10.slice(0, 4)} />
          </div>

          <div className={cn(panelClass, "lg:col-span-2")}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold"><ListOrdered className="size-4 text-[#5274a6] dark:text-blue-200" aria-hidden="true" />{t("hubs.financeTopStocks")}</h3>
              <LocaleLink href="/goldverse" className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#315487] hover:underline dark:text-blue-200">
                {hindi ? "सोना और चांदी के भाव" : "Gold & silver rates"}
                <ArrowRight className="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
              </LocaleLink>
            </div>
            <StockTable stocks={data.top10} compact={false} />
          </div>
        </div>
      )}
    </section>
  );
}
