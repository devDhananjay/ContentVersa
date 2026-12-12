"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  pickVidyoraCreative,
  VIDYORA_CREATIVES,
  VIDYORA_HREF,
  type VidyoraCreative,
} from "@/lib/partners/vidyora";
import { cn } from "@/lib/utils";

type Variant = "card" | "banner" | "compact";

/**
 * Direct partner promo for Vidyora — separate from Google AdSense components.
 * Click opens https://vidyora.co.in in a new tab.
 */
export function VidyoraPartnerAd({
  slotId,
  variant = "card",
  className,
  creativeOffset = 0,
}: {
  /** Unique id per placement so creatives rotate across the site */
  slotId: string;
  variant?: Variant;
  className?: string;
  creativeOffset?: number;
}) {
  const creative = pickVidyoraCreative(slotId, creativeOffset);
  return (
    <PartnerCreativeFrame
      creative={creative}
      variant={variant}
      className={className}
      slotId={slotId}
    />
  );
}

function PartnerCreativeFrame({
  creative,
  variant,
  className,
  slotId,
}: {
  creative: VidyoraCreative;
  variant: Variant;
  className?: string;
  slotId: string;
}) {
  const sizes =
    variant === "banner"
      ? "(max-width: 768px) 100vw, 720px"
      : variant === "compact"
        ? "(max-width: 768px) 100vw, 280px"
        : "(max-width: 768px) 100vw, 420px";

  return (
    <aside
      data-cv-partner="vidyora"
      data-cv-partner-slot={slotId}
      className={cn(
        "overflow-hidden rounded-2xl border border-amber-600/25 bg-card shadow-sm",
        variant === "banner" && "mx-auto w-full max-w-3xl",
        variant === "card" && "mx-auto w-full max-w-md",
        variant === "compact" && "w-full max-w-xs",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-1.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
          Partner · Vidyora
        </p>
        <a
          href={VIDYORA_HREF}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-foreground/70 hover:text-foreground"
        >
          vidyora.co.in
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      </div>
      <a
        href={VIDYORA_HREF}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label={`${creative.alt} — open vidyora.co.in`}
        className="relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Image
          src={creative.src}
          alt={creative.alt}
          width={variant === "banner" ? 900 : 640}
          height={variant === "banner" ? 1200 : 900}
          sizes={sizes}
          className="h-auto w-full object-cover"
          loading="lazy"
        />
      </a>
    </aside>
  );
}

/** Mid-content section wrapper with spacing — never replaces AdSense slots. */
export function VidyoraPartnerSection({
  slotId,
  variant = "card",
  title = "Jewellery partner",
  className,
}: {
  slotId: string;
  variant?: Variant;
  title?: string;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "container flex flex-col items-center gap-3 py-6 md:py-8",
        className
      )}
      aria-label={title}
    >
      <VidyoraPartnerAd slotId={slotId} variant={variant} />
    </section>
  );
}

const ROTATE_MS = 4500;
const VISIBLE_BOXES = 3;

/**
 * Full-width 3-box partner strip — cycles creatives across the row.
 * Use above homepage utility showcase; never replaces AdSense.
 */
export function VidyoraPartnerRotator({
  slotId,
  className,
  intervalMs = ROTATE_MS,
}: {
  slotId: string;
  className?: string;
  intervalMs?: number;
}) {
  const total = VIDYORA_CREATIVES.length;
  const start = pickVidyoraCreative(slotId);
  const startIndex = Math.max(
    0,
    VIDYORA_CREATIVES.findIndex((c) => c.id === start.id),
  );
  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    if (total < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, total]);

  const visible = Array.from({ length: VISIBLE_BOXES }, (_, offset) => {
    const creative = VIDYORA_CREATIVES[(index + offset) % total]!;
    return { creative, offset };
  });

  return (
    <aside
      data-cv-partner="vidyora"
      data-cv-partner-slot={slotId}
      data-cv-partner-rotate="true"
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-amber-600/25 bg-card shadow-sm",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2 md:px-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400 md:text-[11px]">
          Partner · Vidyora
        </p>
        <a
          href={VIDYORA_HREF}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-foreground/70 hover:text-foreground md:text-xs"
        >
          vidyora.co.in
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-3 sm:gap-3 sm:p-3">
        {visible.map(({ creative, offset }) => (
          <a
            key={`${creative.id}-${offset}`}
            href={VIDYORA_HREF}
            target="_blank"
            rel="noopener noreferrer sponsored"
            aria-label={`${creative.alt} — open vidyora.co.in`}
            className="group relative block overflow-hidden rounded-xl border border-border/60 bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <div className="relative aspect-[4/5] w-full sm:aspect-[3/4] md:aspect-[4/5]">
              <Image
                src={creative.src}
                alt={creative.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 360px"
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
                loading={offset === 0 ? "eager" : "lazy"}
                priority={offset === 0}
              />
            </div>
          </a>
        ))}
      </div>

      <div className="flex items-center justify-center gap-1.5 px-3 pb-2.5 pt-0.5" aria-hidden>
        {VIDYORA_CREATIVES.map((item, i) => (
          <span
            key={item.id}
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors",
              i === index ? "bg-amber-600" : "bg-muted-foreground/30",
            )}
          />
        ))}
      </div>
    </aside>
  );
}

export function VidyoraPartnerRotatorSection({
  slotId,
  className,
}: {
  slotId: string;
  className?: string;
}) {
  return (
    <section
      className={cn("container py-4 md:py-6", className)}
      aria-label="Vidyora jewellery partner"
    >
      <VidyoraPartnerRotator slotId={slotId} />
    </section>
  );
}
