import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "manufacturing-oee-efficiency-calc",
    hub: "business",
    title: "Manufacturing OEE (Overall Equipment Effectiveness) Calculator",
    description: "Calculate OEE = Availability × Performance × Quality for factory lines and CNC cells.",
    keywords: ["oee calculator", "overall equipment effectiveness", "lean manufacturing"],
    fields: [
      numField("availPct", "Availability (%)", 90, { min: 0, max: 100 }),
      numField("perfPct", "Performance (%)", 92, { min: 0, max: 120 }),
      numField("qualPct", "Quality Yield (%)", 98, { min: 0, max: 100 }),
    ],
    compute(v) {
      const oee = (Math.max(0, n(v.availPct, 90)) / 100) * (Math.max(0, n(v.perfPct, 92)) / 100) * (Math.max(0, n(v.qualPct, 98)) / 100) * 100;
      return {
        primary: { label: "OEE Score", value: fmtPct(oee, 2) },
        metrics: [{ label: "World-Class Benchmark (85%)", value: oee >= 85 ? "World Class (≥85%)" : `${fmtNum(85 - oee, 1)} pts below 85%` }],
      };
    },
  }),
  calcDef({
    slug: "lean-takt-time-production-calc",
    hub: "business",
    title: "Lean Manufacturing Takt Time Calculator",
    description: "Calculate customer-driven Takt Time (Net Available Production Time ÷ Customer Demand).",
    keywords: ["takt time calculator", "lean production pace", "cycle time"],
    fields: [
      numField("shiftMin", "Net Available Minutes / Shift", 450, { min: 1, max: 1440 }),
      numField("demand", "Customer Units Required / Shift", 180, { min: 1, max: 1000000 }),
    ],
    compute(v) {
      const secPerUnit = (Math.max(1, n(v.shiftMin, 450)) * 60) / Math.max(1, n(v.demand, 180));
      return {
        primary: { label: "Takt Time", value: `${fmtNum(secPerUnit, 1)} sec/unit` },
        metrics: [{ label: "Required Hourly Output", value: `${fmtNum(3600 / secPerUnit, 1)} units/hr` }],
      };
    },
  }),
  calcDef({
    slug: "six-sigma-dpmo-yield-calc",
    hub: "business",
    title: "Six Sigma DPMO & Process Yield Calculator",
    description: "Compute Defects Per Million Opportunities (DPMO) and First-Pass Yield from units, defects, and opportunities.",
    keywords: ["six sigma dpmo calculator", "defects per million", "quality yield"],
    fields: [
      numField("units", "Total Units Inspected", 10000, { min: 1, max: 1e9 }),
      numField("opps", "Defect Opportunities / Unit", 4, { min: 1, max: 1000 }),
      numField("defects", "Total Defects Found", 25, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const totalOpps = Math.max(1, n(v.units, 10000)) * Math.max(1, n(v.opps, 4));
      const dpmo = (Math.max(0, n(v.defects, 25)) / totalOpps) * 1_000_000;
      const yieldPct = Math.max(0, 100 - (dpmo / 1_000_000) * 100);
      return {
        primary: { label: "DPMO", value: fmtNum(dpmo, 0) },
        metrics: [{ label: "Defect-Free Opportunity Yield", value: fmtPct(yieldPct, 4) }],
      };
    },
  }),
  calcDef({
    slug: "hotel-revpar-adr-occupancy-calc",
    hub: "business",
    title: "Hotel RevPAR, ADR & Occupancy Revenue Calculator",
    description: "Calculate Average Daily Rate (ADR), Occupancy %, and Revenue Per Available Room (RevPAR).",
    keywords: ["revpar calculator", "hotel adr occupancy", "hospitality metrics"],
    fields: [
      numField("totalRooms", "Available Rooms / Night", 80, { min: 1, max: 50000 }),
      numField("soldRooms", "Rooms Sold", 62, { min: 0, max: 50000 }),
      numField("roomRev", "Daily Room Revenue ($)", 7440, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const avail = Math.max(1, n(v.totalRooms, 80));
      const sold = Math.min(avail, Math.max(0, n(v.soldRooms, 62)));
      const rev = Math.max(0, n(v.roomRev, 7440));
      const occ = (sold / avail) * 100;
      const adr = sold > 0 ? rev / sold : 0;
      const revpar = rev / avail;
      return {
        primary: { label: "RevPAR", value: fmtUsd(revpar, 2) },
        metrics: [
          { label: "Average Daily Rate (ADR)", value: fmtUsd(adr, 2) },
          { label: "Occupancy Rate", value: fmtPct(occ, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "payroll-overtime-15x-20x-calc",
    hub: "business",
    title: "Hourly Overtime (1.5× & 2.0×) Gross Paycheck Calculator",
    description: "Calculate weekly gross pay including regular hours, 1.5× overtime, and 2.0× double-time hours.",
    keywords: ["overtime pay calculator", "1.5x time and a half", "hourly payroll"],
    fields: [
      numField("rate", "Base Hourly Rate ($)", 28, { min: 1, max: 5000 }),
      numField("regHrs", "Regular Hours", 40, { min: 0, max: 168 }),
      numField("ot15", "Overtime Hours (1.5×)", 8, { min: 0, max: 168 }),
      numField("ot20", "Double-Time Hours (2.0×)", 0, { min: 0, max: 168 }),
    ],
    compute(v) {
      const r = Math.max(1, n(v.rate, 28));
      const reg = Math.max(0, n(v.regHrs, 40)) * r;
      const o1 = Math.max(0, n(v.ot15, 8)) * r * 1.5;
      const o2 = Math.max(0, n(v.ot20, 0)) * r * 2.0;
      return {
        primary: { label: "Total Gross Pay", value: fmtUsd(reg + o1 + o2, 2) },
        metrics: [
          { label: "Regular Pay", value: fmtUsd(reg, 2) },
          { label: "Overtime Pay", value: fmtUsd(o1 + o2, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "sales-commission-tiered-payout-calc",
    hub: "business",
    title: "Sales Rep Quota Attainment & Tiered Commission Calculator",
    description: "Calculate quota attainment %, base commission, and accelerator bonus above 100% quota.",
    keywords: ["sales commission calculator", "quota attainment", "accelerator bonus"],
    fields: [
      numField("quota", "Quarterly Quota ($)", 150000, { min: 1, max: 1e9 }),
      numField("closed", "Closed-Won Bookings ($)", 185000, { min: 0, max: 1e9 }),
      numField("baseRatePct", "Base Commission Rate (%)", 8, { min: 0, max: 50, step: 0.5 }),
      numField("accelPct", "Accelerator Rate (>100% quota, %)", 12, { min: 0, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const q = Math.max(1, n(v.quota, 150000));
      const c = Math.max(0, n(v.closed, 185000));
      const baseSales = Math.min(c, q);
      const overSales = Math.max(0, c - q);
      const comm = baseSales * (Math.max(0, n(v.baseRatePct, 8)) / 100) + overSales * (Math.max(0, n(v.accelPct, 12)) / 100);
      return {
        primary: { label: "Total Commission Earned", value: fmtUsd(comm, 0) },
        metrics: [
          { label: "Quota Attainment", value: fmtPct((c / q) * 100, 1) },
          { label: "Over-Quota Accelerator Sales", value: fmtUsd(overSales, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "fleet-delivery-cost-per-mile-drop-calc",
    hub: "business",
    title: "Logistics Fleet Cost per Mile & Cost per Delivery Drop Calculator",
    description: "Compute per-mile and per-drop delivery unit economics from fuel, driver wages, and maintenance.",
    keywords: ["cost per mile trucking", "last mile delivery cost", "fleet economics"],
    fields: [
      numField("miles", "Monthly Route Miles", 4500, { min: 1, max: 1e7 }),
      numField("drops", "Monthly Completed Stops", 650, { min: 1, max: 1e7 }),
      numField("fuelMaint", "Fuel + Maintenance ($)", 2400, { min: 0, max: 1e7 }),
      numField("driverFixed", "Driver + Lease + Insurance ($)", 5200, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const total = Math.max(0, n(v.fuelMaint, 2400) + n(v.driverFixed, 5200));
      return {
        primary: { label: "Cost per Delivery Stop", value: fmtUsd(total / Math.max(1, n(v.drops, 650)), 2) },
        metrics: [
          { label: "Cost per Mile", value: fmtUsd(total / Math.max(1, n(v.miles, 4500)), 2) },
          { label: "Total Monthly Route Cost", value: fmtUsd(total, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "warehouse-pallet-slot-utilization-calc",
    hub: "business",
    title: "Warehouse Pallet Position Capacity & Utilization Calculator",
    description: "Calculate occupied vs available pallet rack positions and effective storage cost per pallet/month.",
    keywords: ["warehouse pallet utilization", "rack capacity calculator", "3pl storage cost"],
    fields: [
      numField("totalSlots", "Total Pallet Positions", 1200, { min: 1, max: 1e7 }),
      numField("usedSlots", "Occupied Positions", 980, { min: 0, max: 1e7 }),
      numField("monthlyRent", "Monthly Warehouse Rent ($)", 18000, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const tot = Math.max(1, n(v.totalSlots, 1200));
      const used = Math.min(tot, Math.max(0, n(v.usedSlots, 980)));
      return {
        primary: { label: "Rack Utilization", value: fmtPct((used / tot) * 100, 1) },
        metrics: [
          { label: "Cost / Occupied Pallet / Mo", value: fmtUsd(used > 0 ? n(v.monthlyRent, 18000) / used : 0, 2) },
          { label: "Open Buffer Slots", value: tot - used },
        ],
      };
    },
  }),
];
