"use client";

import * as React from "react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { cn } from "@/lib/utils";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/components/auth/use-session";

export function NotificationBell({ className }: { className?: string }) {
  const { t } = useDictionary();
  const { user } = useSession();
  const [unread, setUnread] = React.useState(0);

  React.useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/notifications", { credentials: "include" });
        if (!res.ok) return;
        const data = (await res.json()) as { unread?: number };
        if (!cancelled) setUnread(data.unread ?? 0);
      } catch {
        /* ignore */
      }
    };
    load();
    const id = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [user]);

  if (!user) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("relative size-9 shrink-0 rounded-full", className)}
      asChild
    >
      <LocaleLink href="/dashboard/notifications" aria-label={t("dashboard.notifications")}>
        <Bell aria-hidden="true" className="size-[1.125rem]" />
        {unread > 0 && (
          <Badge
            variant="pink"
            className="pointer-events-none absolute right-0 top-0 h-4 min-w-4 rounded-full px-1 py-0 text-[10px]"
          >
            {unread > 9 ? "9+" : unread}
          </Badge>
        )}
      </LocaleLink>
    </Button>
  );
}
