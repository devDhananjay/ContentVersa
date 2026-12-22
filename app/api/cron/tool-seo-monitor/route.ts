import { NextResponse } from "next/server";
import { refreshToolSearchMonitor } from "@/lib/seo/tool-search-monitor";

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await refreshToolSearchMonitor();
    const status = result.status === "database-unavailable" || result.status === "no-tools" ? 503 : 200;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error("[cron tool-seo-monitor]", error);
    return NextResponse.json({ error: "Could not refresh Search Console report" }, { status: 502 });
  }
}
