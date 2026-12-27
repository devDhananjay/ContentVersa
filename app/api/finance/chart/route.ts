import { NextResponse } from "next/server";
import { marketChartRanges, type MarketChartRange } from "@/lib/finance/chart-types";
import { NIFTY_INDEX, SENSEX_INDEX } from "@/lib/finance/constants";
import { financeJsonResponse } from "@/lib/finance/api-response";
import { isKnownFinanceSymbol } from "@/lib/finance/stock-search";
import { resolveFinanceSymbol } from "@/lib/finance/transformers";
import { getMarketChart } from "@/lib/finance/yahoo";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const symbol = resolveFinanceSymbol(params.get("symbol") ?? NIFTY_INDEX);
  const range = params.get("range") ?? "1M";
  if ((symbol !== NIFTY_INDEX && symbol !== SENSEX_INDEX && !isKnownFinanceSymbol(symbol)) ||
      !marketChartRanges.includes(range as MarketChartRange)) {
    return NextResponse.json({ error: "Unsupported symbol or range" }, { status: 400 });
  }

  try {
    return financeJsonResponse(await getMarketChart(symbol, range as MarketChartRange));
  } catch {
    return financeJsonResponse({ error: "Chart data unavailable" }, 503);
  }
}
