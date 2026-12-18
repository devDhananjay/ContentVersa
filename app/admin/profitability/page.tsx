import Link from "next/link";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_KPI_TARGETS, readSettingJson } from "@/lib/admin/expansion-store";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import { formatInr } from "@/lib/tools/finance-rules";
import { ProfitabilityClient } from "./profitability-client";
import { PaidPilotPlanner } from "./paid-pilot-planner";

export const dynamic = "force-dynamic";

export default async function AdminProfitabilityPage() {
  const [targets, visits30d, aiBlogs30d, huidLogs30d, proposals30d] = await Promise.all([
    readSettingJson("platform.kpi.targets", DEFAULT_KPI_TARGETS),
    isDatabaseConfigured()
      ? safeDbQuery(
          0,
          () =>
            prisma.userPageVisit.count({
              where: { visitedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            }),
          "visits30d",
        )
      : Promise.resolve(0),
    isDatabaseConfigured()
      ? safeDbQuery(
          0,
          () =>
            prisma.blog.count({
              where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            }),
          "blogs30d",
        )
      : Promise.resolve(0),
    isDatabaseConfigured()
      ? safeDbQuery(
          0,
          () =>
            prisma.huidVerificationLog.count({
              where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            }),
          "huidLogs30d",
        )
      : Promise.resolve(0),
    isDatabaseConfigured()
      ? safeDbQuery(
          0,
          () =>
            prisma.proposalSend.count({
              where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
            }),
          "proposals30d",
        )
      : Promise.resolve(0),
  ]);

  const illustrativeTargets = [10000, 25000, 50000, 100000, 500000];
  const rpm = Math.max(1, targets.assumedPageRpmInr);
  const totalEstimatedCost = targets.monthlyHostingInr + targets.monthlyApiInr;
  const costPerThousandViews = visits30d > 0 ? (totalEstimatedCost / visits30d) * 1000 : 0;

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight">
          <TrendingUp className="h-8 w-8 text-emerald-500" />
          Business growth KPIs &amp; module profitability
        </h1>
        <p className="mt-1 text-muted-foreground">
          Actual 30-day database activity alongside illustrative revenue target projections (never guaranteed).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Recorded Signed-In Page Visits (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{visits30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Articles Created (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{aiBlogs30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">HUID Checks Logged (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{huidLogs30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Sponsor Proposals Sent (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{proposals30d.toLocaleString("en-IN")}</CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Illustrative pageview planner (Projected scenarios — not guarantees)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Formula: <code>Required monthly pageviews = Revenue target × 1,000 ÷ Assumed Page RPM ({formatInr(rpm)})</code>. Estimated monthly operating cost allocation: <strong>{formatInr(totalEstimatedCost)}</strong>
            {visits30d > 0 ? ` (${formatInr(costPerThousandViews, 2)} / 1,000 recorded visits)` : ""}.
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs">
                <tr>
                  <th className="px-3 py-2">Illustrative Monthly Target</th>
                  <th className="px-3 py-2">Assumed Page RPM</th>
                  <th className="px-3 py-2">Required Monthly Pageviews</th>
                  <th className="px-3 py-2">Projected Contribution (Target − Est. Cost)</th>
                </tr>
              </thead>
              <tbody>
                {illustrativeTargets.map((t) => (
                  <tr key={t} className="border-t">
                    <td className="px-3 py-2 font-semibold">{formatInr(t)}</td>
                    <td className="px-3 py-2">{formatInr(rpm)}</td>
                    <td className="px-3 py-2 tabular-nums">{Math.ceil((t * 1000) / rpm).toLocaleString("en-IN")}</td>
                    <td className="px-3 py-2">{formatInr(t - totalEstimatedCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <PaidPilotPlanner />
      <ProfitabilityClient initialTargets={targets} />
    </div>
  );
}
