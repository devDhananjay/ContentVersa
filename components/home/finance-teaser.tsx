import { ArrowDown, ArrowRight, ArrowUp, TrendingUp, Wallet, Wrench } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import type { FinanceTickerData, IndexQuote } from "@/lib/finance/types";
import { displaySymbol } from "@/lib/finance/transformers";
import { cn } from "@/lib/utils";

function QuoteChange({ value }: { value: number }) {
  const Icon = value < 0 ? ArrowDown : value > 0 ? ArrowUp : null;
  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums",
      value > 0 ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        : value < 0 ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-muted text-muted-foreground",
    )}>
      {Icon && <Icon aria-hidden="true" className="size-3" />}
      {value > 0 && "+"}{value.toFixed(2)}%
    </span>
  );
}

function IndexTile({ quote }: { quote: IndexQuote }) {
  return (
    <div className="min-w-0 rounded-2xl border bg-background/65 px-3 py-4 sm:px-5">
      <dt className="text-xs font-semibold text-muted-foreground sm:text-sm">{quote.name}</dt>
      <dd className="mt-2 text-[clamp(1.35rem,3.2vw,2.25rem)] font-bold leading-none tracking-tight tabular-nums">
        {quote.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
      </dd>
      <dd className="mt-2"><QuoteChange value={quote.changePercent} /></dd>
    </div>
  );
}

export async function FinanceTeaser({ data }: { data: FinanceTickerData | null }) {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const shortcuts = [
    { href: "/moneyverse", icon: Wallet, title: "home.modMoneyverseName", description: "home.modMoneyverseDesc" },
    { href: "/tools", icon: Wrench, title: "home.modToolsName", description: "home.modToolsDesc" },
  ];
  const gainers = data?.topGainers.slice(0, 3) ?? [];
  const updated = data ? new Date(data.updatedAt) : null;
  const quoteTime = updated && Number.isFinite(updated.getTime()) ? new Intl.DateTimeFormat(
    locale === "hi" ? "hi-IN" : "en-IN",
    { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata", timeZoneName: "short" },
  ).format(updated) : null;

  return (
    <section id="home-finance" aria-labelledby="home-finance-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-10 md:py-14">
      <div className="overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="grid gap-4 border-b border-[#eadfce] bg-emerald-500/[0.04] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7 dark:border-white/10">
          <div className="flex items-start gap-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 sm:size-12">
              <TrendingUp aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 id="home-finance-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {t(dict, "home.financeTitle")} {t(dict, "home.financeTitleAccent")}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{t(dict, "home.financeSub")}</p>
            </div>
          </div>
          <LocaleLink href="/finance" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border bg-card px-4 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary">
            {t(dict, "home.financeCta")} <ArrowRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </div>

        <div className="grid gap-5 p-4 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,0.46fr)] lg:gap-7">
          <div className="min-w-0">
            {data ? (
              <>
                <dl className="grid grid-cols-2 gap-2 sm:gap-3">
                  <IndexTile quote={data.nifty} />
                  <IndexTile quote={data.sensex} />
                </dl>
                {quoteTime && (
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {t(dict, "home.financeSnapshot")} <time dateTime={data.updatedAt}>{quoteTime}</time>
                  </p>
                )}
                {gainers.length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-1.5 text-sm font-semibold">{t(dict, "home.topMovers")}</h3>
                    <ul className="divide-y">
                      {gainers.map((stock) => {
                        const symbol = displaySymbol(stock.symbol);
                        return (
                          <li key={stock.symbol}>
                            <LocaleLink prefetch={false} href={`/finance/stock/${encodeURIComponent(symbol)}`} className="group flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 hover:bg-muted/60">
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold group-hover:text-primary">{symbol}</span>
                                {stock.shortName !== symbol && <span className="block truncate text-xs text-muted-foreground">{stock.shortName}</span>}
                              </span>
                              <span className="flex shrink-0 items-center gap-2">
                                <QuoteChange value={stock.changePercent} />
                                <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
                              </span>
                            </LocaleLink>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </>
            ) : <p className="rounded-2xl border bg-muted/50 p-4 text-sm text-muted-foreground">{t(dict, "home.financeUnavailable")}</p>}
          </div>
          <div className="grid content-start gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {shortcuts.map(({ href, icon: Icon, title, description }) => (
              <LocaleLink key={href} href={href} className="group flex min-w-0 items-center gap-3 rounded-2xl border bg-background/60 p-3.5 transition-colors hover:border-primary/40 hover:bg-muted/40">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold group-hover:text-primary">{t(dict, title)}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{t(dict, description)}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              </LocaleLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
