"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { PenSquare, Menu } from "lucide-react";
import { HeaderSearch } from "@/components/search/header-search";
import { Logo } from "./logo";
import { NavDropdown } from "./nav-dropdown";
import { NavWeatherChip } from "./nav-weather-chip";
import { NavLocaleToggle } from "./nav-locale-toggle";
import { UserNav } from "@/components/auth/user-nav";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { SiteMobileMenu } from "./mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { StreakBadge } from "@/components/engagement/streak-badge";
import { Button } from "@/components/ui/button";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import {
  NAV_DROPDOWNS,
  NAV_TOP_LINKS,
  isNavActive,
} from "@/lib/site/nav-config";
import { NAV_TOP_I18N } from "@/lib/i18n/nav-labels";
import { cn } from "@/lib/utils";
import { A11Y_HUB_REQUEST_OPEN_EVENT } from "@/lib/a11y/constants";

export function Navbar({
  embedded = false,
  logoSrc,
  immersive = false,
}: {
  embedded?: boolean;
  logoSrc: string;
  immersive?: boolean;
}) {
  const pathname = usePathname();
  const { t } = useDictionary();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pendingAccessibility = React.useRef(false);

  React.useEffect(() => setMobileOpen(false), [pathname]);

  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const linkClass = (active: boolean) =>
    cn(
      "relative inline-flex h-9 items-center rounded-full px-2.5 py-2 2xl:px-3 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0",
      immersive
        ? active
          ? "text-white"
          : "text-white/75 hover:text-white hover:bg-white/10"
        : active
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
    );

  return (
    <header
      className={cn(
        !embedded && "border-b border-border/50 bg-background/95 backdrop-blur-xl"
      )}
    >
      <div className="container grid h-16 min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 xl:flex xl:h-[3.75rem] xl:gap-2.5">
        <Logo src={logoSrc} size="sm" immersive={immersive} compact className="max-w-full justify-self-start" />

        <nav
          className={cn(
            "ml-0.5 hidden min-w-0 shrink items-center gap-0.5 overflow-x-auto rounded-full border px-0.5 py-0.5 xl:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            immersive
              ? "border-white/10 bg-white/5 backdrop-blur-md"
              : "border-border/50 bg-muted/30 backdrop-blur-sm"
          )}
          aria-label="Main"
        >
          {NAV_DROPDOWNS.map((group) => (
            <NavDropdown key={group.id} group={group} immersive={immersive} />
          ))}
          {NAV_TOP_LINKS.map((link) => {
            const active = isNavActive(pathname, link.href);
            const Icon = link.icon;
            const label = NAV_TOP_I18N[link.href]
              ? t(NAV_TOP_I18N[link.href], link.label)
              : link.label;
            return (
              <LocaleLink key={link.href} href={link.href} prefetch className={linkClass(active)}>
                <span className="inline-flex items-center gap-1.5 leading-none">
                  {link.live ? (
                    <span
                      className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center"
                      aria-hidden
                    >
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="h-2 w-2 animate-ping rounded-full bg-red-500/45" />
                      </span>
                      <span className="relative h-1.5 w-1.5 rounded-full bg-red-500" />
                    </span>
                  ) : Icon ? (
                    <Icon className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  ) : null}
                  <span
                    className={link.live ? "text-red-600 dark:text-red-400" : undefined}
                  >
                    {label}
                  </span>
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 -z-10 rounded-full transition-colors duration-200",
                      immersive
                        ? "bg-white/15"
                        : link.live
                          ? "bg-red-500/10"
                          : "bg-primary/10"
                    )}
                  />
                )}
              </LocaleLink>
            );
          })}
        </nav>

        <div className="hidden flex-1 xl:block" aria-hidden />

        <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
          <div className="flex shrink-0 items-center gap-1 min-[1400px]:gap-1.5">
            <HeaderSearch immersive={immersive} />
            <NavWeatherChip
              immersive={immersive}
              className="hidden size-9 max-w-[7.5rem] justify-center p-0 xl:inline-flex min-[1400px]:size-auto min-[1400px]:px-2.5 min-[1400px]:py-1 [&>span]:hidden min-[1400px]:[&>span]:inline"
            />

            <Button asChild size="sm" className="hidden h-9 shrink-0 rounded-full bg-black px-3.5 text-white hover:bg-neutral-900 hover:text-white xl:inline-flex">
              <LocaleLink href="/dashboard/create" prefetch={false} aria-label={t("nav.write")}>
                <PenSquare aria-hidden="true" className="size-4" />
                <span className="hidden min-[1400px]:inline">{t("nav.write")}</span>
              </LocaleLink>
            </Button>

            <div className={cn("hidden xl:block", immersive && "[&_button]:text-white/90 [&_button]:hover:bg-white/10")}>
              <StreakBadge />
            </div>
            <NotificationBell className={cn("size-11 xl:size-9", immersive && "text-white/90 hover:bg-white/10 hover:text-white")} />

            <div className="hidden items-center gap-1.5 xl:flex">
              <span aria-hidden className={cn("mx-0.5 h-5 w-px shrink-0", immersive ? "bg-white/20" : "bg-border/70")} />
              <NavLocaleToggle immersive={immersive} />
              <div className={cn(immersive && "[&_button]:text-white/90 [&_button]:hover:bg-white/10")}>
                <ThemeToggle />
              </div>
            </div>

            <UserNav immersive={immersive} />
            <DialogTrigger asChild>
              <Button
                variant="soft"
                size="icon"
                className={cn("size-11 shrink-0 rounded-full xl:hidden", immersive && "bg-white/10 text-white hover:bg-white/20")}
                aria-label={t("nav.toggleMenu")}
                data-site-menu-trigger
              >
                <Menu aria-hidden="true" className="size-5" />
              </Button>
            </DialogTrigger>
          </div>
          <SiteMobileMenu
            onOpenAccessibility={() => {
              pendingAccessibility.current = true;
              setMobileOpen(false);
            }}
            onCloseAutoFocus={(event) => {
              if (!pendingAccessibility.current) return;
              pendingAccessibility.current = false;
              event.preventDefault();
              window.dispatchEvent(new CustomEvent(A11Y_HUB_REQUEST_OPEN_EVENT));
            }}
          />
        </Dialog>
      </div>
    </header>
  );
}
