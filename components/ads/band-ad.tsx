"use client";

import * as React from "react";
import { useAdOverride } from "@/components/ads/ad-config-context";
import { GoogleAdSense } from "@/components/ads/google-adsense";
import { cn } from "@/lib/utils";

type Size = { w?: number; h: number };

function pickSize(width: number): Size {
  if (width >= 728) return { w: 728, h: 90 };
  if (width >= 468) return { w: 300, h: 250 };
  if (width >= 320) return { w: 320, h: 100 };
  if (width >= 300) return { w: 300, h: 50 };
  return { h: 90 };
}

/**
 * Wide banner. Fixed IAB size, frame shrink-wraps to the ad (no white side bars).
 * Always mounted — no show/hide logic.
 */
export function BandAd({
  slotKey = "horizontal",
  className,
  placement,
}: {
  slotKey?: "sidebar" | "hub" | "horizontal" | "inArticle";
  className?: string;
  placement?: string;
}) {
  const override = useAdOverride();
  const container = React.useRef<HTMLElement>(null);
  const [size, setSize] = React.useState<Size | null>(null);

  React.useEffect(() => {
    if (override.hidden) return;
    const el = container.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setSize(pickSize(w));
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [override.hidden]);

  if (override.hidden) return null;

  // Reserve the desktop height before mount to avoid layout shift
  const reserveH = size?.h ?? 90;

  return (
    <aside
      ref={container}
      aria-label="Advertisement"
      data-cv-ad-zone="band"
      data-cv-ad-placement={placement}
      className={cn("!my-4 flex w-full flex-col items-center py-6", className)}
    >
      <p className="mb-1.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
        Advertisement
      </p>
      <div
        className="mx-auto flex w-full max-w-full justify-center"
        style={{ minHeight: reserveH, width: size?.w }}
      >
        {size ? (
          <GoogleAdSense
            slotKey={slotKey}
            width={size.w}
            height={size.w ? size.h : undefined}
            format="horizontal"
          />
        ) : null}
      </div>
    </aside>
  );
}
