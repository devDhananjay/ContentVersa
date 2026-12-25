import { formatInr, formatPct } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type StateStampSpec = {
  slug: string;
  state: string;
  malePct: number;
  femalePct: number;
  regPct: number;
};

function makeStateStampTool(s: StateStampSpec): CalcToolDef {
  return {
    slug: s.slug,
    hub: "finance",
    ymylKind: "finance",
    title: `${s.state} Stamp Duty & Property Registration Calculator`,
    description: `Estimate ${s.state} property stamp duty (male/female/joint) and registration charges from property value.`,
    keywords: [`${s.state.toLowerCase()} stamp duty calculator`, `${s.state.toLowerCase()} property registration charges`],
    lastUpdated: UPDATED,
    disclaimer: `Indicative ${s.state} stamp duty and registration slabs. Confirm exact circle/ready-reckoner rate and municipal surcharge on the state IGR portal.`,
    fields: [
      { id: "val", label: "Property Agreement / Circle Value (₹)", type: "number", defaultValue: 6000000, min: 100000, step: 100000 },
      {
        id: "buyer",
        label: "Buyer Category",
        type: "select",
        defaultValue: "male",
        options: [
          { label: `Male (${s.malePct}%)`, value: "male" },
          { label: `Female (${s.femalePct}%)`, value: "female" },
          { label: `Joint (${((s.malePct + s.femalePct) / 2).toFixed(1)}%)`, value: "joint" },
        ],
      },
    ],
    compute(v) {
      const val = Math.max(100000, num(v.val, 6000000));
      const b = String(v.buyer);
      const sdPct = b === "female" ? s.femalePct : b === "joint" ? (s.malePct + s.femalePct) / 2 : s.malePct;
      const sd = (val * sdPct) / 100;
      const reg = (val * s.regPct) / 100;
      return {
        metrics: [
          { label: "Total Stamp Duty + Registration", value: formatInr(sd + reg), highlight: true },
          { label: `Stamp Duty (${sdPct.toFixed(1)}%)`, value: formatInr(sd) },
          { label: `Registration (${s.regPct}%)`, value: formatInr(reg) },
        ],
      };
    },
  };
}

const STATE_STAMP_SPECS: StateStampSpec[] = [
  { slug: "stamp-duty-maharashtra", state: "Maharashtra", malePct: 6, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-delhi", state: "Delhi", malePct: 6, femalePct: 4, regPct: 1 },
  { slug: "stamp-duty-uttar-pradesh", state: "Uttar Pradesh", malePct: 7, femalePct: 6, regPct: 1 },
  { slug: "stamp-duty-karnataka", state: "Karnataka", malePct: 5, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-tamil-nadu", state: "Tamil Nadu", malePct: 7, femalePct: 7, regPct: 2 },
  { slug: "stamp-duty-telangana", state: "Telangana", malePct: 5.5, femalePct: 5.5, regPct: 0.5 },
  { slug: "stamp-duty-andhra-pradesh", state: "Andhra Pradesh", malePct: 5, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-gujarat", state: "Gujarat", malePct: 4.9, femalePct: 4.9, regPct: 1 },
  { slug: "stamp-duty-rajasthan", state: "Rajasthan", malePct: 6, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-west-bengal", state: "West Bengal", malePct: 6, femalePct: 6, regPct: 1 },
  { slug: "stamp-duty-madhya-pradesh", state: "Madhya Pradesh", malePct: 7.5, femalePct: 5.5, regPct: 3 },
  { slug: "stamp-duty-haryana", state: "Haryana", malePct: 7, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-punjab", state: "Punjab", malePct: 7, femalePct: 5, regPct: 1 },
  { slug: "stamp-duty-bihar", state: "Bihar", malePct: 6, femalePct: 5.7, regPct: 2 },
  { slug: "stamp-duty-kerala", state: "Kerala", malePct: 8, femalePct: 8, regPct: 2 },
  { slug: "stamp-duty-odisha", state: "Odisha", malePct: 5, femalePct: 4, regPct: 2 },
  { slug: "stamp-duty-assam", state: "Assam", malePct: 8.25, femalePct: 6, regPct: 2 },
  { slug: "stamp-duty-jharkhand", state: "Jharkhand", malePct: 4, femalePct: 4, regPct: 3 },
  { slug: "stamp-duty-uttarakhand", state: "Uttarakhand", malePct: 5, femalePct: 3.75, regPct: 2 },
  { slug: "stamp-duty-goa", state: "Goa", malePct: 4, femalePct: 4, regPct: 2 },
];

type SimpleCalcSpec = {
  slug: string;
  hub: CalcToolDef["hub"];
  title: string;
  description: string;
  keywords: string[];
  ymylKind?: CalcToolDef["ymylKind"];
  disclaimer?: string;
  fields: CalcToolDef["fields"];
  compute: CalcToolDef["compute"];
};

function makeTool(s: SimpleCalcSpec): CalcToolDef {
  return { ...s, lastUpdated: UPDATED };
}

export const specializedFinanceTools: CalcToolDef[] = [
  ...STATE_STAMP_SPECS.map(makeStateStampTool),
  makeTool({
    slug: "ltcg-equity-exemption-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "Equity LTCG Tax Calculator (12.5% above ₹1.25 Lakh)",
    description: "Calculate Long-Term Capital Gains tax on listed shares and equity mutual funds in India.",
    keywords: ["ltcg equity calculator", "1.25 lakh exemption calculator"],
    fields: [
      { id: "buy", label: "Total Purchase Cost (₹)", type: "number", defaultValue: 500000, min: 0, step: 10000 },
      { id: "sell", label: "Total Sale Value (₹)", type: "number", defaultValue: 850000, min: 0, step: 10000 },
    ],
    compute(v) {
      const gain = Math.max(0, num(v.sell, 850000) - num(v.buy, 500000));
      const taxable = Math.max(0, gain - 125000);
      const tax = taxable * 0.125 * 1.04;
      return {
        metrics: [
          { label: "LTCG Tax (+4% Cess)", value: formatInr(tax), highlight: true },
          { label: "Taxable Gain (after ₹1.25L)", value: formatInr(taxable) },
          { label: "Net Post-Tax Gain", value: formatInr(gain - tax) },
        ],
      };
    },
  }),
  makeTool({
    slug: "stcg-equity-20pct-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "Equity STCG Tax Calculator (20% u/s 111A)",
    description: "Calculate Short-Term Capital Gains tax (20% + 4% cess) on listed equity held ≤ 12 months.",
    keywords: ["stcg equity calculator", "111a tax calculator"],
    fields: [
      { id: "buy", label: "Purchase Cost (₹)", type: "number", defaultValue: 300000, min: 0, step: 10000 },
      { id: "sell", label: "Sale Value (₹)", type: "number", defaultValue: 390000, min: 0, step: 10000 },
    ],
    compute(v) {
      const gain = Math.max(0, num(v.sell, 390000) - num(v.buy, 300000));
      const tax = gain * 0.2 * 1.04;
      return {
        metrics: [
          { label: "STCG Tax (20% + 4% Cess)", value: formatInr(tax), highlight: true },
          { label: "Net Short-Term Gain", value: formatInr(gain - tax) },
        ],
      };
    },
  }),
  makeTool({
    slug: "advance-tax-installment-split",
    hub: "finance",
    ymylKind: "finance",
    title: "Advance Tax Quarterly Installment Split (15% / 45% / 75% / 100%)",
    description: "Split your estimated annual Indian income tax liability into June, Sept, Dec and March deadlines.",
    keywords: ["advance tax installment calculator", "15 june advance tax"],
    fields: [{ id: "tax", label: "Estimated Annual Net Tax Liability (₹)", type: "number", defaultValue: 120000, min: 10000, step: 5000 }],
    compute(v) {
      const t = num(v.tax, 120000);
      return {
        metrics: [
          { label: "15 Jun (15%)", value: formatInr(t * 0.15), highlight: true },
          { label: "15 Sep (30% Incremental)", value: formatInr(t * 0.3) },
          { label: "15 Dec (30% Incremental)", value: formatInr(t * 0.3) },
        ],
        breakdown: [
          { label: "15 Mar (Final 25%)", value: formatInr(t * 0.25) },
          { label: "Cumulative Total", value: formatInr(t) },
        ],
      };
    },
  }),
  makeTool({
    slug: "presumptive-tax-44ada-44ad",
    hub: "finance",
    ymylKind: "finance",
    title: "Presumptive Tax u/s 44ADA (Professionals) & 44AD (Business)",
    description: "Calculate taxable presumptive income (50% for 44ADA, 6%/8% for 44AD) for Indian freelancers and MSMEs.",
    keywords: ["44ada calculator", "44ad presumptive tax calculator", "freelancer tax india"],
    fields: [
      { id: "receipts", label: "Annual Gross Receipts / Turnover (₹)", type: "number", defaultValue: 2400000, min: 100000, step: 50000 },
      {
        id: "sec",
        label: "Presumptive Section",
        type: "select",
        defaultValue: "44ada",
        options: [
          { label: "44ADA Professionals (50% deemed profit)", value: "44ada" },
          { label: "44AD Digital Business (6% deemed profit)", value: "44ad-6" },
          { label: "44AD Cash Business (8% deemed profit)", value: "44ad-8" },
        ],
      },
    ],
    compute(v) {
      const r = num(v.receipts, 2400000), s = String(v.sec);
      const pct = s === "44ada" ? 0.5 : s === "44ad-6" ? 0.06 : 0.08;
      const profit = r * pct;
      return {
        metrics: [
          { label: "Deemed Taxable Profit", value: formatInr(profit), highlight: true },
          { label: "Presumptive Rate", value: `${Math.round(pct * 100)}%` },
          { label: "Audit-Free Ceiling", value: s === "44ada" ? "₹75 Lakh" : "₹3 Crore" },
        ],
      };
    },
  }),
  makeTool({
    slug: "home-loan-balance-transfer-roi",
    hub: "finance",
    ymylKind: "finance",
    title: "Home Loan Balance Transfer Savings Calculator",
    description: "Compare existing home loan EMI vs lower refinance rate net of processing fees.",
    keywords: ["home loan balance transfer calculator", "refinance savings india"],
    fields: [
      { id: "bal", label: "Outstanding Principal (₹)", type: "number", defaultValue: 3500000, min: 100000, step: 50000 },
      { id: "oldRate", label: "Current Interest Rate (%)", type: "number", defaultValue: 9.2, min: 5, max: 20, step: 0.1 },
      { id: "newRate", label: "New Offer Rate (%)", type: "number", defaultValue: 8.4, min: 5, max: 20, step: 0.1 },
      { id: "years", label: "Remaining Tenure (Years)", type: "number", defaultValue: 15, min: 1, max: 30, step: 1 },
      { id: "fees", label: "Transfer + Legal Fees (₹)", type: "number", defaultValue: 15000, min: 0, step: 1000 },
    ],
    compute(v) {
      const P = num(v.bal, 3500000), n = num(v.years, 15) * 12;
      const emi = (rate: number) => {
        const r = rate / 1200;
        return (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      };
      const oldE = emi(num(v.oldRate, 9.2)), newE = emi(num(v.newRate, 8.4));
      const netSave = (oldE - newE) * n - num(v.fees, 15000);
      return {
        metrics: [
          { label: "Net Lifetime Savings", value: formatInr(netSave), highlight: true },
          { label: "Monthly EMI Reduction", value: formatInr(oldE - newE) },
          { label: "New Monthly EMI", value: formatInr(newE) },
        ],
      };
    },
  }),
  makeTool({
    slug: "section-80d-health-insurance-tax",
    hub: "finance",
    ymylKind: "finance",
    title: "Section 80D Health Insurance Tax Deduction Calculator",
    description: "Calculate eligible Section 80D medical insurance deduction (self + parents, senior citizen limits).",
    keywords: ["80d deduction calculator", "health insurance tax saving"],
    fields: [
      { id: "selfPrem", label: "Self & Family Premium (₹, cap ₹25k/₹50k)", type: "number", defaultValue: 22000, min: 0, step: 1000 },
      { id: "parentPrem", label: "Parents Premium (₹, senior cap ₹50k)", type: "number", defaultValue: 42000, min: 0, step: 1000 },
      { id: "parentsSenior", label: "Parents are Senior Citizens (60+)", type: "checkbox", defaultValue: true },
      { id: "slab", label: "Tax Slab (%)", type: "number", defaultValue: 30, min: 5, max: 30, step: 5 },
    ],
    compute(v) {
      const selfCap = 25000, parentCap = Boolean(v.parentsSenior) ? 50000 : 25000;
      const ded = Math.min(selfCap, num(v.selfPrem)) + Math.min(parentCap, num(v.parentPrem));
      const taxSave = ded * (num(v.slab, 30) / 100) * 1.04;
      return {
        metrics: [
          { label: "Eligible 80D Deduction", value: formatInr(ded), highlight: true },
          { label: "Tax Saved (Old Regime + Cess)", value: formatInr(taxSave), highlight: true },
        ],
      };
    },
  }),
  makeTool({
    slug: "section-24b-home-loan-tax",
    hub: "finance",
    ymylKind: "finance",
    title: "Section 24(b) & 80C Home Loan Tax Benefit Calculator",
    description: "Calculate Old Regime tax savings on home loan interest (up to ₹2L u/s 24b) and principal (u/s 80C).",
    keywords: ["24b home loan tax calculator", "home loan tax benefit"],
    fields: [
      { id: "interestPaid", label: "Annual Home Loan Interest Paid (₹)", type: "number", defaultValue: 240000, min: 0, step: 5000 },
      { id: "principalPaid", label: "Annual Principal Repaid (₹)", type: "number", defaultValue: 110000, min: 0, step: 5000 },
      { id: "slab", label: "Income Tax Slab (%)", type: "number", defaultValue: 30, min: 5, max: 30, step: 5 },
    ],
    compute(v) {
      const intDed = Math.min(200000, num(v.interestPaid, 240000));
      const prinDed = Math.min(150000, num(v.principalPaid, 110000));
      const totalDed = intDed + prinDed;
      return {
        metrics: [
          { label: "Total Tax Saved (+4% Cess)", value: formatInr(totalDed * (num(v.slab, 30) / 100) * 1.04), highlight: true },
          { label: "24(b) Interest Deduction", value: formatInr(intDed) },
          { label: "80C Principal Deduction", value: formatInr(prinDed) },
        ],
      };
    },
  }),
  makeTool({
    slug: "esic-employee-employer-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "ESIC Contribution Calculator (0.75% Employee + 3.25% Employer)",
    description: "Calculate monthly ESIC deductions for wages up to ₹21,000/month.",
    keywords: ["esic calculator", "esi deduction 0.75 3.25"],
    fields: [{ id: "gross", label: "Monthly Gross Wages (₹, ESIC limit ₹21,000)", type: "number", defaultValue: 18000, min: 1000, step: 500 }],
    compute(v) {
      const g = num(v.gross, 18000);
      if (g > 21000) return { metrics: [{ label: "ESIC Eligibility", value: "Not Applicable (> ₹21,000)", highlight: true }] };
      const emp = Math.ceil(g * 0.0075), er = Math.ceil(g * 0.0325);
      return {
        metrics: [
          { label: "Employee ESIC (0.75%)", value: formatInr(emp), highlight: true },
          { label: "Employer ESIC (3.25%)", value: formatInr(er) },
          { label: "Total ESIC Deposit", value: formatInr(emp + er) },
        ],
      };
    },
  }),
  makeTool({
    slug: "statutory-bonus-act-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "Payment of Bonus Act (8.33% – 20%) Statutory Bonus Calculator",
    description: "Calculate annual statutory bonus under the Payment of Bonus Act (8.33% min to 20% max).",
    keywords: ["statutory bonus calculator", "8.33 percent bonus calculator"],
    fields: [
      { id: "basicDa", label: "Monthly Basic + DA (₹)", type: "number", defaultValue: 15000, min: 1000, step: 500 },
      { id: "pct", label: "Declared Bonus % (8.33% – 20%)", type: "number", defaultValue: 8.33, min: 8.33, max: 20, step: 0.5 },
      { id: "months", label: "Months Worked in FY", type: "number", defaultValue: 12, min: 1, max: 12, step: 1 },
    ],
    compute(v) {
      const wage = Math.min(21000, num(v.basicDa, 15000));
      const calcWage = Math.max(7000, Math.min(wage, 7000));
      const bonus = calcWage * num(v.months, 12) * (num(v.pct, 8.33) / 100);
      return {
        metrics: [
          { label: "Statutory Annual Bonus", value: formatInr(bonus), highlight: true },
          { label: "Calculation Wage Ceiling", value: formatInr(calcWage) },
        ],
      };
    },
  }),
  makeTool({
    slug: "inflation-purchasing-power-erosion",
    hub: "finance",
    ymylKind: "finance",
    title: "Inflation & Purchasing Power Erosion Calculator",
    description: "See what today's ₹1 Lakh or ₹10 Lakh will be worth in real purchasing power after N years.",
    keywords: ["purchasing power calculator", "rupee inflation value calculator"],
    fields: [
      { id: "amt", label: "Amount Today (₹)", type: "number", defaultValue: 1000000, min: 1000, step: 25000 },
      { id: "inf", label: "Annual Inflation (%)", type: "number", defaultValue: 6, min: 1, max: 15, step: 0.5 },
      { id: "years", label: "Years", type: "number", defaultValue: 15, min: 1, max: 50, step: 1 },
    ],
    compute(v) {
      const a = num(v.amt, 1000000), r = num(v.inf, 6) / 100, t = num(v.years, 15);
      const realVal = a / Math.pow(1 + r, t);
      const needed = a * Math.pow(1 + r, t);
      return {
        metrics: [
          { label: "Real Purchasing Power", value: formatInr(realVal), highlight: true },
          { label: "Future Equivalent Needed", value: formatInr(needed) },
          { label: "Value Eroded", value: formatPct(((a - realVal) / a) * 100) },
        ],
      };
    },
  }),
];

export const specializedBusinessTools: CalcToolDef[] = [
  makeTool({
    slug: "dscr-business-loan-ratio",
    hub: "business",
    title: "DSCR (Debt Service Coverage Ratio) Calculator for Bank Loans",
    description: "Check if your business cash flow meets the 1.25x+ DSCR threshold for MSME term loans.",
    keywords: ["dscr calculator", "msme loan dscr ratio"],
    fields: [
      { id: "ebitda", label: "Annual Net Operating Income / EBITDA (₹)", type: "number", defaultValue: 1800000, min: 0, step: 50000 },
      { id: "debtService", label: "Annual Principal + Interest Repayments (₹)", type: "number", defaultValue: 1200000, min: 1, step: 50000 },
    ],
    compute(v) {
      const dscr = num(v.ebitda, 1800000) / Math.max(1, num(v.debtService, 1200000));
      return {
        metrics: [
          { label: "DSCR Ratio", value: `${dscr.toFixed(2)}x`, highlight: true },
          { label: "Bankability Status", value: dscr >= 1.5 ? "Strong (≥ 1.5x)" : dscr >= 1.25 ? "Acceptable (≥ 1.25x)" : "Tight (< 1.25x)" },
        ],
      };
    },
  }),
  makeTool({
    slug: "working-capital-cycle-days",
    hub: "business",
    title: "Cash Conversion & Working Capital Cycle (DIO + DSO − DPO)",
    description: "Calculate how many days cash is tied up in inventory and receivables.",
    keywords: ["cash conversion cycle calculator", "working capital days"],
    fields: [
      { id: "dio", label: "Inventory Days (DIO)", type: "number", defaultValue: 45, min: 0, step: 1 },
      { id: "dso", label: "Receivable Days (DSO)", type: "number", defaultValue: 30, min: 0, step: 1 },
      { id: "dpo", label: "Payable Days (DPO)", type: "number", defaultValue: 25, min: 0, step: 1 },
    ],
    compute(v) {
      const ccc = num(v.dio, 45) + num(v.dso, 30) - num(v.dpo, 25);
      return {
        metrics: [
          { label: "Cash Conversion Cycle", value: `${ccc} days`, highlight: true },
          { label: "Cash Financing Need", value: ccc > 0 ? "Needs Working Capital" : "Negative CCC (Self-Funded)" },
        ],
      };
    },
  }),
  makeTool({
    slug: "gst-itc-net-liability",
    hub: "business",
    title: "GST Input Tax Credit (ITC) & Net Cash Liability Calculator",
    description: "Compute net GST payable in cash after adjusting Output GST against eligible Input Tax Credit.",
    keywords: ["gst itc calculator", "net gst payable calculator"],
    fields: [
      { id: "outputGst", label: "Total Output GST Collected on Sales (₹)", type: "number", defaultValue: 90000, min: 0, step: 1000 },
      { id: "inputItc", label: "Eligible Input Tax Credit — ITC (₹)", type: "number", defaultValue: 62000, min: 0, step: 1000 },
    ],
    compute(v) {
      const out = num(v.outputGst, 90000), itc = num(v.inputItc, 62000);
      return {
        metrics: [
          { label: "Net GST Payable in Cash", value: formatInr(Math.max(0, out - itc)), highlight: true },
          { label: "Carried-Forward ITC Credit", value: formatInr(Math.max(0, itc - out)) },
        ],
      };
    },
  }),
  makeTool({
    slug: "tds-194c-194j-deduction",
    hub: "business",
    title: "Business TDS Calculator (194C Contractor, 194J Professional, 194H)",
    description: "Calculate TDS deduction and net vendor payout under Sections 194C (1%/2%), 194J (2%/10%) and 194H (2%).",
    keywords: ["194c tds calculator", "194j tds calculator", "vendor tds calculator"],
    fields: [
      { id: "bill", label: "Invoice Base Amount excl. GST (₹)", type: "number", defaultValue: 100000, min: 0, step: 1000 },
      {
        id: "rate",
        label: "TDS Section Rate",
        type: "select",
        defaultValue: "10",
        options: [
          { label: "194C Individual Contractor (1%)", value: "1" },
          { label: "194C Company / 194J Tech (2%)", value: "2" },
          { label: "194J Professional Services (10%)", value: "10" },
        ],
      },
    ],
    compute(v) {
      const b = num(v.bill, 100000), r = num(v.rate, 10) / 100;
      const tds = Math.round(b * r);
      return {
        metrics: [
          { label: "TDS to Deduct", value: formatInr(tds), highlight: true },
          { label: "Net Payable to Vendor", value: formatInr(b - tds), highlight: true },
        ],
      };
    },
  }),
  makeTool({
    slug: "upi-pos-mdr-settlement-fee",
    hub: "business",
    title: "Payment Gateway / POS Card MDR Fee & Settlement Calculator",
    description: "Calculate 1.8%–2.5% MDR + 18% GST and net bank settlement for card/gateway transactions.",
    keywords: ["razorpay fee calculator", "pos mdr calculator", "payment gateway fee"],
    fields: [
      { id: "amt", label: "Transaction Amount (₹)", type: "number", defaultValue: 10000, min: 10, step: 100 },
      { id: "mdrPct", label: "Gateway / Card MDR (%)", type: "number", defaultValue: 2.0, min: 0, max: 5, step: 0.1 },
    ],
    compute(v) {
      const a = num(v.amt, 10000), mdr = a * (num(v.mdrPct, 2) / 100), gst = mdr * 0.18;
      return {
        metrics: [
          { label: "Net Bank Settlement", value: formatInr(a - mdr - gst, 2), highlight: true },
          { label: "MDR + 18% GST", value: formatInr(mdr + gst, 2) },
        ],
      };
    },
  }),
];

export const specializedIndiaTools: CalcToolDef[] = [
  makeTool({
    slug: "brick-plaster-masonry-calc",
    hub: "india",
    title: "Brick Wall & Cement Plaster Quantity Calculator",
    description: "Estimate brick count, mortar cement bags and sand for 9-inch or 4.5-inch walls.",
    keywords: ["brick calculator wall", "plaster cement calculator"],
    fields: [
      { id: "lenFt", label: "Wall Length (Feet)", type: "number", defaultValue: 20, min: 1, step: 1 },
      { id: "htFt", label: "Wall Height (Feet)", type: "number", defaultValue: 10, min: 1, step: 1 },
      { id: "thick", label: "Wall Thickness", type: "select", defaultValue: "9", options: [{ label: "9 inch (Outer Wall)", value: "9" }, { label: "4.5 inch (Partition)", value: "4.5" }] },
    ],
    compute(v) {
      const area = num(v.lenFt, 20) * num(v.htFt, 10);
      const bricks = Math.ceil(area * (String(v.thick) === "9" ? 9.5 : 4.75));
      const cementBags = Math.ceil(bricks / 450);
      return {
        metrics: [
          { label: "Estimated Bricks", value: `${bricks.toLocaleString("en-IN")} pcs`, highlight: true },
          { label: "Mortar Cement (50 kg)", value: `${cementBags} bags` },
          { label: "Wall Surface Area", value: `${area} sq ft` },
        ],
      };
    },
  }),
  makeTool({
    slug: "mcb-wire-gauge-sizing-india",
    hub: "india",
    title: "Home Wiring Cable (sq mm) & MCB Breaker Sizing Helper",
    description: "Estimate load current (Amps), MCB rating and copper wire size for Indian 230V appliances.",
    keywords: ["mcb sizing calculator", "wire gauge calculator india"],
    fields: [{ id: "watts", label: "Total Circuit Load (Watts)", type: "number", defaultValue: 2200, min: 50, step: 100 }],
    compute(v) {
      const amps = num(v.watts, 2200) / 230;
      const mcb = amps <= 6 ? 6 : amps <= 10 ? 10 : amps <= 16 ? 16 : amps <= 25 ? 25 : 32;
      const wire = mcb <= 10 ? "1.5 sq mm" : mcb <= 16 ? "2.5 sq mm" : mcb <= 25 ? "4.0 sq mm" : "6.0 sq mm";
      return {
        metrics: [
          { label: "Recommended MCB", value: `${mcb} A`, highlight: true },
          { label: "Copper Wire Size", value: wire, highlight: true },
          { label: "Load Current (@230V)", value: `${amps.toFixed(2)} A` },
        ],
      };
    },
  }),
  makeTool({
    slug: "bldc-fan-led-savings-calc",
    hub: "india",
    title: "BLDC Ceiling Fan & LED Bulb Electricity Savings Calculator",
    description: "Calculate annual ₹ savings when upgrading from 75W induction fans to 28W BLDC fans.",
    keywords: ["bldc fan electricity saving", "led vs cfl savings"],
    fields: [
      { id: "fans", label: "Number of Ceiling Fans", type: "number", defaultValue: 3, min: 1, step: 1 },
      { id: "hours", label: "Daily Usage (Hours)", type: "number", defaultValue: 12, min: 1, max: 24, step: 1 },
      { id: "tariff", label: "Electricity Tariff (₹/unit)", type: "number", defaultValue: 7.5, min: 2, step: 0.5 },
    ],
    compute(v) {
      const savedWatts = num(v.fans, 3) * (75 - 28);
      const savedKwhYr = (savedWatts * num(v.hours, 12) * 365) / 1000;
      return {
        metrics: [
          { label: "Annual Electricity Savings", value: formatInr(savedKwhYr * num(v.tariff, 7.5)), highlight: true },
          { label: "Units Saved per Year", value: `${Math.round(savedKwhYr)} kWh` },
        ],
      };
    },
  }),
  makeTool({
    slug: "crop-npk-fertilizer-acre-calc",
    hub: "india",
    title: "Crop Fertilizer Urea / DAP / MOP Dose Calculator (per Acre)",
    description: "Convert recommended N-P-K (kg/acre) into Urea, DAP and MOP bag counts.",
    keywords: ["npk fertilizer calculator", "urea dap calculator per acre"],
    fields: [
      { id: "acres", label: "Farm Area (Acres)", type: "number", defaultValue: 2, min: 0.25, step: 0.25 },
      { id: "nKg", label: "Target Nitrogen N (kg/acre)", type: "number", defaultValue: 50, min: 0, step: 5 },
      { id: "pKg", label: "Target Phosphorus P (kg/acre)", type: "number", defaultValue: 25, min: 0, step: 5 },
      { id: "kKg", label: "Target Potash K (kg/acre)", type: "number", defaultValue: 20, min: 0, step: 5 },
    ],
    compute(v) {
      const ac = num(v.acres, 2);
      const dap = (num(v.pKg, 25) / 0.46) * ac;
      const nFromDap = dap * 0.18;
      const urea = Math.max(0, (num(v.nKg, 50) * ac - nFromDap) / 0.46);
      const mop = (num(v.kKg, 20) / 0.6) * ac;
      return {
        metrics: [
          { label: "Urea Needed (45 kg bags)", value: `${urea.toFixed(1)} kg (${(urea / 45).toFixed(1)} bags)`, highlight: true },
          { label: "DAP Needed (50 kg bags)", value: `${dap.toFixed(1)} kg (${(dap / 50).toFixed(1)} bags)` },
          { label: "MOP Needed (50 kg bags)", value: `${mop.toFixed(1)} kg (${(mop / 50).toFixed(1)} bags)` },
        ],
      };
    },
  }),
  makeTool({
    slug: "car-depreciation-resale-india",
    hub: "india",
    title: "Car / Bike Resale Value & Depreciation Estimator (India)",
    description: "Estimate realistic 1–10 year vehicle resale value using standard Indian depreciation slabs.",
    keywords: ["car resale value calculator india", "vehicle depreciation calculator"],
    fields: [
      { id: "price", label: "On-Road Purchase Price (₹)", type: "number", defaultValue: 1000000, min: 50000, step: 25000 },
      { id: "ageYrs", label: "Vehicle Age (Years)", type: "number", defaultValue: 4, min: 0, max: 15, step: 1 },
    ],
    compute(v) {
      const p = num(v.price, 1000000), age = num(v.ageYrs, 4);
      const factor = age === 0 ? 0.9 : Math.max(0.2, 0.85 * Math.pow(0.88, Math.max(0, age - 1)));
      return {
        metrics: [
          { label: "Estimated Resale Value", value: formatInr(p * factor), highlight: true },
          { label: "Total Depreciation", value: formatPct((1 - factor) * 100) },
        ],
      };
    },
  }),
];

export const specializedLifestyleTools: CalcToolDef[] = [
  makeTool({
    slug: "tdee-bmr-calorie-deficit",
    hub: "lifestyle",
    title: "TDEE & Daily Calorie Deficit Weight-Loss Planner",
    description: "Calculate Total Daily Energy Expenditure (TDEE) and safe daily calorie targets.",
    keywords: ["tdee calculator", "calorie deficit calculator"],
    fields: [
      { id: "bmr", label: "Basal Metabolic Rate — BMR (kcal)", type: "number", defaultValue: 1600, min: 900, max: 3500, step: 50 },
      {
        id: "act",
        label: "Activity Level",
        type: "select",
        defaultValue: "1.375",
        options: [
          { label: "Sedentary (Desk Job — 1.2x)", value: "1.2" },
          { label: "Lightly Active (1–3 days — 1.375x)", value: "1.375" },
          { label: "Moderately Active (3–5 days — 1.55x)", value: "1.55" },
          { label: "Very Active (6–7 days — 1.725x)", value: "1.725" },
        ],
      },
    ],
    compute(v) {
      const tdee = num(v.bmr, 1600) * num(v.act, 1.375);
      return {
        metrics: [
          { label: "Maintenance Calories (TDEE)", value: `${Math.round(tdee)} kcal/day`, highlight: true },
          { label: "Mild Fat Loss (-350 kcal)", value: `${Math.round(tdee - 350)} kcal/day` },
          { label: "Lean Gain (+300 kcal)", value: `${Math.round(tdee + 300)} kcal/day` },
        ],
      };
    },
  }),
  makeTool({
    slug: "one-rep-max-1rm-strength",
    hub: "lifestyle",
    title: "One-Rep Max (1RM) Gym Strength Calculator (Epley)",
    description: "Estimate 1RM max lift and 70%–90% training weights from reps completed.",
    keywords: ["1rm calculator", "one rep max calculator"],
    fields: [
      { id: "wt", label: "Weight Lifted (kg)", type: "number", defaultValue: 60, min: 5, step: 2.5 },
      { id: "reps", label: "Reps Completed (1–15)", type: "number", defaultValue: 8, min: 1, max: 15, step: 1 },
    ],
    compute(v) {
      const w = num(v.wt, 60), r = num(v.reps, 8);
      const orm = r === 1 ? w : w * (1 + r / 30);
      return {
        metrics: [
          { label: "Estimated 1RM", value: `${orm.toFixed(1)} kg`, highlight: true },
          { label: "80% Hypertrophy Set", value: `${(orm * 0.8).toFixed(1)} kg` },
          { label: "70% Volume Set", value: `${(orm * 0.7).toFixed(1)} kg` },
        ],
      };
    },
  }),
  makeTool({
    slug: "running-pace-race-predictor",
    hub: "lifestyle",
    title: "Running Pace (min/km) & 5K / 10K / Half-Marathon Predictor",
    description: "Calculate running pace per km and finish time for 5K, 10K, 21.1K and 42.2K.",
    keywords: ["running pace calculator", "10k finish time calculator"],
    fields: [
      { id: "km", label: "Run Distance (km)", type: "number", defaultValue: 5, min: 0.5, step: 0.5 },
      { id: "mins", label: "Total Time (Minutes)", type: "number", defaultValue: 28, min: 1, step: 1 },
    ],
    compute(v) {
      const pace = num(v.mins, 28) / Math.max(0.1, num(v.km, 5));
      const fmt = (m: number) => `${Math.floor(m / 60)}h ${Math.round(m % 60)}m`;
      return {
        metrics: [
          { label: "Average Pace", value: `${Math.floor(pace)}:${String(Math.round((pace % 1) * 60)).padStart(2, "0")} /km`, highlight: true },
          { label: "10K Est. Finish", value: fmt(pace * 10) },
          { label: "Half Marathon (21.1K)", value: fmt(pace * 21.1) },
        ],
      };
    },
  }),
  makeTool({
    slug: "water-hydration-daily-need",
    hub: "lifestyle",
    title: "Daily Water Hydration Calculator (Litres & Glasses)",
    description: "Estimate daily water intake from body weight and exercise duration.",
    keywords: ["daily water intake calculator", "hydration calculator"],
    fields: [
      { id: "kg", label: "Body Weight (kg)", type: "number", defaultValue: 68, min: 20, max: 200, step: 1 },
      { id: "exMins", label: "Daily Exercise (Minutes)", type: "number", defaultValue: 30, min: 0, max: 240, step: 10 },
    ],
    compute(v) {
      const litres = num(v.kg, 68) * 0.033 + (num(v.exMins, 30) / 30) * 0.35;
      return {
        metrics: [
          { label: "Recommended Water Intake", value: `${litres.toFixed(2)} Litres/day`, highlight: true },
          { label: "250 mL Glasses", value: `${Math.round(litres / 0.25)} glasses/day` },
        ],
      };
    },
  }),
  makeTool({
    slug: "smoking-pack-years-savings",
    hub: "lifestyle",
    title: "Quit Smoking Cost Savings & Pack-Years Calculator",
    description: "Calculate annual and 10-year ₹ money saved by quitting cigarettes.",
    keywords: ["quit smoking savings calculator", "pack years calculator"],
    fields: [
      { id: "cigsDay", label: "Cigarettes per Day", type: "number", defaultValue: 6, min: 1, step: 1 },
      { id: "pricePerStick", label: "Cost per Cigarette (₹)", type: "number", defaultValue: 18, min: 1, step: 1 },
      { id: "yearsSmoked", label: "Years Smoked", type: "number", defaultValue: 5, min: 0, step: 1 },
    ],
    compute(v) {
      const yrCost = num(v.cigsDay, 6) * num(v.pricePerStick, 18) * 365;
      const packYrs = (num(v.cigsDay, 6) / 20) * num(v.yearsSmoked, 5);
      return {
        metrics: [
          { label: "10-Year Savings if You Quit", value: formatInr(yrCost * 10), highlight: true },
          { label: "Annual Spend", value: formatInr(yrCost) },
          { label: "Pack-Years Exposure", value: `${packYrs.toFixed(1)} pack-years` },
        ],
      };
    },
  }),
];
