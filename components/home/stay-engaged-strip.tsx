"use client";

import Link from "next/link";
import { Bookmark, Mail, PenSquare, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/components/i18n/use-dictionary";

/** Light engagement row — bookmarks, leaderboard, write, newsletter. */
export function StayEngagedStrip() {
  const { t } = useDictionary();

  const cards = [
    {
      icon: Bookmark,
      title: t("home.stayBookmarksTitle"),
      desc: t("home.stayBookmarksDesc"),
      href: "/dashboard/bookmarks",
    },
    {
      icon: Trophy,
      title: t("home.stayLeaderboardTitle"),
      desc: t("home.stayLeaderboardDesc"),
      href: "/leaderboard",
    },
    {
      icon: PenSquare,
      title: t("home.stayWriteTitle"),
      desc: t("home.stayWriteDesc"),
      href: "/dashboard/create",
    },
    {
      icon: Mail,
      title: t("home.stayNewsletterTitle"),
      desc: t("home.stayNewsletterDesc"),
      href: "/#newsletter",
    },
  ] as const;

  return (
    <section
      id="stay-engaged"
      className="scroll-mt-[calc(var(--site-header-offset)+1rem)] border-y border-border/60 bg-muted/30 [content-visibility:auto] [contain-intrinsic-size:auto_340px]"
    >
      <div className="container py-10 md:py-12">
        <div className="mb-6">
          <p className="v2-eyebrow">{t("home.stayEyebrow")}</p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight md:text-3xl">
            {t("home.stayTitle")}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            {t("home.stayDesc")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.href} href={card.href} className="block h-full">
                <div className="v2-raised v2-lift flex h-full flex-col p-5">
                  <span className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="font-semibold">{card.title}</p>
                  <p className={cn("mt-1 text-xs leading-relaxed text-muted-foreground")}>
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
