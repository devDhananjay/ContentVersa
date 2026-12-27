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
  const shareRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const share = shareRef.current;
    if (!share) return;

    const update = () => {
      const mobile = !window.matchMedia("(min-width: 768px)").matches;
      const dock = document.querySelector<HTMLElement>(
        "[data-floating-obstacle][data-a11y-exclude]"
      );
      const d = dock?.getBoundingClientRect();
      const s = share.getBoundingClientRect();

      if (mobile && d && d.width > 0 && d.height > 0 && d.left - s.left - 8 < 220) {
        const scale =
          (share as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
        const bottom = `${(document.documentElement.clientHeight - d.top + 8) / scale}px`;
        if (share.style.bottom !== bottom) share.style.bottom = bottom;
      } else if (share.style.bottom) {
        share.style.bottom = "";
      }
    };

    update();
    window.addEventListener("resize", update);
    const interval = window.setInterval(update, 300);
    return () => {
      window.removeEventListener("resize", update);
      window.clearInterval(interval);
    };
  }, []);

  const href = `https://wa.me/?text=${encodeURIComponent(
    buildShareText(locale, title, url)
  )}`;

  return (
    <div
      ref={shareRef}
      data-floating-obstacle
      data-sticky-whatsapp
      className={cn(
        "fixed z-40 flex items-center gap-1.5 rounded-full border border-[#25D366]/35 bg-background/95 shadow-lg backdrop-blur-md",
        // Mobile: left side — clear of bottom nav + right chat/a11y FABs
        "bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] left-3 right-auto max-w-[min(17.5rem,calc(100vw-5.75rem))] -translate-x-0 px-1.5 py-1.5",
        // Desktop: centered bottom
        "md:bottom-6 md:left-1/2 md:max-w-none md:-translate-x-1/2 md:gap-2 md:px-3 md:py-2"
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs font-semibold text-white sm:gap-2 sm:px-4 sm:text-sm"
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0 text-white" />
        <span className="truncate">Share on WhatsApp</span>
      </a>
      <div
        className="inline-flex shrink-0 rounded-full border border-border/60 p-0.5"
        role="group"
        aria-label="Share language"
      >
        {(["hi", "en"] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            className={cn(
              "rounded-full px-2 py-1 text-[10px] font-bold uppercase leading-none",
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
