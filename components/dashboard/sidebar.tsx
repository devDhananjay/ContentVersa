"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  BarChart3,
  Bell,
  Wallet,
  Settings,
  Trophy,
  Bookmark,
  LogOut,
  Shield,
  Film,
} from "lucide-react";
import { isAdminRole } from "@/lib/auth/roles";
import { useSignOut } from "@/components/auth/sign-out-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/components/auth/use-session";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { cn, getInitials } from "@/lib/utils";

interface NavItem {
  href: string;
  labelKey: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  primary?: boolean;
  badge?: number;
}

interface SidebarProps {
  unreadNotifications?: number;
  adminPendingCount?: number;
}

function buildNav(unreadNotifications: number): NavItem[] {
  return [
    { href: "/dashboard", labelKey: "dashboard.overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/blogs", labelKey: "dashboard.myBlogs", icon: FileText },
    { href: "/dashboard/reels", labelKey: "dashboard.myReels", icon: Film },
    { href: "/dashboard/create", labelKey: "dashboard.create", icon: PenSquare, primary: true },
    { href: "/dashboard/analytics", labelKey: "dashboard.analytics", icon: BarChart3 },
    { href: "/dashboard/earnings", labelKey: "dashboard.earnings", icon: Wallet },
    {
      href: "/dashboard/notifications",
      labelKey: "dashboard.notifications",
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    { href: "/dashboard/bookmarks", labelKey: "dashboard.bookmarks", icon: Bookmark },
    { href: "/dashboard/achievements", labelKey: "dashboard.achievements", icon: Trophy },
    { href: "/dashboard/settings", labelKey: "auth.settings", icon: Settings },
  ];
}

export function DashboardSidebar({
  unreadNotifications = 0,
  adminPendingCount = 0,
}: SidebarProps) {
  const { t } = useDictionary();
  const NAV = buildNav(unreadNotifications);
  const pathname = usePathname();
  const { user } = useSession();
  const { signOut, loading: signingOut } = useSignOut();
  const displayName = user?.name || user?.username || t("dashboard.account");
  const displayUsername = user?.username ? `@${user.username}` : "";
  const displayEmail = user?.email || "";
  const displayImage = user?.image;

  return (
    <>
      {/* Mobile: horizontal dashboard tabs (desktop sidebar is hidden) */}
      <nav
        aria-label={t("dashboard.overview")}
        className="lg:hidden sticky top-[var(--site-header-offset)] z-30 border-b border-border/60 bg-background/95 backdrop-blur-md"
      >
        <div className="flex gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {isAdminRole(user?.role) && (
            <Link
              href="/admin"
              prefetch
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Shield className="h-3.5 w-3.5" />
              {t("auth.adminView")}
            </Link>
          )}
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  item.primary &&
                    "border-transparent bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink text-white",
                  !item.primary &&
                    active &&
                    "border-primary/30 bg-primary/10 text-primary",
                  !item.primary &&
                    !active &&
                    "border-border/60 bg-card text-muted-foreground"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {t(item.labelKey)}
                {item.badge ? (
                  <span className="rounded-full bg-pink-500/90 px-1.5 text-[10px] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>

      <aside className="sticky top-16 hidden min-h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-border/60 bg-card/40 backdrop-blur lg:flex">
        <nav className="flex-1 space-y-1 overflow-y-auto p-3 pt-4">
          {isAdminRole(user?.role) && (
            <Link
              href="/admin"
              prefetch
              className="mb-2 flex items-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-3 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:brightness-110"
            >
              <Shield className="h-4 w-4" />
              <span className="flex-1">{t("auth.adminView")}</span>
              {adminPendingCount > 0 && (
                <Badge
                  variant="secondary"
                  className="h-5 min-w-5 rounded-full bg-white/20 px-1.5 py-0 text-[10px]"
                >
                  {adminPendingCount}
                </Badge>
              )}
            </Link>
          )}
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  item.primary &&
                    "bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink text-white shadow-neon hover:brightness-110",
                  !item.primary && active && "bg-accent/10 text-accent",
                  !item.primary &&
                    !active &&
                    "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="flex-1">{t(item.labelKey)}</span>
                {item.badge && (
                  <Badge
                    variant="pink"
                    className="h-5 min-w-5 rounded-full px-1.5 py-0 text-[10px]"
                  >
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t p-3">
          <Link
            href="/dashboard/settings"
            prefetch
            className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/40"
          >
            <Avatar className="h-9 w-9">
              {displayImage ? (
                <AvatarImage src={displayImage} alt={displayName} />
              ) : null}
              <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {displayUsername || displayEmail}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => signOut()}
            disabled={signingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            {t("auth.signOut")}
          </button>
        </div>
      </aside>
    </>
  );
}
