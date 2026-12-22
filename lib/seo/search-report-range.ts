import "server-only";
import { searchConsoleToday, type SearchRange } from "@/lib/analytics/search-console";

const DAY_MS = 86_400_000;
export const SEARCH_REPORT_PATH = "/admin/seo";
export const SEARCH_PRESETS = [
  { id: "today", label: "Today", days: 1 },
  { id: "7", label: "Last 7 days", days: 7 },
  { id: "15", label: "Last 15 days", days: 15 },
  { id: "30", label: "Last 30 days", days: 30 },
] as const;

export function isSearchReportRange({ startDate, endDate }: SearchRange, today = searchConsoleToday()) {
  function validDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }
  return validDate(startDate) && validDate(endDate) &&
    startDate <= endDate && endDate <= today &&
    new Date(endDate).getTime() - new Date(startDate).getTime() < 366 * DAY_MS;
}

export function parseSearchReportRange(params: Record<string, string | string[] | undefined>) {
  const today = searchConsoleToday();
  const preset = SEARCH_PRESETS.find(({ id }) => id === params.range) ?? SEARCH_PRESETS[0];
  const custom = params.from !== undefined || params.to !== undefined;
  const startDate = custom
    ? typeof params.from === "string" ? params.from : ""
    : new Date(new Date(today).getTime() - (preset.days - 1) * DAY_MS).toISOString().slice(0, 10);
  const endDate = custom ? typeof params.to === "string" ? params.to : "" : today;
  const period = { startDate, endDate };
  return {
    period,
    valid: isSearchReportRange(period, today),
    selected: custom ? "custom" : preset.id,
    today,
  };
}
