"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft, Calculator, FileText, Printer, Scale, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatInr } from "@/lib/tools/finance-rules";
import {
  computeCtcBreakdown,
  computeFnfSettlement,
  computeIncomeTax,
  SALARY_FY_RULES,
  STATE_PT_MONTHLY,
  type AgeBand,
  type FinancialYearId,
  type TaxRegime,
} from "@/lib/salaryverse/tax-rules";

type TabId = "ctc" | "tax" | "offer" | "fnf" | "payslip";

export function SalaryVerseWorkbench() {
  const [tab, setTab] = useState<TabId>("ctc");
  const [fy, setFy] = useState<FinancialYearId>("FY2025-26");
  const [regime, setRegime] = useState<TaxRegime>("new");
  const [stateCode, setStateCode] = useState("MH");
  const [ageBand, setAgeBand] = useState<AgeBand>("general");

  // 1. CTC Breakdown state
  const [ctc, setCtc] = useState(1400000);
  const [basicPct, setBasicPct] = useState(40);
  const [hraPct, setHraPct] = useState(40);
  const [pfPct, setPfPct] = useState(12);
  const [includeGratuity, setIncludeGratuity] = useState(true);
  const [oldDeductions, setOldDeductions] = useState(200000);

  const ctcResult = useMemo(
    () =>
      computeCtcBreakdown({
        fy,
        regime,
        ctc,
        basicPct,
        hraPctOfBasic: hraPct,
        pfRatePct: pfPct,
        includeGratuity,
        stateCode,
        oldDeductions,
        ageBand,
      }),
    [fy, regime, ctc, basicPct, hraPct, pfPct, includeGratuity, stateCode, oldDeductions, ageBand],
  );

  // 2. Old vs New Tax Comparator
  const [grossTaxInput, setGrossTaxInput] = useState(1500000);
  const taxNew = useMemo(() => computeIncomeTax({ fy, regime: "new", grossSalaryAnnual: grossTaxInput }), [fy, grossTaxInput]);
  const taxOld = useMemo(
    () => computeIncomeTax({ fy, regime: "old", grossSalaryAnnual: grossTaxInput, oldDeductions, ageBand }),
    [fy, grossTaxInput, oldDeductions, ageBand],
  );

  // 3. Job Offer Comparison
  const [offerA, setOfferA] = useState({ ctc: 1200000, varPct: 10, bonus: 0, livingMonthly: 30000, relocation: 0 });
  const [offerB, setOfferB] = useState({ ctc: 1650000, varPct: 15, bonus: 100000, livingMonthly: 42000, relocation: 60000 });

  const cmpA = useMemo(() => {
    const fixedCtc = offerA.ctc * (1 - offerA.varPct / 100);
    return computeCtcBreakdown({
      fy,
      regime,
      ctc: fixedCtc + offerA.bonus,
      basicPct: 40,
      hraPctOfBasic: 40,
      pfRatePct: 12,
      includeGratuity: true,
      stateCode,
      oldDeductions,
      ageBand,
    });
  }, [offerA, fy, regime, stateCode, oldDeductions, ageBand]);

  const cmpB = useMemo(() => {
    const fixedCtc = offerB.ctc * (1 - offerB.varPct / 100);
    return computeCtcBreakdown({
      fy,
      regime,
      ctc: fixedCtc + offerB.bonus,
      basicPct: 40,
      hraPctOfBasic: 40,
      pfRatePct: 12,
      includeGratuity: true,
      stateCode,
      oldDeductions,
      ageBand,
    });
  }, [offerB, fy, regime, stateCode, oldDeductions, ageBand]);

  const monthlyGain = cmpB.monthlyInHand - cmpA.monthlyInHand;
  const incrementPct = cmpA.monthlyInHand > 0 ? (monthlyGain / cmpA.monthlyInHand) * 100 : 0;
  const surplusA = cmpA.netAnnual - offerA.livingMonthly * 12 - offerA.relocation;
  const surplusB = cmpB.netAnnual - offerB.livingMonthly * 12 - offerB.relocation;

  // 4. FnF Settlement
  const [fnf, setFnf] = useState({
    monthlyGross: 95000,
    monthlyBasic: 45000,
    unpaidDays: 18,
    earnedLeaveDays: 12,
    noticePayableDays: 0,
    yearsCompleted: 5.5,
    pendingBonus: 25000,
  });
  const fnfResult = useMemo(() => computeFnfSettlement(fnf), [fnf]);

  // 5. Salary Slip
  const [slipOrg, setSlipOrg] = useState("Acme Digital Pvt. Ltd.");
  const [slipEmp, setSlipEmp] = useState("Ananya Verma");
  const [slipMonth, setSlipMonth] = useState("December 2026");

  const ruleMeta = SALARY_FY_RULES[fy];

  return (
    <div className="space-y-6">
      {/* Global FY & Regime Selector */}
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
          <label className="text-xs font-medium space-y-1">
            <span>Financial Year (Versioned Rules)</span>
            <select value={fy} onChange={(e) => setFy(e.target.value as FinancialYearId)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              {Object.values(SALARY_FY_RULES).map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Income Tax Regime</span>
            <select value={regime} onChange={(e) => setRegime(e.target.value as TaxRegime)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              <option value="new">New Tax Regime (Default)</option>
              <option value="old">Old Tax Regime (With 80C/HRA/80D)</option>
            </select>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Age Band (Old Regime Exemption)</span>
            <select value={ageBand} onChange={(e) => setAgeBand(e.target.value as AgeBand)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              <option value="general">General (below 60)</option>
              <option value="senior">Senior Citizen (60–79)</option>
              <option value="superSenior">Super Senior (80+)</option>
            </select>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>State (Professional Tax Rule)</span>
            <select value={stateCode} onChange={(e) => setStateCode(e.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              {Object.entries(STATE_PT_MONTHLY).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <nav aria-label="SalaryVerse calculators" className="flex flex-wrap gap-2">
        {(
          [
            ["ctc", "CTC to In-Hand & Breakup"],
            ["tax", "Old vs New Tax Regime"],
            ["offer", "Job Offer Comparison (Charts)"],
            ["fnf", "Full & Final Settlement"],
            ["payslip", "Salary Slip Generator"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "ctc" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wallet className="h-5 w-5 text-primary" />
                CTC, Gross-to-Net, EPF &amp; Hourly Pay
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium space-y-1"><span>Annual CTC (₹)</span><Input type="number" min="100000" step="25000" value={ctc} onChange={(e) => setCtc(Number(e.target.value) || 0)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Basic (% of CTC)</span><Input type="number" min="20" max="70" value={basicPct} onChange={(e) => setBasicPct(Number(e.target.value) || 40)} /></label>
                <label className="text-xs font-medium space-y-1"><span>HRA (% of Basic)</span><Input type="number" min="0" max="60" value={hraPct} onChange={(e) => setHraPct(Number(e.target.value) || 0)} /></label>
                <label className="text-xs font-medium space-y-1"><span>PF (% of Basic)</span><Input type="number" min="0" max="12" value={pfPct} onChange={(e) => setPfPct(Number(e.target.value) || 0)} /></label>
                {regime === "old" && (
                  <label className="text-xs font-medium space-y-1 sm:col-span-2">
                    <span>Old Regime Deductions (80C + 80D + HRA Exemption ₹/yr)</span>
                    <Input type="number" min="0" step="10000" value={oldDeductions} onChange={(e) => setOldDeductions(Number(e.target.value) || 0)} />
                  </label>
                )}
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={includeGratuity} onChange={(e) => setIncludeGratuity(e.target.checked)} />
                Include Employer Gratuity (4.81% of Basic) inside CTC
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Estimated Take-Home Summary ({fy})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border bg-primary/5 p-3">
                  <p className="text-xs text-muted-foreground">Monthly In-Hand</p>
                  <p className="text-2xl font-extrabold text-primary">{formatInr(ctcResult.monthlyInHand)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Annual Net Pay</p>
                  <p className="text-xl font-bold">{formatInr(ctcResult.netAnnual)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Daily / Hourly (176h/mo)</p>
                  <p className="font-semibold">{formatInr(ctcResult.dailyPay)} / {formatInr(ctcResult.hourlyPay)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Monthly TDS + PT + PF</p>
                  <p className="font-semibold">
                    {formatInr(ctcResult.tax.monthlyTds + ctcResult.ptAnnual / 12 + ctcResult.employeePf / 12)}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 rounded-xl border p-3 text-xs">
                <div className="flex justify-between"><span>Basic Salary (Annual)</span><strong>{formatInr(ctcResult.basic)}</strong></div>
                <div className="flex justify-between"><span>HRA + Special Allowance</span><strong>{formatInr(ctcResult.hra + ctcResult.specialAllowance)}</strong></div>
                <div className="flex justify-between"><span>Employer PF (incl. EPS ₹{ctcResult.epsAnnual.toLocaleString("en-IN")})</span><strong>{formatInr(ctcResult.employerPf)}</strong></div>
                <div className="flex justify-between"><span>Employee EPF</span><strong>-{formatInr(ctcResult.employeePf)}</strong></div>
                <div className="flex justify-between"><span>Professional Tax ({stateCode})</span><strong>-{formatInr(ctcResult.ptAnnual)}</strong></div>
                <div className="flex justify-between"><span>Income Tax + 4% Cess ({regime.toUpperCase()})</span><strong>-{formatInr(ctcResult.tax.totalTax)}</strong></div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "tax" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Scale className="h-5 w-5 text-primary" />
              Income Tax Old vs New Regime Comparison ({fy})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium space-y-1"><span>Gross Annual Salary Income (₹)</span><Input type="number" min="0" step="50000" value={grossTaxInput} onChange={(e) => setGrossTaxInput(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Old Regime Chapter VI-A &amp; HRA Deductions (₹)</span><Input type="number" min="0" step="10000" value={oldDeductions} onChange={(e) => setOldDeductions(Number(e.target.value) || 0)} /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className={`rounded-xl border p-4 space-y-1.5 ${taxNew.totalTax <= taxOld.totalTax ? "border-emerald-500 bg-emerald-500/5" : ""}`}>
                <div className="flex items-center justify-between">
                  <p className="font-bold">New Tax Regime</p>
                  {taxNew.totalTax <= taxOld.totalTax && <Badge>Recommended</Badge>}
                </div>
                <p>Standard Deduction: {formatInr(taxNew.stdDeduction)}</p>
                <p>Taxable Income: {formatInr(taxNew.taxableIncome)}</p>
                <p className="text-lg font-extrabold text-primary">Total Tax: {formatInr(taxNew.totalTax)} ({formatInr(taxNew.monthlyTds)}/mo)</p>
              </div>
              <div className={`rounded-xl border p-4 space-y-1.5 ${taxOld.totalTax < taxNew.totalTax ? "border-emerald-500 bg-emerald-500/5" : ""}`}>
                <div className="flex items-center justify-between">
                  <p className="font-bold">Old Tax Regime</p>
                  {taxOld.totalTax < taxNew.totalTax && <Badge>Recommended</Badge>}
                </div>
                <p>Std Deduction + Exemptions: {formatInr(taxOld.stdDeduction + taxOld.extraDeductions)}</p>
                <p>Taxable Income: {formatInr(taxOld.taxableIncome)}</p>
                <p className="text-lg font-extrabold text-primary">Total Tax: {formatInr(taxOld.totalTax)} ({formatInr(taxOld.monthlyTds)}/mo)</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Estimated Annual Tax Savings by choosing {taxNew.totalTax <= taxOld.totalTax ? "New Regime" : "Old Regime"}:{" "}
              <strong>{formatInr(Math.abs(taxNew.totalTax - taxOld.totalTax))}</strong>. Verified against {ruleMeta.label} rules on {ruleMeta.verifiedOn}.
            </p>
          </CardContent>
        </Card>
      )}

      {tab === "offer" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Current Job Offer (Offer A)</CardTitle></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 text-xs">
                <label className="space-y-1"><span>Total CTC (₹)</span><Input type="number" step="25000" value={offerA.ctc} onChange={(e) => setOfferA((o) => ({ ...o, ctc: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Variable Pay (%)</span><Input type="number" value={offerA.varPct} onChange={(e) => setOfferA((o) => ({ ...o, varPct: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Annual Bonus (₹)</span><Input type="number" value={offerA.bonus} onChange={(e) => setOfferA((o) => ({ ...o, bonus: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Monthly Living Cost (₹)</span><Input type="number" value={offerA.livingMonthly} onChange={(e) => setOfferA((o) => ({ ...o, livingMonthly: Number(e.target.value) || 0 }))} /></label>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">New Job Offer (Offer B)</CardTitle></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 text-xs">
                <label className="space-y-1"><span>Offered CTC (₹)</span><Input type="number" step="25000" value={offerB.ctc} onChange={(e) => setOfferB((o) => ({ ...o, ctc: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Variable Pay (%)</span><Input type="number" value={offerB.varPct} onChange={(e) => setOfferB((o) => ({ ...o, varPct: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Joining / Annual Bonus (₹)</span><Input type="number" value={offerB.bonus} onChange={(e) => setOfferB((o) => ({ ...o, bonus: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1"><span>Monthly Living Cost (₹)</span><Input type="number" value={offerB.livingMonthly} onChange={(e) => setOfferB((o) => ({ ...o, livingMonthly: Number(e.target.value) || 0 }))} /></label>
                <label className="space-y-1 sm:col-span-2"><span>One-Time Relocation Cost (₹)</span><Input type="number" value={offerB.relocation} onChange={(e) => setOfferB((o) => ({ ...o, relocation: Number(e.target.value) || 0 }))} /></label>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ArrowRightLeft className="h-5 w-5 text-primary" />
                Comparison Chart &amp; Financial Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Visual Bar Chart */}
              <div className="space-y-3 text-xs">
                {[
                  { label: "Monthly In-Hand", a: cmpA.monthlyInHand, b: cmpB.monthlyInHand },
                  { label: "Annual Net Take-Home", a: cmpA.netAnnual, b: cmpB.netAnnual },
                  { label: "Annual Net Savings (After Living + Relocation)", a: Math.max(0, surplusA), b: Math.max(0, surplusB) },
                ].map((row) => {
                  const maxVal = Math.max(1, row.a, row.b);
                  return (
                    <div key={row.label} className="space-y-1">
                      <p className="font-semibold">{row.label}</p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-16 text-muted-foreground">Current</span>
                          <div className="h-4 rounded bg-muted flex-1 overflow-hidden">
                            <div className="h-full bg-slate-500" style={{ width: `${Math.round((row.a / maxVal) * 100)}%` }} />
                          </div>
                          <span className="w-28 text-right font-medium">{formatInr(row.a)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-16 text-muted-foreground">New Offer</span>
                          <div className="h-4 rounded bg-muted flex-1 overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${Math.round((row.b / maxVal) * 100)}%` }} />
                          </div>
                          <span className="w-28 text-right font-bold text-primary">{formatInr(row.b)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-3">Component</th>
                      <th className="py-2 pr-3">Current Offer</th>
                      <th className="py-2 pr-3">New Offer</th>
                      <th className="py-2">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr><td className="py-2 pr-3">Gross Fixed + Bonus</td><td className="py-2 pr-3">{formatInr(cmpA.grossAnnual)}</td><td className="py-2 pr-3">{formatInr(cmpB.grossAnnual)}</td><td className="py-2">{formatInr(cmpB.grossAnnual - cmpA.grossAnnual)}</td></tr>
                    <tr><td className="py-2 pr-3">Employer PF + Gratuity</td><td className="py-2 pr-3">{formatInr(cmpA.employerPf + cmpA.gratuity)}</td><td className="py-2 pr-3">{formatInr(cmpB.employerPf + cmpB.gratuity)}</td><td className="py-2">{formatInr(cmpB.employerPf + cmpB.gratuity - cmpA.employerPf - cmpA.gratuity)}</td></tr>
                    <tr><td className="py-2 pr-3">Income Tax + PT</td><td className="py-2 pr-3">{formatInr(cmpA.tax.totalTax + cmpA.ptAnnual)}</td><td className="py-2 pr-3">{formatInr(cmpB.tax.totalTax + cmpB.ptAnnual)}</td><td className="py-2">{formatInr(cmpB.tax.totalTax + cmpB.ptAnnual - cmpA.tax.totalTax - cmpA.ptAnnual)}</td></tr>
                    <tr className="font-semibold"><td className="py-2 pr-3">Monthly Take-Home</td><td className="py-2 pr-3">{formatInr(cmpA.monthlyInHand)}</td><td className="py-2 pr-3 text-primary">{formatInr(cmpB.monthlyInHand)}</td><td className="py-2 text-emerald-600">{formatInr(monthlyGain)} ({incrementPct.toFixed(1)}%)</td></tr>
                    <tr><td className="py-2 pr-3">Net Surplus (After Cost of Living)</td><td className="py-2 pr-3">{formatInr(surplusA)}</td><td className="py-2 pr-3">{formatInr(surplusB)}</td><td className="py-2 font-semibold">{formatInr(surplusB - surplusA)}</td></tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "fnf" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-primary" />
              Full &amp; Final (FnF) Settlement Estimator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <label className="space-y-1"><span>Monthly Gross Salary (₹)</span><Input type="number" value={fnf.monthlyGross} onChange={(e) => setFnf((f) => ({ ...f, monthlyGross: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1"><span>Monthly Basic + DA (₹)</span><Input type="number" value={fnf.monthlyBasic} onChange={(e) => setFnf((f) => ({ ...f, monthlyBasic: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1"><span>Unpaid Worked Days</span><Input type="number" value={fnf.unpaidDays} onChange={(e) => setFnf((f) => ({ ...f, unpaidDays: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1"><span>Earned Leave Balance (Days)</span><Input type="number" value={fnf.earnedLeaveDays} onChange={(e) => setFnf((f) => ({ ...f, earnedLeaveDays: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1"><span>Notice Period (+/- Days)</span><Input type="number" value={fnf.noticePayableDays} onChange={(e) => setFnf((f) => ({ ...f, noticePayableDays: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1"><span>Completed Service (Years)</span><Input type="number" step="0.5" value={fnf.yearsCompleted} onChange={(e) => setFnf((f) => ({ ...f, yearsCompleted: Number(e.target.value) || 0 }))} /></label>
              <label className="space-y-1 sm:col-span-3"><span>Pending Bonus / Reimbursements (₹)</span><Input type="number" value={fnf.pendingBonus} onChange={(e) => setFnf((f) => ({ ...f, pendingBonus: Number(e.target.value) || 0 }))} /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Unpaid Salary</p><p className="font-semibold">{formatInr(fnfResult.unpaidSalary)}</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Leave Encashment</p><p className="font-semibold">{formatInr(fnfResult.leaveEncashment)}</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Statutory Gratuity (≥5 yrs)</p><p className="font-semibold">{formatInr(fnfResult.gratuity)}</p></div>
              <div className="rounded-lg border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">Est. Gross FnF Payout</p><p className="text-xl font-extrabold text-primary">{formatInr(fnfResult.totalSettlement)}</p></div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "payslip" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="inline-flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Printable Salary Slip Generator</span>
              <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="mr-1.5 h-3.5 w-3.5" /> Print / Save PDF
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3 text-xs print:hidden">
              <label className="space-y-1"><span>Company Name</span><Input value={slipOrg} onChange={(e) => setSlipOrg(e.target.value)} /></label>
              <label className="space-y-1"><span>Employee Name</span><Input value={slipEmp} onChange={(e) => setSlipEmp(e.target.value)} /></label>
              <label className="space-y-1"><span>Pay Period</span><Input value={slipMonth} onChange={(e) => setSlipMonth(e.target.value)} /></label>
            </div>
            <div className="rounded-xl border bg-white p-6 text-slate-900 space-y-4 text-xs">
              <div className="flex justify-between border-b pb-3">
                <div>
                  <p className="text-base font-bold">{slipOrg}</p>
                  <p className="text-slate-500">Salary Slip — {slipMonth}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{slipEmp}</p>
                  <p className="text-slate-500">Tax Regime: {regime.toUpperCase()} ({fy})</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="font-bold border-b pb-1">Earnings (Monthly)</p>
                  <div className="flex justify-between"><span>Basic Salary</span><span>{formatInr(ctcResult.basic / 12)}</span></div>
                  <div className="flex justify-between"><span>HRA</span><span>{formatInr(ctcResult.hra / 12)}</span></div>
                  <div className="flex justify-between"><span>Special Allowance</span><span>{formatInr(ctcResult.specialAllowance / 12)}</span></div>
                  <div className="flex justify-between font-bold border-t pt-1"><span>Gross Earnings</span><span>{formatInr(ctcResult.grossAnnual / 12)}</span></div>
                </div>
                <div className="space-y-1.5">
                  <p className="font-bold border-b pb-1">Deductions (Monthly)</p>
                  <div className="flex justify-between"><span>Employee EPF</span><span>{formatInr(ctcResult.employeePf / 12)}</span></div>
                  <div className="flex justify-between"><span>Professional Tax</span><span>{formatInr(ctcResult.ptAnnual / 12)}</span></div>
                  <div className="flex justify-between"><span>Monthly TDS</span><span>{formatInr(ctcResult.tax.monthlyTds)}</span></div>
                  <div className="flex justify-between font-bold border-t pt-1"><span>Total Deductions</span><span>{formatInr(ctcResult.employeePf / 12 + ctcResult.ptAnnual / 12 + ctcResult.tax.monthlyTds)}</span></div>
                </div>
              </div>
              <div className="rounded-lg bg-slate-100 p-3 flex justify-between items-center text-sm font-bold">
                <span>Net Take-Home Pay</span>
                <span>{formatInr(ctcResult.monthlyInHand)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
