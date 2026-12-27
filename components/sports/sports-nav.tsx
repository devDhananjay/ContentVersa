"use client";

import { usePathname } from "next/navigation";
import { CalendarDays, Layers3, Shield, Trophy, UserSearch } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/sports", labelKey: "hubs.sportsNavHub", exact: true, icon: Trophy },
  { href: "/sports/series", labelKey: "hubs.sportsNavSeries", exact: false, icon: Layers3 },
  { href: "/sports/schedule", labelKey: "hubs.sportsNavSchedule", exact: false, icon: CalendarDays },
  { href: "/sports/teams", labelKey: "hubs.sportsNavTeams", exact: false, icon: Shield },
  { href: "/sports/players", labelKey: "hubs.sportsNavPlayers", exact: false, icon: UserSearch },
] as const;

export function SportsNav() {
  const pathname = usePathname();
  const path = stripLocalePrefix(pathname || "/");
  const { t } = useDictionary();

  return (
    <nav aria-label={t("hubs.sportsTitle")} className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#e5d9c7] bg-[#faf7f1] p-1.5 shadow-sm dark:border-white/10 dark:bg-card">
      {LINKS.map((link) => {
        const active = link.exact
          ? path === link.href
          : path === link.href || path.startsWith(`${link.href}/`);
        const Icon = link.icon;
        return (
          <LocaleLink
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all",
              active
                ? "bg-[#20212b] text-[#f4c98d] shadow-sm dark:bg-[#f0c992] dark:text-[#20212b]"
                : "text-foreground/75 hover:bg-white/80 hover:text-foreground dark:text-muted-foreground dark:hover:bg-white/10 dark:hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {t(link.labelKey)}
          </LocaleLink>
        );
      })}
    </nav>
  );
}
