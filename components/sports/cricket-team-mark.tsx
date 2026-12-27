import Image from "next/image";
import { Globe2, Shield } from "lucide-react";
import { cricketTeamArtwork } from "@/lib/sports/team-artwork";
import { cn } from "@/lib/utils";

export function CricketTeamMark({ name, className }: { name?: string; className?: string }) {
  const artwork = name ? cricketTeamArtwork({ name }) : undefined;
  const Icon = name ? Shield : Globe2;

  return (
    <span
      aria-hidden
      className={cn("relative grid h-6 w-8 shrink-0 place-items-center overflow-hidden rounded-md border border-border/70 bg-muted", className)}
    >
      {artwork ? (
        <Image src={artwork.src} alt="" fill sizes="32px" unoptimized className="object-contain" />
      ) : (
        <Icon className="size-3.5 text-muted-foreground" />
      )}
    </span>
  );
}
