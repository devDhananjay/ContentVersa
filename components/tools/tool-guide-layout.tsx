import type { ReactNode } from "react";
import { StickyRailAd } from "@/components/ads/sticky-rail-ad";

export function ToolGuideLayout({ children, rail }: { children: ReactNode; rail: boolean }) {
  return (
    <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
      <div className="min-w-0 flex-1 space-y-5 sm:space-y-7">{children}</div>
      {rail && <StickyRailAd sticky={false} />}
    </div>
  );
}
