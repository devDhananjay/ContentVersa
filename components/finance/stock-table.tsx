import { ArrowRight, X } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import type { StockQuote } from "@/lib/finance/types";
import { displaySymbol } from "@/lib/finance/transformers";
import { ChangeBadge } from "./change-badge";
import { cn } from "@/lib/utils";

const priceFormat = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

interface StockTableProps {
  stocks: StockQuote[];
  compact?: boolean;
  className?: string;
  onRemove?: (symbol: string) => void;
}

export function StockTable({ stocks, compact = true, className, onRemove }: StockTableProps) {
  const hindi = useLocale() === "hi";
  if (!stocks.length) {
    return (
      <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
        {hindi ? "इस सूची में अभी भाव उपलब्ध नहीं हैं।" : "No quotes available in this list."}
      </p>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-border/65", className)}>
      <table className={cn("w-full table-fixed text-left text-xs", !compact && "sm:text-sm")}>
        <thead className="bg-[#eef2f8] text-[11px] text-slate-600 dark:bg-[#202d44] dark:text-blue-100">
          <tr>
            <th scope="col" className="px-2.5 py-2 font-semibold sm:px-3">{hindi ? "शेयर" : "Stock"}</th>
            <th scope="col" className="w-[28%] px-1 py-2 text-right font-semibold sm:w-[23%]">{hindi ? "भाव" : "Price"}</th>
            <th scope="col" className="w-[27%] py-2 pl-1 pr-2.5 text-right font-semibold sm:w-[22%] sm:pr-3">{hindi ? "बदलाव" : "Change"}</th>
            {onRemove && <th scope="col" className="w-8"><span className="sr-only">{hindi ? "हटाएँ" : "Remove"}</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {stocks.map((stock) => {
            const symbol = displaySymbol(stock.symbol);
            return (
              <tr key={stock.symbol} className="odd:bg-background/70 even:bg-muted/25 hover:bg-blue-50/65 focus-within:bg-blue-50/65 dark:hover:bg-blue-400/10 dark:focus-within:bg-blue-400/10">
                <th scope="row" className="px-2.5 py-2 text-left font-normal sm:px-3">
                  <LocaleLink href={`/finance/stock/${encodeURIComponent(stock.symbol.endsWith(".NS") ? symbol : stock.symbol)}`} className="group flex min-w-0 items-center gap-1.5 rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    <span className="hidden size-7 shrink-0 place-items-center rounded-lg border border-blue-200/80 bg-[#e8effa] text-[10px] font-bold text-[#314e78] sm:grid dark:border-blue-300/15 dark:bg-[#243552] dark:text-blue-100" aria-hidden="true">{symbol.slice(0, 2)}</span>
                    <span className="min-w-0">
                      <span className="flex min-w-0 items-center gap-1 font-bold">
                        <span className="truncate" title={symbol}>{symbol}</span>
                        <ArrowRight className="size-3 shrink-0 text-[#5274a6] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 dark:text-blue-200" aria-hidden="true" />
                      </span>
                      <span className="block truncate text-[10px] font-normal text-muted-foreground" title={stock.shortName}>{stock.shortName}</span>
                    </span>
                  </LocaleLink>
                </th>
                <td className="whitespace-nowrap px-1 py-2 text-right font-bold tabular-nums">{stock.currency === "INR" ? "₹" : `${stock.currency} `}{priceFormat.format(stock.price)}</td>
                <td className="whitespace-nowrap py-2 pl-1 pr-2 text-right sm:pr-3">
                  <span className={cn("inline-flex rounded-md px-1 py-1 sm:px-1.5", stock.changePercent > 0 ? "bg-emerald-500/10" : stock.changePercent < 0 ? "bg-rose-500/10" : "bg-muted")}>
                    <ChangeBadge change={stock.change} changePercent={stock.changePercent} size="sm" className={cn(stock.changePercent > 0 ? "text-emerald-700 dark:text-emerald-300" : stock.changePercent < 0 ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground")} />
                  </span>
                </td>
                {onRemove && <td className="pr-1">
                  <button type="button" onClick={() => onRemove(stock.symbol)} aria-label={hindi ? `${symbol} हटाएँ` : `Remove ${symbol}`} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
