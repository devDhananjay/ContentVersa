"use client";

import { MrecAd } from "@/components/ads/mrec-ad";
import { BandAd } from "@/components/ads/band-ad";
import { useAdSenseUnit } from "@/components/ads/google-adsense";
import { cn } from "@/lib/utils";

/**
 * Hub placements — MREC or wide horizontal band.
 * Both collapse when AdSense returns no creative.
 */
export function HubAdSense({
  className,
  variant = "mrec",
}: {
  className?: string;
  variant?: "mrec" | "band";
}) {
  if (!useAdSenseUnit(variant === "band" ? "horizontal" : "hub")) return null;

  if (variant === "band") {
    return <BandAd slotKey="horizontal" className={className} />;
  }

  return (
    <div
      className={cn("container !my-4 flex justify-center py-7", className)}
      data-cv-ad-zone="hub-editorial"
    >
      <MrecAd slotKey="hub" />
    </div>
  );
}
