"use client";

import { GoogleAdSense, useAdSenseUnit } from "@/components/ads/google-adsense";

export function InlineDisplayAd({ placement }: { placement: string }) {
  if (!useAdSenseUnit("inArticle")) return null;

  return (
    <aside
      aria-label="Advertisement"
      data-cv-ad-zone="inline-display"
      data-cv-ad-placement={placement}
      className="mx-auto my-8 w-full max-w-[728px]"
    >
      <p className="mb-2 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
        Advertisement
      </p>
      <GoogleAdSense slotKey="inArticle" />
    </aside>
  );
}
