import { Suspense } from "react";
import { MarketStripWrapper } from "@/components/finance/market-strip-wrapper";
import { SiteHeaderFrame } from "@/components/site/site-header-frame";
import { getSiteLogoUrl } from "@/lib/branding/site-logo";

/** Fixed site header with the market and cricket tickers. */
export async function SiteHeader() {
  const logoSrc = await getSiteLogoUrl();

  return (
    <SiteHeaderFrame
      logoSrc={logoSrc}
      marketStrip={
        <Suspense fallback={<div aria-hidden="true" className="h-9 min-w-0 rounded-xl border border-border/70 bg-background/75" />}>
          <MarketStripWrapper />
        </Suspense>
      }
    />
  );
}
