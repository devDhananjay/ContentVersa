import type { Metadata } from "next";
import { BandAd } from "@/components/ads/band-ad";
import { CalendarDays } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { CalendarFilterBar } from "@/components/sports/calendar-filter-bar";
import { CalendarMatchRow } from "@/components/sports/calendar-match-row";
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
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import type { SportMatch } from "@/lib/sports/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<CalendarParams> }): Promise<Metadata> {
  const params = await searchParams;
  return buildLocaleHubMetadata({
    path: "/sports/schedule",
    titleEn: "Cricket Schedule in IST & Match Results",
    titleHi: "क्रिकेट शेड्यूल",
    descriptionEn: "See upcoming cricket fixtures in IST, live matches and recent results.",
    descriptionHi: "आगामी क्रिकेट मैचों का भारतीय समय, लाइव मैच और हाल के नतीजे देखें।",
    noIndex: ["team", "format", "status", "series", "from", "to"].some((key) => Boolean(params[key])),
    bilingualIndex: false,
  });
}

function ScheduleMatches({ title, matches }: { title: string; matches: SportMatch[] }) {
  if (!matches.length) return null;
  const days = new Map<string, SportMatch[]>();
  for (const match of matches) {
    const date = cricketCalendarDay(match.startDate);
    const fixtures = days.get(date) ?? [];
    fixtures.push(match);
    days.set(date, fixtures);
  }
  return (
    <section className="space-y-4">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {[...days].map(([date, fixtures]) => (
        <div key={date} className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground">{date}</h3>
          <ul className="space-y-2">
            {fixtures.map((match) => (
              <li key={cricketMatchHref(match)}>
                <CalendarMatchRow match={match} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default async function CricketSchedulePage({ searchParams }: {
  searchParams: Promise<CalendarParams>;
}) {
  const [calendar, params] = await Promise.all([getSportsCalendar(), searchParams]);
  const options = calendarFilterOptions(calendar);
  const filters = readCalendarFilters(params, options, "schedule");
  const hasFilters = Object.values(filters).some(Boolean);
  const selected = calendar.series.find((series) => series.key === filters.series);
  const { live, upcoming, recent } = filterCalendarMatches(selected ?? calendar, filters);
  const matchCount = live.length + upcoming.length + recent.length;

  return (
    <section id="cricket-schedule" className="rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 sm:p-6 dark:border-white/10">
      <SportsSectionHeader title="Cricket Schedule" icon={CalendarDays} />
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">Fixtures are grouped by match date in Indian Standard Time (IST). Use the team and format filters to find a fixture, or open a match to see the latest scorecard.</p>
      <CalendarFilterBar key={JSON.stringify(filters)} filters={filters} options={options} view="schedule" />
      {selected && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2.5 text-sm">
          <span className="font-semibold">{selected.name}</span>
          <LocaleLink
            href={{ pathname: "/sports/schedule", query: calendarFilterQuery({ ...filters, series: "" }) }}
            className="font-medium underline underline-offset-4"
          >
            All series
          </LocaleLink>
        </div>
      )}
      {hasFilters && matchCount > 0 && <p className="mb-3 text-xs text-muted-foreground">{matchCount} {matchCount === 1 ? "match" : "matches"}</p>}
      <div className="space-y-7">
        <ScheduleMatches title="Live now" matches={live} />
        <ScheduleMatches title="Upcoming fixtures" matches={upcoming} />
        {!hasFilters && !upcoming.length && <p className="text-sm text-muted-foreground">No upcoming fixtures are available.</p>}
        {hasFilters && !matchCount && <p className="text-sm text-muted-foreground">No matches fit these filters.</p>}
        <ScheduleMatches title="Recent results" matches={hasFilters ? recent : recent.slice(0, 12)} />
      </div>
      {matchCount >= 4 && <BandAd slotKey="horizontal" placement="sports-schedule-footer" />}
    </section>
  );
}
