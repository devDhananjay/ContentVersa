import { formatInr, formatPct } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type Spec = {
  slug: string;
  hub: CalcToolDef["hub"];
  title: string;
  description: string;
  keywords: string[];
  fields: CalcToolDef["fields"];
  compute: CalcToolDef["compute"];
};

function def(s: Spec): CalcToolDef {
  return { ...s, lastUpdated: UPDATED };
}

export const exp500Finance: CalcToolDef[] = [
  def({
    slug: "swp-systematic-withdrawal",
    hub: "finance",
    title: "SWP (Systematic Withdrawal Plan) Monthly Income & Corpus Calculator",
    description: "Calculate how long your mutual fund corpus lasts with monthly SWP withdrawals.",
    keywords: ["swp calculator", "systematic withdrawal plan"],
    fields: [{ id: "corpus", label: "Initial Corpus (₹)", type: "number", defaultValue: 5000000, min: 50000, step: 100000 }, { id: "draw", label: "Monthly Withdrawal (₹)", type: "number", defaultValue: 35000, min: 1000, step: 1000 }, { id: "rate", label: "Expected Return (% p.a.)", type: "number", defaultValue: 8.5, min: 1, max: 20, step: 0.5 }, { id: "years", label: "Duration (Years)", type: "number", defaultValue: 15, min: 1, max: 40, step: 1 }],
    compute(v) {
      let bal = num(v.corpus, 5000000);
      const r = num(v.rate, 8.5) / 1200, w = num(v.draw, 35000), n = num(v.years, 15) * 12;
      let totalDrawn = 0;
      for (let i = 0; i < n && bal > 0; i++) { bal = bal * (1 + r) - w; totalDrawn += w; }
      return { metrics: [{ label: "Remaining Corpus", value: formatInr(Math.max(0, bal)), highlight: true }, { label: "Total Withdrawn", value: formatInr(totalDrawn) }] };
    },
  }),
  def({
    slug: "lumpsum-mutual-fund-calc",
    hub: "finance",
    title: "Lumpsum Mutual Fund Return & Wealth Calculator",
    description: "Calculate future value and absolute return on a one-time mutual fund investment.",
    keywords: ["lumpsum calculator", "one time mutual fund return"],
    fields: [{ id: "p", label: "Lumpsum Investment (₹)", type: "number", defaultValue: 250000, min: 1000, step: 10000 }, { id: "r", label: "Expected Return (% p.a.)", type: "number", defaultValue: 12, min: 1, max: 30, step: 0.5 }, { id: "t", label: "Years", type: "number", defaultValue: 10, min: 1, max: 40, step: 1 }],
    compute(v) { const p = num(v.p, 250000), fv = p * Math.pow(1 + num(v.r, 12) / 100, num(v.t, 10)); return { metrics: [{ label: "Estimated Future Value", value: formatInr(fv), highlight: true }, { label: "Wealth Gained", value: formatInr(fv - p) }] }; },
  }),
  def({
    slug: "post-office-mis-monthly",
    hub: "finance",
    title: "Post Office Monthly Income Scheme (POMIS) Calculator",
    description: "Calculate guaranteed monthly interest payout on India Post MIS deposit (up to ₹9L single / ₹15L joint).",
    keywords: ["post office mis calculator", "pomis monthly income"],
    fields: [{ id: "dep", label: "POMIS Deposit (₹, max ₹9L / ₹15L)", type: "number", defaultValue: 900000, min: 1000, max: 1500000, step: 10000 }, { id: "rate", label: "Annual Interest Rate (%)", type: "number", defaultValue: 7.4, min: 1, max: 12, step: 0.1 }],
    compute(v) { const monthly = (num(v.dep, 900000) * (num(v.rate, 7.4) / 100)) / 12; return { metrics: [{ label: "Monthly Interest Payout", value: formatInr(monthly), highlight: true }, { label: "5-Year Total Interest", value: formatInr(monthly * 60) }] }; },
  }),
  def({
    slug: "inflation-adjusted-real-return",
    hub: "finance",
    title: "Real Rate of Return (Fisher Equation) After Inflation & Tax",
    description: "Calculate true real return after subtracting tax drag and Indian CPI inflation.",
    keywords: ["real return calculator", "fisher equation inflation"],
    fields: [{ id: "nom", label: "Nominal Pre-Tax Return (%)", type: "number", defaultValue: 8.5, step: 0.25 }, { id: "taxPct", label: "Tax Rate on Gain (%)", type: "number", defaultValue: 20, min: 0, max: 45, step: 5 }, { id: "inf", label: "Inflation Rate (%)", type: "number", defaultValue: 5.5, min: 0, max: 15, step: 0.5 }],
    compute(v) {
      const postTax = num(v.nom, 8.5) * (1 - num(v.taxPct, 20) / 100);
      const real = ((1 + postTax / 100) / (1 + num(v.inf, 5.5) / 100) - 1) * 100;
      return { metrics: [{ label: "Real Post-Tax Return", value: formatPct(real), highlight: true }, { label: "Post-Tax Nominal Return", value: formatPct(postTax) }] };
    },
  }),
  def({
    slug: "overdraft-od-daily-interest",
    hub: "finance",
    title: "Bank Overdraft (OD) / Cash Credit Daily Interest Calculator",
    description: "Calculate exact OD/CC interest charged only for days and amount utilized.",
    keywords: ["overdraft interest calculator", "cc limit daily interest"],
    fields: [{ id: "used", label: "Utilized OD Amount (₹)", type: "number", defaultValue: 300000, min: 1000, step: 10000 }, { id: "rate", label: "Annual OD Rate (%)", type: "number", defaultValue: 10.5, min: 5, max: 24, step: 0.25 }, { id: "days", label: "Days Utilized", type: "number", defaultValue: 18, min: 1, max: 365, step: 1 }],
    compute(v) { const interest = num(v.used, 300000) * (num(v.rate, 10.5) / 100) * (num(v.days, 18) / 365); return { metrics: [{ label: "OD Interest for Period", value: formatInr(interest, 2), highlight: true }, { label: "Daily Interest Cost", value: formatInr(interest / Math.max(1, num(v.days, 18)), 2) }] }; },
  }),
  def({
    slug: "epf-vpf-extra-corpus",
    hub: "finance",
    title: "VPF (Voluntary Provident Fund) Extra Retirement Corpus Calculator",
    description: "See how adding extra VPF monthly contributions boosts your tax-free EPF retirement corpus.",
    keywords: ["vpf calculator", "voluntary provident fund corpus"],
    fields: [{ id: "vpf", label: "Extra Monthly VPF (₹)", type: "number", defaultValue: 5000, min: 500, step: 500 }, { id: "rate", label: "EPF/VPF Rate (% p.a.)", type: "number", defaultValue: 8.25, min: 5, max: 12, step: 0.05 }, { id: "years", label: "Years to Retirement", type: "number", defaultValue: 20, min: 1, max: 40, step: 1 }],
    compute(v) {
      const m = num(v.vpf, 5000), r = num(v.rate, 8.25) / 1200, n = num(v.years, 20) * 12;
      const fv = m * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
      return { metrics: [{ label: "Extra VPF Corpus", value: formatInr(fv), highlight: true }, { label: "Total VPF Contributed", value: formatInr(m * n) }] };
    },
  }),
  def({
    slug: "ppf-5yr-extension-corpus",
    hub: "finance",
    title: "PPF 15+5 Year Block Extension Corpus Calculator",
    description: "Estimate PPF wealth when extending in 5-year blocks beyond the initial 15-year maturity.",
    keywords: ["ppf 20 year calculator", "ppf extension calculator"],
    fields: [{ id: "annual", label: "Annual PPF Deposit (₹, max ₹1.5L)", type: "number", defaultValue: 150000, min: 500, max: 150000, step: 5000 }, { id: "years", label: "Total Years (15, 20, 25, 30)", type: "number", defaultValue: 25, min: 15, max: 40, step: 5 }, { id: "rate", label: "PPF Interest Rate (%)", type: "number", defaultValue: 7.1, min: 5, max: 10, step: 0.1 }],
    compute(v) {
      const p = num(v.annual, 150000), r = num(v.rate, 7.1) / 100, t = num(v.years, 25);
      const fv = p * ((Math.pow(1 + r, t) - 1) / r) * (1 + r);
      return { metrics: [{ label: `PPF Corpus (${t} yrs)`, value: formatInr(fv), highlight: true }, { label: "Total Deposited", value: formatInr(p * t) }] };
    },
  }),
  def({
    slug: "leave-encashment-exempt-calc",
    hub: "finance",
    title: "Leave Encashment Tax Exemption Calculator (₹25 Lakh Cap)",
    description: "Estimate taxable vs exempt leave encashment at retirement for non-govt employees.",
    keywords: ["leave encashment tax calculator", "25 lakh leave encashment"],
    fields: [{ id: "received", label: "Leave Encashment Received (₹)", type: "number", defaultValue: 1200000, min: 0, step: 25000 }, { id: "avgSalary", label: "Last 10-Month Avg Basic+DA (₹/mo)", type: "number", defaultValue: 75000, min: 1000, step: 2500 }, { id: "years", label: "Completed Service Years", type: "number", defaultValue: 18, min: 1, max: 45, step: 1 }],
    compute(v) {
      const rec = num(v.received, 1200000), cap10 = num(v.avgSalary, 75000) * 10, stat = 2500000;
      const exempt = Math.min(rec, cap10, stat);
      return { metrics: [{ label: "Tax-Exempt Amount", value: formatInr(exempt), highlight: true }, { label: "Taxable Balance", value: formatInr(Math.max(0, rec - exempt)) }] };
    },
  }),
  def({
    slug: "loan-foreclosure-penalty-roi",
    hub: "finance",
    title: "Loan Foreclosure Penalty vs Interest Saved Calculator",
    description: "Check whether paying a fixed-rate foreclosure charge (2%–4%) still saves net interest.",
    keywords: ["loan foreclosure calculator", "preclosure charges roi"],
    fields: [{ id: "remPrincipal", label: "Remaining Principal (₹)", type: "number", defaultValue: 600000, min: 10000, step: 10000 }, { id: "remMonths", label: "Remaining EMIs (Months)", type: "number", defaultValue: 24, min: 1, max: 240, step: 1 }, { id: "emi", label: "Current Monthly EMI (₹)", type: "number", defaultValue: 28500, min: 500, step: 500 }, { id: "penaltyPct", label: "Foreclosure Fee (% + 18% GST)", type: "number", defaultValue: 3, min: 0, max: 6, step: 0.5 }],
    compute(v) {
      const remTotal = num(v.emi, 28500) * num(v.remMonths, 24), prin = num(v.remPrincipal, 600000), pen = prin * (num(v.penaltyPct, 3) / 100) * 1.18;
      const netSave = remTotal - prin - pen;
      return { metrics: [{ label: "Net Savings from Foreclosure", value: formatInr(netSave), highlight: true }, { label: "Foreclosure Charge + GST", value: formatInr(pen) }] };
    },
  }),
  def({
    slug: "debt-to-income-dti-ratio",
    hub: "finance",
    title: "Debt-to-Income (DTI) Financial Health Ratio",
    description: "Check your monthly debt burden ratio against Indian banking comfort zones (< 35%).",
    keywords: ["dti ratio calculator", "debt to income india"],
    fields: [{ id: "emis", label: "Total Monthly EMIs + Card Dues (₹)", type: "number", defaultValue: 28000, min: 0, step: 1000 }, { id: "income", label: "Net Monthly Income (₹)", type: "number", defaultValue: 85000, min: 1000, step: 2500 }],
    compute(v) { const dti = (num(v.emis, 28000) / Math.max(1, num(v.income, 85000))) * 100; return { metrics: [{ label: "DTI Ratio", value: formatPct(dti), highlight: true }, { label: "Health Status", value: dti <= 35 ? "Healthy (≤ 35%)" : dti <= 50 ? "Moderate (36–50%)" : "Stretched (> 50%)" }] }; },
  }),
  def({
    slug: "hra-rent-receipt-limit",
    hub: "finance",
    title: "HRA Exemption & Landlord PAN Threshold Checker (₹1 Lakh/yr)",
    description: "Check HRA exemption and whether landlord PAN is required (annual rent > ₹1,00,000).",
    keywords: ["hra pan limit 1 lakh", "hra rent receipt calculator"],
    fields: [{ id: "basic", label: "Monthly Basic + DA (₹)", type: "number", defaultValue: 50000, min: 1000, step: 1000 }, { id: "hraRec", label: "Monthly HRA Received (₹)", type: "number", defaultValue: 25000, min: 0, step: 1000 }, { id: "rent", label: "Monthly Rent Paid (₹)", type: "number", defaultValue: 22000, min: 0, step: 1000 }, { id: "metro", label: "Metro City (50% Basic)", type: "checkbox", defaultValue: true }],
    compute(v) {
      const b = num(v.basic, 50000) * 12, h = num(v.hraRec, 25000) * 12, r = num(v.rent, 22000) * 12;
      const ex = Math.max(0, Math.min(h, r - 0.1 * b, (Boolean(v.metro) ? 0.5 : 0.4) * b));
      return { metrics: [{ label: "Annual HRA Exemption", value: formatInr(ex), highlight: true }, { label: "Landlord PAN Required?", value: r > 100000 ? "Yes (> ₹1L/yr)" : "No (≤ ₹1L/yr)" }] };
    },
  }),
  def({
    slug: "step-up-rd-corpus",
    hub: "finance",
    title: "Recurring Deposit (RD) Quarterly Compounding Calculator",
    description: "Calculate Indian bank RD maturity value with standard quarterly compounding.",
    keywords: ["rd quarterly compounding calculator", "recurring deposit india"],
    fields: [{ id: "monthly", label: "Monthly RD Deposit (₹)", type: "number", defaultValue: 10000, min: 100, step: 500 }, { id: "rate", label: "Annual RD Rate (%)", type: "number", defaultValue: 7.0, min: 1, max: 15, step: 0.1 }, { id: "months", label: "Tenure (Months)", type: "number", defaultValue: 36, min: 6, max: 120, step: 3 }],
    compute(v) {
      const p = num(v.monthly, 10000), r = num(v.rate, 7) / 400, n = num(v.months, 36);
      let mat = 0;
      for (let i = 1; i <= n; i++) mat += p * Math.pow(1 + r, (n - i + 1) / 3);
      return { metrics: [{ label: "RD Maturity Value", value: formatInr(mat), highlight: true }, { label: "Total Deposited", value: formatInr(p * n) }, { label: "Interest Earned", value: formatInr(mat - p * n) }] };
    },
  }),
  def({
    slug: "gold-making-wastage-compare",
    hub: "finance",
    title: "Gold Jewellery Making Charges & Wastage % Comparator",
    description: "Compare total gold jewellery bill across percentage making charges vs flat ₹/gram making.",
    keywords: ["gold making charges calculator", "wastage percentage gold"],
    fields: [{ id: "grams", label: "Gold Weight (grams)", type: "number", defaultValue: 20, min: 1, step: 1 }, { id: "rate10g", label: "22K Gold Rate (₹ per 10g)", type: "number", defaultValue: 72000, min: 10000, step: 500 }, { id: "makingPct", label: "Making Charge (%)", type: "number", defaultValue: 12, min: 0, max: 35, step: 1 }],
    compute(v) {
      const goldVal = (num(v.grams, 20) / 10) * num(v.rate10g, 72000);
      const making = goldVal * (num(v.makingPct, 12) / 100);
      const total = (goldVal + making) * 1.03;
      return { metrics: [{ label: "Total Bill (incl. 3% GST)", value: formatInr(total), highlight: true }, { label: "Making Charge", value: formatInr(making) }] };
    },
  }),
  def({
    slug: "silver-coin-gst-cost",
    hub: "finance",
    title: "Silver Bullion / Coin Cost + 3% GST Calculator",
    description: "Calculate exact purchase price of silver coins or bars including making and 3% GST.",
    keywords: ["silver coin price gst", "silver bullion calculator"],
    fields: [{ id: "grams", label: "Silver Weight (grams)", type: "number", defaultValue: 100, min: 1, step: 10 }, { id: "rateKg", label: "Silver Spot Rate (₹ per kg)", type: "number", defaultValue: 92000, min: 10000, step: 1000 }, { id: "making", label: "Minting / Making Fee (₹)", type: "number", defaultValue: 400, min: 0, step: 50 }],
    compute(v) { const sub = (num(v.grams, 100) / 1000) * num(v.rateKg, 92000) + num(v.making, 400); return { metrics: [{ label: "Total Payable (incl. 3% GST)", value: formatInr(sub * 1.03), highlight: true }, { label: "3% GST", value: formatInr(sub * 0.03) }] }; },
  }),
];

export const exp500Business: CalcToolDef[] = [
  def({
    slug: "freelancer-gst-20l-threshold",
    hub: "business",
    title: "Freelancer GST ₹20 Lakh Registration Threshold Tracker",
    description: "Track cumulative FY freelance turnover against the ₹20L (₹10L special states) GST limit.",
    keywords: ["freelancer gst limit 20 lakh", "gst registration threshold"],
    fields: [{ id: "ytd", label: "Turnover Already Billed in FY (₹)", type: "number", defaultValue: 1450000, min: 0, step: 25000 }, { id: "monthly", label: "Expected Monthly Billing (₹)", type: "number", defaultValue: 150000, min: 0, step: 10000 }],
    compute(v) { const rem = Math.max(0, 2000000 - num(v.ytd, 1450000)); return { metrics: [{ label: "Remaining Headroom (₹20L Cap)", value: formatInr(rem), highlight: true }, { label: "Months Until Threshold", value: num(v.monthly) > 0 ? `${(rem / num(v.monthly)).toFixed(1)} months` : "N/A" }] }; },
  }),
  def({
    slug: "wholesale-retail-price-ladder",
    hub: "business",
    title: "Manufacturer → Distributor → Retailer MRP Price Ladder",
    description: "Compute landed prices across distribution tiers from factory cost and channel margins.",
    keywords: ["mrp price ladder", "distributor retailer margin"],
    fields: [{ id: "cost", label: "Factory Cost (₹)", type: "number", defaultValue: 200, min: 1, step: 10 }, { id: "distPct", label: "Distributor Margin (%)", type: "number", defaultValue: 15, min: 0, max: 50, step: 1 }, { id: "retPct", label: "Retailer Margin (%)", type: "number", defaultValue: 25, min: 0, max: 60, step: 1 }],
    compute(v) { const dist = num(v.cost, 200) / (1 - num(v.distPct, 15) / 100), mrp = dist / (1 - num(v.retPct, 25) / 100); return { metrics: [{ label: "Suggested MRP (excl. GST)", value: formatInr(mrp, 2), highlight: true }, { label: "Distributor Price", value: formatInr(dist, 2) }] }; },
  }),
  def({
    slug: "youtube-sponsorship-creator-rate",
    hub: "business",
    title: "Creator Brand Deal & Sponsorship Rate Estimator (India)",
    description: "Estimate fair sponsored integration pricing from average 30-day video/reel views and CPV.",
    keywords: ["influencer rate calculator india", "brand deal pricing"],
    fields: [{ id: "avgViews", label: "Average Views per Post/Video", type: "number", defaultValue: 50000, min: 500, step: 2500 }, { id: "cpv", label: "Niche CPV Rate (₹/view, Tech ~0.6, Lifestyle ~0.3)", type: "number", defaultValue: 0.45, min: 0.05, step: 0.05 }],
    compute(v) { const base = num(v.avgViews, 50000) * num(v.cpv, 0.45); return { metrics: [{ label: "Suggested Sponsorship Fee", value: formatInr(base), highlight: true }, { label: "Negotiation Range", value: `${formatInr(base * 0.8)} – ${formatInr(base * 1.25)}` }] }; },
  }),
  def({
    slug: "salon-chair-utilization-rev",
    hub: "business",
    title: "Salon / Clinic Service Chair Utilization Revenue Calculator",
    description: "Estimate monthly salon or clinic revenue from chairs, daily slots and average ticket size.",
    keywords: ["salon revenue calculator", "clinic opd revenue"],
    fields: [{ id: "chairs", label: "Active Chairs / Rooms", type: "number", defaultValue: 4, min: 1, step: 1 }, { id: "clientsDay", label: "Clients per Chair / Day", type: "number", defaultValue: 5, min: 1, step: 1 }, { id: "ticket", label: "Avg Bill Value (₹)", type: "number", defaultValue: 650, min: 50, step: 50 }],
    compute(v) { const mo = num(v.chairs, 4) * num(v.clientsDay, 5) * num(v.ticket, 650) * 26; return { metrics: [{ label: "Estimated Monthly Revenue (26 days)", value: formatInr(mo), highlight: true }, { label: "Daily Revenue", value: formatInr(mo / 26) }] }; },
  }),
  def({
    slug: "gym-membership-mrr-churn",
    hub: "business",
    title: "Gym / Fitness Studio Monthly Recurring Revenue (MRR) Forecaster",
    description: "Project active members and MRR accounting for new signups and monthly churn.",
    keywords: ["gym mrr calculator", "subscription churn forecast"],
    fields: [{ id: "members", label: "Active Members", type: "number", defaultValue: 220, min: 1, step: 10 }, { id: "fee", label: "Monthly Fee (₹)", type: "number", defaultValue: 1500, min: 100, step: 100 }, { id: "churnPct", label: "Monthly Churn (%)", type: "number", defaultValue: 6, min: 0, max: 40, step: 1 }],
    compute(v) { const m = num(v.members, 220), mrr = m * num(v.fee, 1500), lost = Math.round(m * (num(v.churnPct, 6) / 100)); return { metrics: [{ label: "Current MRR", value: formatInr(mrr), highlight: true }, { label: "Members to Replace Monthly", value: `${lost} members` }] }; },
  }),
  def({
    slug: "import-customs-landed-cost",
    hub: "business",
    title: "Import Landed Cost Calculator (CIF + BCD + SWS + IGST)",
    description: "Calculate total landed import cost in India including Basic Customs Duty, 10% SWS and 18% IGST.",
    keywords: ["import duty calculator india", "customs landed cost"],
    fields: [{ id: "cifInr", label: "CIF Value in INR (₹)", type: "number", defaultValue: 500000, min: 1000, step: 10000 }, { id: "bcdPct", label: "Basic Customs Duty — BCD (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 2.5 }, { id: "igstPct", label: "IGST (%)", type: "number", defaultValue: 18, min: 0, max: 28, step: 5 }],
    compute(v) {
      const cif = num(v.cifInr, 500000), bcd = cif * (num(v.bcdPct, 10) / 100), sws = bcd * 0.1, igst = (cif + bcd + sws) * (num(v.igstPct, 18) / 100);
      return { metrics: [{ label: "Total Landed Cost", value: formatInr(cif + bcd + sws + igst), highlight: true }, { label: "Total Customs + IGST", value: formatInr(bcd + sws + igst) }] };
    },
  }),
  def({
    slug: "early-payment-discount-apr",
    hub: "business",
    title: "Supplier Early Payment Discount APR (e.g. 2/10 Net 30)",
    description: "Find the annualized return/cost of taking or skipping a vendor early-payment cash discount.",
    keywords: ["2 10 net 30 calculator", "early payment discount apr"],
    fields: [{ id: "discPct", label: "Early Discount (%)", type: "number", defaultValue: 2, min: 0.1, max: 15, step: 0.5 }, { id: "netDays", label: "Full Net Credit Days", type: "number", defaultValue: 30, min: 5, step: 5 }, { id: "discDays", label: "Discount Window Days", type: "number", defaultValue: 10, min: 1, step: 1 }],
    compute(v) {
      const d = num(v.discPct, 2) / 100, gap = Math.max(1, num(v.netDays, 30) - num(v.discDays, 10));
      const apr = (d / (1 - d)) * (365 / gap) * 100;
      return { metrics: [{ label: "Implied Annualized Rate (APR)", value: formatPct(apr), highlight: true }, { label: "Recommendation", value: apr > 12 ? "Worth taking discount" : "Use normal credit days" }] };
    },
  }),
  def({
    slug: "retail-shrinkage-loss-pct",
    hub: "business",
    title: "Retail Inventory Shrinkage % & Profit Impact Calculator",
    description: "Measure stock loss % from book inventory vs physical count.",
    keywords: ["inventory shrinkage calculator", "retail stock loss"],
    fields: [{ id: "book", label: "Book Inventory Value (₹)", type: "number", defaultValue: 1500000, min: 1000, step: 25000 }, { id: "actual", label: "Physical Count Value (₹)", type: "number", defaultValue: 1465000, min: 0, step: 25000 }, { id: "sales", label: "Annual Retail Sales (₹)", type: "number", defaultValue: 6000000, min: 1000, step: 100000 }],
    compute(v) { const loss = Math.max(0, num(v.book, 1500000) - num(v.actual, 1465000)); return { metrics: [{ label: "Shrinkage Loss", value: formatInr(loss), highlight: true }, { label: "Shrinkage % of Sales", value: formatPct((loss / Math.max(1, num(v.sales, 6000000))) * 100) }] }; },
  }),
];

export const exp500India: CalcToolDef[] = [
  def({
    slug: "ac-monthly-electricity-bill",
    hub: "india",
    title: "Split AC Monthly Electricity Bill Estimator (1 / 1.5 / 2 Ton)",
    description: "Estimate monthly AC electricity cost from tonnage, inverter efficiency and daily hours.",
    keywords: ["ac electricity bill calculator", "1.5 ton ac power bill"],
    fields: [{ id: "watts", label: "Avg Running Power (Watts, 1.5T Inverter ~1100W)", type: "number", defaultValue: 1100, min: 300, step: 50 }, { id: "hours", label: "Hours per Day", type: "number", defaultValue: 8, min: 1, max: 24, step: 1 }, { id: "tariff", label: "Tariff (₹/unit)", type: "number", defaultValue: 8, min: 2, step: 0.5 }],
    compute(v) { const units = (num(v.watts, 1100) * num(v.hours, 8) * 30) / 1000; return { metrics: [{ label: "Monthly AC Bill", value: formatInr(units * num(v.tariff, 8)), highlight: true }, { label: "Units Consumed / Month", value: `${units.toFixed(1)} kWh` }] }; },
  }),
  def({
    slug: "geyser-vs-solar-water-heater",
    hub: "india",
    title: "Electric Geyser vs Solar Water Heater Savings Calculator",
    description: "Compare annual electricity cost of a 2000W electric geyser against solar water heating.",
    keywords: ["geyser electricity cost", "solar water heater payback"],
    fields: [{ id: "minsDay", label: "Total Family Geyser Run Minutes / Day", type: "number", defaultValue: 45, min: 5, step: 5 }, { id: "tariff", label: "Electricity Tariff (₹/unit)", type: "number", defaultValue: 7.5, min: 2, step: 0.5 }],
    compute(v) { const yrUnits = (2 * (num(v.minsDay, 45) / 60)) * 300; return { metrics: [{ label: "Annual Geyser Cost Saved", value: formatInr(yrUnits * num(v.tariff, 7.5)), highlight: true }, { label: "Annual Units Used", value: `${Math.round(yrUnits)} kWh` }] }; },
  }),
  def({
    slug: "flooring-marble-granite-cost",
    hub: "india",
    title: "Flooring Marble / Granite / Vitrified Cost Estimator",
    description: "Calculate total material + laying labour cost for room flooring in sq ft.",
    keywords: ["flooring cost calculator india", "granite marble cost"],
    fields: [{ id: "sqFt", label: "Floor Area (sq ft)", type: "number", defaultValue: 800, min: 20, step: 25 }, { id: "matRate", label: "Tile / Marble Rate (₹/sq ft)", type: "number", defaultValue: 95, min: 20, step: 5 }, { id: "labourRate", label: "Laying + Skirting Labour (₹/sq ft)", type: "number", defaultValue: 35, min: 10, step: 5 }],
    compute(v) { const area = num(v.sqFt, 800) * 1.1; return { metrics: [{ label: "Total Flooring Budget (+10% wastage)", value: formatInr(area * (num(v.matRate, 95) + num(v.labourRate, 35))), highlight: true }, { label: "Material Area Needed", value: `${Math.ceil(area)} sq ft` }] }; },
  }),
  def({
    slug: "rcc-slab-steel-tmt-weight",
    hub: "india",
    title: "RCC Steel TMT Bar Weight Calculator (d² / 162 kg/m)",
    description: "Calculate exact TMT steel bar weight in kg for 8mm, 10mm, 12mm, 16mm and 20mm rods.",
    keywords: ["tmt bar weight calculator", "d2 162 steel formula"],
    fields: [{ id: "dia", label: "Bar Diameter (mm)", type: "number", defaultValue: 12, min: 6, max: 32, step: 2 }, { id: "lenM", label: "Total Bar Length (Meters, 1 std rod = 12m)", type: "number", defaultValue: 120, min: 1, step: 12 }],
    compute(v) { const d = num(v.dia, 12), wtPerM = (d * d) / 162, totalKg = wtPerM * num(v.lenM, 120); return { metrics: [{ label: "Total Steel Weight", value: `${totalKg.toFixed(2)} kg`, highlight: true }, { label: "Weight per Meter", value: `${wtPerM.toFixed(3)} kg/m` }] }; },
  }),
  def({
    slug: "crop-seed-rate-acre-calc",
    hub: "india",
    title: "Crop Seed Requirement & Germination Buffer Calculator",
    description: "Adjust recommended seed kg/acre for germination % and total farm acres.",
    keywords: ["seed rate calculator", "farming seed calculator india"],
    fields: [{ id: "acres", label: "Farm Area (Acres)", type: "number", defaultValue: 3, min: 0.25, step: 0.25 }, { id: "stdKg", label: "Standard Seed Rate (kg/acre)", type: "number", defaultValue: 40, min: 1, step: 2 }, { id: "germPct", label: "Seed Germination (%)", type: "number", defaultValue: 85, min: 50, max: 100, step: 5 }],
    compute(v) { const adj = (num(v.stdKg, 40) * num(v.acres, 3)) / (Math.max(50, num(v.germPct, 85)) / 100); return { metrics: [{ label: "Adjusted Seed Needed", value: `${adj.toFixed(1)} kg`, highlight: true }, { label: "Standard Unadjusted", value: `${(num(v.stdKg, 40) * num(v.acres, 3)).toFixed(1)} kg` }] }; },
  }),
  def({
    slug: "induction-vs-lpg-cooking-cost",
    hub: "india",
    title: "Induction Cooktop vs LPG Cylinder Monthly Cost Comparator",
    description: "Compare monthly household cooking expense on 14.2kg LPG vs electric induction.",
    keywords: ["induction vs lpg cost india", "electric cooking vs gas"],
    fields: [{ id: "lpgPrice", label: "14.2 kg LPG Cylinder Price (₹)", type: "number", defaultValue: 850, min: 400, step: 25 }, { id: "daysCyl", label: "Days per Cylinder", type: "number", defaultValue: 40, min: 10, step: 5 }, { id: "tariff", label: "Electricity Tariff (₹/unit)", type: "number", defaultValue: 7.5, min: 2, step: 0.5 }],
    compute(v) { const lpgMo = (num(v.lpgPrice, 850) / Math.max(1, num(v.daysCyl, 40))) * 30, indMo = (110 / Math.max(1, num(v.daysCyl, 40))) * 30 * num(v.tariff, 7.5); return { metrics: [{ label: "Monthly LPG Cost", value: formatInr(lpgMo), highlight: true }, { label: "Equivalent Induction Cost", value: formatInr(indMo), highlight: true }] }; },
  }),
  def({
    slug: "tractor-tillage-acre-cost",
    hub: "india",
    title: "Tractor Field Tillage Fuel & Rental Cost Calculator",
    description: "Estimate diesel cost and custom hiring total for ploughing or rotavator passes.",
    keywords: ["tractor diesel calculator", "farm tillage cost india"],
    fields: [{ id: "acres", label: "Field Area (Acres)", type: "number", defaultValue: 4, min: 0.5, step: 0.5 }, { id: "rateAcre", label: "Tractor Hire Rate (₹/acre)", type: "number", defaultValue: 1100, min: 200, step: 50 }, { id: "passes", label: "Number of Passes", type: "number", defaultValue: 2, min: 1, max: 5, step: 1 }],
    compute(v) { const total = num(v.acres, 4) * num(v.rateAcre, 1100) * num(v.passes, 2); return { metrics: [{ label: "Total Tillage Cost", value: formatInr(total), highlight: true }, { label: "Est. Diesel Used (~4.5 L/acre/pass)", value: `${(num(v.acres, 4) * num(v.passes, 2) * 4.5).toFixed(1)} Litres` }] }; },
  }),
  def({
    slug: "roof-waterproofing-chemical-calc",
    hub: "india",
    title: "Terrace Waterproofing Chemical & Coating Quantity Estimator",
    description: "Estimate waterproof elastomeric coating litres needed for terrace roof leakage protection.",
    keywords: ["terrace waterproofing calculator", "dr fixit quantity"],
    fields: [{ id: "sqFt", label: "Terrace Area (sq ft)", type: "number", defaultValue: 1000, min: 50, step: 50 }, { id: "coverage", label: "2-Coat Coverage (sq ft per Litre)", type: "number", defaultValue: 18, min: 8, max: 40, step: 1 }],
    compute(v) { const litres = Math.ceil(num(v.sqFt, 1000) / Math.max(5, num(v.coverage, 18))); return { metrics: [{ label: "Waterproofing Coating Needed", value: `${litres} Litres`, highlight: true }, { label: "20L Drum Packs", value: `${(litres / 20).toFixed(2)} drums` }] }; },
  }),
];

export const exp500Lifestyle: CalcToolDef[] = [
  def({
    slug: "vo2-max-cooper-test",
    hub: "lifestyle",
    title: "VO₂ Max Fitness Estimator (Cooper 12-Minute Run Test)",
    description: "Estimate aerobic VO₂ max (mL/kg/min) from distance covered in a 12-minute run.",
    keywords: ["vo2 max calculator", "cooper 12 minute run test"],
    fields: [{ id: "meters", label: "Distance Run in 12 Minutes (Meters)", type: "number", defaultValue: 2400, min: 500, max: 5000, step: 50 }],
    compute(v) { const vo2 = (num(v.meters, 2400) - 504.9) / 44.73; return { metrics: [{ label: "Estimated VO₂ Max", value: `${Math.max(10, vo2).toFixed(1)} mL/kg/min`, highlight: true }, { label: "Fitness Rating", value: vo2 >= 50 ? "Excellent" : vo2 >= 42 ? "Good" : vo2 >= 35 ? "Average" : "Needs Conditioning" }] }; },
  }),
  def({
    slug: "step-count-distance-kcal",
    hub: "lifestyle",
    title: "Daily Walking Steps to Distance (km) & Calories Burned",
    description: "Convert daily step count into kilometers walked and approximate calories burned.",
    keywords: ["steps to km calculator", "10000 steps calories"],
    fields: [{ id: "steps", label: "Step Count", type: "number", defaultValue: 10000, min: 100, step: 500 }, { id: "wt", label: "Body Weight (kg)", type: "number", defaultValue: 70, min: 30, max: 200, step: 1 }],
    compute(v) { const km = num(v.steps, 10000) * 0.00076, kcal = km * num(v.wt, 70) * 0.72; return { metrics: [{ label: "Distance Walked", value: `${km.toFixed(2)} km`, highlight: true }, { label: "Est. Calories Burned", value: `${Math.round(kcal)} kcal` }] }; },
  }),
  def({
    slug: "caffeine-safe-limit-calc",
    hub: "lifestyle",
    title: "Daily Caffeine Intake & Safe Limit Checker (Tea & Coffee)",
    description: "Check daily mg of caffeine from Indian chai, filter coffee and espresso against 400 mg adult limit.",
    keywords: ["caffeine calculator", "chai coffee caffeine limit"],
    fields: [{ id: "chai", label: "Cups of Chai / Tea (~45 mg each)", type: "number", defaultValue: 3, min: 0, step: 1 }, { id: "coffee", label: "Cups of Coffee (~95 mg each)", type: "number", defaultValue: 1, min: 0, step: 1 }],
    compute(v) { const mg = num(v.chai, 3) * 45 + num(v.coffee, 1) * 95; return { metrics: [{ label: "Total Daily Caffeine", value: `${mg} mg`, highlight: true }, { label: "Adult 400 mg Guideline", value: mg <= 400 ? `Within limit (${400 - mg} mg left)` : `Over by ${mg - 400} mg` }] }; },
  }),
  def({
    slug: "age-difference-two-people",
    hub: "lifestyle",
    title: "Exact Age Difference Between Two Birth Dates",
    description: "Calculate exact years, months and days between two dates of birth.",
    keywords: ["age difference calculator", "days between birthdays"],
    fields: [{ id: "d1", label: "First Birth Date", type: "date", defaultValue: "1995-05-15" }, { id: "d2", label: "Second Birth Date", type: "date", defaultValue: "1998-09-20" }],
    compute(v) {
      const a = new Date(String(v.d1)), b = new Date(String(v.d2));
      if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return { metrics: [], error: "Enter two valid dates." };
      const days = Math.abs(Math.round((b.getTime() - a.getTime()) / 86400000));
      return { metrics: [{ label: "Exact Difference", value: `${Math.floor(days / 365.25)} yrs ${Math.floor((days % 365.25) / 30.44)} mos`, highlight: true }, { label: "Total Days Apart", value: `${days.toLocaleString("en-IN")} days` }] };
    },
  }),
  def({
    slug: "basal-metabolic-rate-mifflin",
    hub: "lifestyle",
    title: "Basal Metabolic Rate (BMR) Calculator (Mifflin-St Jeor)",
    description: "Compute resting daily calorie burn (BMR) from age, height, weight and sex.",
    keywords: ["bmr calculator mifflin", "resting calorie burn"],
    fields: [{ id: "wt", label: "Weight (kg)", type: "number", defaultValue: 70, min: 25, step: 1 }, { id: "cm", label: "Height (cm)", type: "number", defaultValue: 170, min: 100, step: 1 }, { id: "age", label: "Age (Years)", type: "number", defaultValue: 28, min: 10, max: 95, step: 1 }, { id: "sex", label: "Sex", type: "select", defaultValue: "male", options: [{ label: "Male", value: "male" }, { label: "Female", value: "female" }] }],
    compute(v) { const bmr = 10 * num(v.wt, 70) + 6.25 * num(v.cm, 170) - 5 * num(v.age, 28) + (String(v.sex) === "female" ? -161 : 5); return { metrics: [{ label: "Basal Metabolic Rate (BMR)", value: `${Math.round(bmr)} kcal/day`, highlight: true }] }; },
  }),
];

export const exp500Education: CalcToolDef[] = [
  def({
    slug: "gate-score-marks-estimator",
    hub: "education",
    title: "GATE Marks to Indicative Score Estimator (1000 Scale)",
    description: "Estimate indicative GATE score (out of 1000) from raw marks, qualifying marks and top 0.1% avg.",
    keywords: ["gate score calculator", "gate marks to score"],
    fields: [{ id: "marks", label: "Your Normalized Marks (out of 100)", type: "number", defaultValue: 54, min: 0, max: 100, step: 0.5 }, { id: "qual", label: "Qualifying Cutoff Marks (Mq)", type: "number", defaultValue: 28, min: 15, max: 50, step: 0.5 }, { id: "top", label: "Top 0.1% Avg Marks (Mt)", type: "number", defaultValue: 76, min: 40, max: 100, step: 0.5 }],
    compute(v) {
      const m = num(v.marks, 54), mq = num(v.qual, 28), mt = Math.max(mq + 1, num(v.top, 76));
      const score = Math.min(1000, Math.max(0, 350 + 550 * ((m - mq) / (mt - mq))));
      return { metrics: [{ label: "Indicative GATE Score", value: `${Math.round(score)} / 1000`, highlight: true }, { label: "Qualifying Status", value: m >= mq ? "Above Cutoff" : "Below Cutoff" }] };
    },
  }),
  def({
    slug: "cat-sectional-percentile-check",
    hub: "education",
    title: "CAT Scaled Score & IIM Sectional Cutoff Checker",
    description: "Check VARC, DILR and QA percentage accuracy and overall CAT score.",
    keywords: ["cat score calculator", "iim sectional cutoff"],
    fields: [{ id: "varc", label: "VARC Score", type: "number", defaultValue: 32, step: 1 }, { id: "dilr", label: "DILR Score", type: "number", defaultValue: 24, step: 1 }, { id: "qa", label: "QA Score", type: "number", defaultValue: 26, step: 1 }],
    compute(v) { const tot = num(v.varc, 32) + num(v.dilr, 24) + num(v.qa, 26); return { metrics: [{ label: "Total CAT Score", value: `${tot} / 198`, highlight: true }, { label: "Sectional Balance", value: `${num(v.varc, 32)} / ${num(v.dilr, 24)} / ${num(v.qa, 26)}` }] }; },
  }),
  def({
    slug: "straight-line-slope-intercept",
    hub: "education",
    title: "Linear Equation (y = mx + c) Slope & Intercept Solver",
    description: "Find slope, y-intercept and x-intercept from two points (x1,y1) and (x2,y2).",
    keywords: ["slope intercept calculator", "equation of line"],
    fields: [{ id: "x1", label: "x₁", type: "number", defaultValue: 1 }, { id: "y1", label: "y₁", type: "number", defaultValue: 3 }, { id: "x2", label: "x₂", type: "number", defaultValue: 5 }, { id: "y2", label: "y₂", type: "number", defaultValue: 11 }],
    compute(v) {
      const x1 = num(v.x1, 1), y1 = num(v.y1, 3), x2 = num(v.x2, 5), y2 = num(v.y2, 11);
      if (x1 === x2) return { metrics: [{ label: "Line Equation", value: `x = ${x1} (Vertical)`, highlight: true }] };
      const m = (y2 - y1) / (x2 - x1), c = y1 - m * x1;
      return { metrics: [{ label: "Equation (y = mx + c)", value: `y = ${m.toFixed(2)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c).toFixed(2)}`, highlight: true }, { label: "Slope (m)", value: m.toFixed(4) }] };
    },
  }),
  def({
    slug: "ellipsoid-volume-calc",
    hub: "education",
    title: "Ellipsoid Volume Calculator (4/3 πabc)",
    description: "Compute volume of a 3D ellipsoid from semi-axes a, b and c.",
    keywords: ["ellipsoid volume calculator"],
    fields: [{ id: "a", label: "Semi-axis a", type: "number", defaultValue: 3, min: 0.1 }, { id: "b", label: "Semi-axis b", type: "number", defaultValue: 4, min: 0.1 }, { id: "c", label: "Semi-axis c", type: "number", defaultValue: 5, min: 0.1 }],
    compute(v) { const vol = (4 / 3) * Math.PI * num(v.a, 3) * num(v.b, 4) * num(v.c, 5); return { metrics: [{ label: "Ellipsoid Volume", value: vol.toFixed(4), highlight: true }] }; },
  }),
  def({
    slug: "simple-harmonic-pendulum",
    hub: "education",
    title: "Simple Pendulum Period & Frequency Calculator (T = 2π√(L/g))",
    description: "Compute oscillation period and frequency from pendulum length.",
    keywords: ["pendulum period calculator", "simple harmonic motion"],
    fields: [{ id: "lenM", label: "Pendulum Length (Meters)", type: "number", defaultValue: 1, min: 0.01, step: 0.1 }],
    compute(v) { const T = 2 * Math.PI * Math.sqrt(Math.max(0.001, num(v.lenM, 1)) / 9.80665); return { metrics: [{ label: "Time Period (T)", value: `${T.toFixed(4)} s`, highlight: true }, { label: "Frequency (f = 1/T)", value: `${(1 / T).toFixed(4)} Hz` }] }; },
  }),
  def({
    slug: "jee-percentile-rank-estimator",
    hub: "education",
    title: "JEE Main Percentile to All India Rank (AIR) Estimator",
    description: "Estimate indicative JEE Main All India Rank from NTA percentile and total candidates.",
    keywords: ["jee percentile to rank", "jee main air calculator"],
    fields: [{ id: "pct", label: "NTA Percentile", type: "number", defaultValue: 96.5, min: 0, max: 100, step: 0.01 }, { id: "cands", label: "Total Candidates Appeared", type: "number", defaultValue: 1400000, min: 100000, step: 10000 }],
    compute(v) {
      const p = Math.min(100, Math.max(0, num(v.pct, 96.5)));
      const n = Math.max(1000, num(v.cands, 1400000));
      const rank = Math.max(1, Math.round(((100 - p) / 100) * n));
      return { metrics: [{ label: "Estimated AIR", value: `#${rank.toLocaleString("en-IN")}`, highlight: true }, { label: "Candidates Ahead", value: `${(rank - 1).toLocaleString("en-IN")}` }] };
    },
  }),
  def({
    slug: "clat-score-accuracy-calc",
    hub: "education",
    title: "CLAT Score & Negative Marking Calculator (+1 / -0.25)",
    description: "Calculate CLAT UG/PG score out of 120 with +1 for correct and -0.25 for wrong answers.",
    keywords: ["clat score calculator", "clat negative marking"],
    fields: [{ id: "correct", label: "Correct Answers", type: "number", defaultValue: 86, min: 0, max: 120, step: 1 }, { id: "wrong", label: "Wrong Answers", type: "number", defaultValue: 16, min: 0, max: 120, step: 1 }],
    compute(v) {
      const c = Math.max(0, num(v.correct, 86)), w = Math.max(0, num(v.wrong, 16));
      const score = c - w * 0.25;
      const acc = c + w > 0 ? (c / (c + w)) * 100 : 0;
      return { metrics: [{ label: "Net CLAT Score", value: `${score.toFixed(2)} / 120`, highlight: true }, { label: "Accuracy", value: `${acc.toFixed(1)}%` }] };
    },
  }),
  def({
    slug: "cbse-best-of-five-pct",
    hub: "education",
    title: "CBSE Class 10 / 12 Best of 5 Percentage Calculator",
    description: "Compute CBSE board percentage using top 5 subject marks out of 6 subjects.",
    keywords: ["cbse best of 5 percentage", "class 10 percentage calculator"],
    fields: [{ id: "s1", label: "Subject 1 (English)", type: "number", defaultValue: 91, min: 0, max: 100 }, { id: "s2", label: "Subject 2", type: "number", defaultValue: 94, min: 0, max: 100 }, { id: "s3", label: "Subject 3", type: "number", defaultValue: 88, min: 0, max: 100 }, { id: "s4", label: "Subject 4", type: "number", defaultValue: 95, min: 0, max: 100 }, { id: "s5", label: "Subject 5", type: "number", defaultValue: 82, min: 0, max: 100 }, { id: "s6", label: "Subject 6 (Additional)", type: "number", defaultValue: 92, min: 0, max: 100 }],
    compute(v) {
      const subs = [num(v.s1, 91), num(v.s2, 94), num(v.s3, 88), num(v.s4, 95), num(v.s5, 82), num(v.s6, 92)];
      const best5 = [...subs].sort((a, b) => b - a).slice(0, 5);
      const sum5 = best5.reduce((a, b) => a + b, 0);
      return { metrics: [{ label: "Best of 5 Percentage", value: `${(sum5 / 5).toFixed(2)}%`, highlight: true }, { label: "Best 5 Total", value: `${sum5} / 500` }] };
    },
  }),
  def({
    slug: "snells-law-refraction-calc",
    hub: "education",
    title: "Snell's Law Angle of Refraction Calculator (n₁ sin θ₁ = n₂ sin θ₂)",
    description: "Calculate refracted angle and critical angle between two optical media.",
    keywords: ["snells law calculator", "refraction angle calculator"],
    fields: [{ id: "n1", label: "Medium 1 Index (n₁)", type: "number", defaultValue: 1.0, min: 1, step: 0.01 }, { id: "n2", label: "Medium 2 Index (n₂)", type: "number", defaultValue: 1.5, min: 1, step: 0.01 }, { id: "deg", label: "Angle of Incidence (θ₁ deg)", type: "number", defaultValue: 30, min: 0, max: 89.9, step: 0.5 }],
    compute(v) {
      const n1 = num(v.n1, 1), n2 = num(v.n2, 1.5), rad1 = (num(v.deg, 30) * Math.PI) / 180;
      if (n1 <= 0 || n2 <= 0) return { error: "Refractive index (n₁, n₂) must be greater than 0.", metrics: [] };
      const sin2 = (n1 / n2) * Math.sin(rad1);
      if (Math.abs(sin2) > 1) return { metrics: [{ label: "Result", value: "Total Internal Reflection", highlight: true }] };
      const deg2 = (Math.asin(sin2) * 180) / Math.PI;
      return { metrics: [{ label: "Angle of Refraction (θ₂)", value: `${deg2.toFixed(2)}°`, highlight: true }] };
    },
  }),
  def({
    slug: "doppler-shift-frequency-calc",
    hub: "education",
    title: "Doppler Effect Sound Frequency Shift Calculator",
    description: "Compute observed sound frequency when source and observer are in relative motion.",
    keywords: ["doppler effect calculator", "observed frequency physics"],
    fields: [{ id: "f0", label: "Source Frequency (Hz)", type: "number", defaultValue: 500, min: 1 }, { id: "vo", label: "Observer Speed Toward Source (m/s)", type: "number", defaultValue: 15, step: 1 }, { id: "vs", label: "Source Speed Toward Observer (m/s)", type: "number", defaultValue: 20, step: 1 }],
    compute(v) {
      const c = 343, f0 = num(v.f0, 500), vo = num(v.vo, 15), vs = num(v.vs, 20);
      const f = f0 * ((c + vo) / Math.max(1, c - vs));
      return { metrics: [{ label: "Observed Frequency", value: `${f.toFixed(2)} Hz`, highlight: true }, { label: "Frequency Shift", value: `${(f - f0 >= 0 ? "+" : "")}${(f - f0).toFixed(2)} Hz` }] };
    },
  }),
  def({
    slug: "capacitor-rc-time-constant",
    hub: "education",
    title: "RC Circuit Time Constant (τ = R × C) & Cutoff Frequency",
    description: "Calculate RC time constant, 5τ full charge time, and -3dB low-pass cutoff frequency.",
    keywords: ["rc time constant calculator", "rc cutoff frequency"],
    fields: [{ id: "r", label: "Resistance R (Ohms)", type: "number", defaultValue: 10000, min: 1 }, { id: "cUf", label: "Capacitance C (µF)", type: "number", defaultValue: 10, min: 0.0001, step: 0.1 }],
    compute(v) {
      const r = Math.max(1, num(v.r, 10000)), c = Math.max(1e-12, num(v.cUf, 10) * 1e-6);
      const tau = r * c, fc = 1 / (2 * Math.PI * tau);
      return { metrics: [{ label: "Time Constant (τ)", value: `${(tau * 1000).toFixed(3)} ms`, highlight: true }, { label: "5τ Charge Time", value: `${(tau * 5000).toFixed(2)} ms` }, { label: "Cutoff Frequency (fc)", value: `${fc.toFixed(2)} Hz` }] };
    },
  }),
  def({
    slug: "ph-from-h-concentration",
    hub: "education",
    title: "pH, pOH & [H⁺] / [OH⁻] Concentration Calculator",
    description: "Convert hydrogen ion molarity [H⁺] to pH, pOH and hydroxide concentration at 25°C.",
    keywords: ["ph calculator chemistry", "h+ concentration to ph"],
    fields: [{ id: "molar", label: "[H⁺] Molarity (mol/L)", type: "number", defaultValue: 0.001, min: 1e-14, max: 10, step: 0.0001 }],
    compute(v) {
      const h = Math.max(1e-14, num(v.molar, 0.001));
      const ph = -Math.log10(h), poh = 14 - ph;
      return { metrics: [{ label: "pH Value", value: ph.toFixed(3), highlight: true }, { label: "pOH Value", value: poh.toFixed(3) }, { label: "Nature", value: ph < 6.95 ? "Acidic" : ph > 7.05 ? "Basic / Alkaline" : "Neutral" }] };
    },
  }),
  def({
    slug: "arithmetic-geometric-progression",
    hub: "education",
    title: "Arithmetic & Geometric Progression (AP / GP) nth Term & Sum",
    description: "Find nth term and sum of first n terms for both AP and GP sequences.",
    keywords: ["ap gp calculator", "nth term sum calculator"],
    fields: [{ id: "a", label: "First Term (a)", type: "number", defaultValue: 2 }, { id: "dr", label: "Common Difference (d) / Ratio (r)", type: "number", defaultValue: 3 }, { id: "n", label: "Number of Terms (n)", type: "number", defaultValue: 10, min: 1, max: 100, step: 1 }],
    compute(v) {
      const a = num(v.a, 2), dr = num(v.dr, 3), n = Math.max(1, Math.round(num(v.n, 10)));
      const apNth = a + (n - 1) * dr, apSum = (n / 2) * (2 * a + (n - 1) * dr);
      const gpNth = a * Math.pow(dr, n - 1), gpSum = dr === 1 ? a * n : (a * (Math.pow(dr, n) - 1)) / (dr - 1);
      return { metrics: [{ label: `AP ${n}th Term / Sum`, value: `${apNth} / ${apSum}`, highlight: true }, { label: `GP ${n}th Term / Sum`, value: `${gpNth.toLocaleString("en-IN")} / ${gpSum.toLocaleString("en-IN")}` }] };
    },
  }),
];
