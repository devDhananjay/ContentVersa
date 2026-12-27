import { NextResponse } from "next/server";
import { FINANCE_MARKET_REFRESH_SECONDS } from "./constants";

/** JSON response with CDN/browser cache aligned to server TTL. */
export function financeJsonResponse<T>(data: T, status = 200) {
  const maxAge = 15;
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": status >= 400 ? "no-store" : `public, s-maxage=${maxAge}, stale-while-revalidate=${FINANCE_MARKET_REFRESH_SECONDS}`,
    },
  });
}
