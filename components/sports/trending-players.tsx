import Link from "next/link";
import type { TrendingPlayer } from "@/lib/sports/types";
import { playerFaceImageUrl } from "@/lib/sports/transformers";
import { TrendingUp } from "lucide-react";
import { PlayerAvatar } from "./player-avatar";

interface TrendingPlayersProps {
  players: TrendingPlayer[];
}

export function TrendingPlayers({ players }: TrendingPlayersProps) {
  if (!players.length) return null;

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-neon-purple" />
        <h3 className="font-display font-bold">Trending Players</h3>
      </div>
      <ul className="space-y-2">
        {players.map((p) => (
          <li key={p.id}>
            <Link
              href={`/sports/player/${p.id}`}
              className="flex items-center gap-2.5 rounded-lg p-1.5 -mx-1.5 hover:bg-accent/50 transition-colors"
            >
              <PlayerAvatar name={p.name} imageUrl={p.imageUrl ?? playerFaceImageUrl(p.faceImageId)} sizes="36px" className="size-9 rounded-lg text-xs" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{p.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">
                {p.teamName}
              </p>
            </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
