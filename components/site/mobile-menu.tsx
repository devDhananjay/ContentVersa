"use client";

import { Content } from "@radix-ui/react-dialog";
import { Accessibility, Bell, ChevronRight, CloudSun, Compass, LayoutDashboard, LogIn, LogOut, PenSquare, Search, Settings, Shield, X } from "lucide-react";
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

function MobileMenuLink({ link, destination = link.href }: { link: NavLinkItem; destination?: string }) {
  const pathname = usePathname();
  const { t } = useDictionary();
  const key = NAV_ITEM_I18N[link.href]?.label;
  const active = isNavActive(pathname, link.href);
  const Icon = link.icon ?? Compass;

  return (
    <DialogClose asChild>
      <LocaleLink
        href={destination}
        prefetch={false}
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

export function SiteMobileMenu({
  onOpenAccessibility,
  onCloseAutoFocus,
}: {
  onOpenAccessibility: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const { t } = useDictionary();
  const { user, loading } = useSession();
  const { signOut, loading: signingOut } = useSignOut();

  return (
    <DialogPortal>
      <DialogOverlay className="z-[70] bg-slate-950/15 backdrop-blur-[7px] dark:bg-black/30 xl:hidden animate-none" />
      <Content
        aria-describedby={undefined}
        onCloseAutoFocus={onCloseAutoFocus}
        className="site-mobile-menu fixed z-[71] flex min-h-0 flex-col overflow-hidden rounded-3xl border text-foreground xl:hidden"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[hsl(var(--primary)/0.05)] to-transparent px-4 py-3">
          <DialogTitle className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Compass aria-hidden="true" className="size-5" />
            </span>
            {t("nav.menu")}
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="size-11 shrink-0 rounded-full bg-foreground/[0.06]" aria-label={t("nav.closeMenu")}>
              <X aria-hidden="true" className="size-5" />
            </Button>
          </DialogClose>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 py-3.5">
          <div className="flex items-center justify-between gap-2 site-mobile-menu-surface rounded-2xl border px-2.5 py-1.5">
            <span className="min-w-0 text-sm font-semibold">{t("nav.language")}</span>
            <div className="flex shrink-0 items-center gap-1">
              <NavLocaleToggle className="[&_button]:min-h-9 [&_button]:min-w-9" />
              <ThemeToggle />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAccessibility}
            aria-haspopup="dialog"
            data-a11y-exclude
            className="flex min-h-11 w-full items-center gap-2.5 site-mobile-menu-surface rounded-2xl border px-3 text-left text-sm font-medium hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Accessibility aria-hidden="true" className="size-4 text-primary" />
            <span className="flex-1">{t("nav.accessibility", "Accessibility")}</span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground/75" />
          </button>

          <DialogClose asChild>
            <LocaleLink
              href="/search"
              className="flex min-h-11 items-center gap-2.5 site-mobile-menu-surface rounded-2xl border px-3 text-sm font-medium hover:bg-foreground/5"
            >
              <Search aria-hidden="true" className="size-4 text-muted-foreground" />
              {t("common.search")}
            </LocaleLink>
          </DialogClose>

          <div className="grid grid-cols-2 gap-2">
            <DialogClose asChild>
              <Button asChild variant="outline" className="site-mobile-menu-surface h-auto min-h-11 min-w-0 whitespace-normal px-2 text-center">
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

          {user && isAdminRole(user.role) && (
            <div className="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-1">
              <MobileMenuLink destination="/admin?view=sections" link={{ href: "/admin", label: t("auth.adminView"), icon: Shield }} />
            </div>
          )}

          {NAV_DROPDOWNS.map((group) => (
            <section key={group.id} aria-labelledby={`mobile-menu-${group.id}`}>
              <h3 id={`mobile-menu-${group.id}`} className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {NAV_GROUP_I18N[group.id] ? t(NAV_GROUP_I18N[group.id], group.label) : group.label}
              </h3>
              <div className="site-mobile-menu-surface rounded-2xl border p-1">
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
              <div className="site-mobile-menu-surface rounded-2xl border p-1">
                <MobileMenuLink link={{ href: "/dashboard/notifications", label: t("dashboard.notifications"), icon: Bell }} />
                <MobileMenuLink link={{ href: "/dashboard/settings", label: t("auth.settings"), icon: Settings }} />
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
