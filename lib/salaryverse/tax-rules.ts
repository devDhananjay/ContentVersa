export type FinancialYearId = "FY2024-25" | "FY2025-26" | "FY2026-27";
export type TaxRegime = "new" | "old";

export interface TaxSlab {
  upTo: number; // Infinity for top slab
  rate: number; // percentage e.g. 5, 10, 20, 30
}

export interface SalaryFyRule {
  id: FinancialYearId;
  label: string;
  verifiedOn: string;
  sourceUrl: string;
  newRegime: {
    stdDeduction: number;
    rebate87ALimit: number;
    slabs: TaxSlab[];
  };
  oldRegime: {
    stdDeduction: number;
    rebate87ALimit: number;
    slabs: TaxSlab[];
  };
  cessRate: number; // 0.04
  epsWageCapMonthly: number; // 15000
}

export const SALARY_FY_RULES: Record<FinancialYearId, SalaryFyRule> = {
  "FY2024-25": {
    id: "FY2024-25",
    label: "FY 2024-25 (AY 2025-26)",
    verifiedOn: "2026-12-10",
    sourceUrl: "https://www.incometax.gov.in/",
    newRegime: {
      stdDeduction: 75_000,
      rebate87ALimit: 700_000,
      slabs: [
        { upTo: 300_000, rate: 0 },
        { upTo: 700_000, rate: 5 },
        { upTo: 1_000_000, rate: 10 },
        { upTo: 1_200_000, rate: 15 },
        { upTo: 1_500_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    oldRegime: {
      stdDeduction: 50_000,
      rebate87ALimit: 500_000,
      slabs: [
        { upTo: 250_000, rate: 0 },
        { upTo: 500_000, rate: 5 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    cessRate: 0.04,
    epsWageCapMonthly: 15_000,
  },
  "FY2025-26": {
    id: "FY2025-26",
    label: "FY 2025-26 (AY 2026-27)",
    verifiedOn: "2026-12-10",
    sourceUrl: "https://www.incometax.gov.in/",
    newRegime: {
      stdDeduction: 75_000,
      rebate87ALimit: 1_200_000,
      slabs: [
        { upTo: 400_000, rate: 0 },
        { upTo: 800_000, rate: 5 },
        { upTo: 1_200_000, rate: 10 },
        { upTo: 1_600_000, rate: 15 },
        { upTo: 2_000_000, rate: 20 },
        { upTo: 2_400_000, rate: 25 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    oldRegime: {
      stdDeduction: 50_000,
      rebate87ALimit: 500_000,
      slabs: [
        { upTo: 250_000, rate: 0 },
        { upTo: 500_000, rate: 5 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    cessRate: 0.04,
    epsWageCapMonthly: 15_000,
  },
  "FY2026-27": {
    id: "FY2026-27",
    label: "FY 2026-27 (AY 2027-28)",
    verifiedOn: "2026-12-10",
    sourceUrl: "https://www.incometax.gov.in/",
    newRegime: {
      stdDeduction: 75_000,
      rebate87ALimit: 1_200_000,
      slabs: [
        { upTo: 400_000, rate: 0 },
        { upTo: 800_000, rate: 5 },
        { upTo: 1_200_000, rate: 10 },
        { upTo: 1_600_000, rate: 15 },
        { upTo: 2_000_000, rate: 20 },
        { upTo: 2_400_000, rate: 25 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    oldRegime: {
      stdDeduction: 50_000,
      rebate87ALimit: 500_000,
      slabs: [
        { upTo: 250_000, rate: 0 },
        { upTo: 500_000, rate: 5 },
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ],
    },
    cessRate: 0.04,
    epsWageCapMonthly: 15_000,
  },
};

export const STATE_PT_MONTHLY: Record<string, { label: string; annualMax: number }> = {
  MH: { label: "Maharashtra (₹2,500/yr · ₹200/mo + ₹300 Feb)", annualMax: 2500 },
  KA: { label: "Karnataka (₹2,400/yr · ₹200/mo for salary ≥₹25k)", annualMax: 2400 },
  WB: { label: "West Bengal (₹2,400/yr max)", annualMax: 2400 },
  TS: { label: "Telangana / AP (₹2,400/yr · ₹200/mo)", annualMax: 2400 },
  GJ: { label: "Gujarat (₹2,400/yr · ₹200/mo)", annualMax: 2400 },
  TN: { label: "Tamil Nadu (₹2,500/yr · ₹1,250/half-year)", annualMax: 2500 },
  DL: { label: "Delhi / UP / Haryana / Rajasthan (₹0 PT)", annualMax: 0 },
};

function calcSlabs(taxable: number, slabs: TaxSlab[]): number {
  if (taxable <= 0) return 0;
  let prev = 0;
  let tax = 0;
  for (const s of slabs) {
    if (taxable <= prev) break;
    const slice = Math.min(taxable, s.upTo) - prev;
    tax += slice * (s.rate / 100);
    prev = s.upTo;
  }
  return tax;
}

export type AgeBand = "general" | "senior" | "superSenior";

/** Old-regime basic exemption uplift by age (new regime has no age-based exemption). */
function oldRegimeSlabsForAge(base: TaxSlab[], ageBand: AgeBand): TaxSlab[] {
  if (ageBand === "general") return base;
  const zeroLimit = ageBand === "superSenior" ? 500_000 : 300_000;
  // Replace the leading 0% slab ceiling; keep remaining progressive rates intact.
  const rest = base.filter((s) => s.rate !== 0);
  return [{ upTo: zeroLimit, rate: 0 }, ...rest];
}

export function computeIncomeTax(params: {
  fy: FinancialYearId;
  regime: TaxRegime;
  grossSalaryAnnual: number;
  oldDeductions?: number; // 80C + 80D + HRA + NPS etc.
  ageBand?: AgeBand; // applies to old regime only; default general (under 60)
}) {
  const rule = SALARY_FY_RULES[params.fy];
  const cfg = params.regime === "new" ? rule.newRegime : rule.oldRegime;
  const ageBand = params.ageBand ?? "general";
  const slabs = params.regime === "old" ? oldRegimeSlabsForAge(cfg.slabs, ageBand) : cfg.slabs;
  const extraDeductions = params.regime === "old" ? Math.max(0, params.oldDeductions ?? 0) : 0;
  // Sanity-cap so UI typos cannot invent unlimited Chapter VI-A / HRA relief (not a statutory hard cap).
  const cappedExtra = params.regime === "old" ? Math.min(extraDeductions, 1_500_000) : 0;
  const taxableIncome = Math.max(0, params.grossSalaryAnnual - cfg.stdDeduction - cappedExtra);

  let baseTax = calcSlabs(taxableIncome, slabs);
  if (taxableIncome <= cfg.rebate87ALimit) {
    baseTax = 0;
  } else if (params.regime === "new") {
    // Marginal relief above 87A limit (tax cannot exceed income over limit)
    const excessIncome = taxableIncome - cfg.rebate87ALimit;
    if (baseTax > excessIncome) baseTax = excessIncome;
  }

  // Surcharge (illustrative slabs on income-tax before cess; education cess applies on tax+surcharge)
  let surcharge = 0;
  if (taxableIncome > 5_000_000) {
    const rate =
      taxableIncome > 20_000_000 ? 0.37 : taxableIncome > 10_000_000 ? 0.25 : taxableIncome > 5_000_000 ? 0.1 : 0;
    // Finance Act post-FY24-25 new-regime surcharge cap is generally 25% for top slab; keep conservative.
    const effectiveRate = params.regime === "new" && rate > 0.25 ? 0.25 : rate;
    surcharge = baseTax * effectiveRate;
  }

  const cess = (baseTax + surcharge) * rule.cessRate;
  const totalTax = Math.round(baseTax + surcharge + cess);
  return {
    stdDeduction: cfg.stdDeduction,
    extraDeductions: cappedExtra,
    taxableIncome,
    baseTax: Math.round(baseTax),
    surcharge: Math.round(surcharge),
    cess: Math.round(cess),
    totalTax,
    monthlyTds: Math.round(totalTax / 12),
    ageBand,
  };
}

export function computeCtcBreakdown(input: {
  fy: FinancialYearId;
  regime: TaxRegime;
  ctc: number;
  basicPct: number;
  hraPctOfBasic: number;
  pfRatePct: number;
  includeGratuity: boolean;
  stateCode: string;
  oldDeductions: number;
  ageBand?: AgeBand;
}) {
  const basic = (input.ctc * input.basicPct) / 100;
  const hra = (basic * input.hraPctOfBasic) / 100;
  const employeePf = (basic * input.pfRatePct) / 100;
  const employerPf = employeePf;
  const epsMonthly = Math.min(basic / 12, SALARY_FY_RULES[input.fy].epsWageCapMonthly) * 0.0833;
  const epsAnnual = Math.round(epsMonthly * 12);
  const gratuity = input.includeGratuity ? basic * 0.0481 : 0;
  const grossAnnual = Math.max(0, input.ctc - employerPf - gratuity);
  const specialAllowance = Math.max(0, grossAnnual - basic - hra);
  const ptAnnual = grossAnnual >= 240_000 ? (STATE_PT_MONTHLY[input.stateCode]?.annualMax ?? 0) : 0;
  const tax = computeIncomeTax({
    fy: input.fy,
    regime: input.regime,
    grossSalaryAnnual: grossAnnual,
    oldDeductions: input.oldDeductions,
    ageBand: input.ageBand,
  });
  const netAnnual = Math.max(0, grossAnnual - employeePf - ptAnnual - tax.totalTax);
  const monthlyInHand = netAnnual / 12;
  const dailyPay = monthlyInHand / 30;
  const hourlyPay = monthlyInHand / 176; // ~22 working days * 8 hrs

  return {
    basic,
    hra,
    specialAllowance,
    employerPf,
    epsAnnual,
    gratuity,
    grossAnnual,
    employeePf,
    ptAnnual,
    tax,
    netAnnual,
    monthlyInHand,
    dailyPay,
    hourlyPay,
  };
}

export function computeFnfSettlement(input: {
  monthlyGross: number;
  monthlyBasic: number;
  unpaidDays: number;
  earnedLeaveDays: number;
  noticePayableDays: number; // positive = company pays employee; negative = recovery from employee
  yearsCompleted: number;
  pendingBonus: number;
}) {
  const unpaidSalary = (input.monthlyGross / 30) * input.unpaidDays;
  const leaveEncashment = (input.monthlyBasic / 30) * input.earnedLeaveDays;
  const noticeAdjustment = (input.monthlyBasic / 30) * input.noticePayableDays;
  const gratuity = input.yearsCompleted >= 5 ? (15 / 26) * input.monthlyBasic * input.yearsCompleted : 0;
  const totalSettlement = Math.max(0, unpaidSalary + leaveEncashment + noticeAdjustment + gratuity + input.pendingBonus);
  return {
    unpaidSalary: Math.round(unpaidSalary),
    leaveEncashment: Math.round(leaveEncashment),
    noticeAdjustment: Math.round(noticeAdjustment),
    gratuity: Math.round(gratuity),
    totalSettlement: Math.round(totalSettlement),
  };
}
