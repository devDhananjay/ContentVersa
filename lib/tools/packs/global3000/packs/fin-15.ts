import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

interface CountryVat {
  slug: string;
  country: string;
  taxName: string;
  ratePct: number;
  currency: string;
}

const MORE_VATS: CountryVat[] = [
  { slug: "austria-ust-20-vat-calculator", country: "Austria", taxName: "USt (20%)", ratePct: 20, currency: "€" },
  { slug: "belgium-btw-21-vat-calculator", country: "Belgium", taxName: "BTW / TVA (21%)", ratePct: 21, currency: "€" },
  { slug: "denmark-moms-25-vat-calculator", country: "Denmark", taxName: "Moms (25%)", ratePct: 25, currency: "kr" },
  { slug: "finland-alv-25-5-vat-calculator", country: "Finland", taxName: "ALV (25.5%)", ratePct: 25.5, currency: "€" },
  { slug: "portugal-iva-23-vat-calculator", country: "Portugal", taxName: "IVA (23%)", ratePct: 23, currency: "€" },
  { slug: "greece-fpa-24-vat-calculator", country: "Greece", taxName: "FPA / VAT (24%)", ratePct: 24, currency: "€" },
  { slug: "czechia-dph-21-vat-calculator", country: "Czechia", taxName: "DPH (21%)", ratePct: 21, currency: "Kč" },
  { slug: "hungary-afa-27-vat-calculator", country: "Hungary", taxName: "ÁFA (27%)", ratePct: 27, currency: "Ft" },
  { slug: "romania-tva-19-vat-calculator", country: "Romania", taxName: "TVA (19%)", ratePct: 19, currency: "RON " },
  { slug: "turkey-kdv-20-vat-calculator", country: "Turkey", taxName: "KDV (20%)", ratePct: 20, currency: "₺" },
  { slug: "israel-maam-18-vat-calculator", country: "Israel", taxName: "Ma'am / VAT (18%)", ratePct: 18, currency: "₪" },
  { slug: "bahrain-vat-10-calculator", country: "Bahrain", taxName: "VAT (10%)", ratePct: 10, currency: "BHD " },
  { slug: "oman-vat-5-calculator", country: "Oman", taxName: "VAT (5%)", ratePct: 5, currency: "OMR " },
  { slug: "egypt-vat-14-calculator", country: "Egypt", taxName: "VAT (14%)", ratePct: 14, currency: "E£" },
  { slug: "kenya-vat-16-calculator", country: "Kenya", taxName: "VAT (16%)", ratePct: 16, currency: "KES " },
  { slug: "morocco-tva-20-calculator", country: "Morocco", taxName: "TVA (20%)", ratePct: 20, currency: "MAD " },
  { slug: "chile-iva-19-vat-calculator", country: "Chile", taxName: "IVA (19%)", ratePct: 19, currency: "CLP$" },
  { slug: "colombia-iva-19-vat-calculator", country: "Colombia", taxName: "IVA (19%)", ratePct: 19, currency: "COP$" },
  { slug: "peru-igv-18-vat-calculator", country: "Peru", taxName: "IGV (18%)", ratePct: 18, currency: "S/" },
  { slug: "argentina-iva-21-vat-calculator", country: "Argentina", taxName: "IVA (21%)", ratePct: 21, currency: "ARS$" },
  { slug: "taiwan-business-tax-5-calculator", country: "Taiwan", taxName: "Business Tax (5%)", ratePct: 5, currency: "NT$" },
  { slug: "croatia-pdv-25-vat-calculator", country: "Croatia", taxName: "PDV (25%)", ratePct: 25, currency: "€" },
  { slug: "slovakia-dph-23-vat-calculator", country: "Slovakia", taxName: "DPH (23%)", ratePct: 23, currency: "€" },
];

const vatTools: CalcToolDef[] = MORE_VATS.map((c) =>
  calcDef({
    slug: c.slug,
    hub: "finance",
    title: `${c.country} ${c.taxName} Inclusive & Exclusive Calculator`,
    description: `Add or extract ${c.country}'s standard ${c.taxName} from any net or gross invoice total.`,
    keywords: [`${c.country.toLowerCase()} vat calculator`, c.taxName.toLowerCase(), "vat invoice"],
    fields: [numField("amount", `Amount (${c.currency.trim()})`, 1000, { min: 0.01, max: 1e12 })],
    compute(v) {
      const amt = Math.max(0.01, n(v.amount, 1000));
      const r = c.ratePct / 100;
      const netFromGross = amt / (1 + r);
      const taxInGross = amt - netFromGross;
      const grossFromNet = amt * (1 + r);
      return {
        primary: { label: `Gross Total (+${c.ratePct}% added)`, value: `${c.currency}${fmtNum(grossFromNet, 2)}` },
        metrics: [
          { label: `Net Excl. Tax (if amt was gross)`, value: `${c.currency}${fmtNum(netFromGross, 2)}` },
          { label: "Embedded Tax Amount", value: `${c.currency}${fmtNum(taxInGross, 2)}` },
        ],
      };
    },
  })
);

export const calc: CalcToolDef[] = [
  ...vatTools,
  calcDef({
    slug: "saas-burn-multiple-efficiency-calc",
    hub: "finance",
    title: "SaaS Burn Multiple (Net Burn / Net New ARR) Calculator",
    description: "Evaluate startup capital efficiency using David Sacks' Burn Multiple benchmark (< 1.5× is great).",
    keywords: ["burn multiple calculator", "saas capital efficiency", "startup burn"],
    fields: [
      numField("netBurn", "Quarterly or Annual Net Burn ($)", 600000, { min: 0, max: 1e11 }),
      numField("netNewArr", "Net New ARR Added ($)", 500000, { min: 1, max: 1e11 }),
    ],
    compute(v) {
      const bm = Math.max(0, n(v.netBurn, 600000)) / Math.max(1, n(v.netNewArr, 500000));
      const tier = bm <= 1 ? "Amazing (≤ 1.0×)" : bm <= 1.5 ? "Great (1.0–1.5×)" : bm <= 2.5 ? "Mediocre (1.5–2.5×)" : "High Burn (> 2.5×)";
      return {
        primary: { label: "SaaS Burn Multiple", value: `${fmtNum(bm, 2)}×` },
        metrics: [{ label: "Efficiency Rating", value: tier }],
      };
    },
  }),
  calcDef({
    slug: "saas-quick-ratio-mrr-momentum-calc",
    hub: "finance",
    title: "SaaS Quick Ratio (MRR Growth Efficiency) Calculator",
    description: "Compute SaaS Quick Ratio = (New MRR + Expansion MRR) / (Churned MRR + Contraction MRR).",
    keywords: ["saas quick ratio calculator", "mrr momentum", "churn growth"],
    fields: [
      numField("newMrr", "New MRR ($)", 25000, { min: 0, max: 1e9 }),
      numField("expMrr", "Expansion MRR ($)", 15000, { min: 0, max: 1e9 }),
      numField("churnMrr", "Churned MRR ($)", 6000, { min: 0, max: 1e9 }),
      numField("conMrr", "Contraction MRR ($)", 2000, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const added = Math.max(0, n(v.newMrr, 25000)) + Math.max(0, n(v.expMrr, 15000));
      const lost = Math.max(1, n(v.churnMrr, 6000) + n(v.conMrr, 2000));
      const qr = added / lost;
      return {
        primary: { label: "SaaS Quick Ratio", value: `${fmtNum(qr, 2)}×` },
        metrics: [{ label: "Net New MRR", value: fmtUsd(added - lost, 0) }],
      };
    },
  }),
  calcDef({
    slug: "price-to-book-bvps-valuation-calc",
    hub: "finance",
    title: "Book Value Per Share (BVPS) & Price-to-Book (P/B) Calc",
    description: "Calculate Book Value per Share and P/B ratio from shareholders' equity, preferred equity, shares, and price.",
    keywords: ["price to book calculator", "bvps", "value investing"],
    fields: [
      numField("equity", "Total Shareholders' Equity ($M)", 400, { min: 0, max: 1e8 }),
      numField("sharesM", "Diluted Shares Outstanding (M)", 50, { min: 0.01, max: 1e8 }),
      numField("price", "Current Stock Price ($)", 18, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const bvps = Math.max(0, n(v.equity, 400)) / Math.max(0.01, n(v.sharesM, 50));
      const pb = Math.max(0.01, n(v.price, 18)) / Math.max(0.001, bvps);
      return {
        primary: { label: "Price-to-Book (P/B) Ratio", value: `${fmtNum(pb, 2)}×` },
        metrics: [{ label: "Book Value Per Share (BVPS)", value: fmtUsd(bvps, 2) }],
      };
    },
  }),
  calcDef({
    slug: "home-equity-ltv-available-heloc-calc",
    hub: "finance",
    title: "Home Equity LTV (Loan-to-Value) & Max HELOC Calculator",
    description: "Calculate current mortgage Loan-to-Value (LTV %) and borrowable home equity up to an 80% or 85% CLTV limit.",
    keywords: ["home equity ltv calculator", "heloc limit", "loan to value"],
    fields: [
      numField("homeVal", "Current Home Market Value ($)", 500000, { min: 10000, max: 1e9 }),
      numField("mortgageBal", "Remaining Mortgage Balance ($)", 310000, { min: 0, max: 1e9 }),
      numField("maxCltvPct", "Lender Max CLTV Limit (%)", 80, { min: 50, max: 95 }),
    ],
    compute(v) {
      const val = Math.max(10000, n(v.homeVal, 500000));
      const bal = Math.max(0, n(v.mortgageBal, 310000));
      const ltv = (bal / val) * 100;
      const avail = Math.max(0, val * (Math.max(50, n(v.maxCltvPct, 80)) / 100) - bal);
      return {
        primary: { label: "Current LTV Ratio", value: fmtPct(ltv, 1) },
        metrics: [
          { label: "Total Home Equity", value: fmtUsd(Math.max(0, val - bal), 0) },
          { label: "Borrowable HELOC Line", value: fmtUsd(avail, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "credit-card-minimum-payment-trap-calc",
    hub: "finance",
    title: "Credit Card Minimum Payment Payoff Time & Interest Calc",
    description: "See how many months and total interest a credit card balance costs when paying only a fixed monthly payment.",
    keywords: ["credit card payoff calculator", "minimum payment interest", "debt free"],
    fields: [
      numField("balance", "Card Balance ($)", 5000, { min: 50, max: 500000 }),
      numField("aprPct", "Card APR (%)", 22.9, { min: 1, max: 45, step: 0.1 }),
      numField("monthlyPmt", "Monthly Payment ($)", 150, { min: 10, max: 100000 }),
    ],
    compute(v) {
      let bal = Math.max(50, n(v.balance, 5000));
      const rMo = Math.max(0.001, n(v.aprPct, 22.9)) / 100 / 12;
      const pmt = Math.max(10, n(v.monthlyPmt, 150));
      if (pmt <= bal * rMo) {
        return {
          primary: { label: "Payoff Status", value: "Never (Payment ≤ Monthly Interest)" },
          metrics: [{ label: "First Month Interest", value: fmtUsd(bal * rMo, 2) }],
        };
      }
      let mos = 0, totInt = 0;
      while (bal > 0 && mos < 600) {
        const interest = bal * rMo;
        totInt += interest;
        bal = bal + interest - pmt;
        mos++;
      }
      return {
        primary: { label: "Months to Pay Off", value: `${mos} months (${fmtNum(mos / 12, 1)} yrs)` },
        metrics: [{ label: "Total Interest Paid", value: fmtUsd(totInt, 0) }],
      };
    },
  }),
];
