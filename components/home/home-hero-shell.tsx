"use client";

import * as React from "react";
import { HeroVideoBackground } from "@/components/home/hero-video-background";
import { ChristmasHeroDecor } from "@/components/home/christmas-hero-decor";
import { AmbientPageBackground } from "@/components/site/ambient-page-background";
import { isHomeHeroVideoEnabled } from "@/lib/site/home-hero-video";
import { cn } from "@/lib/utils";

/**
 * Cinematic video is a dark-mode-only layer. Light mode (and dark without the
 * video flag) uses the theme-aware aurora so both themes are first-class.
 */
export function HomeHeroShell({ children }: { children: React.ReactNode }) {
  const cinematic = isHomeHeroVideoEnabled();

  return (
    <div
      className={cn(
        "relative isolate",
        // clip-path can hide overlays in Safari; keep it for cinematic video only
        cinematic && "[clip-path:inset(0)] dark:min-h-[var(--home-hero-height)] dark:-mt-[var(--site-header-offset)]"
      )}
    >
      {cinematic ? (
        <div className="pointer-events-none absolute inset-0 z-0 hidden dark:block [transform:translateZ(0)]">
          <HeroVideoBackground className="h-full w-full" />
        </div>
      ) : null}
      <AmbientPageBackground className={cn(cinematic && "dark:hidden")} />
      <div
        className={cn(
          "relative z-[2] [transform:translate3d(0,0,0)]",
          cinematic && [
            "dark:pt-[var(--site-header-offset)]",
            "dark:[&_[data-reels-strip]]:border-white/10 dark:[&_[data-reels-strip]]:bg-black/30 dark:[&_[data-reels-strip]]:backdrop-blur-md",
          ]
        )}
      >
        {children}
      </div>
      {/* After content in DOM so Safari does not bury the layer under <video> compositing */}
      <ChristmasHeroDecor />
    </div>
  );
}
