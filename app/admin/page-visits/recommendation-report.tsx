import { Sparkles } from "lucide-react";
import {
  RECOMMENDATION_BUCKET_PREFIX, RECOMMENDATION_SOURCES, RECOMMENDATION_SOURCE_LABELS,
  type RecommendationBucket,
} from "@/lib/analytics/content-recommendations";
import { prisma, safeDbQuery } from "@/lib/prisma";

const number = new Intl.NumberFormat("en-IN");

export async function RecommendationReport({ from, to }: { from: string; to: string }) {
  const records = await safeDbQuery(null, () => prisma.siteSetting.findMany({
    where: { key: { gte: RECOMMENDATION_BUCKET_PREFIX + from, lte: RECOMMENDATION_BUCKET_PREFIX + to } },
    select: { valueJson: true },
  }), "content-recommendation-report");
  const rows = RECOMMENDATION_SOURCES.map((source) => {
    const total = { impressions: 0, clicks: 0 };
    for (const record of records ?? []) {
      const counts = (record.valueJson as RecommendationBucket | null)?.[source];
      if (counts) {
        total.impressions += counts.impressions;
        total.clicks += counts.clicks;
      }
    }
    return { source, ...total };
  });

  return (
    <section className="min-w-0 space-y-2.5">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
          <Sparkles className="size-4" />
        </span>
        <span>Content recommendations</span>
      </h2>
      {!records?.length ? (
        <p className="rounded-2xl border border-[#e5d9c7] bg-card p-4 text-sm text-muted-foreground dark:border-white/10">
          {records ? "No recommendation activity was recorded for these dates." : "Recommendation activity could not be loaded."}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">For the selected dates across all modules. An impression counts when a suggestion section enters view.</p>
          <div className="overflow-x-auto rounded-2xl border border-[#e5d9c7] bg-card shadow-sm dark:border-white/10">
            <table className="w-full text-left text-sm" aria-label="Content recommendations">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">Placement</th>
                  <th scope="col" className="px-4 py-3 text-right">Impressions</th>
                  <th scope="col" className="px-4 py-3 text-right">Clicks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {rows.map(({ source, impressions, clicks }) => (
                  <tr key={source} className="transition-colors hover:bg-muted/25">
                    <th scope="row" className="px-4 py-3 font-medium">{RECOMMENDATION_SOURCE_LABELS[source]}</th>
                    <td className="px-4 py-3 text-right tabular-nums">{number.format(impressions)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{number.format(clicks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
