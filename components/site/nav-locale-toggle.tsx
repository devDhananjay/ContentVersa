"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { useDictionary } from "@/components/i18n/use-dictionary";
import {
  writeSiteLocale,
  SITE_LOCALE_EVENT,
  type SiteLocale,
} from "@/lib/site/locale";
import {
  localeFromPathname,
  stripLocalePrefix,
  withLocalePrefix,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Compact HI / EN tabs — navigates to /hi/... or English path and persists preference.
 */
export function NavLocaleToggle({
  className,
  immersive = false,
}: {
  className?: string;
  immersive?: boolean;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { t } = useDictionary();
  const pathLocale = localeFromPathname(pathname);
  const [locale, setLocale] = React.useState<SiteLocale>(pathLocale);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setLocale(pathLocale);
    setReady(true);
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<{ locale?: SiteLocale }>).detail;
      if (detail?.locale === "en" || detail?.locale === "hi") {
        setLocale(detail.locale);
      }
    };
    window.addEventListener(SITE_LOCALE_EVENT, onChange);
    return () => window.removeEventListener(SITE_LOCALE_EVENT, onChange);
  }, [pathLocale]);

  const pick = (code: SiteLocale) => {
    setLocale(code);
    writeSiteLocale(code);
    const stripped = stripLocalePrefix(pathname);
    const next = withLocalePrefix(stripped, code);
    if (next !== pathname) {
      router.push(next);
    }
  };

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full border p-0.5 pl-1.5",
        immersive ? "border-white/25" : "border-border/60",
        className
      )}
      role="group"
      aria-label={t("nav.language")}
      data-ready={ready ? "1" : "0"}
    >
      <Languages
        className={cn(
          "mr-0.5 h-3 w-3 shrink-0",
          immersive ? "text-white/75" : "text-muted-foreground"
        )}
        aria-hidden="true"
      />
      {(["hi", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => pick(code)}
          className={cn(
            "rounded-full px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide transition-colors",
            locale === code
              ? immersive
                ? "bg-white text-black"
                : "bg-foreground text-background"
              : immersive
                ? "text-white/70 hover:text-white"
                : "text-muted-foreground hover:text-foreground"
          )}
          aria-label={code === "hi" ? "HI — हिंदी" : "EN — English"}
          aria-pressed={locale === code}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
