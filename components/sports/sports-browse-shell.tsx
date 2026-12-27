import Image from "next/image";
import { AlertCircle, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SportsNav } from "@/components/sports/sports-nav";
import { SportsSidebar } from "@/components/sports/sports-sidebar";
import { PageBack } from "@/components/site/page-back";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getSportsHubDataCached } from "@/lib/sports/data";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1600&q=80&auto=format&fit=crop";

export async function SportsBrowseShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const hub = await getSportsHubDataCached();
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <div>
      <section className="relative h-[240px] md:h-[280px] overflow-hidden">
        <Image
          src={HERO_IMAGE}
          alt={t(dict, "hubs.sportsTitle")}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center brightness-95 saturate-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/15" />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/25 via-transparent to-emerald-600/15" />
        <div className="container relative h-full flex flex-col justify-end pb-8">
          <PageBack href="/" label={t(dict, "common.home")} tone="onDark" className="mb-3" />
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-lg ring-1 ring-white/15" aria-hidden="true">
              <Trophy className="size-6" />
            </span>
            <div>
              <Badge className="mb-1.5 inline-flex w-fit items-center gap-1.5 border border-[#f0c992]/40 bg-[#20212b]/85 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f4c98d] backdrop-blur">
                <span aria-hidden="true" className="cricket-tricolor-dot size-2 shrink-0 rounded-full" />
                {t(dict, "hubs.sportsBadge")}
              </Badge>
              <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
                {t(dict, "hubs.sportsTitle")}
              </h1>
            </div>
          </div>
          <p className="mt-2 text-sm text-foreground/80 max-w-xl">
            {t(dict, "hubs.sportsSub")}
          </p>
        </div>
      </section>

      {!hub.configured && (
        <div className="container mt-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
            <p className="text-muted-foreground">{t(dict, "hubs.sportsUnavailable")}</p>
          </div>
        </div>
      )}

      <div className="container py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 lg:gap-10 items-start">
          <div className="min-w-0 space-y-8">
            <SportsNav />
            {children}
          </div>

          <div className="lg:sticky lg:top-20 lg:self-start">
            <SportsSidebar
              upcoming={hub.upcoming}
              rankingsByFormat={hub.rankingsByFormat}
              trendingPlayers={hub.trendingPlayers}
              pointsTable={hub.pointsTable}
              pointsTableSeriesName={hub.pointsTableSeriesName}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
