import Image from "next/image";
import { ExternalLink } from "lucide-react";
import {
  pickVidyoraCreative,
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
