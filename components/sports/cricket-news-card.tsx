import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Newspaper } from "lucide-react";
import type { CricketNewsItem } from "@/lib/sports/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SHOW_THIRD_PARTY_CREDITS } from "@/lib/site/third-party-credits";
import { publicSportsCredit, publicSportsImage } from "@/lib/sports/public-presentation";
import { CricketNewsTime } from "./cricket-news-time";

interface CricketNewsCardProps {
  item: CricketNewsItem;
  variant?: "default" | "compact";
  className?: string;
}

export function CricketNewsCard({ item, variant = "default", className }: CricketNewsCardProps) {
  const published = Date.parse(item.publishedAt);
  const dateLabel = !Number.isFinite(published)
    ? ""
    : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(published);
  const targetHref = `/sports/news/${Math.abs(item.id)}`;
  const image = publicSportsImage(item.imageUrl);

  if (variant === "compact") {
    return (
      <Link
        href={targetHref}
        prefetch={false}
        className={cn(
          "group flex w-[275px] shrink-0 snap-start gap-2.5 rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-2.5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] dark:border-white/10 dark:from-white/[0.05] dark:to-white/[0.02] dark:hover:border-[#d8b98e]/50",
          className
        )}
      >
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#faf0df] text-[#8c5a20] dark:bg-[#f0c992]/10 dark:text-[#efc995]">
              <Newspaper aria-hidden className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {item.storyType && (
            <Badge variant="outline" className="mb-1 border-[#efdfc6] bg-[#faf0df]/70 px-1.5 py-0 text-[9px] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]">
              {item.storyType}
            </Badge>
          )}
          <h3 className="line-clamp-3 text-xs font-bold leading-snug text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">
            {item.headline}
          </h3>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {item.addedAt ? <CricketNewsTime addedAt={item.addedAt} /> : dateLabel}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={targetHref}
      prefetch={false}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_12px_28px_-14px_rgba(112,76,32,0.38)] dark:border-white/10 dark:from-[#22232b] dark:to-card dark:hover:border-[#d8b98e]/50",
        className
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={item.headline}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[hsl(var(--saffron)/0.16)] via-[#faf7f1] to-[#f4ece0] text-[#8c5a20] dark:from-[#20212b] dark:via-[#262732] dark:to-card dark:text-[#efc995]">
            <Newspaper className="size-8 opacity-80" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">Cricket News</span>
          </div>
        )}
        {item.storyType && (
          <Badge className="absolute top-3 left-3 border border-white/60 bg-[#fffaf0]/95 text-[#70491d] shadow-sm backdrop-blur">
            {item.storyType}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {item.context && (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94601f] dark:text-[#e8bf87]">
            {item.context}
          </p>
        )}
        <h3 className="font-display text-base font-bold leading-snug text-foreground transition-colors group-hover:text-[#94601f] line-clamp-2 sm:text-lg dark:group-hover:text-[#f0c992]">
          {item.headline}
        </h3>
        {item.intro ? (
          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
            {item.intro}
          </p>
        ) : (
          <div className="flex-1" />
        )}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#ece4d8] pt-3 text-xs text-muted-foreground dark:border-white/10">
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <Calendar className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            {item.addedAt ? <CricketNewsTime addedAt={item.addedAt} /> : dateLabel}
            {SHOW_THIRD_PARTY_CREDITS && publicSportsCredit(item.source) && <span>· {publicSportsCredit(item.source)}</span>}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#94601f] dark:text-[#e8bf87]">
            Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
