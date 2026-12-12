"use client";

import { usePathname } from "next/navigation";
import { House, Sparkles, UserRound, Wallet, Wrench } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { isNavActive } from "@/lib/site/nav-config";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", labelKey: "mobile.home", icon: House },
  { href: "/tools", labelKey: "mobile.tools", icon: Wrench },
  { href: "/ai", labelKey: "mobile.ai", icon: Sparkles },
  { href: "/moneyverse", labelKey: "mobile.money", icon: Wallet },
  // Settings is client-light; /dashboard overview still loads heavy stats.
  { href: "/dashboard/settings", labelKey: "mobile.profile", icon: UserRound },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useDictionary();

  return (
    <div id="site-mobile-nav" className="site-mobile-dock fixed inset-x-0 bottom-0 z-40 md:hidden">
      <nav aria-label={t("nav.mobileNavigation")} className="glass-menu mx-auto grid max-w-md grid-cols-5 gap-0.5 rounded-[1.4rem] px-1.5 py-1 shadow-[var(--v2-shadow-lg)]">
        {MOBILE_TABS.map((tab) => {
          const active =
            tab.href === "/dashboard/settings"
              ? Boolean(pathname?.startsWith("/dashboard"))
              : isNavActive(pathname, tab.href);
          const primary = tab.href === "/ai";
          return (
            <LocaleLink
              key={tab.href}
              href={tab.href}
              prefetch
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[3.125rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 text-center text-[11px] font-semibold leading-tight text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                active && "bg-primary/[0.08] text-primary"
              )}
            >
              <span
                className={cn(
                  "relative flex h-7 w-10 items-center justify-center rounded-full",
                  primary && "bg-primary text-primary-foreground shadow-[var(--v2-shadow-sm)]",
                  !primary && active && "bg-primary/10"
                )}
              >
                <tab.icon aria-hidden="true" className="size-[1.125rem]" />
              </span>
              <span className="max-w-full break-words">{t(tab.labelKey)}</span>
            </LocaleLink>
          );
        })}
      </nav>
    </div>
  );
}
