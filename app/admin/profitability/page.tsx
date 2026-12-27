import { AdminPageGuide } from "@/components/admin/page-guide";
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


  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <TrendingUp className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Finance &amp; Planning
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Costs &amp; revenue planning
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Actual 30-day database activity alongside illustrative revenue target projections (never guaranteed).
            </p>
          </div>
        </div>
      </div>


      <AdminPageGuide summary="This is a planning calculator. Targets and projected contribution are not actual income or profit." steps={[{"title": "Costs", "description": "Enter monthly hosting and API costs in the form below."}, {"title": "Revenue per 1,000 views", "description": "Page RPM is an assumption used to estimate the traffic needed."}, {"title": "Actual income", "description": "Use Recorded revenue and AdSense reports to check money earned."}]} links={[{"href": "/admin/revenue", "label": "Recorded revenue"}, {"href": "/admin/monetization", "label": "AdSense settings & reports"}, {"href": "/admin/page-visits", "label": "All visitor traffic"}]} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Recorded Signed-In Page Visits (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{visits30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Articles Created (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{aiBlogs30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">HUID Checks Logged (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{huidLogs30d.toLocaleString("en-IN")}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground">Sponsor Proposals Sent (30d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{proposals30d.toLocaleString("en-IN")}</CardContent></Card>
      </div>

      <ProfitabilityClient initialTargets={targets} />
      <Card>
        <CardHeader><CardTitle>Illustrative pageview planner (Projected scenarios — not guarantees)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Formula: <code>Required monthly pageviews = Revenue target × 1,000 ÷ Assumed Page RPM ({formatInr(rpm)})</code>. Estimated monthly operating cost allocation: <strong>{formatInr(totalEstimatedCost)}</strong>
            . Guest visits are excluded from the signed-in activity card above, so that card is not used to calculate total audience costs.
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

      <details className="rounded-2xl border bg-card p-5"><summary className="cursor-pointer font-semibold">Advanced: paid acquisition planning</summary><div className="mt-5"><PaidPilotPlanner /></div></details>
    </div>
  );
}
