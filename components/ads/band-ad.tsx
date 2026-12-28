"use client";

import * as React from "react";
import { GoogleAdSense, useAdSenseUnit } from "@/components/ads/google-adsense";
import { cn } from "@/lib/utils";

type Size = { w?: number; h: number };

function pickSize(width: number, compact: boolean): Size {
  if (compact) {
    if (width >= 320) return { w: 320, h: 50 };
    if (width >= 300) return { w: 300, h: 50 };
    return { h: 90 };
  }
  if (width >= 970) return { w: 970, h: 90 };
  if (width >= 728) return { w: 728, h: 90 };
  if (width >= 468) return { w: 468, h: 60 };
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
  compact = false,
}: {
  slotKey?: "sidebar" | "hub" | "horizontal" | "inArticle";
  className?: string;
  placement?: string;
  compact?: boolean;
}) {
  const available = Boolean(useAdSenseUnit(slotKey));
  const container = React.useRef<HTMLElement>(null);
  const [size, setSize] = React.useState<Size | null>(null);

  React.useEffect(() => {
    if (!available) return;
    const el = container.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) {
        const next = pickSize(w, compact);
        setSize((previous) => previous?.w === next.w && previous?.h === next.h ? previous : next);
      }
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [available, compact]);

  if (!available) return null;

  // Reserve the desktop height before mount to avoid layout shift
  const reserveH = size?.h ?? (compact ? 50 : 90);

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
            className={size.w ? undefined : "w-full"}
          />
        ) : null}
      </div>
    </aside>
  );
}
