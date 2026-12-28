import type { Metadata } from "next";
import { ArrowRight, BookOpen, Calculator, CalendarDays, ClipboardList, Gamepad2, Layers3, Newspaper, Radio, Target } from "lucide-react";
import { MatchesSection } from "@/components/sports/matches-section";
import { CricketNewsCard } from "@/components/sports/cricket-news-card";
import { SportsBlogSection } from "@/components/sports/sports-blog-section";
import { SeriesCarousel } from "@/components/sports/series-carousel";
import { ScheduleBlock } from "@/components/sports/schedule-block";
import { SportsSectionHeader } from "@/components/sports/sports-section-header";
import Link from "next/link";
import { BandAd } from "@/components/ads/band-ad";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { EditorialPush } from "@/components/notifications/editorial-push";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getBlogsByCategoryHybrid } from "@/lib/data/blog-db";
import { getSportsHubDataCached } from "@/lib/sports/data";
import { cricketCalendarDay, getSportsCalendar } from "@/lib/sports/calendar";
import { hubBreadcrumbJsonLd, hubCollectionJsonLd } from "@/lib/seo/hub-seo";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

const cricketReading = [
  { href: "/guides/cricket/how-to-read-a-cricket-match-preview", en: "Match previews", hi: "मैच प्रीव्यू पढ़ें", icon: Target },
  { href: "/guides/cricket/how-to-read-a-cricket-scorecard", en: "Scorecard guide", hi: "स्कोरकार्ड समझें", icon: ClipboardList },
  { href: "/category/sports", en: "Sports stories", hi: "खेल की खबरें", icon: Newspaper },
  { href: "/guides/cricket", en: "Cricket guides", hi: "क्रिकेट गाइड", icon: BookOpen },
] as const;

const sportsMetadata = {
  path: "/sports",
  titleEn: "Live Cricket Scores, Fixtures & Results",
  titleHi: "लाइव क्रिकेट स्कोर, शेड्यूल और नतीजे",
  descriptionEn: "Follow live cricket scores, upcoming fixtures in IST and recent results. Explore cricket squads, player profiles and news on ContentVerse India.",
  descriptionHi: "लाइव क्रिकेट स्कोर, भारतीय समय में आगामी मैच, नतीजे, टीम और खिलाड़ी देखें।",
  bilingualIndex: false,
  image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1600&q=80&auto=format&fit=crop",
};

export function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata(sportsMetadata);
}

export default async function SportsHubPage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const { path, titleEn: name, descriptionEn: description } = sportsMetadata;
  const [hub, blogs, calendar] = await Promise.all([
    getSportsHubDataCached(),
    getBlogsByCategoryHybrid("sports"),
    getSportsCalendar(),
  ]);
  const next = calendar.upcoming[0];
  const latestSeries = calendar.series[0];
  const cricketLinks = [
    {
      href: "/sports/series",
      title: t(dict, "hubs.sportsNavSeries"),
      detail: latestSeries?.name ?? "Browse cricket series and tournaments",
      icon: Layers3,
    },
    {
      href: "/sports/schedule",
      title: t(dict, "hubs.sportsNavSchedule"),
      detail: next
        ? `${next.team1.shortName} vs ${next.team2.shortName} · ${cricketCalendarDay(next.startDate)}`
        : "Browse fixtures and results",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-8">
      <HubJsonLd blocks={[hubCollectionJsonLd({ name, description, path }), hubBreadcrumbJsonLd(name, path)]} />
      <section aria-labelledby="cricket-intro" className="overflow-hidden rounded-2xl border border-blue-200 bg-blue-100 text-slate-900 shadow-sm dark:border-blue-400/20 dark:bg-[#192943] dark:text-blue-50">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-3 sm:px-4 sm:py-3.5">
          <div className="min-w-0 flex-1 basis-64">
            <h2 id="cricket-intro" className="font-display text-base font-extrabold leading-tight tracking-tight sm:text-xl">
              {t(dict, "hubs.sportsEditorialTitle")}
            </h2>
            <p className="mt-0.5 text-xs leading-tight text-slate-700 dark:text-blue-100">{t(dict, "hubs.sportsEditorialBody")}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <a href="#cricket-matches" className="group inline-flex min-h-8 items-center gap-1.5 rounded-md bg-[#315487] px-2 text-xs font-semibold text-white transition-colors hover:bg-[#284673] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-200">
              {locale === "hi" ? "लाइव स्कोर देखें" : "View live scores"}
              <ArrowRight className="size-3 shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />
            </a>
            <LocaleLink href="/sports/schedule" className="group inline-flex min-h-8 items-center gap-1.5 rounded-md border border-blue-300 bg-white/45 px-2 text-xs font-semibold transition-colors hover:bg-white/80 dark:border-blue-400/30 dark:bg-white/5 dark:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-200">
              {t(dict, "hubs.sportsNavSchedule")}
              <ArrowRight className="size-3 shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />
            </LocaleLink>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-px border-t border-blue-200 bg-white/40 dark:border-blue-400/20 dark:bg-white/5 sm:grid-cols-4">
          {cricketReading.map(({ href, en, hi, icon: Icon }) => (
            <li key={href} className="min-w-0">
              <LocaleLink href={href} className="group flex h-full min-h-9 items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium leading-tight transition-colors hover:bg-white/70 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300">
                <Icon className="size-3 shrink-0 text-blue-700 dark:text-blue-200" aria-hidden="true" />
                <span className="min-w-0 flex-1">{locale === "hi" ? hi : en}</span>
                <ArrowRight className="size-3 shrink-0 text-blue-700 dark:text-blue-200 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      </section>

      <EditorialPush mode="sports" />

      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.12)] via-[#faf7f1] to-card p-4 shadow-sm sm:p-5 dark:border-white/10 dark:via-card">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#20212b] text-[#f4c98d] dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
              <Calculator className="size-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold sm:text-base">Cricket Tools &amp; Daily Quiz</p>
              <p className="text-xs text-muted-foreground">Calculate tournament Net Run Rate (NRR) or test your cricket knowledge.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link href="/tools/lifestyle/cricket-nrr-calculator" className="inline-flex items-center gap-1.5 rounded-full border border-[#ece4d8] bg-card px-3.5 py-2 text-foreground transition hover:border-[#d8b98e] dark:border-white/10">
              <Calculator className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              Net Run Rate (NRR) Calculator
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/gameverse" className="inline-flex items-center gap-1.5 rounded-full bg-[#20212b] px-3.5 py-2 text-white transition hover:bg-[#343542] dark:bg-[#f0c992] dark:text-[#20212b]">
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              Cricket &amp; India Quiz
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <section id="cricket-matches" className="scroll-mt-[calc(var(--site-header-offset)+1rem)] rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10">
        <SportsSectionHeader
          eyebrow={t(dict, "hubs.sportsMatches")}
          title={t(dict, "hubs.sportsLiveFixtures")}
          icon={Radio}
        />
        <MatchesSection
          initialLive={hub.live}
          initialUpcoming={hub.upcoming}
          initialRecent={hub.recent}
        />
      </section>

      {(hub.live.length + hub.upcoming.length + hub.recent.length > 0) && (
        <BandAd slotKey="horizontal" placement="sports-after-scorecards" />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {cricketLinks.map(({ href, title, detail, icon: Icon }) => (
          <LocaleLink
            key={href}
            href={href}
            className="group flex items-center gap-3 rounded-2xl border border-[#e5d9c7] bg-card p-4 transition hover:border-blue-700/50 hover:bg-blue-700/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-white/10"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-700/10 text-blue-800 dark:text-blue-300">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display font-bold">{title}</span>
              <span className="block truncate text-xs text-muted-foreground">{detail}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
          </LocaleLink>
        ))}
      </div>

      {hub.series.length > 0 && <SeriesCarousel series={hub.series} />}

      {hub.schedule.length > 0 && <ScheduleBlock schedule={hub.schedule} />}

      {hub.news.length > 0 && (
        <section id="cricket-news" className="scroll-mt-[calc(var(--site-header-offset)+1rem)] rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10">
          <SportsSectionHeader
            eyebrow={t(dict, "hubs.sportsCricketNews")}
            title={t(dict, "hubs.sportsLatestHeadlines")}
            icon={Newspaper}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hub.news.map((item) => <CricketNewsCard key={item.id} item={item} />)}
          </div>
          <Link href="/sports/news" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            All cricket news <ArrowRight aria-hidden className="size-4" />
          </Link>
        </section>
      )}

      {hub.news.length >= 3 && <BandAd slotKey="inArticle" placement="sports-after-cricket-news" />}

      <SportsBlogSection blogs={blogs.slice(0, 6)} />
      {blogs.length > 0 && <BandAd slotKey="hub" placement="sports-after-editorial" />}

      <RelatedHubs current="sports" contained />
    </div>
  );
}
