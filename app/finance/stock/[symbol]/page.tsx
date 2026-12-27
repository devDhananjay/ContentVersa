import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BandAd } from "@/components/ads/band-ad";
import { Suspense } from "react";
import { FinanceToolShortcuts } from "@/components/finance/finance-tool-shortcuts";
import { StockMarketContext, StockNews } from "@/components/finance/stock-editorial";
import { PageBack } from "@/components/site/page-back";
import { StockChart } from "@/components/finance/stock-chart";
import { MarketChart } from "@/components/finance/market-chart";
import { isKnownFinanceSymbol } from "@/lib/finance/stock-search";
import { getStockDetailCached } from "@/lib/finance/data";
import { displaySymbol } from "@/lib/finance/transformers";
import { buildMetadata } from "@/lib/seo";
import { LiveStockQuote } from "@/components/finance/live-stock-quote";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

interface PageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { symbol } = await params;
  const data = await getStockDetailCached(symbol);
  const name = data?.quote.shortName ?? displaySymbol(symbol);

  return buildMetadata({
    title: `${name} Stock Price`,
    description: `${name} stock price, chart, company news and trading-session context on ContentVerse India.`,
    path: `/finance/stock/${symbol}`,
    noIndex: true,
  });
}

export default async function StockDetailPage({ params }: PageProps) {
  const { symbol } = await params;
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const data = await getStockDetailCached(symbol);

  if (!data) notFound();

  const { quote, chart } = data;

  return (
    <div className="container max-w-5xl space-y-4 py-6 sm:space-y-5 sm:py-8">
      <PageBack
        href="/finance"
        label={t(dict, "hubs.financeTitle")}
        className="mb-2"
      />

      <LiveStockQuote key={quote.symbol} symbol={quote.symbol} initialQuote={quote} hindi={locale === "hi"} />

      <div>
        {isKnownFinanceSymbol(quote.symbol) ? (
          <MarketChart instrument={{ symbol: quote.symbol, label: displaySymbol(quote.symbol) }} initialRange="3M" />
        ) : (
          <div className="rounded-xl border border-border/60 bg-card/50 p-4">
            <h2 className="mb-3 font-display text-base font-bold">Price history · 3 months</h2>
            <StockChart data={chart} />
          </div>
        )}
      </div>

      <StockMarketContext quote={quote} chart={chart} hindi={locale === "hi"} />
      {chart.length > 1 && <BandAd slotKey="inArticle" placement="stock-after-price-context" />}
      <Suspense fallback={<p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">{locale === "hi" ? "कंपनी की खबरें लोड हो रही हैं…" : "Loading company headlines…"}</p>}>
        <StockNews quote={quote} hindi={locale === "hi"} />
      </Suspense>
      <FinanceToolShortcuts hindi={locale === "hi"} />
      {chart.length > 1 && <BandAd slotKey="hub" placement="stock-after-tools" />}
    </div>
  );
}
