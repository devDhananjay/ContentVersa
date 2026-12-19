"use client";

import { Content } from "@radix-ui/react-dialog";
import { Bell, ChevronRight, CloudSun, Compass, LayoutDashboard, LogIn, LogOut, PenSquare, Settings, Shield, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSession } from "@/components/auth/use-session";
import { useSignOut } from "@/components/auth/sign-out-button";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { isAdminRole } from "@/lib/auth/roles";
import { NAV_GROUP_I18N, NAV_ITEM_I18N } from "@/lib/i18n/nav-labels";
import { NAV_DROPDOWNS, NAV_TOP_LINKS, isNavActive, type NavLinkItem } from "@/lib/site/nav-config";
import { cn } from "@/lib/utils";
import { NavLocaleToggle } from "./nav-locale-toggle";

const standaloneLinks = NAV_TOP_LINKS.filter((link) =>
  !NAV_DROPDOWNS.some((group) => group.items.some((item) => item.href === link.href))
);

function MobileMenuLink({ link }: { link: NavLinkItem }) {
  const pathname = usePathname();
  const { t } = useDictionary();
  const key = NAV_ITEM_I18N[link.href]?.label;
  const active = isNavActive(pathname, link.href);
  const Icon = link.icon ?? Compass;

  return (
    <DialogClose asChild>
      <LocaleLink
        href={link.href}
        prefetch
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          active && "bg-primary/10 text-primary"
        )}
      >
        <span aria-hidden="true" className="glass-option-icon relative size-7">
          <Icon />
          {link.live && <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-red-500 ring-2 ring-background" />}
        </span>
        <span className="min-w-0 flex-1 break-words">{key ? t(key, link.label) : link.label}</span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground/75" />
      </LocaleLink>
    </DialogClose>
  );
}

export function SiteMobileMenu() {
  const { t } = useDictionary();
  const { user, loading } = useSession();
  const { signOut, loading: signingOut } = useSignOut();

  return (
    <DialogPortal>
      <DialogOverlay className="z-[70] bg-foreground/25 dark:bg-black/55 xl:hidden data-[state=closed]:animate-none motion-reduce:animate-none" />
      <Content
        aria-describedby={undefined}
        className="site-mobile-menu glass-menu fixed z-[71] flex min-h-0 flex-col overflow-hidden rounded-3xl text-foreground xl:hidden motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <Compass aria-hidden="true" className="size-5 text-foreground" />
            {t("nav.menu")}
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="size-11 shrink-0 rounded-full bg-foreground/[0.06]" aria-label={t("nav.closeMenu")}>
              <X aria-hidden="true" className="size-5" />
            </Button>
          </DialogClose>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 py-3.5">
          <div className="flex items-center justify-between gap-2 rounded-2xl border bg-card/60 px-2.5 py-1.5">
            <span className="min-w-0 text-sm font-semibold">{t("nav.language")}</span>
            <div className="flex shrink-0 items-center gap-1">
              <NavLocaleToggle className="[&_button]:min-h-9 [&_button]:min-w-9" />
              <ThemeToggle />
            </div>
          </div>

          <DialogClose asChild>
            <LocaleLink
              href="/search"
              className="flex min-h-11 items-center rounded-2xl border bg-card/60 px-3 text-sm font-medium"
            >
              {t("common.search")}
            </LocaleLink>
          </DialogClose>

          <div className="grid grid-cols-2 gap-2">
            <DialogClose asChild>
              <Button asChild variant="outline" className="h-auto min-h-11 min-w-0 whitespace-normal px-2 text-center">
                <LocaleLink href={user || loading ? "/dashboard" : "/auth/sign-in"}>
                  {user || loading ? <LayoutDashboard aria-hidden="true" className="size-4 shrink-0 text-foreground" /> : <LogIn aria-hidden="true" className="size-4 shrink-0 text-foreground" />}
                  {user || loading ? t("nav.dashboard") : t("auth.signIn")}
                </LocaleLink>
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button asChild className="h-auto min-h-11 min-w-0 whitespace-normal px-2 text-center">
                <LocaleLink href="/dashboard/create">
                  <PenSquare aria-hidden="true" className="size-4 shrink-0" />
                  {t("nav.write")}
                </LocaleLink>
              </Button>
            </DialogClose>
          </div>

          {NAV_DROPDOWNS.map((group) => (
            <section key={group.id} aria-labelledby={`mobile-menu-${group.id}`}>
              <h3 id={`mobile-menu-${group.id}`} className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {NAV_GROUP_I18N[group.id] ? t(NAV_GROUP_I18N[group.id], group.label) : group.label}
              </h3>
              <div className="rounded-2xl border bg-card/60 p-1">
                {group.items.map((link) => <MobileMenuLink key={link.href} link={link} />)}
                {group.id === "explore" && standaloneLinks.map((link) => <MobileMenuLink key={link.href} link={link} />)}
                {group.id === "verse" && <MobileMenuLink link={{ href: "/tools/weather", label: t("nav.weather"), icon: CloudSun }} />}
              </div>
            </section>
          ))}

          {user && (
            <section aria-labelledby="mobile-menu-account">
              <h3 id="mobile-menu-account" className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("dashboard.account")}
              </h3>
              <div className="rounded-2xl border bg-card/60 p-1">
                <MobileMenuLink link={{ href: "/dashboard/notifications", label: t("dashboard.notifications"), icon: Bell }} />
                <MobileMenuLink link={{ href: "/dashboard/settings", label: t("auth.settings"), icon: Settings }} />
                {isAdminRole(user.role) && <MobileMenuLink link={{ href: "/admin", label: t("auth.adminView"), icon: Shield }} />}
                <Button variant="ghost" className="min-h-11 w-full justify-start gap-3 px-2.5 text-destructive hover:text-destructive" disabled={signingOut} onClick={() => void signOut()}>
                  <span aria-hidden="true" className="glass-option-icon size-7 bg-destructive/10 text-destructive"><LogOut /></span>
                  {t("auth.signOut")}
                </Button>
              </div>
            </section>
          )}
        </div>
      </Content>
    </DialogPortal>
  );
}
