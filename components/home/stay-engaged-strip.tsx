"use client";

import { ArrowRight, Bookmark, Compass, Mail, PenSquare, Trophy } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import {
  PremiumSuggestionHeader,
  premiumArrow,
  premiumCard,
  premiumIcon,
  premiumPanel,
} from "@/components/blog/premium-suggestion-panel";

const LINKS = [
  { icon: Bookmark, title: "stayBookmarksTitle", description: "stayBookmarksDesc", href: "/bookmarks" },
  { icon: Trophy, title: "stayLeaderboardTitle", description: "stayLeaderboardDesc", href: "/leaderboard" },
  { icon: PenSquare, title: "stayWriteTitle", description: "stayWriteDesc", href: "/dashboard/create" },
  { icon: Mail, title: "stayNewsletterTitle", description: "stayNewsletterDesc", href: "/#newsletter" },
];

export function StayEngagedStrip() {
  const { t, locale } = useDictionary();

  return (
    <section id="stay-engaged" aria-labelledby="stay-engaged-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] pb-9 pt-5 md:pb-14">
      <div className={premiumPanel}>
        <PremiumSuggestionHeader
          title={t("home.stayEyebrow")}
          icon={Compass}
          hi={locale === "hi"}
          eyebrow={locale === "hi" ? "आगे बढ़ें" : "Stay connected"}
        />
        <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          {LINKS.map(({ icon: Icon, title, description, href }) => (
            <li key={href} className="min-w-0">
              <LocaleLink href={href} className={`${premiumCard} items-start`}>
                <span className={premiumIcon} aria-hidden="true">
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">{t(`home.${title}`)}</span>
                  <span className="mt-1 block text-xs font-normal leading-relaxed text-muted-foreground">{t(`home.${description}`)}</span>
                </span>
                <ArrowRight aria-hidden="true" className={`${premiumArrow} mt-1`} />
              </LocaleLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
