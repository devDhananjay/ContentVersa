"use client";

import * as React from "react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { cn } from "@/lib/utils";

type ShareLocale = "en" | "hi";

function buildShareText(locale: ShareLocale, title: string, url: string) {
  if (locale === "hi") {
    return `📖 ${title}\n\nContentVerse India pe padho 👇\n${url}\n\n#ContentVerse India`;
  }
  return `📖 ${title}\n\nRead this on ContentVerse India 👇\n${url}\n\n#ContentVerse India`;
}

/** Sticky WhatsApp CTA — India forward culture. */
export function StickyWhatsAppShare({
  url,
  title,
}: {
  url: string;
  title: string;
}) {
  const [locale, setLocale] = React.useState<ShareLocale>("hi");

  const href = `https://wa.me/?text=${encodeURIComponent(
    buildShareText(locale, title, url)
  )}`;

  return (
    <div
      data-floating-obstacle
      data-sticky-whatsapp
      className={cn(
        "fixed z-40 flex items-center gap-1 rounded-full border border-[#25D366]/35 bg-background/95 shadow-lg backdrop-blur-md",
        "bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] left-[max(0.75rem,env(safe-area-inset-left,0px))] max-w-[min(48vw,12rem)] p-1",
        "md:bottom-6 md:left-1/2 md:max-w-none md:-translate-x-1/2 md:gap-2 md:px-3 md:py-2"
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="site-mobile-whatsapp-compact hidden size-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md"
      >
        <WhatsAppIcon className="size-5" aria-hidden="true" />
      </a>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="site-whatsapp-expanded inline-flex min-w-0 items-center gap-1 rounded-full bg-[#25D366] px-2 py-2 text-[11px] font-semibold text-white md:gap-2 md:px-4 md:text-sm"
      >
        <WhatsAppIcon className="size-3.5 shrink-0 text-white md:size-4" />
        <span className="truncate md:hidden">WhatsApp</span>
        <span className="hidden truncate md:inline">Share on WhatsApp</span>
      </a>
      <div
        className="site-whatsapp-expanded inline-flex shrink-0 rounded-full border border-border/60 p-0.5"
        role="group"
        aria-label="Share language"
      >
        {(["hi", "en"] as const).map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={locale === code}
            onClick={() => setLocale(code)}
            className={cn(
              "rounded-full px-1.5 py-1 text-[10px] font-bold uppercase leading-none md:px-2",
              locale === code
                ? "bg-foreground text-background"
                : "text-muted-foreground"
            )}
          >
            {code}
          </button>
        ))}
      </div>
    </div>
  );
}
