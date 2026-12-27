import { calcDef, numField, selField, chkField, n, s, b, fmtNum } from "../global1000/helpers";
import type { CalcToolDef } from "../../verse-types";

export interface TaxBracket {
  upTo: number; // upper bound of taxable income in local currency; Infinity for top bracket
  rate: number; // e.g., 0.22 for 22%
}

export function computeProgressiveTax(taxable: number, brackets: TaxBracket[]): { tax: number; marginal: number } {
  const inc = Math.max(0, taxable);
  let prev = 0;
  let tax = 0;
  let marginal = brackets[0]?.rate ?? 0;
  for (const br of brackets) {
    if (inc <= prev) break;
    const slice = Math.min(inc, br.upTo) - prev;
    if (slice > 0) {
      tax += slice * br.rate;
      marginal = br.rate;
    }
    prev = br.upTo;
  }
  return { tax, marginal };
}

export function bracketTaxTool(spec: {
  slug: string;
  hub: "finance" | "india";
  title: string;
  description: string;
  keywords: string[];
  currencySymbol: string;
  defaultIncome: number;
  standardDeduction: number;
  brackets: TaxBracket[];
  socialRate?: number;
  socialCap?: number;
  jurisdiction: string;
  effectiveYear: string;
}): CalcToolDef {
  return calcDef({
    slug: spec.slug,
    hub: spec.hub,
    title: spec.title,
    description: spec.description,
    keywords: spec.keywords,
    disclaimer: `Planning estimate for ${spec.jurisdiction} (${spec.effectiveYear}). Verify official filing rules before submitting taxes.`,
    fields: [
      numField("gross", `Annual Gross Income (${spec.currencySymbol})`, spec.defaultIncome, { min: 0, max: 1e9 }),
      numField("deduction", `Deductions / Allowance (${spec.currencySymbol})`, spec.standardDeduction, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const gross = Math.max(0, n(v.gross, spec.defaultIncome));
      const ded = Math.max(0, n(v.deduction, spec.standardDeduction));
      const taxable = Math.max(0, gross - ded);
      const { tax, marginal } = computeProgressiveTax(taxable, spec.brackets);
      const socialBase = spec.socialCap ? Math.min(gross, spec.socialCap) : gross;
      const social = spec.socialRate ? socialBase * spec.socialRate : 0;
      const totalTax = tax + social;
      const net = Math.max(0, gross - totalTax);
      const eff = gross > 0 ? (totalTax / gross) * 100 : 0;
      return {
        primary: { label: "Estimated Annual Net Pay", value: `${spec.currencySymbol}${fmtNum(net, 0)}` },
        metrics: [
          { label: "Income Tax", value: `${spec.currencySymbol}${fmtNum(tax, 0)}` },
          ...(spec.socialRate ? [{ label: "Social / Payroll Contribution", value: `${spec.currencySymbol}${fmtNum(social, 0)}` }] : []),
          { label: "Effective Total Rate", value: `${fmtNum(eff, 2)}%` },
          { label: "Top Marginal Bracket", value: `${fmtNum(marginal * 100, 1)}%` },
          { label: "Monthly Take-Home", value: `${spec.currencySymbol}${fmtNum(net / 12, 0)}` },
        ],
      };
    },
  });
}

export function unitPairTool(spec: {
  slug: string;
  hub?: "lifestyle" | "education";
  title: string;
  description: string;
  keywords: string[];
  fromUnit: string;
  toUnit: string;
  factor: number; // to = from * factor + offset (default offset 0)
  offset?: number;
  defaultVal?: number;
  decimals?: number;
}): CalcToolDef {
  const decimals = spec.decimals ?? 4;
  const def = spec.defaultVal ?? 1;
  const offset = spec.offset ?? 0;
  return calcDef({
    slug: spec.slug,
    hub: spec.hub ?? "lifestyle",
    title: spec.title,
    description: spec.description,
    keywords: spec.keywords,
    fields: [
      numField("val", `Input Value`, def, { min: -1e12, max: 1e12, step: 0.01 }),
      selField("dir", "Conversion Direction", "forward", [
        { label: `${spec.fromUnit} → ${spec.toUnit}`, value: "forward" },
        { label: `${spec.toUnit} → ${spec.fromUnit}`, value: "reverse" },
      ]),
    ],
    compute(v) {
      const val = n(v.val, def);
      const forward = s(v.dir, "forward") === "forward";
      const out = forward ? val * spec.factor + offset : (val - offset) / spec.factor;
      return {
        primary: {
          label: forward ? `Result (${spec.toUnit})` : `Result (${spec.fromUnit})`,
          value: `${fmtNum(out, decimals)} ${forward ? spec.toUnit : spec.fromUnit}`,
        },
        metrics: [
          { label: "Input", value: `${fmtNum(val, decimals)} ${forward ? spec.fromUnit : spec.toUnit}` },
          { label: "Factor", value: forward ? `× ${spec.factor}` : `÷ ${spec.factor}` },
        ],
      };
    },
  });
}

export function normalCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p =
    d *
    t *
    (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}
