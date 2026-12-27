import { ArrowUpRight, CalendarDays, Newspaper } from "lucide-react";
import { getStockNews } from "@/lib/finance/stock-news";
import { displaySymbol } from "@/lib/finance/transformers";
import type { StockChartPoint, StockQuote } from "@/lib/finance/types";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
});
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
});
const percentage = new Intl.NumberFormat("en-IN", {
  style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero",
});

const panel = "min-w-0 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5";

export function StockMarketContext({ quote, chart, hindi }: {
  quote: StockQuote; chart: StockChartPoint[]; hindi: boolean;
}) {
  const first = chart[0];
  const last = chart.at(-1);
  const history = chart.length > 1 && first && last ? { first, last, low: Math.min(...chart.map(({ close }) => close)), high: Math.max(...chart.map(({ close }) => close)) } : null;
  const sessionRange = quote.dayLow != null && quote.dayHigh != null && quote.dayLow > 0 && quote.dayHigh >= quote.dayLow
    ? { low: quote.dayLow, high: quote.dayHigh } : null;
  const close = quote.previousClose && quote.previousClose > 0 ? quote.previousClose : null;
  const money = quote.currency === "INR" ? inr : new Intl.NumberFormat("en-IN", {
    style: "currency", currency: /^[A-Z]{3}$/.test(quote.currency) ? quote.currency : "INR", maximumFractionDigits: 2,
  });
  const current = money.format(quote.price);
  const ticker = displaySymbol(quote.symbol);
  const nseLink = quote.symbol.endsWith(".NS") && /^[A-Z0-9&.-]+$/.test(ticker)
    ? `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(ticker)}` : null;

  return (
    <section aria-labelledby="stock-context" className={panel}>
      <h2 id="stock-context" className="font-display text-lg font-bold">{hindi ? `${ticker} के भाव का संदर्भ` : `Reading the ${ticker} price move`}</h2>
      <div className="mt-3 grid gap-4 text-sm leading-relaxed text-muted-foreground md:grid-cols-2">
        <div>
          <h3 className="mb-1 font-semibold text-foreground">{hindi ? "आखिरी कारोबारी सत्र" : "Latest trading session"}</h3>
          <p>
            {hindi
              ? `${ticker} का आखिरी उपलब्ध भाव ${current} है${close ? `, पिछले बंद ${money.format(close)} से ${percentage.format((quote.price - close) / close)} का बदलाव` : ""}।`
              : `${ticker} was quoted at ${current}${quote.quotedAt ? ` on ${date.format(new Date(quote.quotedAt))} (IST)` : ""}${close ? `, ${percentage.format((quote.price - close) / close)} from the previous close of ${money.format(close)}` : ""}.`}
            {sessionRange && (hindi
              ? ` सत्र का दायरा ${money.format(sessionRange.low)} से ${money.format(sessionRange.high)} रहा।`
              : ` The session ranged from ${money.format(sessionRange.low)} to ${money.format(sessionRange.high)}.`)}
          </p>
          <p className="mt-2">{hindi
            ? "पिछला बंद दिन का बदलाव समझने का आधार है। दिन का ऊँचा और नीचा भाव बताता है कि उस सत्र में शेयर कहाँ तक गया।"
            : "The previous close is the baseline for the daily change. The session range shows how far the price moved within that day."}</p>
        </div>
        <div>
          <h3 className="mb-1 font-semibold text-foreground">{hindi ? "चार्ट का लंबा रुझान" : "The longer price trend"}</h3>
          {history && <p>{hindi
            ? `${date.format(new Date(history.first.date))} से ${date.format(new Date(history.last.date))} तक चार्ट का बंद भाव ${money.format(history.first.close)} से ${money.format(history.last.close)} रहा।`
            : `From ${date.format(new Date(history.first.date))} to ${date.format(new Date(history.last.date))}, the closing price moved from ${money.format(history.first.close)} to ${money.format(history.last.close)} (${percentage.format((history.last.close - history.first.close) / history.first.close)}). Closing prices ranged from ${money.format(history.low)} to ${money.format(history.high)} over that window.`}</p>}
          <p className={history ? "mt-2" : undefined}>{hindi
            ? "नतीजों या लाभांश की खबर पढ़ते समय कंपनी की घोषणा की तारीख और चार्ट की तारीख साथ में देखें।"
            : "When reading about earnings or dividends, compare the announcement date with the same period on the chart. Price changes alone don’t establish what caused the move."}</p>
          {nseLink && <a className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#315487] underline-offset-2 hover:underline dark:text-blue-200" href={nseLink} target="_blank" rel="noreferrer">
            {hindi ? "NSE पर कंपनी की घोषणाएँ" : "Company announcements on NSE"} <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>}
        </div>
      </div>
    </section>
  );
}

export async function StockNews({ quote, hindi }: { quote: StockQuote; hindi: boolean }) {
  const news = await getStockNews(quote.symbol, quote.shortName).catch(() => []);
  const ticker = displaySymbol(quote.symbol);
  return (
    <section aria-labelledby="stock-news" className={panel}>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-[#e8effa] text-[#315487] dark:bg-[#243552] dark:text-blue-200"><Newspaper className="size-4" aria-hidden="true" /></span>
        <h2 id="stock-news" className="font-display text-lg font-bold">{hindi ? `${ticker} की खबरें` : `${ticker} news`}</h2>
      </div>
      {news.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {news.map(({ title, href, source, publishedAt }) => (
            <li key={href} className="min-w-0">
              <a href={href} target="_blank" rel="noreferrer" className="group flex h-full items-start gap-2 rounded-xl border border-border/65 bg-background/60 p-3 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:hover:bg-blue-400/10">
                <span className="min-w-0 flex-1">
                  <span className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                    <span className="font-semibold">{source}</span>
                    <time dateTime={publishedAt} className="inline-flex items-center gap-1"><CalendarDays className="size-3" aria-hidden="true" />{date.format(new Date(publishedAt))}</time>
                  </span>
                  <span className="block text-sm font-semibold leading-snug">{title}</span>
                </span>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-[#5274a6] dark:text-blue-200" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">{hindi ? "इस कंपनी की हाल की खबरें अभी उपलब्ध नहीं हैं।" : "Recent headlines specific to this company are currently unavailable."}</p>}
    </section>
  );
}
