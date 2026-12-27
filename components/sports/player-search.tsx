"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Search, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { playerFaceImageUrl } from "@/lib/sports/transformers";
import type { PlayerSearchResult, TeamSummary } from "@/lib/sports/types";
import { PlayerAvatar } from "./player-avatar";
import { CricketTeamMark } from "./cricket-team-mark";

const ALL_TEAMS = "all-teams";

interface PlayerSearchProps {
  autoFocus?: boolean;
  initialQuery?: string;
  initialPlayers?: PlayerSearchResult[];
  featuredPlayers?: PlayerSearchResult[];
  discoveryBasis?: "visits" | "squads";
  initialTeamId?: number;
  teams?: Pick<TeamSummary, "id" | "name">[];
}

export function PlayerSearch({
  autoFocus,
  initialQuery = "",
  initialPlayers = [],
  featuredPlayers = initialPlayers,
  discoveryBasis,
  initialTeamId,
  teams = [],
}: PlayerSearchProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [teamId, setTeamId] = React.useState(initialTeamId);
  const teamLabelId = React.useId();
  const teamValueId = React.useId();
  const selectedTeam = teams.find(({ id }) => id === teamId);
  const q = query.trim().length >= 2 ? query.trim() : "";
  const initialQ = initialQuery.trim().length >= 2 ? initialQuery.trim() : "";
  const hasFilter = Boolean(q || teamId);
  const initialKey = JSON.stringify([initialQ, initialTeamId]);
  const searchKey = JSON.stringify([q, teamId]);
  const [response, setResponse] = React.useState<{
    key: string;
    players?: PlayerSearchResult[];
  } | null>(null);

  React.useEffect(() => {
    if (!hasFilter || searchKey === initialKey) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q });
        if (teamId !== undefined) params.set("team", String(teamId));
        const res = await fetch(`/api/sports/players/search?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error("Player search failed");
        const json = await res.json();
        if (!controller.signal.aborted) setResponse({ key: searchKey, players: json.data ?? [] });
      } catch {
        if (!controller.signal.aborted) setResponse({ key: searchKey });
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [hasFilter, initialKey, q, searchKey, teamId]);

  const currentResponse = response?.key === searchKey ? response : null;
  const initial = searchKey === initialKey;
  const loading = hasFilter && !initial && currentResponse === null;
  const failed = hasFilter && !initial && currentResponse !== null && !currentResponse.players;
  const displayedPlayers = !hasFilter ? featuredPlayers : initial ? initialPlayers : currentResponse?.players ?? [];

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94601f] dark:text-[#e8bf87]" />
        <Input
          value={query}
          aria-label="Search cricket players"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search players by name or team (e.g. Kohli, Bumrah, India)..."
          className="h-12 rounded-2xl border-[#e5d9c7] pl-10 dark:border-white/10"
          autoFocus={autoFocus}
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {teams.length > 0 && (
        <div className="w-full space-y-1.5 sm:max-w-64">
          <span id={teamLabelId} className="text-sm font-medium">Team</span>
          <Select
            value={teamId === undefined ? ALL_TEAMS : String(teamId)}
            onValueChange={(value) => setTeamId(value === ALL_TEAMS ? undefined : Number(value))}
          >
            <SelectTrigger
              aria-labelledby={`${teamLabelId} ${teamValueId}`}
              className="h-11 border-[#e5d9c7] bg-card focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-white/10"
            >
              <SelectValue>
                <span className="flex min-w-0 items-center gap-2.5">
                  <CricketTeamMark name={selectedTeam?.name} />
                  <span id={teamValueId} className="truncate">{selectedTeam?.name ?? "All teams"}</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start" className="max-h-[min(22rem,var(--radix-select-content-available-height))]">
              <SelectItem value={ALL_TEAMS} leading={<CricketTeamMark />}>All teams</SelectItem>
              {teams.map(({ id, name }) => (
                <SelectItem key={id} value={String(id)} leading={<CricketTeamMark name={name} />}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {hasFilter && !loading && displayedPlayers.length === 0 && (
        <p role="status" className="rounded-2xl border border-[#e5d9c7] bg-muted/20 py-6 text-center text-sm text-muted-foreground dark:border-white/10">
          {failed ? "Player search is temporarily unavailable." : "No players match your search."}
        </p>
      )}

      {displayedPlayers.length > 0 && (
        <div className="space-y-2">
          {!hasFilter && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1 pt-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold">
                <TrendingUp className="size-4 text-blue-700 dark:text-blue-300" aria-hidden />
                Trending Players
              </h2>
              <span className="text-xs text-muted-foreground">
                {discoveryBasis === "visits" ? "Most viewed this week" : "Recent international squads"}
              </span>
            </div>
          )}
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {displayedPlayers.map((p) => {
              const imageUrl = p.imageUrl ?? playerFaceImageUrl(p.faceImageId);
              return (
                <li key={p.id}>
                  <Link
                    href={`/sports/player/${p.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-3.5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] dark:border-white/10 dark:from-[#22232b] dark:to-card dark:hover:border-[#d8b98e]/50"
                  >
                    <PlayerAvatar name={p.name} imageUrl={imageUrl} sizes="48px" className="size-12 rounded-xl border text-sm text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">{p.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[p.teamName || "International", p.role].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground/70 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
