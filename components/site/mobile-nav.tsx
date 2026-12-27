"use client";

import { useEffect, useRef } from "react";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, LoaderCircle, Newspaper, Trophy, Wrench, type LucideIcon } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { isNavActive } from "@/lib/site/nav-config";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", labelKey: "mobile.home", icon: House },
  { href: "/tools", labelKey: "mobile.tools", icon: Wrench },
  { href: "/guides", labelKey: "mobile.guides", icon: BookOpen },
  { href: "/news", labelKey: "mobile.news", icon: Newspaper },
  { href: "/sports", labelKey: "mobile.sports", icon: Trophy },
] as const;

const tapTolerance = 10;

function TabIcon({ icon: Icon, active }: { icon: LucideIcon; active: boolean }) {
  const { pending } = useLinkStatus();
  const { t } = useDictionary();
  return (
    <span
      className={cn(
        "site-mobile-tab-icon relative flex h-7 w-10 items-center justify-center rounded-full",
        active || pending ? "bg-primary text-primary-foreground" : "bg-[#EAE3D4]/75 text-foreground dark:bg-muted/60",
      )}
      data-pending={pending || undefined}
    >
      {pending ? (
        <span role="status" aria-label={t("common.loading")}>
          <LoaderCircle aria-hidden="true" className="size-[1.125rem] motion-safe:animate-spin" />
        </span>
      ) : <Icon aria-hidden="true" className="size-[1.125rem]" />}
    </span>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useDictionary();
  const pressedPointer = useRef<number | null>(null);
  const touchStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const handledTouch = useRef<string | null>(null);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const root = document.documentElement;
    const scrollPosition = () => Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
    let previousY = scrollPosition();
    let frame = 0;
    let releaseFrame = 0;

    const update = () => {
      frame = 0;
      if (pressedPointer.current !== null) return;
      const y = scrollPosition();
      const delta = y - previousY;
      if (y > 12 && Math.abs(delta) < 18) return;
      previousY = y;
      root.toggleAttribute("data-mobile-dock-compact", delta > 0 && y > 12);
    };
    const onScroll = () => {
      if (mobile.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    function releasePointer(event: PointerEvent) {
      if (event.pointerId === touchStart.current?.pointerId) touchStart.current = null;
      if (event.pointerId !== pressedPointer.current) return;
      window.cancelAnimationFrame(releaseFrame);
      // Leave the pressed tab in place through the browser's ensuing click.
      releaseFrame = window.requestAnimationFrame(() => {
        pressedPointer.current = null;
        onScroll();
      });
    }
    const reset = () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(releaseFrame);
      frame = 0;
      pressedPointer.current = null;
      touchStart.current = null;
      previousY = scrollPosition();
      root.removeAttribute("data-mobile-dock-compact");
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    window.addEventListener("blur", reset);
    mobile.addEventListener("change", reset);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
      window.removeEventListener("blur", reset);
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
          const active = isNavActive(pathname, tab.href);
          return (
            <LocaleLink
              key={tab.href}
              href={tab.href}
              prefetch
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                handledTouch.current = null;
                pressedPointer.current = event.pointerId;
                if (event.pointerType === "touch") {
                  touchStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
                }
              }}
              onPointerUp={(event) => {
                const start = touchStart.current;
                if (!start || start.pointerId !== event.pointerId) return;
                touchStart.current = null;
                // A touch can end while the page is still settling after a fling.
                // Activate the same Next link on release even if the browser drops its click.
                if (Math.hypot(start.x - event.clientX, start.y - event.clientY) > tapTolerance) return;
                handledTouch.current = tab.href;
                event.currentTarget.click();
              }}
              onClick={(event) => {
                if (event.detail !== 0 && handledTouch.current === tab.href) {
                  event.preventDefault();
                  handledTouch.current = null;
                }
              }}
              aria-label={t(tab.labelKey)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "site-mobile-tab flex min-w-0 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 text-center text-[11px] font-semibold leading-tight transition-colors active:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                // Explicit readable colors on glass — never inherit light-on-light.
                active ? "bg-primary/10 text-foreground" : "text-foreground/70"
              )}
            >
              <TabIcon icon={tab.icon} active={active} />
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
