import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtInr, fmtNum, fmtPct, n, numField, s, selField } from "./helpers";

const STATE_DISCOMS: Array<{ slug: string; state: string; ratePerUnit: number; fixedMonthly: number }> = [
  { slug: "maharashtra-msedcl-electricity-bill", state: "Maharashtra (MSEDCL)", ratePerUnit: 8.5, fixedMonthly: 130 },
  { slug: "delhi-bses-electricity-bill-calc", state: "Delhi (BSES / TPDDL)", ratePerUnit: 6.5, fixedMonthly: 125 },
  { slug: "uttar-pradesh-uppcl-bill-calc", state: "Uttar Pradesh (UPPCL)", ratePerUnit: 6.8, fixedMonthly: 110 },
  { slug: "karnataka-bescom-electricity-bill", state: "Karnataka (BESCOM)", ratePerUnit: 7.2, fixedMonthly: 115 },
  { slug: "tamil-nadu-tangedco-bill-calc", state: "Tamil Nadu (TANGEDCO)", ratePerUnit: 6.0, fixedMonthly: 100 },
  { slug: "gujarat-ugvcl-dgvcl-bill-calc", state: "Gujarat (UGVCL/DGVCL)", ratePerUnit: 5.8, fixedMonthly: 90 },
  { slug: "rajasthan-jvvnl-electricity-bill", state: "Rajasthan (JVVNL)", ratePerUnit: 7.6, fixedMonthly: 125 },
  { slug: "west-bengal-wbsedcl-cesc-bill", state: "West Bengal (WBSEDCL/CESC)", ratePerUnit: 7.8, fixedMonthly: 120 },
  { slug: "telangana-tsspdcl-electricity-bill", state: "Telangana (TSSPDCL)", ratePerUnit: 7.1, fixedMonthly: 100 },
  { slug: "kerala-kseb-electricity-bill-calc", state: "Kerala (KSEB)", ratePerUnit: 6.7, fixedMonthly: 95 },
];

const discomTools: CalcToolDef[] = STATE_DISCOMS.map((d) =>
  calcDef({
    slug: d.slug,
    hub: "india",
    title: `${d.state} Domestic Electricity Bill Estimator`,
    description: `Estimate monthly ${d.state} residential electricity bill from consumed kWh units, fixed charge, and electricity duty.`,
    keywords: [d.slug.replaceAll("-", " "), `${d.state.toLowerCase()} bijli bill`, "electricity tariff india"],
    disclaimer: "Approximate domestic slab average; actual DISCOM bills vary by sanctioned kW load, FPPCA, and subsidy.",
    fields: [
      numField("units", "Monthly Units Consumed (kWh)", 350, { min: 0, step: 25 }),
      numField("dutyPct", "State Electricity Duty / Tax (%)", 9, { min: 0, max: 25, step: 1 }),
    ],
    compute: (v) => {
      const u = Math.max(0, n(v.units, 350));
      const energy = u * d.ratePerUnit;
      const duty = energy * (clamp(n(v.dutyPct, 9), 0, 25) / 100);
      const total = energy + d.fixedMonthly + duty;
      return {
        primary: { label: "Estimated Monthly Bill", value: fmtInr(total), hint: `Energy (~₹${d.ratePerUnit}/unit): ${fmtInr(energy)} + Fixed: ₹${d.fixedMonthly}` },
      };
    },
  })
);

const STATE_STAMP_EXTRA: Array<{ slug: string; state: string; malePct: number; femalePct: number; regPct: number }> = [
  { slug: "stamp-duty-himachal-pradesh-calc", state: "Himachal Pradesh", malePct: 6, femalePct: 4, regPct: 2 },
  { slug: "stamp-duty-jammu-kashmir-calc", state: "Jammu & Kashmir", malePct: 5, femalePct: 3, regPct: 1.2 },
  { slug: "stamp-duty-chhattisgarh-calc", state: "Chhattisgarh", malePct: 5, femalePct: 4, regPct: 4 },
  { slug: "stamp-duty-chandigarh-ut-calc", state: "Chandigarh", malePct: 6, femalePct: 4, regPct: 1 },
  { slug: "stamp-duty-puducherry-ut-calc", state: "Puducherry", malePct: 5, femalePct: 5, regPct: 1 },
];

const stampExtraTools: CalcToolDef[] = STATE_STAMP_EXTRA.map((st) =>
  calcDef({
    slug: st.slug,
    hub: "india",
    title: `${st.state} Property Stamp Duty & Registration Fee`,
    description: `Estimate ${st.state} property registry stamp duty and registration charges for male, female, and joint buyers.`,
    keywords: [st.slug.replaceAll("-", " "), `${st.state.toLowerCase()} property registry`],
    disclaimer: "Reference state rates; verify current circle rates with local Sub-Registrar.",
    fields: [
      numField("val", "Property Value / Circle Value (₹)", 5000000, { min: 100000, step: 100000 }),
      selField("owner", "Buyer Gender", "male", [
        { label: `Male (${st.malePct}%)`, value: "male" },
        { label: `Female (${st.femalePct}%)`, value: "female" },
      ]),
    ],
    compute: (v) => {
      const val = Math.max(100000, n(v.val, 5000000));
      const sdPct = s(v.owner) === "female" ? st.femalePct : st.malePct;
      const sd = val * (sdPct / 100);
      const reg = val * (st.regPct / 100);
      return { primary: { label: "Total Registry Cost", value: fmtInr(sd + reg), hint: `Stamp Duty (${sdPct}%): ${fmtInr(sd)} + Reg (${st.regPct}%): ${fmtInr(reg)}` } };
    },
  })
);

export const global1000IndiaExtraPack: CalcToolDef[] = [
  ...discomTools,
  ...stampExtraTools,
  calcDef({
    slug: "india-pm-surya-ghar-solar-subsidy-roi",
    hub: "india",
    title: "PM Surya Ghar Muft Bijli Solar Subsidy & Payback",
    description: "Calculate central government solar rooftop subsidy (₹30k/kW up to 2kW + ₹18k for 3rd kW = max ₹78,000) and payback years.",
    keywords: ["pm surya ghar subsidy", "rooftop solar subsidy india", "78000 solar"],
    fields: [
      numField("kw", "Solar System Size (kW)", 3, { min: 1, max: 10, step: 1 }),
      numField("systemCost", "Total Vendor Price Before Subsidy (₹)", 185000, { min: 40000, step: 5000 }),
      numField("tariffInr", "DISCOM Tariff (₹/kWh)", 7.5, { min: 3, max: 15, step: 0.5 }),
    ],
    compute: (v) => {
      const kw = Math.max(1, n(v.kw, 3));
      const subsidy = kw === 1 ? 30000 : kw === 2 ? 60000 : 78000;
      const netCost = Math.max(0, n(v.systemCost, 185000) - subsidy);
      const annualSavings = kw * 4 * 365 * Math.max(3, n(v.tariffInr, 7.5));
      return {
        primary: { label: "Net Cost After Subsidy", value: fmtInr(netCost), hint: `Subsidy: ${fmtInr(subsidy)} · Payback: ${fmtNum(netCost / Math.max(1, annualSavings), 1)} years` },
      };
    },
  }),
  calcDef({
    slug: "india-biswa-to-sqft-up-uttarakhand",
    hub: "india",
    title: "Biswa to Sq.Ft & Sq.Yard (UP / Uttarakhand) Converter",
    description: "Convert UP/Uttarakhand Biswa (1 Pucca Biswa = 1,361.25 sq.ft) to Square Feet, Gaj, and Acres.",
    keywords: ["biswa to sqft", "pucca biswa up", "gaj land converter"],
    fields: [numField("biswa", "Area in Biswa", 5, { min: 0.1, step: 0.5 })],
    compute: (v) => {
      const sqft = Math.max(0.1, n(v.biswa, 5)) * 1361.25;
      return { primary: { label: "Area in Square Feet", value: `${fmtNum(sqft, 1)} sq.ft`, hint: `${fmtNum(sqft / 9, 1)} Gaj · ${fmtNum(sqft / 43560, 3)} Acres` } };
    },
  }),
];
