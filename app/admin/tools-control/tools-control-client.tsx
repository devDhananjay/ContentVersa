"use client";

import { Switch } from "@/components/ui/switch";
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
  const [disabledHubs, setDisabledHubs] = useState(initialFlags.disabledHubs);
  const [disabledSlugs, setDisabledSlugs] = useState(initialFlags.disabledSlugs.join("\n"));
  const [savedFlags, setSavedFlags] = useState(initialFlags);
  const dirty = JSON.stringify([...disabledHubs].sort()) !== JSON.stringify([...savedFlags.disabledHubs].sort()) || disabledSlugs !== savedFlags.disabledSlugs.join("\n");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Tool availability</CardTitle></CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              disabledHubs.forEach(hub => fd.append("disabledHubs", hub));
              start(async () => {
                try {
                  const res = await saveToolFlagsAction(fd);
                  setMsg(res.message);
                  if (res.ok) setSavedFlags({ disabledHubs, disabledSlugs: disabledSlugs.split("\n").map(v => v.trim()).filter(Boolean) });
                } catch { setMsg("Settings could not be saved. Your changes have not been confirmed; please retry."); }
              });
            }}
          >
            <p className="text-sm text-muted-foreground">Enabled means visitors can use the group. Paused means the group is unavailable after you save.</p>
            <p className="text-sm font-medium">{HUBS.filter(h => !disabledHubs.includes(h.id)).length} groups enabled · {HUBS.filter(h => disabledHubs.includes(h.id)).length} paused {dirty && <span className="text-amber-600">· Unsaved changes</span>}</p>
            <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Tool group availability</legend>
              {HUBS.map((hub) => (
                <div key={hub.id} className="flex items-center justify-between gap-3 rounded-xl border p-4 text-sm">
                  <label htmlFor={`hub-${hub.id}`}><span className="block font-medium">{hub.label.split(" (")[0]}</span><span className="text-xs text-muted-foreground">{disabledHubs.includes(hub.id) ? "Paused" : "Enabled"}</span></label>
                  <Switch id={`hub-${hub.id}`} checked={!disabledHubs.includes(hub.id)} onCheckedChange={enabled => { setMsg(""); setDisabledHubs(prev => enabled ? prev.filter(id => id !== hub.id) : [...prev, hub.id]); }} />
                </div>
              ))}
            </fieldset>
            <label className="block space-y-1 text-sm">
              <span>Pause individual tools — one URL slug per line (for example: xirr)</span>
              <textarea
                name="disabledSlugs"
                rows={4}
                value={disabledSlugs}
                onChange={e => { setDisabledSlugs(e.target.value); setMsg(""); }}
                placeholder={"xirr\ninvoice-generator"}
                className="w-full rounded-md border bg-background p-3 font-mono text-xs"
              />
            </label>
            <p className="text-xs text-muted-foreground">Example: /tools/finance/xirr → enter xirr. Remove a slug from this list to enable it again. A paused group overrides individual availability.</p>
            <div className="flex flex-wrap gap-2"><Button type="submit" disabled={pending || !dirty}>{pending ? "Saving..." : "Save availability"}</Button><Button type="button" variant="outline" disabled={pending || !dirty} onClick={() => { setDisabledHubs(savedFlags.disabledHubs); setDisabledSlugs(savedFlags.disabledSlugs.join("\n")); setMsg(""); }}>Discard changes</Button></div>
            {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
          </form>
        </CardContent>
      </Card>

      <details className="rounded-2xl border bg-card p-5">
        <summary className="cursor-pointer font-semibold">Advanced: financial calculator rates</summary>
        <p className="my-4 text-sm text-muted-foreground">These values affect calculator results across the website. Record the official source and verification date when updating them.</p>
      <Card>
        <CardHeader><CardTitle>Financial year rules</CardTitle></CardHeader>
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
      </details>
    </div>
  );
}
