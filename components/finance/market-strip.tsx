"use client";

import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { TickerMarquee } from "@/components/site/ticker-marquee";
import { LocaleLink } from "@/components/i18n/locale-link";
import type { FinanceTickerData, StockQuote } from "@/lib/finance/types";
import { displaySymbol } from "@/lib/finance/transformers";
import { ChangeBadge } from "./change-badge";

export function MarketStrip({ data }: { data: FinanceTickerData | null }) {
  const { t } = useDictionary();
  return (
    <div role="region" aria-label={t("home.tickerMarkets")} className="flex h-9 min-w-0 items-center gap-2 rounded-xl border border-border/70 bg-background/75 px-1.5 sm:px-2">
      <LocaleLink href="/finance" prefetch={false} className="inline-flex shrink-0 items-center gap-1 border-r border-border pr-1.5 text-[10px] font-bold tracking-wide text-accent hover:underline sm:pr-2">
        <ChartNoAxesCombined aria-hidden className="size-3.5" />
        {t("home.tickerMarkets")}
      </LocaleLink>
      {data ? (
        <TickerMarquee speed={22}>
          {(duplicate) => (
            <>
              {[{ label: "Nifty 50", quote: data.nifty }, { label: "Sensex", quote: data.sensex }].map(({ label, quote }) => (
                <Link key={label} href="/finance" prefetch={false} tabIndex={duplicate ? -1 : undefined} className="shrink-0">
                  <IndexPill label={label} price={quote.price} changePercent={quote.changePercent} />
                </Link>
              ))}
              {data.topGainers.map((stock) => <GainerPill key={stock.symbol} stock={stock} duplicate={duplicate} />)}
            </>
          )}
        </TickerMarquee>
      ) : (
        <span className="min-w-0 truncate text-[11px] text-muted-foreground">Nifty 50 · Sensex · {t("home.tickerQuotesUnavailable")}</span>
      )}
    </div>
  );
}

function GainerPill({ stock, duplicate = false }: { stock: StockQuote; duplicate?: boolean }) {
  return (
    <Link
      href={`/finance/stock/${displaySymbol(stock.symbol)}`}
      tabIndex={duplicate ? -1 : undefined}
      prefetch={false}
      className="mx-2 inline-flex shrink-0 items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1 text-[10px] shadow-sm transition-colors hover:border-primary/40"
    >
      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-500/80">
        ▲
      </span>
      <span className="font-medium">{displaySymbol(stock.symbol)}</span>
      <ChangeBadge
        change={stock.change}
        changePercent={stock.changePercent}
        size="xs"
      />
    </Link>
  );
}

function IndexPill({
  label,
  price,
  changePercent,
}: {
  label: string;
  price: number;
  changePercent: number;
}) {
  const up = changePercent >= 0;
  return (
    <div className="flex h-6 shrink-0 items-center gap-1.5 rounded-md border border-border/70 bg-card/80 px-2 text-[10px] leading-none shadow-sm">
      <span className="font-semibold text-muted-foreground">{label}</span>
      <span className="font-bold tabular-nums text-foreground">{price.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
      <ChangeBadge change={0} changePercent={changePercent} size="xs" className={up ? "text-[hsl(var(--positive))]" : "text-[hsl(var(--negative))]"} />
    </div>
  );
}
