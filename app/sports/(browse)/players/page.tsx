import type { Metadata } from "next";
import { UserSearch } from "lucide-react";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PlayerSearch } from "@/components/sports/player-search";
import { SportsSectionHeader } from "@/components/sports/sports-section-header";
import { getPlayerDiscovery, getInternationalTeams, searchPlayers } from "@/lib/sports/data";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string; team?: string }> }): Promise<Metadata> {
  const params = await searchParams;
  return buildLocaleHubMetadata({
    path: "/sports/players",
    titleEn: "Cricket Player Directory & Career Stats",
    titleHi: "Find Player",
    descriptionEn: "Search cricket players and view profiles, career stats and more.",
    descriptionHi: "Search cricket players and view profiles, career stats and more.",
    noIndex: Boolean(params.q || params.team),
    bilingualIndex: false,
  });
}

export default async function PlayersSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; team?: string }>;
}) {
  const [{ q = "", team }, teams, discovery] = await Promise.all([
    searchParams, getInternationalTeams(), getPlayerDiscovery(),
  ]);
  const teamId = teams.find(({ id }) => String(id) === team)?.id;
  const initialPlayers = q.trim().length >= 2 || teamId !== undefined
    ? await searchPlayers(q, teamId)
    : [];

  return (
    <div className="rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10">
      <SportsSectionHeader
        eyebrow="Player directory"
        title="Find a Player"
        icon={UserSearch}
      />
      <p className="mb-5 text-sm text-muted-foreground">
        Search by name or filter by team to explore player profiles.
      </p>
      <PlayerSearch
        key={JSON.stringify([q, teamId])}
        autoFocus={teamId === undefined}
        initialQuery={q}
        initialTeamId={teamId}
        initialPlayers={initialPlayers}
        featuredPlayers={discovery.players}
        discoveryBasis={discovery.basis}
        teams={teams.map(({ id, name }) => ({ id, name }))}
      />
      <HubAdSense className="!px-0 mt-8" />
    </div>
  );
}
