"use client";

import { GoogleAdSense, useAdSenseUnit } from "@/components/ads/google-adsense";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/** 300×250 MPU with a responsive rectangle on narrower columns. */
export function MrecAd({
  slotKey = "hub",
  className,
  label = "Advertisement",
}: {
  slotKey?: "sidebar" | "hub" | "horizontal" | "inArticle";
  className?: string;
  label?: string;
}) {
  const available = Boolean(useAdSenseUnit(slotKey));
  const container = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState<boolean | null>(null);
  useEffect(() => {
    const el = container.current;
    if (!available || !el) return;
    const measure = () => {
      if (el.clientWidth > 0) setFixed(el.clientWidth >= 300);
    };
    measure();
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    resize?.observe(el);
    return () => resize?.disconnect();
  }, [available]);
  if (!available) return null;
  return (
    <aside
      aria-label={label}
      data-cv-ad-zone="mrec"
      className={cn("mx-auto !my-4 flex w-full max-w-[300px] flex-col items-center py-3", className)}
    >
      <p className="mb-1.5 text-center text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground/70">
        Advertisement
      </p>
      <div ref={container} className="min-h-[250px] w-full">
        {fixed !== null && (
          <GoogleAdSense slotKey={slotKey} width={fixed ? 300 : undefined} height={fixed ? 250 : undefined} format="rectangle" />
        )}
      </div>
    </aside>
  );
}
