"use client";

import Link from "next/link";
import * as React from "react";
import { usePathname } from "next/navigation";
import {
  localeFromPathname,
  withLocalePrefix,
  type AppLocale,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof Link> & {
  /** Force locale; default = current path locale */
  locale?: AppLocale;
};

/**
 * Link that preserves /hi prefix when user is on Hindi routes.
 */
export const LocaleLink = React.forwardRef<HTMLAnchorElement, Props>(function LocaleLink({
  href,
  locale,
  className,
  // Default on: soft navigations feel stuck on mobile when RSC isn't prefetched.
  // Callers that need to skip (heavy write flows) can still pass prefetch={false}.
  prefetch = true,
  ...rest
}, ref) {
  const pathname = usePathname() || "/";
  const current = locale ?? localeFromPathname(pathname);
  const raw = typeof href === "string" ? href : href.pathname || "/";
  const nextHref =
    typeof href === "string"
      ? withLocalePrefix(raw, current)
      : { ...href, pathname: withLocalePrefix(raw, current) };

  return <Link ref={ref} href={nextHref} prefetch={prefetch} className={cn(className)} {...rest} />;
});
