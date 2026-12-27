"use client";

import { CalendarDays, History, Radio, Trophy } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { CompactMatchCard } from "@/components/sports/compact-match-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SportMatch } from "@/lib/sports/types";
import { isIplMatch } from "@/lib/sports/home-matches";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { useLiveScores } from "./live-scores-provider";

interface MatchesSectionProps {
  initialLive: SportMatch[];
  initialUpcoming: SportMatch[];
  initialRecent: SportMatch[];
  previewLimit?: number;
  showIpl?: boolean;
}

export function MatchesSection({
  initialLive,
  initialUpcoming,
  initialRecent,
  previewLimit,
  showIpl,
}: MatchesSectionProps) {
  const { t } = useDictionary();
  const locale = useLocale();
  const { live, upcoming, recent } = useLiveScores()?.lists
    ?? { live: initialLive, upcoming: initialUpcoming, recent: initialRecent };

  const lists = [
    { value: "live", label: t("hubs.matchesLive"), matches: live, empty: t("hubs.matchesEmptyLive"), icon: Radio },
    { value: "upcoming", label: t("hubs.matchesUpcoming"), matches: upcoming, empty: t("hubs.matchesEmptyUpcoming"), icon: CalendarDays },
    { value: "recent", label: t("hubs.matchesResults"), matches: recent, empty: t("hubs.matchesEmptyResults"), icon: History },
  ];
  if (showIpl) {
    lists.push({
      value: "ipl", label: "IPL", matches: [...live, ...upcoming, ...recent].filter(isIplMatch), icon: Trophy,
      empty: locale === "hi" ? "फ़ीड में अभी कोई IPL मैच उपलब्ध नहीं है।" : "No IPL matches are available in the current feed.",
    });
  }

  return (
    <Tabs defaultValue="live" className="min-w-0">
      <TabsList aria-label={t("hubs.matchesFilter")} className="h-auto w-full flex-wrap justify-start gap-1 bg-muted/50 p-1">
        {lists.map(({ value, label, matches, icon: Icon }) => (
          <TabsTrigger key={value} value={value} className="min-h-9 gap-2 rounded-full px-3 text-xs font-semibold sm:text-sm">
            <Icon aria-hidden="true" className="size-3.5 shrink-0" />
            {label}
            {value === "live" && matches.length > 0 && (
              <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] text-white">{matches.length}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {lists.map(({ value, matches, empty }) => (
        <TabsContent key={value} value={value} className="mt-3">
          <MatchCarousel matches={value === "ipl" ? matches : matches.slice(0, previewLimit ?? matches.length)} empty={empty} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function MatchCarousel({
  matches,
  empty,
}: {
  matches: SportMatch[];
  empty: string;
}) {
  if (!matches.length) {
    return (
      <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        {empty}
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
      {matches.map((match) => (
        <CompactMatchCard key={cricketMatchHref(match) === "/sports" ? match.id : cricketMatchHref(match)} match={match} />
      ))}
    </div>
  );
}
