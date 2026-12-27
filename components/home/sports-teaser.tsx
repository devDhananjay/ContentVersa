import { ArrowRight, Trophy } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { MatchesSection } from "@/components/sports/matches-section";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import type { SportMatch, SportsTeaserData } from "@/lib/sports/types";
import { RotatingCricketNews } from "./rotating-cricket-news";

export async function SportsTeaser({ data }: { data: SportsTeaserData & { recent: SportMatch[] } }) {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <section aria-labelledby="home-sports-title" className="container py-8 sm:py-10">
      <div className="overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card text-foreground shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eadfce] bg-gradient-to-r from-[hsl(var(--saffron)/0.16)] via-[#faf7f1] to-card px-5 py-5 sm:px-7 sm:py-6 dark:border-white/10 dark:via-card">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
              <Trophy className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
                <span className="cricket-tricolor-dot size-1.5 shrink-0 rounded-full" aria-hidden />
                <span>{locale === "hi" ? "लाइव स्कोर और अपडेट्स" : "Live scores & updates"}</span>
              </p>
              <h2 id="home-sports-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                <span className="text-foreground">
                  {t(dict, "home.sportsTitle")} <span className="text-[#94601f] dark:text-[#f0c992]">{t(dict, "home.sportsTitleAccent")}</span>
                </span>
              </h2>
            </div>
          </div>
          <LocaleLink
            href="/sports"
            className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-[#20212b] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#343542] sm:px-5 sm:text-sm dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]"
          >
            {t(dict, "home.sportsCta")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </LocaleLink>
        </div>
        <div className="min-w-0 space-y-6 p-4 sm:p-6">
          <MatchesSection initialLive={data.live} initialUpcoming={data.upcoming} initialRecent={data.recent} previewLimit={4} showIpl />
          <RotatingCricketNews initialItems={data.news} />
        </div>
      </div>
    </section>
  );
}
