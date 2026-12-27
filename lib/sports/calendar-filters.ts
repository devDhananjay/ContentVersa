import type { getSportsCalendar } from "./calendar";
import type { SportMatch } from "./types";

export const CALENDAR_STATUSES = [
  { value: "live", label: "Live" },
  { value: "upcoming", label: "Upcoming" },
  { value: "recent", label: "Recent results" },
] as const;

type Status = (typeof CALENDAR_STATUSES)[number]["value"];
type Calendar = Awaited<ReturnType<typeof getSportsCalendar>>;
export type CalendarParams = Record<string, string | string[] | undefined>;
export type CalendarFilters = {
  team: string;
  format: string;
  status: Status | "";
  series: string;
  q: string;
  from: string;
  to: string;
};

const istDate = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata",
});

function teamKey(name: string) {
  return name.trim().toLowerCase();
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "";
}

export function calendarFilterOptions(calendar: Calendar) {
  const teams = new Map<string, string>();
  const formats = new Set<string>();
  for (const match of [...calendar.live, ...calendar.upcoming, ...calendar.recent]) {
    for (const { name } of [match.team1, match.team2]) {
      if (name.trim()) teams.set(teamKey(name), name);
    }
    if (match.format.trim()) formats.add(match.format.trim().toUpperCase());
  }
  return {
    teams: [...teams].sort(([, a], [, b]) => a.localeCompare(b))
      .map(([value, label]) => ({ value, label })),
    formats: [...formats].sort(),
    series: calendar.series.map(({ key, name }) => ({ value: key, label: name }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  };
}

export function readCalendarFilters(
  params: CalendarParams,
  options: ReturnType<typeof calendarFilterOptions>,
  view: "series" | "schedule",
): CalendarFilters {
  const read = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const team = teamKey(read("team"));
  const format = read("format").toUpperCase();
  const status = read("status");
  const series = view === "schedule" ? read("series") : "";
  return {
    team: options.teams.some(({ value }) => value === team) ? team : "",
    format: options.formats.includes(format) ? format : "",
    status: CALENDAR_STATUSES.find(({ value }) => value === status)?.value ?? "",
    series: options.series.some(({ value }) => value === series) ? series : "",
    q: view === "series" ? read("q").slice(0, 100) : "",
    from: view === "schedule" ? validDate(read("from")) : "",
    to: view === "schedule" ? validDate(read("to")) : "",
  };
}

export function calendarFilterQuery(filters: Partial<CalendarFilters>) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

export function filterCalendarMatches(
  matches: Pick<Calendar, Status>,
  { team, format, status, from, to }: CalendarFilters,
) {
  function matchesFilter(match: SportMatch) {
    if (team && ![match.team1.name, match.team2.name].some((name) => teamKey(name) === team)) return false;
    if (format && match.format.trim().toUpperCase() !== format) return false;
    if (!from && !to) return true;
    const day = istDate.format(new Date(match.startDate));
    return (!from || day >= from) && (!to || day <= to);
  }

  return {
    live: !status || status === "live" ? matches.live.filter(matchesFilter) : [],
    upcoming: !status || status === "upcoming" ? matches.upcoming.filter(matchesFilter) : [],
    recent: !status || status === "recent" ? matches.recent.filter(matchesFilter) : [],
  };
}
