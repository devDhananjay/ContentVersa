"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { isHomeHeroVideoEnabled } from "@/lib/site/home-hero-video";
import { LiveMatchTicker } from "@/components/sports/live-match-ticker";
import type { LiveMatchSeed } from "@/lib/sports/live-score-types";
import { Navbar } from "./navbar";
import { HeaderHeightSync } from "./header-height-sync";
import { cn } from "@/lib/utils";

export function SiteHeaderFrame({
  logoSrc,
  marketStrip,
  cricketScores,
}: {
  logoSrc: string;
  marketStrip: React.ReactNode;
  cricketScores: LiveMatchSeed | null;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const isHome = pathname === "/";
  const { resolvedTheme } = useTheme();
  const immersiveEnabled = isHome && isHomeHeroVideoEnabled() && resolvedTheme !== "light";
  // Immersive (white-on-video) header only exists in dark mode with the hero
  // video enabled. Light mode keeps the normal paper header over the aurora.
  const immersive = immersiveEnabled && !scrolled;

  React.useEffect(() => {
    if (!immersiveEnabled) return;
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [immersiveEnabled]);

  return (
    <div
      id="site-header"
      data-immersive={immersive ? "true" : "false"}
      className={cn(
        "site-header-safe-area fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500",
        immersive
          ? "border-b border-white/10 bg-gradient-to-b from-black/70 via-black/35 to-transparent shadow-none"
          : "site-premium-header border-b border-border/70 shadow-[0_8px_30px_-14px_hsl(235_30%_20%/0.18)] dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.65)]"
      )}
    >
      <HeaderHeightSync />
      <Navbar embedded logoSrc={logoSrc} immersive={immersive} />
      <div
        className={cn(
          "min-w-0 border-t border-border/60 px-2 py-1 transition-colors duration-500 sm:px-4",
          immersive && "border-white/5 bg-black/25 backdrop-blur-md"
        )}
      >
        <div className="mx-auto grid max-w-[96rem] min-w-0 gap-1 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] sm:gap-2">
          {marketStrip}
          <LiveMatchTicker initial={cricketScores} />
        </div>
      </div>
    </div>
  );
}
