"use client";

import { ArrowRight, Bookmark, Mail, PenSquare, Trophy } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";

const LINKS = [
  { icon: Bookmark, title: "stayBookmarksTitle", description: "stayBookmarksDesc", href: "/bookmarks" },
  { icon: Trophy, title: "stayLeaderboardTitle", description: "stayLeaderboardDesc", href: "/leaderboard" },
  { icon: PenSquare, title: "stayWriteTitle", description: "stayWriteDesc", href: "/dashboard/create" },
  { icon: Mail, title: "stayNewsletterTitle", description: "stayNewsletterDesc", href: "/#newsletter" },
];

export function StayEngagedStrip() {
  const { t } = useDictionary();

  return (
    <section id="stay-engaged" aria-labelledby="stay-engaged-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] pb-9 pt-5 md:pb-14">
      <div className="rounded-[1.5rem] border bg-card p-4 shadow-[var(--v2-shadow-sm)] sm:p-6">
        <h2 id="stay-engaged-title" className="mb-3 font-display text-2xl font-semibold tracking-tight sm:mb-4 sm:text-3xl">
          {t("home.stayEyebrow")}
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {LINKS.map(({ icon: Icon, title, description, href }) => (
            <li key={href} className="min-w-0">
              <LocaleLink href={href} className="group flex h-full min-h-[4.5rem] items-start gap-2.5 rounded-xl border bg-background/70 p-3 transition-colors hover:border-primary/40 hover:bg-muted/50">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold group-hover:text-primary">{t(`home.${title}`)}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{t(`home.${description}`)}</span>
                </span>
                <ArrowRight aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-muted-foreground" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
