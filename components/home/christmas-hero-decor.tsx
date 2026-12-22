"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { isChristmasSeason } from "@/lib/season/festive";
import { cn } from "@/lib/utils";

function onMqChange(mq: MediaQueryList, handler: () => void) {
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }
  mq.addListener(handler);
  return () => mq.removeListener(handler);
}

/**
 * Homepage-only Christmas extras (Santa / gift / star).
 * Site-wide snow lives in ChristmasSiteDecor.
 */
export function ChristmasHeroDecor({ className }: { className?: string }) {
  const [show, setShow] = React.useState(false);
  const [animate, setAnimate] = React.useState(false);

  React.useEffect(() => {
    if (!isChristmasSeason()) return;
    setShow(true);
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!reduceMq.matches);
    sync();
    return onMqChange(reduceMq, sync);
  }, []);

  if (!show) return null;

  return (
    <>
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-20 overflow-hidden",
          "[-webkit-transform:translate3d(0,0,0)] [transform:translate3d(0,0,0)]",
          className,
        )}
        aria-hidden
        data-cv-festive="christmas-hero"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(198,40,40,0.08),_transparent_55%),radial-gradient(ellipse_at_80%_20%,_rgba(46,125,50,0.07),_transparent_45%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(255,80,80,0.12),_transparent_50%),radial-gradient(ellipse_at_85%_15%,_rgba(255,200,80,0.08),_transparent_45%)]" />

        <div
          className={cn(
            "absolute bottom-[16%] left-[2%] hidden md:block",
            animate && "cv-xmas-float-slow",
          )}
        >
          <GiftOrnament className="h-14 w-14 drop-shadow-lg lg:h-[4.5rem] lg:w-[4.5rem]" />
        </div>
        <div
          className={cn(
            "absolute left-[8%] top-[38%] hidden lg:block",
            animate && "cv-xmas-twinkle",
          )}
        >
          <StarOrnament className="h-11 w-11 drop-shadow-md" />
        </div>
      </div>
      {createPortal(
        <div
          aria-hidden="true"
          data-cv-festive="christmas-santa"
          className="pointer-events-none fixed bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-20 rounded-full bg-black/10 p-1 dark:bg-black/35 dark:ring-2 dark:ring-amber-300/40 sm:right-[4%] print:hidden"
        >
          <PremiumSanta className="size-20 drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:size-32 lg:size-40" />
          <svg className="absolute -inset-[12%] h-[124%] w-[124%] motion-reduce:hidden" viewBox="0 0 160 180" data-cv-santa-snow="">
            {[12, 29, 45, 66, 83, 109, 131, 148].map((x, index) => (
              <circle
                key={x}
                className="cv-santa-snowflake"
                cx={x}
                cy={0}
                r={index % 2 === 0 ? 2.3 : 1.4}
                style={{ animationDelay: `-${index * 0.62}s` }}
              />
            ))}
          </svg>
        </div>,
        document.body
      )}
    </>
  );
}

function PremiumSanta({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 180" className={className} xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="168" rx="40" ry="8" fill="rgba(0,0,0,0.16)" />
      <path d="M42 96c0-28 16-46 38-46s38 18 38 46v36H42V96Z" fill="#D32F2F" />
      <path d="M42 128h76v22c0 10-10 16-18 16H60c-8 0-18-6-18-16v-22Z" fill="#B71C1C" />
      <path d="M42 96h76v10H42z" fill="#FAFAFA" />
      <path d="M42 128h76v8H42z" fill="#FAFAFA" />
      <rect x="42" y="118" width="76" height="12" fill="#212121" />
      <rect x="72" y="115" width="16" height="18" rx="2" fill="#F9A825" />
      <rect x="76" y="119" width="8" height="10" rx="1" fill="#FBC02D" />
      <path d="M42 100c-14 8-18 22-14 34l14-6V100Z" fill="#D32F2F" />
      <circle cx="30" cy="132" r="10" fill="#FAFAFA" />
      <g className="cv-santa-wave">
        <path d="M118 100c14 8 18 22 14 34l-14-6V100Z" fill="#D32F2F" />
        <circle cx="130" cy="132" r="10" fill="#FAFAFA" />
      </g>
      <circle cx="80" cy="70" r="28" fill="#FFE0B2" />
      <path
        d="M54 74c4 28 16 40 26 40s22-12 26-40c-6 10-14 15-26 15s-20-5-26-15Z"
        fill="#FFFFFF"
      />
      <path
        d="M62 86c6 8 12 10 18 10s12-2 18-10c-8 2-14 3-18 3s-10-1-18-3Z"
        fill="#FAFAFA"
      />
      <path d="M52 58c4-28 22-40 44-30 10 4 16 14 18 24H52Z" fill="#D32F2F" />
      <path d="M50 56h64c0 6-6 10-12 10H62c-6 0-12-4-12-10Z" fill="#FAFAFA" />
      <circle cx="114" cy="36" r="11" fill="#FAFAFA" />
      <path d="M66 64h10" stroke="#5D4037" strokeWidth="2" strokeLinecap="round" />
      <path d="M84 64h10" stroke="#5D4037" strokeWidth="2" strokeLinecap="round" />
      <circle cx="71" cy="72" r="3.2" fill="#212121" />
      <circle cx="89" cy="72" r="3.2" fill="#212121" />
      <circle cx="72" cy="71" r="1" fill="#fff" />
      <circle cx="90" cy="71" r="1" fill="#fff" />
      <ellipse cx="80" cy="80" rx="5" ry="3.5" fill="#E57373" />
      <circle cx="62" cy="80" r="5" fill="#FFAB91" opacity="0.55" />
      <circle cx="98" cy="80" r="5" fill="#FFAB91" opacity="0.55" />
    </svg>
  );
}

function GiftOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="26" width="44" height="30" rx="4" fill="#2E7D32" />
      <rect x="8" y="18" width="48" height="12" rx="3" fill="#43A047" />
      <rect x="28" y="18" width="8" height="38" fill="#F9A825" />
      <rect x="8" y="28" width="48" height="6" fill="#F9A825" />
      <path
        d="M24 18c-4-8 4-12 8-6 4-6 12-2 8 6"
        fill="none"
        stroke="#C62828"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StarOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="starGlowHero" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF59D" />
          <stop offset="70%" stopColor="#F9A825" />
          <stop offset="100%" stopColor="#F57F17" />
        </radialGradient>
      </defs>
      <path
        d="M32 6l6.5 14.2L54 22.5l-11 10.2L45.5 48 32 40.2 18.5 48l2.5-15.3L10 22.5l15.5-2.3L32 6Z"
        fill="url(#starGlowHero)"
      />
    </svg>
  );
}
