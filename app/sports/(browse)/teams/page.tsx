import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { SportsSectionHeader } from "@/components/sports/sports-section-header";
import { TeamsGrid } from "@/components/sports/teams-grid";
import { getInternationalTeams } from "@/lib/sports/data";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata({
    path: "/sports/teams",
    titleEn: "International Cricket Teams & Squads",
    titleHi: "Cricket Teams",
    descriptionEn:
      "Browse international cricket teams, squads, schedules and results.",
    descriptionHi:
      "Browse international cricket teams, squads, schedules and results.",
    noIndex: false,
    bilingualIndex: false,
  });
}

export default async function TeamsPage() {
  const teams = await getInternationalTeams();

  return (
    <div className="rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10">
      <SportsSectionHeader
        eyebrow="Cricket squads"
        title="International Teams"
        icon={Shield}
      />
      <p className="mb-5 text-sm text-muted-foreground">
        Select a team to view squad, schedule and recent results.
      </p>
      <TeamsGrid teams={teams} />
      <HubAdSense className="!px-0 mt-8" />
    </div>
  );
}
