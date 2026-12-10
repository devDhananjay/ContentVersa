import { z } from "zod";

export const financeRuleSchema = z.object({
  id: z.string().trim().min(3).max(20),
  label: z.string().trim().min(4).max(80),
  effectiveFrom: z.string().date(),
  verifiedOn: z.string().date(),
  sourceLabel: z.string().trim().min(3).max(120),
  sourceUrl: z.string().trim().url().refine((u) => u.startsWith("https://"), "Use an HTTPS official source URL."),
  esiWageCeilingMonthly: z.number().min(1000).max(200_000),
  esiEmployeeRatePct: z.number().min(0).max(20),
  esiEmployerRatePct: z.number().min(0).max(20),
  gratuityTaxExemptCap: z.number().min(100_000).max(50_000_000),
  epfStatutoryRatePct: z.number().min(1).max(30),
  sukanyaDefaultRatePct: z.number().min(1).max(15),
  ppfDefaultRatePct: z.number().min(1).max(15),
  equityLtcgExemption: z.number().min(0).max(10_000_000),
  equityLtcgRatePct: z.number().min(0).max(50),
  equityStcgRatePct: z.number().min(0).max(50),
});

export type FinanceRuleVersion = z.infer<typeof financeRuleSchema>;

export const FINANCE_RULE_VERSIONS: FinanceRuleVersion[] = [
  {
    id: "FY2025-26",
    label: "FY 2025-26 (AY 2026-27)",
    effectiveFrom: "2025-04-01",
    verifiedOn: "2026-12-10",
    sourceLabel: "Income Tax India, ESIC & EPFO",
    sourceUrl: "https://www.incometax.gov.in/",
    esiWageCeilingMonthly: 21_000,
    esiEmployeeRatePct: 0.75,
    esiEmployerRatePct: 3.25,
    gratuityTaxExemptCap: 2_000_000,
    epfStatutoryRatePct: 12,
    sukanyaDefaultRatePct: 8.2,
    ppfDefaultRatePct: 7.1,
    equityLtcgExemption: 125_000,
    equityLtcgRatePct: 12.5,
    equityStcgRatePct: 20,
  },
  {
    id: "FY2026-27",
    label: "FY 2026-27 (AY 2027-28)",
    effectiveFrom: "2026-04-01",
    verifiedOn: "2026-12-10",
    sourceLabel: "Income Tax India, ESIC & EPFO",
    sourceUrl: "https://www.incometax.gov.in/",
    esiWageCeilingMonthly: 21_000,
    esiEmployeeRatePct: 0.75,
    esiEmployerRatePct: 3.25,
    gratuityTaxExemptCap: 2_000_000,
    epfStatutoryRatePct: 12,
    sukanyaDefaultRatePct: 8.2,
    ppfDefaultRatePct: 7.1,
    equityLtcgExemption: 125_000,
    equityLtcgRatePct: 12.5,
    equityStcgRatePct: 20,
  },
];

export const DEFAULT_FINANCE_RULES = FINANCE_RULE_VERSIONS[0];

export function formatInr(amount: number, decimals = 0): string {
  if (!Number.isFinite(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatPct(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return "0%";
  return `${val.toFixed(decimals)}%`;
}
