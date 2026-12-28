"use client";

import * as React from "react";
import { useAdOverride } from "@/components/ads/ad-config-context";
import { cn } from "@/lib/utils";
import { ADSENSE_CLIENT_ID, ADSENSE_SLOTS } from "@/lib/ads/public-config";


export type AdSenseSlotKey = keyof typeof ADSENSE_SLOTS;
type Format = "auto" | "rectangle" | "horizontal" | "vertical" | "autorelaxed";

type Props = {
  slot?: string;
  slotKey?: AdSenseSlotKey;
  format?: Format;
  className?: string;
  lazy?: boolean;
  /**
   * Fixed IAB size (TOI-style). When both are set the ins is exactly
   * width x height with no responsive attributes, so the frame equals the ad.
   */
  width?: number;
  height?: number;
};

const MIN_HEIGHT: Record<Format, string> = {
  auto: "min-h-[90px]",
  rectangle: "min-h-0 h-[250px]",
  horizontal: "min-h-[90px]",
  vertical: "min-h-[480px]",
  autorelaxed: "min-h-[250px]",
};

export function useAdSenseUnit(slotKey?: AdSenseSlotKey, slot?: string) {
  const override = useAdOverride();
  const client = override.clientId || ADSENSE_CLIENT_ID;
  const slots: Record<string, string> = override.slots;
  const unit = slot?.trim() || (slotKey && (slots[slotKey] || ADSENSE_SLOTS[slotKey]));
  return !override.hidden && client && unit ? { client, unit } : null;
}

/**
 * Standard AdSense unit — always mounted & viewable.
 * No show/hide on fill status (that was blocking inventory).
 */
export function GoogleAdSense({
  slot,
  slotKey,
  format = "auto",
  className,
  lazy = true,
  width,
  height,
}: Props) {
  const ad = useAdSenseUnit(slotKey, slot);
  const effectiveClient = ad?.client;
  const resolvedSlot = ad?.unit;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const pushedRef = React.useRef(false);
  const [active, setActive] = React.useState(false);
  const minWidth = width ?? (format === "autorelaxed" ? 250 : 1);

  React.useEffect(() => {
    if (!effectiveClient || !resolvedSlot || active) return;
    const el = rootRef.current;
    if (!el) return;
    let near = !lazy || typeof IntersectionObserver === "undefined";
    const activateIfVisible = () => {
      if (near && el.getClientRects().length > 0 && el.clientWidth >= minWidth) setActive(true);
    };
    const intersection = lazy && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
        near = entry.isIntersecting;
        activateIfVisible();
      }, { rootMargin: "300px 0px", threshold: 0.01 })
      : undefined;
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(activateIfVisible) : undefined;
    intersection?.observe(el);
    resize?.observe(el);
    activateIfVisible();
    return () => {
      intersection?.disconnect();
      resize?.disconnect();
    };
  }, [active, effectiveClient, lazy, minWidth, resolvedSlot]);

  React.useEffect(() => {
    if (!effectiveClient || !resolvedSlot || !active || pushedRef.current) return;
    if (typeof window === "undefined") return;
    pushedRef.current = true;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {
      /* ad blockers */
    }
  }, [active, effectiveClient, resolvedSlot]);

  if (!effectiveClient || !resolvedSlot) return null;

  const isFixed = typeof width === "number" && typeof height === "number";

  if (isFixed) {
    return (
      <div
        ref={rootRef}
        data-cv-ad-zone="editorial"
        data-cv-ad-size={`${width}x${height}`}
        className={cn("mx-auto max-w-full overflow-hidden bg-transparent", className)}
        style={{ width, height, minHeight: height }}
      >
        {active ? (
          <ins
            className="adsbygoogle"
            style={{
              display: "inline-block",
              width,
              height,
              background: "transparent",
            }}
            data-ad-client={effectiveClient}
            data-ad-slot={resolvedSlot}
          />
        ) : null}
      </div>
    );
  }

  const fullWidth = format === "auto" || format === "horizontal";
  const isVertical = format === "vertical";
  const isRectangle = format === "rectangle";

  return (
    <div
      ref={rootRef}
      data-cv-ad-zone="editorial"
      className={cn(
        "overflow-hidden bg-transparent [&_.adsbygoogle]:bg-transparent",
        isRectangle ? "mx-auto rounded-lg" : "rounded-xl",
            isVertical ? "flex h-full min-h-[480px] flex-col" : MIN_HEIGHT[format],
        className
      )}
    >
      {active ? (
        <ins
          className={cn(
            "adsbygoogle bg-transparent",
            isVertical
              ? "block h-full w-full min-h-[480px] flex-1"
              : isRectangle
                ? "block h-[250px] w-full"
                : cn("block", MIN_HEIGHT[format])
          )}
          style={
            isVertical
              ? {
                  display: "block",
                  width: "100%",
                  height: "100%",
                  minHeight: 480,
                  background: "transparent",
                }
              : isRectangle
                ? {
                    display: "block",
                    width: "100%",
                    height: 250,
                    background: "transparent",
                  }
                : { display: "block", width: "100%", background: "transparent" }
          }
          data-ad-client={effectiveClient}
          data-ad-slot={resolvedSlot}
          data-ad-format={
            isVertical ? "vertical" : isRectangle ? "rectangle" : format
          }
          {...(format === "autorelaxed"
            ? {}
            : { "data-full-width-responsive": fullWidth ? "true" : "false" })}
        />
      ) : (
        <div
          className={cn(
            "rounded-lg bg-transparent",
            isVertical
              ? "h-full min-h-[480px] w-full flex-1"
              : isRectangle
                ? "h-[250px] w-full"
                : cn("w-full", MIN_HEIGHT[format])
          )}
          aria-hidden
        />
      )}
    </div>
  );
}
