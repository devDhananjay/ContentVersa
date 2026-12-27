"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { BookOpen, House, UserRound, Wallet, Wrench } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { isNavActive } from "@/lib/site/nav-config";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", labelKey: "mobile.home", icon: House },
  { href: "/tools", labelKey: "mobile.tools", icon: Wrench },
  { href: "/guides", labelKey: "mobile.guides", icon: BookOpen },
  { href: "/moneyverse", labelKey: "mobile.money", icon: Wallet },
  // Settings is client-light; /dashboard overview still loads heavy stats.
  { href: "/dashboard/settings", labelKey: "mobile.profile", icon: UserRound },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useDictionary();

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const root = document.documentElement;
    const scrollPosition = () => Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
    let previousY = scrollPosition();
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = scrollPosition();
      const delta = y - previousY;
      if (Math.abs(delta) < 12) return;
      previousY = y;
      root.toggleAttribute("data-mobile-dock-compact", delta > 0 && y > 12);
    };
    const onScroll = () => {
      if (mobile.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousY = scrollPosition();
      root.removeAttribute("data-mobile-dock-compact");
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    mobile.addEventListener("change", reset);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mobile.removeEventListener("change", reset);
      reset();
    };
  }, [pathname]);

  return (
    <div id="site-mobile-nav" data-floating-obstacle className="site-mobile-dock pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden">
      <nav
        aria-label={t("nav.mobileNavigation")}
        className="site-mobile-tabs pointer-events-auto mx-auto grid grid-cols-5 gap-0.5 rounded-[1.4rem] border border-border/70 bg-[#F6F2E9] bg-gradient-to-b from-[#FAF7F1] via-[#F6F2E9] to-[#EFEAE0] px-1.5 py-1 shadow-[0_14px_34px_-10px_rgba(24,24,32,0.22)] dark:bg-[#14151D] dark:from-[#181A24] dark:via-[#14151D] dark:to-[#101118] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)]"
      >
        {MOBILE_TABS.map((tab) => {
          const active =
            tab.href === "/dashboard/settings"
              ? isNavActive(pathname, "/dashboard")
              : isNavActive(pathname, tab.href);
          return (
            <LocaleLink
              key={tab.href}
              href={tab.href}
              prefetch
              aria-label={t(tab.labelKey)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "site-mobile-tab flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 text-center text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                // Explicit readable colors on glass — never inherit light-on-light.
                active ? "bg-primary/10 text-foreground" : "text-foreground/70"
              )}
            >
              <span
                className={cn(
                  "site-mobile-tab-icon relative flex h-7 w-10 items-center justify-center rounded-full",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-[#EAE3D4]/75 text-foreground dark:bg-muted/60"
                )}
              >
                <tab.icon aria-hidden="true" className="size-[1.125rem]" />
              </span>
              <span
                className={cn(
                  "site-mobile-tab-label max-w-full break-words",
                  active ? "text-foreground" : "text-foreground/75"
                )}
              >
                {t(tab.labelKey)}
              </span>
            </LocaleLink>
          );
        })}
      </nav>
    </div>
  );
}
