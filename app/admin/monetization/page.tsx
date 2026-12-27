import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowLeft, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_ADSENSE_CONFIG, readSettingJson } from "@/lib/admin/expansion-store";
import { isSearchConsoleConfigured } from "@/lib/analytics/search-console";
import { getCommercialEnquiryCounts } from "@/lib/tools/alerts-store";
import { adsensePublisherId, getAdSenseReportingStatus } from "@/lib/adsense/reporting";
import { MonetizationClient } from "./monetization-client";

export const dynamic = "force-dynamic";

const connectionMessages: Record<string, string> = {
  connected: "AdSense reporting account connected.",
  admin_required: "Admin access is required to connect AdSense reporting.",
  state_mismatch: "The AdSense connection request expired. Start the connection again.",
  access_denied: "AdSense permission was not granted.",
  missing_code: "Google did not return an authorization code.",
  connection_failed: "AdSense reporting could not be connected.",
  oauth_client_missing: "Google OAuth client is not configured.",
};

export default async function AdminMonetizationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [config, enquiryCounts, reporting, params] = await Promise.all([
    readSettingJson("platform.adsense.config", DEFAULT_ADSENSE_CONFIG),
    getCommercialEnquiryCounts(),
    getAdSenseReportingStatus(),
    searchParams,
  ]);
  const connectionResult = typeof params.adsense === "string" ? connectionMessages[params.adsense] : undefined;
  const publisherId = adsensePublisherId(config.publisherId);
  let adsTxtPreview = "public/ads.txt not found";
  try {
    adsTxtPreview = fs.readFileSync(path.join(process.cwd(), "public/ads.txt"), "utf8").trim() || "Empty";
  } catch {
    // ignore
  }

  const integrations = [
    { name: "Google Analytics 4 (NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID)", configured: Boolean(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim()) },
    {
      name: `AdSense Publisher Client (NEXT_PUBLIC_GOOGLE_ADSENSE_ID)${publisherId ? ` · ${publisherId}` : ""}`,
      configured: Boolean(publisherId),
    },
    { name: "Google Search Console API", configured: isSearchConsoleConfigured() },
    {
      name: "AdSense Management Reporting API",
      configured: reporting.state === "connected",
      status: reporting.state === "connected"
        ? "Configured"
        : reporting.state === "error"
          ? "Connection error"
          : "Not connected",
    },
  ];

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Megaphone className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Monetization &amp; analytics
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              AdSense, GA4 &amp; Search Console integrations
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Configure internal page ad slots, module exclusions, and inspect verified integration status.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Connected reporting &amp; verification status</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {integrations.map((item) => (
            <div key={item.name} className="flex items-center justify-between border-b pb-2 last:border-0">
              <span>{item.name}</span>
              <span className={item.configured ? "font-semibold text-emerald-600" : "text-amber-600"}>
                {"status" in item && item.status
                  ? item.status
                  : item.configured ? "Configured" : "Not configured (setup required for live API reports)"}
              </span>
            </div>
          ))}
          <div className="space-y-3 rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">AdSense earnings report</p>
                <p className="text-xs text-muted-foreground">
                  {reporting.state === "connected"
                    ? `${reporting.account} · ${reporting.startDate} to ${reporting.endDate}`
                    : reporting.message}
                </p>
              </div>
              <Button asChild size="sm" variant={reporting.state === "connected" ? "outline" : "default"}>
                <Link href="/api/admin/adsense/connect" prefetch={false}>
                  {reporting.state === "connected" ? "Reconnect AdSense reporting" : "Connect AdSense reporting"}
                </Link>
              </Button>
            </div>
            {connectionResult && <p role="status" className="text-sm">{connectionResult}</p>}
            {reporting.state === "connected" && (
              <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {reporting.metrics.map((metric) => (
                  <div key={metric.label} className="rounded-md bg-muted/40 p-3">
                    <dt className="text-xs text-muted-foreground">{metric.label}</dt>
                    <dd className="mt-1 font-semibold tabular-nums">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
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
