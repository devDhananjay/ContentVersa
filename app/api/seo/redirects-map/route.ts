import { NextResponse } from "next/server";
import { listPrefixSettings, type RedirectRule } from "@/lib/admin/expansion-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await listPrefixSettings<Omit<RedirectRule, "id">>("seo.redirect.");
  const rules = rows
    .filter((r) => r.data?.active && r.data.source && r.data.destination && r.data.source !== r.data.destination)
    .map((r) => ({
      source: r.data.source.replace(/\/+$/, "") || "/",
      destination: r.data.destination.replace(/\/+$/, "") || "/",
      code: r.data.code === "302" ? 302 : 301,
    }));

  return NextResponse.json(
    { rules },
    { headers: { "Cache-Control": "public, max-age=10, s-maxage=10" } },
  );
}
