import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowLeft, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_ADSENSE_CONFIG, readSettingJson } from "@/lib/admin/expansion-store";
import { isSearchConsoleConfigured } from "@/lib/analytics/search-console";
import { getCommercialEnquiryCounts } from "@/lib/tools/alerts-store";
import { MonetizationClient } from "./monetization-client";

export const dynamic = "force-dynamic";

export default async function AdminMonetizationPage() {
  const [config, enquiryCounts] = await Promise.all([
    readSettingJson("platform.adsense.config", DEFAULT_ADSENSE_CONFIG),
    getCommercialEnquiryCounts(),
  ]);
  let adsTxtPreview = "public/ads.txt not found";
  try {
    adsTxtPreview = fs.readFileSync(path.join(process.cwd(), "public/ads.txt"), "utf8").trim() || "Empty";
  } catch {
    // ignore
  }

  const integrations = [
    { name: "Google Analytics 4 (NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID)", configured: Boolean(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim()) },
    { name: "AdSense Publisher Client (NEXT_PUBLIC_ADSENSE_CLIENT)", configured: Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT || config.publisherId) },
    { name: "Google Search Console API", configured: isSearchConsoleConfigured() },
    { name: "AdSense Management Reporting API", configured: Boolean(process.env.ADSENSE_API_KEY || process.env.GOOGLE_ADSENSE_REFRESH_TOKEN) },
  ];

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight">
          <Megaphone className="h-8 w-8 text-primary" />
          AdSense, GA4 &amp; Search Console integrations
        </h1>
        <p className="mt-1 text-muted-foreground">
          Configure internal page ad slots, module exclusions, and inspect verified integration status.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle>Connected reporting &amp; verification status</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {integrations.map((item) => (
            <div key={item.name} className="flex items-center justify-between border-b pb-2 last:border-0">
              <span>{item.name}</span>
              <span className={item.configured ? "font-semibold text-emerald-600" : "text-amber-600"}>
                {item.configured ? "Configured" : "Not configured (setup required for live API reports)"}
              </span>
            </div>
          ))}
          <div className="rounded-lg border bg-muted/30 p-3 text-xs">
            <p className="font-semibold">public/ads.txt</p>
            <pre className="mt-1 overflow-x-auto">{adsTxtPreview}</pre>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recorded partnership and pilot requests</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">All-time enquiries saved to the admin inbox, including requests still awaiting review.</p>
          {enquiryCounts ? (
            <dl className="space-y-2">
              {enquiryCounts.map(({ title, count }) => (
                <div key={title} className="flex justify-between gap-4 border-b pb-2">
                  <dt>{title}</dt>
                  <dd className="font-semibold tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          ) : <p>Enquiry counts are currently unavailable.</p>}
          <Link href="/admin/enquiries" className="font-medium text-primary hover:underline">Open enquiries</Link>
        </CardContent>
      </Card>

      <MonetizationClient initialConfig={config} />
    </div>
  );
}
