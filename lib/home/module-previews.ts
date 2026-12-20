import type { FinanceTickerData } from "@/lib/finance/types";
import type { GoldPriceSnapshot } from "@/lib/goldverse/types";
import type { SportsTeaserData } from "@/lib/sports/types";

export type HomeModulePreviews = {
  sports: string | null;
  finance: string | null;
  gold: string | null;
  goldIndicative: boolean;
};

function formatSignedPercent(value: number) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Lightweight live snippets for homepage module cards. */
export async function getHomeModulePreviews(sources: {
  sports: Promise<SportsTeaserData | null>;
  finance: Promise<FinanceTickerData | null>;
  gold: Promise<GoldPriceSnapshot | null>;
}): Promise<HomeModulePreviews> {
  const [sports, finance, gold] = await Promise.all([sources.sports, sources.finance, sources.gold]);

  let sportsPreview: string | null = null;
  if (sports?.configured) {
    const live = sports.live[0];
    const upcoming = sports.upcoming[0];
    if (live) {
      sportsPreview = `LIVE · ${live.team1.shortName || live.team1.name} vs ${live.team2.shortName || live.team2.name}`;
    } else if (upcoming) {
      sportsPreview = `Next · ${upcoming.team1.shortName || upcoming.team1.name} vs ${upcoming.team2.shortName || upcoming.team2.name}`;
    }
  }

  let financePreview: string | null = null;
  if (finance?.nifty) {
    const { nifty } = finance;
    financePreview = `Nifty ${nifty.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })} (${formatSignedPercent(nifty.changePercent)})`;
  }

  let goldPreview: string | null = null;
  if (gold?.rates.length) {
    const delhi =
      gold.rates.find((row) => /delhi/i.test(row.city)) || gold.rates[0];
    goldPreview = `${delhi.city} 22K ${formatInr(delhi.gold22k)} / 10g`;
  }

  return {
    sports: sportsPreview,
    finance: financePreview,
    gold: goldPreview,
    goldIndicative: Boolean(gold && gold.dataReliability !== "live_city"),
  };
}
