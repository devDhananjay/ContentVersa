"use client";

import { GoogleAdSense, useAdSenseUnit } from "@/components/ads/google-adsense";
import { cn } from "@/lib/utils";

/**
 * Multiplex (autorelaxed) native grid — use under "Related / Recommended"
 * sections. Keep to one per page.
 * Falls back to hub MREC when MULTIPLEX slot env is not baked into the build.
 */
export function MultiplexAd({ className }: { className?: string }) {
  const multiplex = useAdSenseUnit("multiplex");
  const hub = useAdSenseUnit("hub");
  if (!multiplex && !hub) return null;

  return (
    <aside
      aria-label="Advertisement"
      data-cv-ad-zone="multiplex"
      className={cn("mt-8 w-full", className)}
    >
      <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
        Advertisement
      </p>
      {multiplex ? (
        <GoogleAdSense slotKey="multiplex" format="autorelaxed" />
      ) : (
        <div className="flex justify-center">
          <GoogleAdSense slotKey="hub" width={300} height={250} />
        </div>
      )}
    </aside>
  );
}
