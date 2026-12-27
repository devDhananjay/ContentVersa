"use client";

import * as React from "react";
import { ChartNoAxesCombined, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddToWatchlistButton } from "./add-to-watchlist-button";
import { ChangeBadge } from "./change-badge";
import { FINANCE_STOCK_POLL_MS } from "@/lib/finance/constants";
import type { StockQuote } from "@/lib/finance/types";

const quoteClock = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  timeZone: "Asia/Kolkata", timeZoneName: "short",
});

export function LiveStockQuote({
  symbol,
  initialQuote,
  hindi = false,
  pollingMs = FINANCE_STOCK_POLL_MS,
}: {
  symbol: string;
  initialQuote: StockQuote;
  hindi?: boolean;
  pollingMs?: number;
}) {
  const [quote, setQuote] = React.useState<StockQuote>(initialQuote);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let pending = false;
    const ac = new AbortController();

    async function tick() {
      if (pending || document.visibilityState !== "visible") return;
      pending = true;

      setLoading(true);
      try {
        const res = await fetch(
          `/api/finance/quotes?symbols=${encodeURIComponent(symbol)}`,
          { signal: AbortSignal.any([ac.signal, AbortSignal.timeout(12_000)]), cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { quotes?: StockQuote[] };
        const next = data.quotes?.[0];
        if (next?.symbol && !ac.signal.aborted) {
          setQuote((current) => !current.quotedAt || (next.quotedAt && next.quotedAt >= current.quotedAt) ? next : current);
        }
      } catch {
        // ignore
      } finally {
        pending = false;
        if (!ac.signal.aborted) setLoading(false);
      }
    }

    void tick();
    const timer = setInterval(() => void tick(), pollingMs);
    document.addEventListener("visibilitychange", tick);

    return () => {
      ac.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [symbol, pollingMs]);

  const currency = /^[A-Z]{3}$/.test(quote.currency) ? quote.currency : "INR";
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const stats = [
    { label: hindi ? "पिछला बंद" : "Previous close", value: quote.previousClose },
    { label: hindi ? "दिन का ऊँचा भाव" : "Day high", value: quote.dayHigh },
    { label: hindi ? "दिन का निचला भाव" : "Day low", value: quote.dayLow },
    { label: hindi ? "वॉल्यूम" : "Volume", value: quote.volume, volume: true },
  ];

  return (
    <header aria-labelledby="stock-title" className="overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-[var(--v2-shadow-md)]">
      <div className="bg-[radial-gradient(ellipse_at_top_left,_hsl(var(--saffron)/0.13)_0%,_transparent_60%)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/80 px-2 py-1 text-[11px] font-bold tracking-wide">
            <ChartNoAxesCombined className="size-3.5 text-accent" aria-hidden="true" />
            {quote.symbol}
          </span>
          <div className="min-h-8">
            <AddToWatchlistButton symbol={quote.symbol} hindi={hindi} />
          </div>
        </div>
        <h1 id="stock-title" className="mt-2 break-words font-display text-xl font-bold leading-tight tracking-tight sm:mt-3 sm:text-[1.75rem]">{quote.shortName}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5" aria-label={hindi ? "आखिरी शेयर भाव" : "Latest stock price"}>
          <p className="font-display text-[2rem] font-bold leading-none tracking-tight tabular-nums sm:text-[2.75rem]">{money.format(quote.price)}</p>
          <ChangeBadge change={quote.change} changePercent={quote.changePercent} size="md" className={cn(
            "gap-1 rounded-md px-2 py-1 font-semibold",
            quote.changePercent < 0 ? "bg-rose-500/10 text-rose-700 dark:text-rose-300" :
              quote.changePercent > 0 ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground",
          )} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
          <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
          {quote.quotedAt && <time dateTime={quote.quotedAt}>{quoteClock.format(new Date(quote.quotedAt))}<span className="mx-1.5" aria-hidden="true">·</span></time>}
          <span>{hindi ? "भाव में देरी हो सकती है" : "Quotes may be delayed"}</span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-border bg-border/65 sm:grid-cols-4">
        {stats.map(({ label, value, volume }) => (
          <div key={label} className="min-w-0 bg-muted px-4 py-2.5 sm:px-6 sm:py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums">
              {value == null ? "—" : volume ? value.toLocaleString("en-IN", { notation: "compact", maximumFractionDigits: 2 }) : money.format(value)}
            </dd>
          </div>
        ))}
      </dl>
      {loading && <span className="sr-only" role="status">{hindi ? "भाव अपडेट हो रहे हैं" : "Updating market data"}</span>}
    </header>
  );
}
