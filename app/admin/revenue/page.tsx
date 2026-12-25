import { DollarSign, TrendingUp, Wallet, CreditCard } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import Link from "next/link";
import { AdminPageGuide } from "@/components/admin/page-guide";
import { getPlatformRevenue } from "@/lib/data/admin-platform-stats";
import { formatINR, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

function formatRevenue(value: number): string {
  if (value >= 100_000) return `₹${formatNumber(value)}`;
  return formatINR(value);
}

export default async function AdminRevenuePage() {
  const revenue = await getPlatformRevenue();
  const maxBreakdown = Math.max(...revenue.breakdown.map((r) => r.amount), 1);

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
          Recorded revenue
        </h1>
        <p className="text-muted-foreground mt-1">
          Money recorded in the platform ledger, grouped by source. All amounts are in INR.
        </p>
      </div>

      <AdminPageGuide summary="This report reads the platform revenue ledger. It does not automatically represent your AdSense balance or money received in the bank." steps={[
        { title: "Last 30 days", description: "Sum of recorded revenue entries across all sources." },
        { title: "Annual projection", description: "Last 30-day revenue × 12. This is an estimate, not earned annual revenue." },
        { title: "Payouts & followers", description: "Payouts include approved requests. Category follows are free follows, not paid subscriptions." },
      ]} links={[{ href: "/admin/monetization", label: "AdSense settings & reports" }, { href: "/admin/profitability", label: "Costs & revenue planning" }]} />
      {revenue.otherCurrencyRecords > 0 && <p className="mb-6 rounded-xl border p-4 text-sm">{revenue.otherCurrencyRecords} entries in other currencies are excluded from INR totals. No currency conversion has been applied.</p>}
      {!revenue.available && <p role="alert" className="mb-6 rounded-xl border p-4">Revenue data is unavailable. Refresh to retry; this does not mean income is zero.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard
          statusLabel="Recorded"
          label="Recorded revenue · 30 days"
          value={revenue.available ? formatRevenue(revenue.mrr) : "—"}
          delta={revenue.available ? revenue.mrrDelta : undefined}
          icon={<TrendingUp className="h-5 w-5" />}
          color="from-emerald-500 to-teal-500"
          index={0}
        />
        <StatCard
          statusLabel="Recorded"
          label="Annual projection"
          value={revenue.available ? formatRevenue(revenue.arr) : "—"}
          delta={revenue.available ? revenue.arrDelta : undefined}
          icon={<DollarSign className="h-5 w-5" />}
          color="from-neon-purple to-neon-pink"
          index={1}
        />
        <StatCard
          statusLabel="Recorded"
          label="Approved / paid requests · 30 days"
          value={revenue.available ? formatRevenue(revenue.payouts) : "—"}
          delta={revenue.available ? revenue.payoutsDelta : undefined}
          icon={<Wallet className="h-5 w-5" />}
          color="from-neon-blue to-neon-cyan"
          index={2}
        />
        <StatCard
          statusLabel="Recorded"
          label="Category follows · all time"
          value={revenue.available ? formatNumber(revenue.activeSubs) : "—"}
          delta={revenue.available ? revenue.activeSubsDelta : undefined}
          icon={<CreditCard className="h-5 w-5" />}
          color="from-neon-orange to-neon-pink"
          index={3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-display text-xl font-bold mb-5">Revenue breakdown (30d)</h2>
          {!revenue.available ? <p className="text-sm text-muted-foreground">Breakdown unavailable.</p> : revenue.breakdown.every((s) => s.amount === 0) ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No revenue recorded in the last 30 days yet.
            </p>
          ) : (
            revenue.breakdown.map((s) => (
              <div key={s.source} className="py-3 border-b last:border-0 border-border/40">
                <div className="flex justify-between text-sm">
                  <span>{s.label}</span>
                  <span className="font-semibold">{formatINR(s.amount)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted mt-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink"
                    style={{ width: `${(s.amount / maxBreakdown) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border bg-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Manage income settings</h2>
          <p className="text-sm text-muted-foreground">Use the connected settings page to save ad configuration. This report is read-only.</p>
          <Link className="inline-flex rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted" href="/admin/monetization">Open AdSense settings</Link>
          <p className="text-sm text-muted-foreground">Revenue entries may include manually recorded amounts. Confirm settlements with the payment provider before treating them as cash received.</p>
        </div>
      </div>
    </div>
  );
}
