import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "gross-margin-vs-markup-converter-calc",
    hub: "business",
    title: "Gross Profit Margin vs Markup % Converter",
    description: "Convert between Gross Margin % and Markup %, and compute selling price from unit cost.",
    keywords: ["margin vs markup calculator", "retail pricing", "profit margin"],
    fields: [
      numField("cost", "Unit Cost ($)", 40, { min: 0.01, max: 1e8 }),
      numField("price", "Selling Price ($)", 65, { min: 0.01, max: 1e8 }),
    ],
    compute(v) {
      const c = Math.max(0.01, n(v.cost, 40));
      const p = Math.max(0.01, n(v.price, 65));
      const profit = p - c;
      const margin = (profit / p) * 100;
      const markup = (profit / c) * 100;
      return {
        primary: { label: "Gross Margin %", value: fmtPct(margin, 2) },
        metrics: [
          { label: "Markup %", value: fmtPct(markup, 2) },
          { label: "Gross Profit / Unit", value: fmtUsd(profit, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "vat-gst-inclusive-exclusive-extractor",
    hub: "business",
    title: "VAT / GST Exclusive & Inclusive Price Extractor",
    description: "Add VAT/GST to a net price or strip embedded VAT/GST out of a tax-inclusive gross total.",
    keywords: ["vat extractor calculator", "reverse gst", "tax inclusive exclusive"],
    fields: [
      numField("amount", "Gross or Net Amount ($)", 1180, { min: 0.01, max: 1e10 }),
      numField("taxPct", "VAT / GST / Sales Tax Rate (%)", 18, { min: 0, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const amt = Math.max(0.01, n(v.amount, 1180));
      const r = Math.max(0, n(v.taxPct, 18)) / 100;
      const netIfIncl = amt / (1 + r);
      const taxInIncl = amt - netIfIncl;
      const grossIfExcl = amt * (1 + r);
      return {
        primary: { label: "Net Price (if Amount was Tax-Inclusive)", value: fmtUsd(netIfIncl, 2) },
        metrics: [
          { label: "Embedded Tax Component", value: fmtUsd(taxInIncl, 2) },
          { label: "Gross Total (if Amount was Tax-Exclusive)", value: fmtUsd(grossIfExcl, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "stripe-paypal-fee-reverse-gross-up-calc",
    hub: "business",
    title: "Payment Gateway Fee Gross-Up (Stripe / PayPal) Calc",
    description: "Calculate exact invoice charge amount so you net your full target payout after % + fixed gateway fees.",
    keywords: ["stripe fee calculator", "paypal reverse fee", "invoice gross up"],
    fields: [
      numField("targetNet", "Desired Net Payout ($)", 1000, { min: 1, max: 1e8 }),
      numField("feePct", "Gateway Fee (%)", 2.9, { min: 0, max: 15, step: 0.1 }),
      numField("fixedFee", "Fixed Fee per Transaction ($)", 0.3, { min: 0, max: 50, step: 0.05 }),
    ],
    compute(v) {
      const net = Math.max(1, n(v.targetNet, 1000));
      const pct = Math.min(15, Math.max(0, n(v.feePct, 2.9))) / 100;
      const fix = Math.max(0, n(v.fixedFee, 0.3));
      const charge = (net + fix) / (1 - pct);
      return {
        primary: { label: "Amount to Charge Customer", value: fmtUsd(charge, 2) },
        metrics: [{ label: "Gateway Fee Deducted", value: fmtUsd(charge - net, 2) }],
      };
    },
  }),
  calcDef({
    slug: "meeting-labor-cost-calculator",
    hub: "business",
    title: "Team Meeting Labor Cost Calculator",
    description: "Quantify the true loaded payroll cost of recurring meetings from attendee count, duration, and average hourly rate.",
    keywords: ["meeting cost calculator", "team productivity", "payroll cost"],
    fields: [
      numField("attendees", "Number of Attendees", 8, { min: 1, max: 500 }),
      numField("hourlyRate", "Avg Loaded Hourly Cost ($)", 65, { min: 5, max: 2000 }),
      numField("minutes", "Meeting Duration (minutes)", 60, { min: 5, max: 480 }),
    ],
    compute(v) {
      const cost = Math.max(1, n(v.attendees, 8)) * Math.max(5, n(v.hourlyRate, 65)) * (Math.max(5, n(v.minutes, 60)) / 60);
      return {
        primary: { label: "Single Meeting Cost", value: fmtUsd(cost, 0) },
        metrics: [{ label: "Weekly Recurring (52×/yr)", value: fmtUsd(cost * 52, 0) }],
      };
    },
  }),
  calcDef({
    slug: "shipping-dim-weight-calculator",
    hub: "business",
    title: "Parcel Dimensional (DIM) Weight vs Actual Weight Calc",
    description: "Calculate FedEx/UPS/DHL volumetric DIM weight (L×W×H / 139 in³ or / 5000 cm³) to avoid carrier surcharges.",
    keywords: ["dim weight calculator", "volumetric shipping weight", "ecommerce logistics"],
    fields: [
      numField("lenIn", "Box Length (inches)", 18, { min: 1, max: 200 }),
      numField("widIn", "Box Width (inches)", 14, { min: 1, max: 200 }),
      numField("hgtIn", "Box Height (inches)", 10, { min: 1, max: 200 }),
      numField("actualLb", "Actual Scale Weight (lb)", 12, { min: 0.1, max: 2000 }),
    ],
    compute(v) {
      const vol = Math.max(1, n(v.lenIn, 18)) * Math.max(1, n(v.widIn, 14)) * Math.max(1, n(v.hgtIn, 10));
      const dimLb = Math.ceil(vol / 139);
      const act = Math.max(0.1, n(v.actualLb, 12));
      const billable = Math.max(dimLb, Math.ceil(act));
      return {
        primary: { label: "Billable Shipping Weight", value: `${billable} lb` },
        metrics: [
          { label: "DIM Weight (÷ 139)", value: `${dimLb} lb` },
          { label: "Volume", value: `${fmtNum(vol, 0)} in³` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-home-charging-cost-efficiency-calc",
    hub: "business",
    title: "EV Home Charging Cost & Cost-per-100km Calculator",
    description: "Calculate full battery charge cost, cost per 100 km, and savings vs petrol/gasoline.",
    keywords: ["ev charging cost calculator", "electric car electricity", "kwh per 100km"],
    fields: [
      numField("batteryKwh", "Battery Capacity (kWh)", 75, { min: 10, max: 250 }),
      numField("tariff", "Home Electricity Rate ($/kWh)", 0.16, { min: 0.01, max: 2, step: 0.01 }),
      numField("whPerKm", "EV Consumption (Wh/km)", 165, { min: 80, max: 400 }),
    ],
    compute(v) {
      const cap = Math.max(10, n(v.batteryKwh, 75));
      const rate = Math.max(0.01, n(v.tariff, 0.16));
      const fullCost = cap * rate * 1.1; // ~10% charger loss
      const per100Km = (Math.max(80, n(v.whPerKm, 165)) / 10) * 1.1 * rate;
      return {
        primary: { label: "0%–100% Home Charge Cost", value: fmtUsd(fullCost, 2) },
        metrics: [{ label: "Cost per 100 km", value: fmtUsd(per100Km, 2) }],
      };
    },
  }),
  calcDef({
    slug: "appliance-electricity-running-cost-calc",
    hub: "business",
    title: "Appliance Electricity Running Cost (kWh & Bill) Calc",
    description: "Calculate daily, monthly, and annual electricity cost for any appliance from wattage, hours/day, and kWh tariff.",
    keywords: ["electricity cost calculator", "watts to kwh bill", "appliance power"],
    fields: [
      numField("watts", "Appliance Power (Watts)", 1500, { min: 1, max: 100000 }),
      numField("hrsDay", "Usage Hours per Day", 6, { min: 0.1, max: 24, step: 0.5 }),
      numField("rate", "Electricity Tariff ($/kWh)", 0.15, { min: 0.01, max: 5, step: 0.01 }),
    ],
    compute(v) {
      const kwhDay = (Math.max(1, n(v.watts, 1500)) * Math.min(24, Math.max(0.1, n(v.hrsDay, 6)))) / 1000;
      const r = Math.max(0.01, n(v.rate, 0.15));
      return {
        primary: { label: "Monthly Electricity Cost (30d)", value: fmtUsd(kwhDay * 30 * r, 2) },
        metrics: [
          { label: "Daily Energy", value: `${fmtNum(kwhDay, 2)} kWh/day` },
          { label: "Annual Cost", value: fmtUsd(kwhDay * 365 * r, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "off-grid-solar-battery-bank-ah-calc",
    hub: "business",
    title: "Off-Grid Solar Battery Bank Sizing (Ah & kWh) Calc",
    description: "Size a 12V/24V/48V LiFePO₄ or Lead-Acid battery bank from daily Wh load, days of autonomy, and Depth of Discharge.",
    keywords: ["solar battery sizing calculator", "off grid ah", "lifepo4 bank"],
    fields: [
      numField("dailyWh", "Daily Load (Watt-hours/day)", 3600, { min: 50, max: 500000 }),
      numField("days", "Days of Autonomy", 2, { min: 1, max: 14 }),
      numField("dodPct", "Max Depth of Discharge (LiFePO4=80%)", 80, { min: 20, max: 95 }),
      numField("sysVolts", "System Voltage (12, 24, or 48V)", 48, { min: 12, max: 96 }),
    ],
    compute(v) {
      const reqWh = (Math.max(50, n(v.dailyWh, 3600)) * Math.max(1, n(v.days, 2))) / (Math.max(20, n(v.dodPct, 80)) / 100);
      const ah = reqWh / Math.max(12, n(v.sysVolts, 48));
      return {
        primary: { label: "Required Battery Capacity", value: `${fmtNum(reqWh / 1000, 2)} kWh` },
        metrics: [{ label: `Amp-Hours at ${n(v.sysVolts, 48)}V`, value: `${Math.ceil(ah)} Ah` }],
      };
    },
  }),
  calcDef({
    slug: "concrete-slab-volume-premix-bags-calc",
    hub: "business",
    title: "Concrete Slab Volume (yd³ / m³) & 80-lb Bag Calculator",
    description: "Calculate concrete volume and number of 80-lb (or 25 kg) premix bags needed for slabs, patios, and footings.",
    keywords: ["concrete slab calculator", "cubic yards concrete", "80 lb concrete bags"],
    fields: [
      numField("lenFt", "Slab Length (ft)", 20, { min: 1, max: 5000 }),
      numField("widFt", "Slab Width (ft)", 12, { min: 1, max: 5000 }),
      numField("thickIn", "Thickness (inches)", 4, { min: 1, max: 48, step: 0.5 }),
    ],
    compute(v) {
      const cf = Math.max(1, n(v.lenFt, 20)) * Math.max(1, n(v.widFt, 12)) * (Math.max(1, n(v.thickIn, 4)) / 12);
      const cy = cf / 27;
      const bags80 = Math.ceil(cf / 0.6); // 80 lb bag yields ~0.6 cu ft
      return {
        primary: { label: "Ready-Mix Concrete Volume", value: `${fmtNum(cy, 2)} yd³` },
        metrics: [
          { label: "Metric Volume", value: `${fmtNum(cf * 0.0283168, 2)} m³` },
          { label: "80-lb Premix Bags", value: `${bags80} bags` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rainwater-harvesting-roof-catchment-calc",
    hub: "business",
    title: "Rainwater Harvesting Roof Catchment Liters Calculator",
    description: "Estimate harvestable rainwater liters per storm or year from roof footprint area, rainfall mm, and runoff coefficient.",
    keywords: ["rainwater harvesting calculator", "roof catchment liters", "water conservation"],
    fields: [
      numField("roofM2", "Roof Catchment Area (m²)", 150, { min: 5, max: 100000 }),
      numField("rainMm", "Annual or Storm Rainfall (mm)", 800, { min: 1, max: 15000 }),
      numField("coeff", "Runoff Coefficient (Metal=0.9, Tile=0.8)", 0.85, { min: 0.3, max: 0.98, step: 0.05 }),
    ],
    compute(v) {
      const liters = Math.max(5, n(v.roofM2, 150)) * Math.max(1, n(v.rainMm, 800)) * Math.max(0.3, n(v.coeff, 0.85));
      return {
        primary: { label: "Harvestable Rainwater", value: `${fmtNum(liters, 0)} Liters` },
        metrics: [{ label: "US Gallons", value: `${fmtNum(liters * 0.264172, 0)} gal` }],
      };
    },
  }),
];
