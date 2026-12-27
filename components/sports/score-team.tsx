"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { cricketTeamArtwork } from "@/lib/sports/team-artwork";
import type { SportTeam } from "@/lib/sports/types";

export function ScoreTeam({ team, score, large = false }: {
  team: SportTeam;
  score: string;
  large?: boolean;
}) {
  const logo = cricketTeamArtwork(team)?.src;
  const [failedLogo, setFailedLogo] = useState<string>();
  const scoreParts = score.match(/^([^(&]+)\s*\(([^)]+)\)$/);

  return (
    <div className={cn("flex min-w-0 items-center", large ? "flex-col gap-1.5 text-center" : "gap-1.5")}>
      <div className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full border font-bold",
        large ? "size-10 border-blue-200 bg-white/80 text-sm dark:border-blue-400/20 dark:bg-white/10 sm:size-12 sm:text-base" : "size-5 border-border bg-muted text-[8px] text-foreground"
      )}>
        {logo && logo !== failedLogo ? (
          <Image src={logo} alt="" fill sizes={large ? "(max-width: 640px) 40px, 48px" : "20px"} className={cn("object-contain", large ? "p-1" : "p-0.5")} onError={() => setFailedLogo(logo)} unoptimized />
        ) : team.shortName.slice(0, 4)}
      </div>
      <div className={cn("min-w-0", !large && "flex flex-1 items-center justify-between gap-2")}>
        <p className={cn("font-semibold", large ? "text-xs sm:text-sm" : "text-[11px] leading-tight text-foreground")}>
          {large ? team.name : team.shortName}
        </p>
        <div className={cn("min-w-0", large ? "mt-1" : "flex flex-wrap items-baseline justify-end gap-x-1 text-right")}>
          <p className={cn(
            "font-display font-bold leading-tight tabular-nums",
            large ? "text-lg sm:text-2xl" : "text-xs text-foreground"
          )}>
            {scoreParts?.[1].trim() ?? score}
          </p>
          {scoreParts && <p className={cn("text-[10px] leading-tight tabular-nums", large ? "text-slate-600 dark:text-blue-200" : "text-muted-foreground")}>{scoreParts[2]}</p>}
        </div>
      </div>
    </div>
  );
}
