import { AdminPageGuide } from "@/components/admin/page-guide";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listPrefixSettings, readSettingJson } from "@/lib/admin/expansion-store";
import { getActiveFinanceRules } from "@/lib/tools/finance-rules-store";
import { ToolsControlClient } from "./tools-control-client";

export const dynamic = "force-dynamic";

export default async function AdminToolsControlPage() {
  const [flags, auditLogs, financeRules] = await Promise.all([
    readSettingJson<{ disabledHubs: string[]; disabledSlugs: string[] }>("platform.tools.flags", {
      disabledHubs: [],
      disabledSlugs: [],
    }),
    listPrefixSettings<{ actorId: string; action: string; key: string; at: string }>("audit.log."),
    getActiveFinanceRules(),
  ]);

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
            <SlidersHorizontal className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Platform Controls
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Tool availability &amp; calculator settings
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Toggle expansion hubs or specific tool slugs without code deployment and review recent configuration audits.
            </p>
          </div>
        </div>
      </div>


      <AdminPageGuide summary="Changes apply only after Save. Pausing a group makes its tools unavailable to visitors." steps={[{"title": "Tool groups", "description": "Use the availability switches to enable or pause a complete group."}, {"title": "Individual tools", "description": "Pause specific tools using their URL slug; the rest of the group stays available."}, {"title": "Calculator settings", "description": "Advanced: edit rates only when an official change has been verified."}]} links={[{"href": "/tools/all", "label": "Browse all tools"}, {"href": "/admin/analytics", "label": "Tool usage & failures"}, {"href": "/admin/settings/exam-presets", "label": "Exam photo presets"}]} />
      <ToolsControlClient initialFlags={flags} initialFinanceRules={financeRules} />

      <Card>
        <CardHeader><CardTitle>Active calculator rule version &amp; presets</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <strong>{financeRules.label}</strong> (effective {financeRules.effectiveFrom}, verified {financeRules.verifiedOn})
          </p>
          <p className="text-xs text-muted-foreground">
            ESI Ceiling: ₹{financeRules.esiWageCeilingMonthly.toLocaleString("en-IN")} · EPF: {financeRules.epfStatutoryRatePct}% · SSY: {financeRules.sukanyaDefaultRatePct}% · PPF: {financeRules.ppfDefaultRatePct}% · Equity LTCG: {financeRules.equityLtcgRatePct}% (Exemption ₹{financeRules.equityLtcgExemption.toLocaleString("en-IN")})
          </p>
          <p className="text-xs">
            Manage government examination presets at{" "}
            <Link href="/admin/settings/exam-presets" className="text-primary hover:underline">/admin/settings/exam-presets</Link>.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent configuration audit log ({auditLogs.length})</CardTitle></CardHeader>
        <CardContent>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No admin configuration changes recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {auditLogs.slice(0, 25).map((entry) => (
                <li key={entry.id} className="flex flex-wrap justify-between gap-2 border-b pb-1.5 last:border-0">
                  <span><strong>{entry.data.action}</strong> · <code>{entry.data.key}</code></span>
                  <span className="text-muted-foreground">{entry.data.actorId} · {entry.data.at}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
