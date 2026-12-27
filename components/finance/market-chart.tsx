"use client";

import {
  CandlestickSeries, ColorType, createChart,
  type CandlestickData, type IChartApi, type ISeriesApi, type Time, type TickMarkType, type UTCTimestamp,
} from "lightweight-charts";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useLocale } from "@/components/i18n/use-dictionary";
import { marketChartRanges, type MarketCandle, type MarketChartData, type MarketChartRange } from "@/lib/finance/chart-types";
import { FINANCE_HUB_POLL_MS, NIFTY_INDEX, SENSEX_INDEX } from "@/lib/finance/constants";
import { cn } from "@/lib/utils";

const indexes = [
  { symbol: NIFTY_INDEX, label: "Nifty 50" },
  { symbol: SENSEX_INDEX, label: "Sensex" },
];

const istDay = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
const istTime = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const price = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function MarketChart({ instrument, initialRange }: {
  instrument?: { symbol: string; label: string };
  initialRange?: MarketChartRange;
}) {
  const hi = useLocale() === "hi";
  const [selected, setSelected] = useState(NIFTY_INDEX);
  const [range, setRange] = useState<MarketChartRange>(initialRange ?? "1D");
  const symbol = instrument?.symbol ?? selected;
  const label = instrument?.label ?? indexes.find((index) => index.symbol === symbol)?.label ?? symbol;
  const buttonStyle = "min-h-8 rounded-md px-2.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-[#293b62] aria-pressed:text-white dark:aria-pressed:bg-blue-200 dark:aria-pressed:text-slate-950";

  return (
    <section id={instrument ? undefined : "market-chart"} aria-label={hi ? "बाज़ार का चार्ट" : "Market chart"} className="min-w-0 scroll-mt-[var(--site-header-offset)] overflow-hidden rounded-2xl border border-border/70 bg-card p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold">{hi ? "बाज़ार का चार्ट" : "Market chart"}</h2>
          <p className="text-xs text-muted-foreground">{label} · {hi ? "कैंडलस्टिक · भारतीय समय" : "Candlesticks · IST"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!instrument && <div role="group" aria-label={hi ? "सूचकांक" : "Index"} className="flex rounded-lg border border-border/60 p-0.5">
            {indexes.map((index) => (
              <button type="button" key={index.symbol} aria-pressed={symbol === index.symbol} onClick={() => setSelected(index.symbol)} className={buttonStyle}>{index.label}</button>
            ))}
          </div>}
          <div role="group" aria-label={hi ? "समय सीमा" : "Chart range"} className="flex rounded-lg border border-border/60 p-0.5">
            {marketChartRanges.map((option) => (
              <button type="button" key={option} aria-pressed={range === option} onClick={() => setRange(option)} className={buttonStyle}>{option}</button>
            ))}
          </div>
        </div>
      </div>
      <ChartContent key={`${symbol}:${range}`} symbol={symbol} range={range} label={label} hi={hi} />
      <p className="mt-2 text-xs text-muted-foreground">
        {hi ? "भाव में देरी हो सकती है।" : "Quotes may be delayed."}{" "}
        <a href="https://www.tradingview.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">Chart by TradingView</a>
      </p>
    </section>
  );
}

function ChartContent({ symbol, range, label, hi }: {
  symbol: string; range: MarketChartRange; label: string; hi: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const needsFit = useRef(true);
  const { resolvedTheme } = useTheme();
  const [data, setData] = useState<MarketChartData | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<MarketCandle>();
  const intraday = range === "1D" || range === "5D";
  const dark = resolvedTheme === "dark";
  const hasData = Boolean(data?.candles.length);

  useEffect(() => {
    let pending = false;
    const controller = new AbortController();
    async function refresh() {
      if (pending || controller.signal.aborted || document.visibilityState !== "visible") return;
      pending = true;
      try {
        const response = await fetch(`/api/finance/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
        });
        if (!response.ok) throw new Error("Chart unavailable");
        const next = await response.json() as MarketChartData;
        if (!controller.signal.aborted) {
          setData((prior) => prior?.stale === next.stale &&
            JSON.stringify(prior.candles) === JSON.stringify(next.candles) ? prior : next);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), FINANCE_HUB_POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [symbol, range]);

  useEffect(() => {
    if (!host.current || !hasData) return;
    const view = createChart(host.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: dark ? "#172235" : "#ffffff" },
        textColor: dark ? "#c9d6e8" : "#475569",
        attributionLogo: true,
      },
      grid: {
        vertLines: { color: dark ? "#25344a" : "#edf1f6" },
        horzLines: { color: dark ? "#25344a" : "#edf1f6" },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: {
        borderVisible: false, timeVisible: intraday, secondsVisible: false,
        tickMarkFormatter: (value: Time, kind: TickMarkType) => typeof value !== "number" ? null :
          (intraday && kind >= 3 ? istTime : istDay).format(value * 1000),
      },
      localization: {
        locale: "en-IN",
        priceFormatter: (value: number) => price.format(value),
        timeFormatter: (value: Time) => typeof value === "number"
          ? `${istDay.format(value * 1000)}${intraday ? ` · ${istTime.format(value * 1000)}` : ""}`
          : typeof value === "string" ? value : `${value.day}/${value.month}`,
      },
      handleScale: { mouseWheel: false },
      handleScroll: { mouseWheel: false, vertTouchDrag: false },
    });
    const candles = view.addSeries(CandlestickSeries, {
      upColor: "#138266", downColor: "#c44c62", wickUpColor: "#138266", wickDownColor: "#c44c62",
      borderVisible: false,
    });
    view.subscribeCrosshairMove(({ seriesData }) => {
      const row = seriesData.get(candles) as CandlestickData<UTCTimestamp> | undefined;
      setSelected(row);
    });
    chart.current = view;
    series.current = candles;
    needsFit.current = true;
    return () => {
      chart.current = null;
      series.current = null;
      view.remove();
    };
  }, [dark, hasData, intraday]);

  useEffect(() => {
    if (!data || !series.current || !chart.current) return;
    series.current.setData(data.candles.map((row) => ({ ...row, time: row.time as UTCTimestamp })));
    if (needsFit.current) {
      chart.current.timeScale().fitContent();
      needsFit.current = false;
    }
  }, [data, dark]);

  const last = selected ?? data?.candles.at(-1);
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-background dark:bg-[#172235]">
      {last && (
        <dl aria-label={hi ? "चुनी गई कैंडल" : "Selected candle"} className="flex flex-wrap gap-x-3 gap-y-1 border-b border-border/50 px-3 py-2 text-xs tabular-nums">
          <div className="font-semibold"><dt className="sr-only">Time</dt><dd>{istDay.format(last.time * 1000)}{intraday && ` · ${istTime.format(last.time * 1000)}`}</dd></div>
          {([["O", "Open", last.open], ["H", "High", last.high], ["L", "Low", last.low], ["C", "Close", last.close]] as const).map(([short, name, value]) => (
            <div key={short} className="flex gap-1"><dt className="text-muted-foreground"><span aria-hidden="true">{short}</span><span className="sr-only">{name}</span></dt><dd className="font-medium">{price.format(value)}</dd></div>
          ))}
        </dl>
      )}
      <div ref={host} role="img" aria-label={`${label} price chart, ${range}`} className={cn("w-full", hasData ? "h-[240px] sm:h-[320px]" : "hidden")} />
      {!hasData && <p role="status" className="grid min-h-48 place-items-center p-4 text-center text-sm text-muted-foreground">
        {failed ? (hi ? "चार्ट का डेटा अभी उपलब्ध नहीं है।" : "Chart data is temporarily unavailable.") : (hi ? "चार्ट लोड हो रहा है…" : "Loading price history…")}
      </p>}
      {hasData && (failed || data?.stale) && <p role="status" className="border-t border-border/50 px-3 py-2 text-xs text-muted-foreground">{hi ? "आखिरी उपलब्ध चार्ट दिख रहा है।" : "Showing the last available chart."}</p>}
    </div>
  );
}
