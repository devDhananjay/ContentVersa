"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { DEFAULT_LOGO_ICON } from "@/lib/branding/logo";
import { shouldSkipImageOptimization } from "@/lib/upload";

function LogoText({
  className,
  immersive,
  compact,
}: {
  className: string;
  immersive?: boolean;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "font-display font-extrabold tracking-tight whitespace-nowrap leading-none inline-flex items-baseline gap-1",
        immersive ? "text-white" : undefined,
        className,
        compact && "block min-w-0 truncate text-base max-[359px]:text-[0.9375rem] min-[420px]:text-lg xl:inline-flex xl:overflow-visible"
      )}
    >
      <span>
        Content
        <span
          className={cn(
            immersive
              ? "bg-gradient-to-r from-white to-violet-200 bg-clip-text text-transparent"
              : "text-gradient"
          )}
        >
          Verse
        </span>
      </span>
      <span
        className={cn(
          "font-semibold tracking-tight",
          immersive ? "text-white/85" : "text-muted-foreground",
          "hidden xl:inline",
          className.includes("text-lg")
            ? "text-[0.65em]"
            : className.includes("text-3xl")
              ? "text-[0.55em]"
              : "text-[0.6em]"
        )}
      >
        India
      </span>
    </span>
  );
}

/** Site logo — icon image + wordmark. Pass the same `src` everywhere for consistency. */
export function Logo({
  src: initialSrc = DEFAULT_LOGO_ICON,
  className,
  size = "md",
  immersive = false,
  compact = false,
}: {
  src?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  compact?: boolean;
  immersive?: boolean;
}) {
  const [src, setSrc] = React.useState(initialSrc);

  React.useEffect(() => {
    setSrc(initialSrc);
  }, [initialSrc]);

  const sizes = {
    sm: { icon: 32, text: "text-lg" },
    md: { icon: 36, text: "text-xl" },
    lg: { icon: 44, text: "text-3xl" },
  } as const;
  const s = sizes[size];

  return (
    <Link
      href="/"
      aria-label="ContentVerse India — Read. Create. Grow."
      title="ContentVerse India — Read. Create. Grow."
      className={cn("group inline-flex min-w-0 shrink-0 items-center gap-2", compact && "max-[359px]:gap-1.5", className)}
    >
      <Image
        src={src}
        alt="ContentVerse India — Read. Create. Grow."
        width={s.icon}
        height={s.icon}
        className="shrink-0 rounded-[22%] object-contain"
        unoptimized={shouldSkipImageOptimization(src)}
        priority
        onError={() => {
          if (src !== DEFAULT_LOGO_ICON) setSrc(DEFAULT_LOGO_ICON);
        }}
      />
      <LogoText className={s.text} immersive={immersive} compact={compact} />
    </Link>
  );
}
