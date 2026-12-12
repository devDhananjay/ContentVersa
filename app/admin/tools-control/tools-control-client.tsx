"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import { saveFinanceRulesAction, saveToolFlagsAction } from "../monetization/actions";

const HUBS = [
  { id: "docverse", label: "DocVerse (/tools/docverse)" },
  { id: "text", label: "TextVerse (/tools/text)" },
  { id: "finance", label: "MoneyVerse Calculators (/tools/finance)" },
  { id: "business", label: "BizVerse (/tools/business)" },
  { id: "education", label: "EduVerse (/tools/education)" },
  { id: "developer", label: "DeveloperVerse (/tools/developer)" },
  { id: "seo", label: "SEO Tools (/tools/seo)" },
  { id: "india", label: "IndiaVerse (/tools/india)" },
  { id: "lifestyle", label: "Lifestyle Utilities (/tools/lifestyle)" },
  { id: "social", label: "SocialVerse (/tools/social)" },
  { id: "media", label: "MediaVerse (/tools/media)" },
];

export function ToolsControlClient({
  initialFlags,
  initialFinanceRules,
}: {
  initialFlags: { disabledHubs: string[]; disabledSlugs: string[] };
  initialFinanceRules: FinanceRuleVersion;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [ruleMsg, setRuleMsg] = useState("");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Disable modules or individual tool slugs</CardTitle></CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await saveToolFlagsAction(fd);
                setMsg(res.message);
              });
            }}
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {HUBS.map((hub) => (
                <label key={hub.id} className="flex items-center gap-2 rounded border p-2.5 text-sm">
                  <input
                    type="checkbox"
                    name="disabledHubs"
                    value={hub.id}
                    defaultChecked={initialFlags.disabledHubs.includes(hub.id)}
                  />
                  <span>Disable {hub.label}</span>
                </label>
              ))}
            </div>
            <label className="block space-y-1 text-sm">
              <span>Disabled specific tool slugs (one per line, e.g. xirr or invoice-generator)</span>
              <textarea
                name="disabledSlugs"
                rows={4}
                defaultValue={initialFlags.disabledSlugs.join("\n")}
                className="w-full rounded-md border bg-background p-3 font-mono text-xs"
              />
            </label>
            <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save feature flags"}</Button>
            {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Configure active Financial Year calculator rules</CardTitle></CardHeader>
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await saveFinanceRulesAction(fd);
                setRuleMsg(res.message);
              });
            }}
          >
            <label className="space-y-1 text-xs"><span>Rule ID</span><Input name="id" defaultValue={initialFinanceRules.id} required /></label>
            <label className="space-y-1 text-xs"><span>Display Label</span><Input name="label" defaultValue={initialFinanceRules.label} required /></label>
            <label className="space-y-1 text-xs"><span>Effective From</span><Input type="date" name="effectiveFrom" defaultValue={initialFinanceRules.effectiveFrom} required /></label>
            <label className="space-y-1 text-xs"><span>Verified On</span><Input type="date" name="verifiedOn" defaultValue={initialFinanceRules.verifiedOn} required /></label>
            <label className="space-y-1 text-xs"><span>Official Source Name</span><Input name="sourceLabel" defaultValue={initialFinanceRules.sourceLabel} required /></label>
            <label className="space-y-1 text-xs"><span>Official Source URL (HTTPS)</span><Input type="url" name="sourceUrl" defaultValue={initialFinanceRules.sourceUrl} required /></label>
            <label className="space-y-1 text-xs"><span>ESI Ceiling (₹/mo)</span><Input type="number" name="esiWageCeilingMonthly" defaultValue={initialFinanceRules.esiWageCeilingMonthly} required /></label>
            <label className="space-y-1 text-xs"><span>ESI Employee / Employer (%)</span>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" step="0.01" name="esiEmployeeRatePct" defaultValue={initialFinanceRules.esiEmployeeRatePct} required />
                <Input type="number" step="0.01" name="esiEmployerRatePct" defaultValue={initialFinanceRules.esiEmployerRatePct} required />
              </div>
            </label>
            <label className="space-y-1 text-xs"><span>Gratuity Tax Exempt Cap (₹)</span><Input type="number" name="gratuityTaxExemptCap" defaultValue={initialFinanceRules.gratuityTaxExemptCap} required /></label>
            <label className="space-y-1 text-xs"><span>EPF / SSY / PPF (%)</span>
              <div className="grid grid-cols-3 gap-2">
                <Input type="number" step="0.1" name="epfStatutoryRatePct" defaultValue={initialFinanceRules.epfStatutoryRatePct} required />
                <Input type="number" step="0.1" name="sukanyaDefaultRatePct" defaultValue={initialFinanceRules.sukanyaDefaultRatePct} required />
                <Input type="number" step="0.1" name="ppfDefaultRatePct" defaultValue={initialFinanceRules.ppfDefaultRatePct} required />
              </div>
            </label>
            <label className="space-y-1 text-xs"><span>Equity LTCG Exemption (₹)</span><Input type="number" name="equityLtcgExemption" defaultValue={initialFinanceRules.equityLtcgExemption} required /></label>
            <label className="space-y-1 text-xs"><span>Equity LTCG / STCG (%)</span>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" step="0.1" name="equityLtcgRatePct" defaultValue={initialFinanceRules.equityLtcgRatePct} required />
                <Input type="number" step="0.1" name="equityStcgRatePct" defaultValue={initialFinanceRules.equityStcgRatePct} required />
              </div>
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save active financial rules"}</Button>
            </div>
            {ruleMsg && <p role="status" className="text-sm text-muted-foreground sm:col-span-2">{ruleMsg}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
