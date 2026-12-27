import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtInr, fmtNum, fmtPct, n, numField, s, selField } from "./helpers";
import { global1000IndiaExtraPack } from "./india-extra-pack";

export const global1000IndiaCalc: CalcToolDef[] = [
  ...global1000IndiaExtraPack,
  calcDef({
    slug: "india-property-tds-194ia-calc",
    hub: "india",
    title: "India Property Purchase TDS 1% (Section 194-IA) Calculator",
    description: "Calculate mandatory 1% TDS on Indian immovable property purchases ≥ ₹50 Lakh (Form 26QB) and net seller payout.",
    keywords: ["section 194ia tds", "property tds 1%", "form 26qb calculator"],
    disclaimer: "Applicable to resident sellers on property consideration ≥ ₹50,00,000; verify PAN & Form 26QB filing rules.",
    fields: [
      numField("considerationInr", "Property Consideration Value (₹)", 7500000, { min: 100000, step: 100000 }),
      numField("buyersCount", "Number of Co-Buyers", 1, { min: 1, max: 10, step: 1 }),
    ],
    compute: (v) => {
      const val = Math.max(100000, n(v.considerationInr, 7500000));
      const buyers = Math.max(1, n(v.buyersCount, 1));
      const applicable = val >= 5000000;
      const tds = applicable ? val * 0.01 : 0;
      return {
        primary: { label: "Total TDS Payable (1%)", value: fmtInr(tds), hint: applicable ? `Per buyer Form 26QB: ${fmtInr(tds / buyers)}` : "Exempt (< ₹50 Lakh threshold)" },
        metrics: [{ label: "Net Payment to Seller", value: fmtInr(val - tds) }],
      };
    },
  }),
  calcDef({
    slug: "india-rent-tds-194ib-calculator",
    hub: "india",
    title: "India High-Value Rent TDS (Section 194-IB) Calculator",
    description: "Calculate 2% TDS (for individuals/HUF paying monthly rent > ₹50,000) under Section 194-IB.",
    keywords: ["section 194ib", "rent tds 50000", "form 26qc calculator"],
    disclaimer: "Reflects 2% TDS rate effective Oct 2024 on monthly rent exceeding ₹50,000; file via Form 26QC.",
    fields: [
      numField("monthlyRent", "Monthly Rent (₹)", 65000, { min: 1000, step: 2500 }),
      numField("months", "Tenancy Months in FY", 12, { min: 1, max: 12, step: 1 }),
    ],
    compute: (v) => {
      const rent = Math.max(1000, n(v.monthlyRent, 65000));
      const m = Math.round(clamp(n(v.months, 12), 1, 12));
      const totalRent = rent * m;
      const tds = rent > 50000 ? totalRent * 0.02 : 0;
      return {
        primary: { label: "Annual Rent TDS (2%)", value: fmtInr(tds), hint: rent > 50000 ? "Deduct in final month via Form 26QC" : "No 194-IB TDS (rent ≤ ₹50,000/mo)" },
        metrics: [{ label: "Total Annual Rent", value: fmtInr(totalRent) }],
      };
    },
  }),
  calcDef({
    slug: "india-msme-43bh-payment-deadline",
    hub: "india",
    title: "MSME Section 43B(h) 45-Day Payment Compliance Calculator",
    description: "Calculate allowable payment days and tax disallowance risk for invoices from Micro & Small Enterprises under Section 43B(h).",
    keywords: ["msme 43bh", "45 days msme payment", "udyam invoice deadline"],
    fields: [
      numField("invoiceAmount", "MSME Supplier Invoice (₹)", 250000, { min: 1000, step: 5000 }),
      numField("daysElapsed", "Days Since Acceptance", 38, { min: 0, max: 365, step: 1 }),
      selField("agreement", "Written Payment Agreement", "yes", [
        { label: "Written Agreement (Max 45 days)", value: "yes" },
        { label: "No Written Agreement (Max 15 days)", value: "no" },
      ]),
    ],
    compute: (v) => {
      const maxDays = s(v.agreement) === "yes" ? 45 : 15;
      const elapsed = Math.max(0, n(v.daysElapsed, 38));
      const rem = maxDays - elapsed;
      return {
        primary: { label: rem >= 0 ? "Days Remaining to Pay" : "Overdue Days", value: `${Math.abs(rem)} days`, hint: rem >= 0 ? `Pay within ${rem} days to claim FY deduction` : "Exceeds 43B(h) limit — deduction deferred until paid" },
      };
    },
  }),
  calcDef({
    slug: "india-pay-commission-fitment-salary",
    hub: "india",
    title: "Indian Govt Pay Commission Fitment Factor Salary Estimator",
    description: "Estimate revised central/state government basic pay, DA, HRA, and gross monthly salary across custom fitment factors.",
    keywords: ["8th pay commission calculator", "fitment factor salary", "govt pay matrix"],
    fields: [
      numField("currentBasic", "Current 7th CPC Basic Pay (₹)", 44900, { min: 18000, step: 1000 }),
      numField("fitmentFactor", "Fitment Factor (e.g. 1.92 – 2.57)", 2.15, { min: 1.0, max: 4.0, step: 0.05 }),
      numField("hraPct", "City HRA Tier (%)", 27, { min: 0, max: 30, step: 3 }),
      numField("daPct", "Expected DA (%)", 0, { min: 0, max: 100, step: 2 }),
    ],
    compute: (v) => {
      const newBasic = Math.round(Math.max(18000, n(v.currentBasic, 44900)) * Math.max(1, n(v.fitmentFactor, 2.15)));
      const hra = Math.round(newBasic * (clamp(n(v.hraPct, 27), 0, 30) / 100));
      const da = Math.round(newBasic * (clamp(n(v.daPct, 0), 0, 100) / 100));
      return {
        primary: { label: "Revised Gross Monthly Pay", value: fmtInr(newBasic + hra + da), hint: `Revised Basic: ${fmtInr(newBasic)} + HRA: ${fmtInr(hra)}` },
      };
    },
  }),
  calcDef({
    slug: "india-kisan-credit-card-interest-calc",
    hub: "india",
    title: "Kisan Credit Card (KCC) Prompt-Repayment Interest Calculator",
    description: "Calculate effective 4% KCC crop loan interest (7% base minus 3% prompt-repayment subvention) up to ₹3 Lakh.",
    keywords: ["kcc interest calculator", "kisan credit card 4%", "crop loan interest"],
    fields: [
      numField("loanInr", "Crop Loan Amount (₹)", 200000, { min: 5000, max: 1000000, step: 10000 }),
      numField("months", "Holding Period (months)", 9, { min: 1, max: 24, step: 1 }),
      selField("prompt", "Repayment Timing", "prompt", [
        { label: "Prompt Repayment (Effective 4% up to ₹3L)", value: "prompt" },
        { label: "Standard / Delayed (7%–9%)", value: "standard" },
      ]),
    ],
    compute: (v) => {
      const P = Math.max(5000, n(v.loanInr, 200000));
      const yrs = Math.max(1, n(v.months, 9)) / 12;
      const rate = s(v.prompt) === "prompt" && P <= 300000 ? 0.04 : 0.07;
      const interest = P * rate * yrs;
      return {
        primary: { label: "Estimated Crop Loan Interest", value: fmtInr(interest), hint: `Effective rate: ${fmtPct(rate * 100, 1)} p.a.` },
        metrics: [{ label: "Total Repayment", value: fmtInr(P + interest) }],
      };
    },
  }),
  calcDef({
    slug: "india-mudra-loan-shishu-kishor-emi",
    hub: "india",
    title: "PM Mudra Loan (Shishu / Kishor / Tarun) EMI Calculator",
    description: "Calculate monthly EMI and total interest for Mudra micro-business loans up to ₹20 Lakh.",
    keywords: ["mudra loan emi", "shishu kishor tarun", "msme loan india"],
    fields: [
      numField("amount", "Mudra Loan Amount (₹)", 500000, { min: 10000, max: 2000000, step: 25000 }),
      numField("ratePct", "Bank Interest Rate (% p.a.)", 10.5, { min: 5, max: 24, step: 0.5 }),
      numField("months", "Repayment Tenure (months)", 36, { min: 6, max: 84, step: 6 }),
    ],
    compute: (v) => {
      const P = Math.max(10000, n(v.amount, 500000));
      const r = clamp(n(v.ratePct, 10.5), 1, 24) / 100 / 12;
      const m = Math.max(6, n(v.months, 36));
      const emi = (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      const tier = P <= 50000 ? "Shishu (≤₹50k)" : P <= 500000 ? "Kishor (≤₹5L)" : "Tarun / Tarun Plus";
      return {
        primary: { label: "Monthly Mudra EMI", value: fmtInr(emi), hint: `Category: ${tier} · Total interest: ${fmtInr(emi * m - P)}` },
      };
    },
  }),
  calcDef({
    slug: "india-inverter-battery-backup-hours",
    hub: "india",
    title: "Home Inverter & 150Ah/200Ah Battery Backup Hours",
    description: "Calculate exact backup runtime during Indian power cuts from battery Ah, inverter VA load, and fans/lights/router watts.",
    keywords: ["inverter backup time", "150ah battery hours", "home ups calculator"],
    fields: [
      numField("batteryAh", "Battery Capacity (Ah)", 150, { min: 40, max: 300, step: 10 }),
      numField("batteries", "Number of 12V Batteries", 1, { min: 1, max: 4, step: 1 }),
      numField("loadWatts", "Connected Load (Watts, e.g. 2 fans+LED+WiFi=180W)", 220, { min: 20, step: 20 }),
    ],
    compute: (v) => {
      const wh = Math.max(40, n(v.batteryAh, 150)) * 12 * Math.max(1, n(v.batteries, 1)) * 0.8; // 80% DoD/efficiency
      const hrs = wh / Math.max(20, n(v.loadWatts, 220));
      return { primary: { label: "Estimated Backup Runtime", value: `${fmtNum(hrs, 1)} hours`, hint: `Usable energy: ${fmtNum(wh, 0)} Wh` } };
    },
  }),
  calcDef({
    slug: "india-ac-room-tonnage-sizing-calc",
    hub: "india",
    title: "Split AC Tonnage & Room Size (Sq.Ft) Calculator",
    description: "Find ideal 1.0T, 1.5T, or 2.0T AC capacity for Indian summer temperatures based on room sq.ft and top-floor heat.",
    keywords: ["ac tonnage calculator", "1.5 ton ac room size", "split ac sizing india"],
    fields: [
      numField("sqft", "Room Area (Sq. Ft.)", 165, { min: 50, step: 10 }),
      selField("sun", "Sunlight / Top Floor Exposure", "normal", [
        { label: "Shaded / Ground Floor", value: "low" },
        { label: "Standard Floor", value: "normal" },
        { label: "Top Floor / Direct West Sun", value: "high" },
      ]),
    ],
    compute: (v) => {
      const area = Math.max(50, n(v.sqft, 165));
      const mult = s(v.sun) === "high" ? 1.2 : s(v.sun) === "low" ? 0.9 : 1.0;
      const tons = (area * mult) / 115;
      const rec = tons <= 1.05 ? "1.0 Ton" : tons <= 1.65 ? "1.5 Ton" : tons <= 2.15 ? "2.0 Ton" : "2.0 Ton + 1.0 Ton";
      return { primary: { label: "Recommended AC Capacity", value: rec, hint: `Calculated cooling load: ${fmtNum(tons, 2)} Tons` } };
    },
  }),
  calcDef({
    slug: "india-home-wall-paint-liters-cost",
    hub: "india",
    title: "Interior Wall Paint Liters, Primer & Labor Cost Estimator",
    description: "Calculate emulsion paint liters, putty, primer, and contractor cost for Indian 1BHK/2BHK/3BHK painting.",
    keywords: ["wall paint calculator india", "asian paints liter estimate", "house painting cost"],
    fields: [
      numField("paintableSqft", "Total Paintable Wall Area (Sq.Ft)", 2200, { min: 100, step: 100 }),
      numField("coats", "Number of Coats", 2, { min: 1, max: 3, step: 1 }),
      numField("ratePerSqft", "All-In Rate (Material + Labor ₹/sq.ft)", 24, { min: 8, step: 2 }),
    ],
    compute: (v) => {
      const area = Math.max(100, n(v.paintableSqft, 2200));
      const coats = Math.max(1, n(v.coats, 2));
      const liters = (area * coats) / 135; // ~135 sqft/liter/coat
      const cost = area * Math.max(8, n(v.ratePerSqft, 24));
      return {
        primary: { label: "Estimated Paint Needed", value: `${fmtNum(liters, 1)} Liters`, hint: `Est. total painting budget: ${fmtInr(cost)}` },
        metrics: [{ label: "Primer Needed (~110 sqft/L)", value: `${fmtNum(area / 110, 1)} Liters` }],
      };
    },
  }),
  calcDef({
    slug: "india-railway-luggage-allowance-calc",
    hub: "india",
    title: "Indian Railways Free Luggage Allowance & Excess Fee",
    description: "Check free checked + cabin baggage allowance by IRCTC class (1AC, 2AC, 3AC, Sleeper, Second) and excess charge.",
    keywords: ["irctc luggage limit", "indian railways baggage allowance", "train excess luggage"],
    fields: [
      selField("cls", "Travel Class", "3ac", [
        { label: "AC First Class (1AC — 70 kg free)", value: "1ac" },
        { label: "AC 2-Tier (2AC — 50 kg free)", value: "2ac" },
        { label: "AC 3-Tier / Chair Car (40 kg free)", value: "3ac" },
        { label: "Sleeper Class (SL — 40 kg free)", value: "sl" },
        { label: "Second Class (2S — 35 kg free)", value: "2s" },
      ]),
      numField("weightKg", "Total Luggage Weight (kg)", 48, { min: 1, step: 2 }),
    ],
    compute: (v) => {
      const limits: Record<string, number> = { "1ac": 70, "2ac": 50, "3ac": 40, sl: 40, "2s": 35 };
      const freeKg = limits[s(v.cls, "3ac")] ?? 40;
      const w = Math.max(1, n(v.weightKg, 48));
      const excess = Math.max(0, w - freeKg);
      return {
        primary: { label: "Free Allowance", value: `${freeKg} kg`, hint: excess > 0 ? `Excess: ${excess} kg (Book in luggage van / brake van)` : "Within free limit" },
      };
    },
  }),
  calcDef({
    slug: "india-paddy-wheat-msp-acre-revenue",
    hub: "india",
    title: "Crop Yield & MSP Revenue per Acre / Bigha Calculator",
    description: "Calculate gross mandi revenue and net farm profit per acre from quintal yield and Minimum Support Price (MSP).",
    keywords: ["msp crop revenue", "paddy wheat profit per acre", "india agriculture calculator"],
    fields: [
      numField("acres", "Cultivated Area (Acres)", 5, { min: 0.25, step: 0.5 }),
      numField("quintalsPerAcre", "Yield (Quintals / Acre)", 22, { min: 1, step: 1 }),
      numField("mspPerQuintal", "MSP / Mandi Rate (₹ / Quintal)", 2300, { min: 500, step: 50 }),
      numField("costPerAcre", "Seed, Fertilizer & Labor Cost (₹/Acre)", 18000, { min: 0, step: 1000 }),
    ],
    compute: (v) => {
      const acres = Math.max(0.25, n(v.acres, 5));
      const gross = acres * Math.max(1, n(v.quintalsPerAcre, 22)) * Math.max(500, n(v.mspPerQuintal, 2300));
      const cost = acres * Math.max(0, n(v.costPerAcre, 18000));
      return {
        primary: { label: "Net Farm Profit", value: fmtInr(gross - cost), hint: `Gross MSP revenue: ${fmtInr(gross)} (${fmtNum(acres * n(v.quintalsPerAcre, 22), 0)} quintals)` },
      };
    },
  }),
  calcDef({
    slug: "india-irctc-tatkal-cancellation-refund",
    hub: "india",
    title: "IRCTC Train Ticket Cancellation Clerkage & Refund Estimator",
    description: "Estimate IRCTC cancellation deduction per passenger for Confirmed (>48h, 12–48h, 4–12h) and RAC/Waitlist tickets.",
    keywords: ["irctc cancellation charges", "train ticket refund", "rac waitlist refund"],
    disclaimer: "Reference rules per Indian Railways; confirm exact refund slab on IRCTC before cancelling.",
    fields: [
      numField("fare", "Ticket Base Fare per Passenger (₹)", 1200, { min: 50, step: 50 }),
      selField("window", "Ticket Status & Time Before Departure", "gt48", [
        { label: "Confirmed > 48 hrs (Flat clerkage: ₹180 3AC / ₹120 SL)", value: "gt48" },
        { label: "Confirmed 12–48 hrs (25% deduction)", value: "12to48" },
        { label: "Confirmed 4–12 hrs (50% deduction)", value: "4to12" },
        { label: "RAC / Waitlist > 30 mins (₹60 clerkage)", value: "rac" },
      ]),
    ],
    compute: (v) => {
      const fare = Math.max(50, n(v.fare, 1200));
      const w = s(v.window, "gt48");
      const ded = w === "rac" ? 60 : w === "gt48" ? 180 : w === "12to48" ? fare * 0.25 : fare * 0.5;
      const refund = Math.max(0, fare - ded);
      return { primary: { label: "Estimated Refund", value: fmtInr(refund), hint: `Deduction: ${fmtInr(Math.min(fare, ded))} (excluding PG/convenience fee)` } };
    },
  }),
  calcDef({
    slug: "india-wedding-shagun-envelopes-budget",
    hub: "india",
    title: "Indian Wedding Shagun & Gift Envelope Planner",
    description: "Calculate total auspicious ₹501 / ₹1,101 / ₹2,101 / ₹5,101 shagun cash budget across guest tiers.",
    keywords: ["shagun budget", "indian wedding envelope", "501 1101 calculator"],
    fields: [
      numField("tier1Count", "Close Family Envelopes (₹5,100 each)", 10, { min: 0, step: 1 }),
      numField("tier2Count", "Relatives / Friends (₹1,100 each)", 35, { min: 0, step: 5 }),
      numField("tier3Count", "Staff / Helpers (₹501 each)", 20, { min: 0, step: 5 }),
    ],
    compute: (v) => {
      const total = Math.max(0, n(v.tier1Count, 10)) * 5100 + Math.max(0, n(v.tier2Count, 35)) * 1100 + Math.max(0, n(v.tier3Count, 20)) * 501;
      return { primary: { label: "Total Shagun Cash Budget", value: fmtInr(total), hint: `Total envelopes: ${Math.max(0, n(v.tier1Count, 10)) + Math.max(0, n(v.tier2Count, 35)) + Math.max(0, n(v.tier3Count, 20))}` } };
    },
  }),
  calcDef({
    slug: "india-upi-lite-daily-limit-planner",
    hub: "india",
    title: "UPI Lite & Small-Ticket Daily Spend Tracker",
    description: "Calculate weekly/monthly outflow and wallet top-up frequency for pin-less UPI Lite transactions (≤₹1,000/txn, ₹5,000 wallet).",
    keywords: ["upi lite limit", "upi daily spend", "pinless upi"],
    fields: [
      numField("txnsPerDay", "Small UPI Txns / Day (chai, auto, groceries)", 6, { min: 1, max: 50, step: 1 }),
      numField("avgTxnInr", "Avg Transaction Value (₹)", 85, { min: 5, max: 1000, step: 10 }),
    ],
    compute: (v) => {
      const daily = Math.max(1, n(v.txnsPerDay, 6)) * Math.max(5, n(v.avgTxnInr, 85));
      const daysPer2000Topup = 2000 / daily;
      return {
        primary: { label: "Monthly Micro-Spend", value: fmtInr(daily * 30), hint: `Daily: ${fmtInr(daily)} · ₹2,000 top-up lasts ~${fmtNum(daysPer2000Topup, 1)} days` },
      };
    },
  }),
  calcDef({
    slug: "india-kvp-kisan-vikas-patra-maturity",
    hub: "india",
    title: "Post Office Kisan Vikas Patra (KVP) Doubling Calculator",
    description: "Calculate KVP maturity date (115 months at 7.5% p.a.) and annual compounded value for any deposit.",
    keywords: ["kisan vikas patra", "kvp doubling months", "post office kvp"],
    fields: [
      numField("depositInr", "KVP Investment (₹, min ₹1,000)", 100000, { min: 1000, step: 5000 }),
    ],
    compute: (v) => {
      const p = Math.max(1000, n(v.depositInr, 100000));
      return {
        primary: { label: "Doubled Maturity Value (115 Mo)", value: fmtInr(p * 2), hint: "9 years 7 months @ 7.5% p.a. compounded annually" },
        metrics: [{ label: "Total Interest Earned", value: fmtInr(p) }],
      };
    },
  }),
  calcDef({
    slug: "india-gold-sgb-vs-physical-8yr",
    hub: "india",
    title: "Sovereign Gold Bond (2.5% Interest) vs Physical Gold 8-Yr",
    description: "Compare 8-year tax-free Sovereign Gold Bond maturity (incl. 2.5% p.a. interest) against physical gold after making charges & LTCG.",
    keywords: ["sgb vs physical gold", "sovereign gold bond", "gold 8 year return"],
    fields: [
      numField("investInr", "Gold Investment (₹)", 200000, { min: 5000, step: 10000 }),
      numField("goldCagrPct", "Expected Gold Price CAGR (%)", 9, { min: 0, max: 25, step: 0.5 }),
      numField("makingPct", "Physical Gold Making + 3% GST (%)", 13, { min: 3, max: 30, step: 1 }),
    ],
    compute: (v) => {
      const P = Math.max(5000, n(v.investInr, 200000));
      const g = clamp(n(v.goldCagrPct, 9), 0, 25) / 100;
      const sgbMaturity = P * (1 + g) ** 8 + P * 0.025 * 8 * 0.7; // 2.5% interest post-tax est
      const physEffective = P * (1 - clamp(n(v.makingPct, 13), 3, 30) / 100);
      const physGross = physEffective * (1 + g) ** 8;
      const physNet = physGross - Math.max(0, physGross - P) * 0.125; // 12.5% LTCG
      return {
        primary: { label: "SGB Advantage Over Physical", value: fmtInr(sgbMaturity - physNet), hint: `SGB: ${fmtInr(sgbMaturity)} vs Physical: ${fmtInr(physNet)}` },
      };
    },
  }),
  calcDef({
    slug: "india-10th-12th-percentage-to-cgpa",
    hub: "india",
    title: "Indian 5-Subject / 6-Subject Board Marks % & Division Calc",
    description: "Calculate exact CBSE/ICSE/State Board percentage, Best-of-5 percentage, and First/Distinction division.",
    keywords: ["board percentage calculator", "cbse marks percentage", "first division marks"],
    fields: [
      numField("obtained", "Total Marks Obtained", 442, { min: 0, max: 1000, step: 1 }),
      numField("maxMarks", "Maximum Total Marks", 500, { min: 100, max: 1000, step: 50 }),
    ],
    compute: (v) => {
      const pct = (Math.max(0, n(v.obtained, 442)) / Math.max(100, n(v.maxMarks, 500))) * 100;
      const div = pct >= 75 ? "Distinction (≥75%)" : pct >= 60 ? "First Division (≥60%)" : pct >= 45 ? "Second Division" : pct >= 33 ? "Pass / Third Division" : "Below Passing (33%)";
      return { primary: { label: "Board Percentage", value: fmtPct(pct, 2), hint: div } };
    },
  }),
  calcDef({
    slug: "india-domestic-flight-baggage-fee",
    hub: "india",
    title: "India Domestic Flight Check-In Excess Baggage Fee",
    description: "Estimate excess check-in baggage charges above the standard 15 kg Indian domestic airline allowance.",
    keywords: ["indigo excess baggage", "india flight 15kg limit", "domestic baggage fee"],
    fields: [
      numField("weightKg", "Check-In Bag Weight (kg)", 21, { min: 1, max: 60, step: 1 }),
      numField("feePerKg", "Airport Excess Rate (₹/kg, ~₹600)", 600, { min: 200, step: 50 }),
    ],
    compute: (v) => {
      const excess = Math.max(0, n(v.weightKg, 21) - 15);
      const fee = excess * Math.max(200, n(v.feePerKg, 600));
      return { primary: { label: "Estimated Excess Fee", value: fmtInr(fee), hint: excess > 0 ? `${excess} kg over 15 kg limit (Pre-booking online saves ~20–30%)` : "Within 15 kg free allowance" } };
    },
  }),
];
