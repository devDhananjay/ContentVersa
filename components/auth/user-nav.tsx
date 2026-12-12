"use client";

import {
  Bell,
  LayoutDashboard,
  LogIn,
  Settings,
  LogOut,
  Shield,
  Menu,
} from "lucide-react";
import { isAdminRole } from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/components/auth/use-session";
import { useSignOut } from "@/components/auth/sign-out-button";
import { cn, getInitials } from "@/lib/utils";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";

export function UserNav({ immersive = false }: { immersive?: boolean }) {
  const { t } = useDictionary();
  const { user, loading } = useSession();
  const { signOut, loading: signingOut } = useSignOut();

  if (loading) {
    return (
      <div
        className="size-11 shrink-0 animate-pulse rounded-full bg-muted/50 xl:size-9"
        aria-hidden
      />
    );
  }

  if (!user) {
    return (
      <Button
        asChild
        variant="outline"
        size="sm"
        className="size-11 shrink-0 rounded-full p-0 xl:h-9 xl:w-auto xl:px-3"
      >
        <LocaleLink href="/auth/sign-in" aria-label={t("auth.signIn")}>
          <LogIn aria-hidden="true" className="size-4" />
          <span className="hidden xl:inline">{t("auth.signIn")}</span>
        </LocaleLink>
      </Button>
    );
  }

  const displayName = user.name || user.username || "Account";
  const displayUsername = user.username ? `@${user.username}` : "";
  const displayEmail = user.email;
  const isAdmin = isAdminRole(user.role);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={cn(
            "relative size-11 shrink-0 rounded-full border-border/70 p-0 shadow-sm xl:size-9",
            immersive && "border-white/30 bg-white/10 hover:bg-white/15"
          )}
          aria-label={`${displayName} menu`}
        >
          <Avatar className="h-full w-full rounded-full">
            {user.image ? (
              <AvatarImage src={user.image} alt={displayName} />
            ) : null}
            <AvatarFallback className="rounded-full text-[10px] font-semibold">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <span
            className={cn(
              "absolute bottom-0 right-0 flex size-4 items-center justify-center rounded-full border border-background shadow-sm",
              immersive
                ? "bg-white text-black"
                : "bg-foreground text-background"
            )}
            aria-hidden
          >
            <Menu className="h-2.5 w-2.5" strokeWidth={2.5} />
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 max-w-[calc(100vw-1rem)]" sideOffset={8} collisionPadding={8}>
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium truncate">{displayName}</p>
          {displayUsername ? (
            <p className="text-xs text-muted-foreground truncate">
              {displayUsername}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <LocaleLink href="/dashboard" className="cursor-pointer">
            <LayoutDashboard aria-hidden="true" className="mr-2 size-4" />
            {t("nav.dashboard")}
          </LocaleLink>
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem asChild>
            <LocaleLink
              href="/admin"
              className="cursor-pointer text-orange-600 dark:text-orange-400"
            >
              <Shield aria-hidden="true" className="mr-2 size-4" />
              {t("auth.adminView")}
            </LocaleLink>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <LocaleLink href="/dashboard/notifications" className="cursor-pointer">
            <Bell aria-hidden="true" className="mr-2 size-4" />
            {t("dashboard.notifications")}
          </LocaleLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <LocaleLink href="/dashboard/settings" className="cursor-pointer">
            <Settings aria-hidden="true" className="mr-2 size-4" />
            {t("auth.settings")}
          </LocaleLink>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive cursor-pointer"
          disabled={signingOut}
          onSelect={(e) => {
            e.preventDefault();
            signOut();
          }}
        >
          <LogOut aria-hidden="true" className="mr-2 size-4" />
          {t("auth.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
