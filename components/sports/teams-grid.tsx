import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Shield } from "lucide-react";
import { cricketTeamArtwork } from "@/lib/sports/team-artwork";
import type { TeamSummary } from "@/lib/sports/types";

interface TeamsGridProps {
  teams: TeamSummary[];
}

export function TeamsGrid({ teams }: TeamsGridProps) {
  if (!teams.length) {
    return (
      <p className="rounded-2xl border border-[#e5d9c7] bg-card py-10 text-center text-muted-foreground dark:border-white/10">
        No teams available.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {teams.map((team) => {
        const img = cricketTeamArtwork(team)?.src;
        return (
          <Link
            key={team.id}
            href={`/sports/team/${team.id}`}
            className="group flex flex-col items-center rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_10px_24px_-14px_rgba(112,76,32,0.4)] dark:border-white/10 dark:from-[#22232b] dark:to-card dark:hover:border-[#d8b98e]/50"
          >
            <div className="relative mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] transition-colors group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]">
              {img ? (
                <Image
                  src={img}
                  alt={team.shortName}
                  fill
                  sizes="56px"
                  className="object-contain p-1"
                  unoptimized
                />
              ) : (
                <div className="flex flex-col items-center justify-center font-display text-xs font-extrabold tracking-wider">
                  <Shield className="mb-0.5 size-4" aria-hidden="true" />
                  {team.shortName}
                </div>
              )}
            </div>
            <p className="text-center font-display text-sm font-bold text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">
              {team.name}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              {team.shortName}
              <ArrowRight className="size-3 opacity-70 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </p>
          </Link>
        );
      })}
    </div>
  );
}
