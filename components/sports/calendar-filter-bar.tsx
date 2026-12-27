"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { FilterButton } from "@/components/ui/filter-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CricketTeamMark } from "./cricket-team-mark";
import {
  CALENDAR_STATUSES,
  calendarFilterQuery,
  type calendarFilterOptions,
  type CalendarFilters,
} from "@/lib/sports/calendar-filters";

const EMPTY_FILTERS: CalendarFilters = { team: "", format: "", status: "", series: "", q: "", from: "", to: "" };
const ALL = "all-options";

type Option = { value: string; label: string };

function FilterSelect({ label, value, all, options, onChange, team = false }: {
  label: string;
  value: string;
  all: string;
  options: ReadonlyArray<Option>;
  onChange: (value: string) => void;
  team?: boolean;
}) {
  const id = useId();
  const selected = options.find((option) => option.value === value);

  return (
    <div className="min-w-0 space-y-1.5">
      <label id={`${id}-label`} htmlFor={id} className="block text-xs font-semibold">{label}</label>
      <Select value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)}>
        <SelectTrigger id={id} aria-labelledby={`${id}-label ${id}-value`}>
          <SelectValue>
            <span className="flex items-center gap-2">
              {team && <CricketTeamMark name={selected?.label} />}
              <span id={`${id}-value`} className="truncate">{selected?.label ?? all}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start" className="max-h-[min(20rem,var(--radix-select-content-available-height))] max-w-[calc(100vw-1rem)]">
          <SelectItem value={ALL} leading={team ? <CricketTeamMark /> : undefined}>{all}</SelectItem>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value} leading={team ? <CricketTeamMark name={label} /> : undefined}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function CalendarFilterBar({ filters, options, view }: {
  filters: CalendarFilters;
  options: ReturnType<typeof calendarFilterOptions>;
  view: "series" | "schedule";
}) {
  const [draft, setDraft] = useState(filters);
  const [pending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const activeCount = Object.values(filters).filter(Boolean).length;

  function navigate(next: CalendarFilters) {
    const query = new URLSearchParams(calendarFilterQuery(next)).toString();
    startTransition(() => router.push(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(draft);
  }

  function reset() {
    setDraft(EMPTY_FILTERS);
    navigate(EMPTY_FILTERS);
  }

  return (
    <form onSubmit={apply} aria-label="Cricket filters" aria-busy={pending} className="mb-5 overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/30 px-3.5 py-3 sm:px-4">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
          Filters
        </span>
        {activeCount > 0 && <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold tabular-nums text-primary">{activeCount} active</span>}
      </div>
      <div className="p-3.5 sm:p-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {view === "series" ? (
            <label className="col-span-2 min-w-0 space-y-1.5 lg:col-span-1">
              <span className="block text-xs font-semibold">Search series</span>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" type="search" value={draft.q} maxLength={100} onChange={(e) => setDraft({ ...draft, q: e.target.value })} placeholder="Search by name" />
              </div>
            </label>
          ) : (
            <FilterSelect label="Series" value={draft.series} all="All series" options={options.series} onChange={(series) => setDraft({ ...draft, series })} />
          )}
          <FilterSelect label="Team" value={draft.team} all="All teams" options={options.teams} onChange={(team) => setDraft({ ...draft, team })} team />
          <FilterSelect label="Format" value={draft.format} all="All formats" options={options.formats.map((value) => ({ value, label: value }))} onChange={(format) => setDraft({ ...draft, format })} />
          <FilterSelect label="Status" value={draft.status} all="All statuses" options={CALENDAR_STATUSES} onChange={(status) => setDraft({
            ...draft, status: CALENDAR_STATUSES.find(({ value }) => value === status)?.value ?? "",
          })} />
          {view === "schedule" && (
            <>
              <label className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
                <span className="block text-xs font-semibold">From date (IST)</span>
                <Input className="px-2 text-xs sm:px-3 sm:text-sm" type="date" value={draft.from} max={draft.to || undefined} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
              </label>
              <label className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
                <span className="block text-xs font-semibold">To date (IST)</span>
                <Input className="px-2 text-xs sm:px-3 sm:text-sm" type="date" value={draft.to} min={draft.from || undefined} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
              </label>
            </>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-3.5">
          <FilterButton size="sm" loading={pending}>{pending ? "Applying…" : "Apply filters"}</FilterButton>
          {(Object.values(draft).some(Boolean) || activeCount > 0) && (
            <FilterButton action="clear" size="sm" onClick={reset} disabled={pending}>Clear filters</FilterButton>
          )}
        </div>
      </div>
    </form>
  );
}
