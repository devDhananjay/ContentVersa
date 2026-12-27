"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { AccessibilityHub } from "@/components/a11y/accessibility-hub";

const HomeVersieBuddy = dynamic(
  () => import("@/components/home/home-versie-buddy").then((m) => m.HomeVersieBuddy),
  { ssr: false }
);

export function FloatingActionDock() {
  return (
    <div
      className={cn(
        "site-floating-actions fixed z-[60] pointer-events-none flex flex-col items-center gap-6 print:hidden md:flex-row md:items-end md:gap-2.5",
        "bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))]",
        "sm:right-[max(1.25rem,env(safe-area-inset-right,0px))]",
        "md:bottom-6 md:right-6"
      )}
      data-a11y-exclude
      data-floating-obstacle
    >
      <div className="pointer-events-auto relative top-2 md:top-auto">
        <AccessibilityHub inMobileMenu />
      </div>
      <HomeVersieBuddy />
    </div>
  );
}
