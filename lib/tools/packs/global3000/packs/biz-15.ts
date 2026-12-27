import { calcDef, numField, n, fmtNum, fmtUsd, fmtInr, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "sales-pipeline-velocity-calc",
    hub: "business",
    title: "B2B Sales Pipeline Velocity ($/Day) Calculator",
    description: "Calculate daily pipeline revenue velocity = (Opportunities × Deal Size × Win Rate) / Sales Cycle Days.",
    keywords: ["sales pipeline velocity", "b2b revenue velocity", "crm metrics"],
    fields: [
      numField("opps", "Qualified Opportunities", 40, { min: 1, max: 1e6 }),
      numField("acv", "Average Deal Size ($)", 18000, { min: 100, max: 1e9 }),
      numField("winPct", "Win Rate (%)", 25, { min: 1, max: 100 }),
      numField("cycleDays", "Avg Sales Cycle Length (days)", 60, { min: 1, max: 730 }),
    ],
    compute(v) {
      const velDay = (Math.max(1, n(v.opps, 40)) * Math.max(100, n(v.acv, 18000)) * (Math.max(1, n(v.winPct, 25)) / 100)) / Math.max(1, n(v.cycleDays, 60));
      return {
        primary: { label: "Pipeline Velocity", value: `${fmtUsd(velDay, 0)} / day` },
        metrics: [{ label: "Monthly Projected Bookings", value: fmtUsd(velDay * 30, 0) }],
      };
    },
  }),
  calcDef({
    slug: "warehouse-pick-pack-ship-cost-calc",
    hub: "business",
    title: "3PL Warehouse Pick-Pack-Ship Cost per Order Calc",
    description: "Calculate all-in fulfillment cost per e-commerce order (pick fee + box + labor + postage).",
    keywords: ["pick pack ship calculator", "3pl fulfillment cost", "ecommerce margin"],
    fields: [
      numField("pickFee", "Pick & Pack Base Fee ($)", 3.25, { min: 0, max: 500, step: 0.25 }),
      numField("boxSupplies", "Box, Tape & Insert Cost ($)", 1.15, { min: 0, max: 200, step: 0.1 }),
      numField("postage", "Carrier Shipping Label ($)", 6.8, { min: 0, max: 5000, step: 0.25 }),
      numField("ordersMo", "Monthly Orders", 1200, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const perOrder = Math.max(0, n(v.pickFee, 3.25)) + Math.max(0, n(v.boxSupplies, 1.15)) + Math.max(0, n(v.postage, 6.8));
      return {
        primary: { label: "All-In Fulfillment Cost / Order", value: fmtUsd(perOrder, 2) },
        metrics: [{ label: "Monthly Fulfillment Spend", value: fmtUsd(perOrder * Math.max(1, n(v.ordersMo, 1200)), 0) }],
      };
    },
  }),
  calcDef({
    slug: "freight-trucking-cost-per-mile-calc",
    hub: "business",
    title: "Trucking Freight Cost per Mile & Fuel Surcharge Calc",
    description: "Calculate total linehaul freight quote and effective rate per mile including fuel surcharge.",
    keywords: ["freight cost per mile", "trucking rate calculator", "logistics"],
    fields: [
      numField("miles", "Loaded Trip Miles", 850, { min: 1, max: 20000 }),
      numField("linehaulPerMi", "Base Linehaul Rate ($/mile)", 2.45, { min: 0.5, max: 25, step: 0.05 }),
      numField("fscPerMi", "Fuel Surcharge ($/mile)", 0.55, { min: 0, max: 10, step: 0.05 }),
    ],
    compute(v) {
      const mi = Math.max(1, n(v.miles, 850));
      const allInRate = Math.max(0.5, n(v.linehaulPerMi, 2.45)) + Math.max(0, n(v.fscPerMi, 0.55));
      return {
        primary: { label: "Total Freight Invoice", value: fmtUsd(mi * allInRate, 2) },
        metrics: [{ label: "All-In Rate per Mile", value: `${fmtUsd(allInRate, 2)} / mi` }],
      };
    },
  }),
  calcDef({
    slug: "fte-headcount-shift-coverage-calc",
    hub: "business",
    title: "Full-Time Equivalent (FTE) & Shift Coverage Calculator",
    description: "Convert total weekly part-time + full-time team hours into standard 40-hour FTE headcount.",
    keywords: ["fte calculator", "full time equivalent", "shift scheduling"],
    fields: [
      numField("ftWorkers", "Full-Time Staff (40 hrs/wk)", 12, { min: 0, max: 100000 }),
      numField("ptWorkers", "Part-Time Staff", 8, { min: 0, max: 100000 }),
      numField("ptAvgHrs", "Avg Part-Time Hours/Week", 22, { min: 1, max: 39 }),
    ],
    compute(v) {
      const totHrs = Math.max(0, n(v.ftWorkers, 12)) * 40 + Math.max(0, n(v.ptWorkers, 8)) * Math.max(1, n(v.ptAvgHrs, 22));
      return {
        primary: { label: "Total FTE Headcount", value: `${fmtNum(totHrs / 40, 2)} FTE` },
        metrics: [{ label: "Total Weekly Team Hours", value: `${fmtNum(totHrs, 0)} hrs` }],
      };
    },
  }),
  calcDef({
    slug: "invoice-late-fee-penalty-calc",
    hub: "business",
    title: "Overdue Invoice Late Fee & Daily Interest Calculator",
    description: "Calculate accrued late-payment interest on overdue B2B invoices from annual penalty APR and days past due.",
    keywords: ["invoice late fee calculator", "overdue interest", "accounts receivable"],
    fields: [
      numField("invAmt", "Overdue Invoice Amount ($)", 8500, { min: 1, max: 1e10 }),
      numField("annualPct", "Contractual Late Interest (% p.a.)", 18, { min: 1, max: 60 }),
      numField("daysLate", "Days Past Due", 35, { min: 1, max: 1095 }),
    ],
    compute(v) {
      const amt = Math.max(1, n(v.invAmt, 8500));
      const fee = amt * (Math.max(1, n(v.annualPct, 18)) / 100) * (Math.max(1, n(v.daysLate, 35)) / 365);
      return {
        primary: { label: "Total Payable (Principal + Late Fee)", value: fmtUsd(amt + fee, 2) },
        metrics: [{ label: "Accrued Late Interest", value: fmtUsd(fee, 2) }],
      };
    },
  }),
  calcDef({
    slug: "luggage-weight-overweight-fee-calc",
    hub: "business",
    title: "Airline Checked Bag Weight (kg / lb) & Margin Calc",
    description: "Check checked-baggage weight against 23 kg (50 lb) or 32 kg (70 lb) airline limits and remaining packing headroom.",
    keywords: ["luggage weight converter", "23 kg in lbs", "airline baggage limit"],
    fields: [
      numField("bagKg", "Current Suitcase Weight (kg)", 21.5, { min: 0.5, max: 100, step: 0.5 }),
      numField("limitKg", "Airline Allowance (23 kg Econ, 32 kg Biz)", 23, { min: 7, max: 45 }),
    ],
    compute(v) {
      const kg = Math.max(0.5, n(v.bagKg, 21.5));
      const lim = Math.max(7, n(v.limitKg, 23));
      const diff = lim - kg;
      return {
        primary: { label: "Bag Weight in Pounds", value: `${fmtNum(kg * 2.20462, 1)} lb (${fmtNum(kg, 1)} kg)` },
        metrics: [{ label: diff >= 0 ? "Remaining Allowance" : "Overweight By", value: `${fmtNum(Math.abs(diff), 1)} kg (${fmtNum(Math.abs(diff) * 2.20462, 1)} lb)` }],
      };
    },
  }),
  calcDef({
    slug: "india-pomis-monthly-income-calc",
    hub: "business",
    title: "Post Office Monthly Income Scheme (POMIS) Payout Calc",
    description: "Calculate monthly interest payout and 5-year total interest on India Post POMIS (7.4% p.a., max ₹9L/₹15L).",
    keywords: ["pomis calculator", "post office monthly income", "india savings"],
    fields: [
      numField("deposit", "Lump Sum Deposit (₹1,000–₹15,00,000)", 900000, { min: 1000, max: 1500000 }),
      numField("ratePct", "POMIS Rate (% p.a., current 7.4%)", 7.4, { min: 4, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.min(1500000, Math.max(1000, n(v.deposit, 900000)));
      const mo = (p * (Math.max(4, n(v.ratePct, 7.4)) / 100)) / 12;
      return {
        primary: { label: "Monthly Interest Payout", value: fmtInr(mo) },
        metrics: [{ label: "5-Year Total Interest", value: fmtInr(mo * 60) }],
      };
    },
  }),
  calcDef({
    slug: "india-upi-gateway-mdr-gst-settlement-calc",
    hub: "business",
    title: "Indian Payment Gateway (2% TDR + 18% GST) Settlement Calc",
    description: "Calculate exact bank settlement amount after Razorpay/PayU/Stripe India TDR fee and 18% GST on gateway fee.",
    keywords: ["payment gateway fee calculator india", "razorpay 2 percent gst", "merchant settlement"],
    fields: [
      numField("orderInr", "Customer Order Amount (₹)", 5000, { min: 10, max: 1e8 }),
      numField("tdrPct", "Gateway TDR Fee (%)", 2.0, { min: 0, max: 10, step: 0.1 }),
    ],
    compute(v) {
      const amt = Math.max(10, n(v.orderInr, 5000));
      const fee = amt * (Math.max(0, n(v.tdrPct, 2.0)) / 100);
      const gstOnFee = fee * 0.18;
      const net = amt - fee - gstOnFee;
      return {
        primary: { label: "Net Merchant Settlement", value: fmtInr(net) },
        metrics: [
          { label: "Gateway Fee + 18% GST", value: fmtInr(fee + gstOnFee) },
          { label: "Effective Deduction %", value: fmtPct(((fee + gstOnFee) / amt) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-stamp-duty-registration-calc",
    hub: "business",
    title: "India Property Stamp Duty & Registration Fee Estimator",
    description: "Estimate total property purchase cost including state Stamp Duty % and 1% Registration Fee.",
    keywords: ["stamp duty calculator india", "property registration fee", "home buying india"],
    fields: [
      numField("propVal", "Property Agreement Value (₹)", 7500000, { min: 100000, max: 1e10 }),
      numField("stampPct", "State Stamp Duty Rate (%)", 6.0, { min: 1, max: 15, step: 0.5 }),
      numField("regPct", "Registration Fee (%)", 1.0, { min: 0, max: 5, step: 0.25 }),
    ],
    compute(v) {
      const val = Math.max(100000, n(v.propVal, 7500000));
      const stamp = val * (Math.max(1, n(v.stampPct, 6.0)) / 100);
      const reg = val * (Math.max(0, n(v.regPct, 1.0)) / 100);
      return {
        primary: { label: "Total Stamp Duty + Registration", value: fmtInr(stamp + reg) },
        metrics: [
          { label: "Stamp Duty", value: fmtInr(stamp) },
          { label: "All-In Property Outlay", value: fmtInr(val + stamp + reg) },
        ],
      };
    },
  }),
  calcDef({
    slug: "curtain-panel-fullness-width-calc",
    hub: "business",
    title: "Curtain Rod & Fabric Panel Fullness Width Calculator",
    description: "Calculate total curtain fabric width needed for 2× or 2.5× pleated fullness and rod overhang.",
    keywords: ["curtain width calculator", "drape fullness 2x", "interior decor"],
    fields: [
      numField("windowWidthIn", "Window Frame Width (inches)", 60, { min: 12, max: 300 }),
      numField("overhangIn", "Rod Overhang Each Side (inches)", 6, { min: 0, max: 24 }),
      numField("fullness", "Fullness Multiplier (2.0× Standard, 2.5× Luxe)", 2.0, { min: 1.5, max: 3.0, step: 0.25 }),
    ],
    compute(v) {
      const rodLen = Math.max(12, n(v.windowWidthIn, 60)) + 2 * Math.max(0, n(v.overhangIn, 6));
      const totalFabric = rodLen * Math.max(1.5, n(v.fullness, 2.0));
      return {
        primary: { label: "Total Curtain Fabric Width (2 Panels)", value: `${fmtNum(totalFabric, 0)} in (${fmtNum(totalFabric / 2, 0)} in/panel)` },
        metrics: [{ label: "Recommended Curtain Rod Length", value: `${fmtNum(rodLen, 0)} in` }],
      };
    },
  }),
];
