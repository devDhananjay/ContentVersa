import type { Metadata } from "next";
import { BandAd } from "@/components/ads/band-ad";
import { ArrowRight, Layers3 } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { CalendarFilterBar } from "@/components/sports/calendar-filter-bar";
import { SportsSectionHeader } from "@/components/sports/sports-section-header";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { cricketCalendarDay, getSportsCalendar } from "@/lib/sports/calendar";
import {
  calendarFilterOptions,
  calendarFilterQuery,
  filterCalendarMatches,
  readCalendarFilters,
  type CalendarParams,
} from "@/lib/sports/calendar-filters";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<CalendarParams> }): Promise<Metadata> {
  const params = await searchParams;
  return buildLocaleHubMetadata({
    path: "/sports/series",
    titleEn: "Cricket Series & Tournaments",
    titleHi: "क्रिकेट सीरीज़",
    descriptionEn: "Browse cricket series and tournaments, with upcoming fixtures and recent results.",
    descriptionHi: "क्रिकेट सीरीज़, आगामी मैच और हाल के नतीजे देखें।",
    noIndex: ["q", "team", "format", "status"].some((key) => Boolean(params[key])),
    bilingualIndex: false,
  });
}

export default async function CricketSeriesPage({ searchParams }: { searchParams: Promise<CalendarParams> }) {
  const [calendar, params] = await Promise.all([getSportsCalendar(), searchParams]);
  const options = calendarFilterOptions(calendar);
  const filters = readCalendarFilters(params, options, "series");
  const hasFilters = Object.values(filters).some(Boolean);
  const query = filters.q.toLowerCase();
  const series = calendar.series
    .filter(({ name }) => name.toLowerCase().includes(query))
    .map((entry) => ({ ...entry, ...filterCalendarMatches(entry, filters) }))
    .filter(({ live, upcoming, recent }) => live.length || upcoming.length || recent.length);

  return (
    <section className="rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 sm:p-6 dark:border-white/10">
      <SportsSectionHeader title="Cricket Series" icon={Layers3} />
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">Explore international and domestic cricket tournaments. Open a series to see its live matches, upcoming fixtures and recent results together.</p>
      <CalendarFilterBar key={JSON.stringify(filters)} filters={filters} options={options} view="series" />
      {hasFilters && series.length > 0 && <p className="mb-3 text-xs text-muted-foreground">Showing {series.length} series</p>}
      {series.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {series.map(({ key, name, live, upcoming, recent }) => {
            const next = upcoming[0];
            const latest = recent[0];
            const label = live.length ? "Live" : next ? "Upcoming" : "Recent results";
            const date = next ?? latest;
            return (
              <li key={key}>
                <LocaleLink
                  href={{
                    pathname: "/sports/schedule",
                    query: calendarFilterQuery({
                      series: key, team: filters.team, format: filters.format, status: filters.status,
                    }),
                  }}
                  className="group flex h-full items-start gap-3 rounded-2xl border border-border bg-background p-4 transition hover:border-blue-700/40 hover:bg-blue-700/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <span className="inline-block rounded-full bg-blue-700/10 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:text-blue-300">{label}</span>
                    <h3 className="font-display font-bold leading-snug">{name}</h3>
                    {date && (
                      <p className="text-xs text-muted-foreground">
                        {next ? "Next match " : "Last match "}
                        <time dateTime={date.startDate}>{cricketCalendarDay(date.startDate)}</time>
                      </p>
                    )}
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                </LocaleLink>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          {hasFilters ? "No series match these filters." : "No cricket series are available right now."}
        </p>
      )}
      {series.length >= 3 && <BandAd slotKey="horizontal" placement="sports-series-footer" />}
    </section>
  );
}
