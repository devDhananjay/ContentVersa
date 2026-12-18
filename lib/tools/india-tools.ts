import { formatInr } from "./finance-rules";
import type { CalcToolDef, VerseToolMeta } from "./verse-types";

export const INDIA_TOOLS_PATH = "/tools/india";
const UPDATED = "2026-12-10";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + " Hundred" : ""}${h && rem ? " " : ""}${rem ? twoDigits(rem) : ""}`;
}

export function numberToIndianWords(val: number): string {
  const n = Math.floor(Math.abs(val));
  if (n === 0) return "Zero";
  if (n > 999_99_99_999) return "Number exceeds 999 Crore limit";
  const crore = Math.floor(n / 1_00_00_000);
  const lakh = Math.floor((n % 1_00_00_000) / 1_00_000);
  const thousand = Math.floor((n % 1_00_000) / 1_000);
  const rest = n % 1_000;
  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return `${val < 0 ? "Minus " : ""}${parts.join(" ")}`;
}

const HI_ONES = ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ", "दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस"];
const HI_TWENTY_TO_NINETY_NINE = [
  "बीस", "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताईस", "अट्ठाईस", "उनतीस",
  "तीस", "इकतीस", "बत्तीस", "तैंतीस", "चौंतीस", "पैंतीस", "छत्तीस", "सैंतीस", "अड़तीस", "उनतालीस",
  "चालीस", "इकतालीस", "बयालीस", "तैंतालीस", "चवालीस", "पैंतालीस", "छियालीस", "सैंतालीस", "अड़तालीस", "उनचास",
  "पचास", "इक्यावन", "बावन", "तिरपन", "चौवन", "पचपन", "छप्पन", "सत्तावन", "अट्ठावन", "उनसठ",
  "साठ", "इकसठ", "बासठ", "तिरसठ", "चौंसठ", "पैंसठ", "छियासठ", "सड़सठ", "अड़सठ", "उनहत्तर",
  "सत्तर", "इकहत्तर", "बहत्तर", "तिहत्तर", "चौहत्तर", "पचहत्तर", "छिहत्तर", "सतहत्तर", "अठहत्तर", "उन्नासी",
  "अस्सी", "इक्यासी", "बयासी", "तिरासी", "चौरासी", "पचासी", "छियासी", "सत्तासी", "अट्ठासी", "नवासी",
  "नब्बे", "इक्यानवे", "बानवे", "तिरानवे", "चौरानवे", "पचानवे", "छियानवे", "सत्तानवे", "अट्ठानवे", "निन्यानवे",
];
function hiUnder100(n: number): string {
  return n < 20 ? HI_ONES[n] : HI_TWENTY_TO_NINETY_NINE[n - 20];
}
export function numberToHindiWords(val: number): string {
  const n = Math.floor(Math.abs(val));
  if (n === 0) return HI_ONES[0];
  if (n > 999_99_99_999) return "999 करोड़ की सीमा से अधिक";
  const crore = Math.floor(n / 1_00_00_000);
  const lakh = Math.floor((n % 1_00_00_000) / 1_00_000);
  const thousand = Math.floor((n % 1_00_000) / 1_000);
  const hundred = Math.floor((n % 1_000) / 100);
  const rem = n % 100;
  const parts: string[] = [];
  if (crore) parts.push(`${crore >= 100 ? numberToHindiWords(crore) : hiUnder100(crore)} करोड़`);
  if (lakh) parts.push(`${hiUnder100(lakh)} लाख`);
  if (thousand) parts.push(`${hiUnder100(thousand)} हज़ार`);
  if (hundred) parts.push(`${HI_ONES[hundred]} सौ`);
  if (rem) parts.push(hiUnder100(rem));
  return parts.join(" ");
}

const STATE_SQFT: Record<string, { label: string; bighaSqFt: number; note: string }> = {
  UP_WEST: { label: "Uttar Pradesh (Pucca Bigha = 27,225 sq ft)", bighaSqFt: 27225, note: "20 Biswa = 1 Pucca Bigha" },
  RAJ_STD: { label: "Rajasthan (Pucca Bigha = 27,225 sq ft)", bighaSqFt: 27225, note: "1 Bigha = 27,225 sq ft" },
  BIHAR: { label: "Bihar / Jharkhand (1 Bigha = 27,220 sq ft · 20 Kattha)", bighaSqFt: 27220, note: "1 Kattha ≈ 1,361 sq ft" },
  WB: { label: "West Bengal (1 Bigha = 14,400 sq ft · 20 Cottah)", bighaSqFt: 14400, note: "1 Cottah = 720 sq ft" },
  ASSAM: { label: "Assam (1 Bigha = 14,400 sq ft · 5 Katha)", bighaSqFt: 14400, note: "1 Katha = 2,880 sq ft" },
  MP: { label: "Madhya Pradesh (1 Bigha = 12,000 sq ft)", bighaSqFt: 12000, note: "1 Bigha = 12,000 sq ft" },
  PB_HR: { label: "Punjab / Haryana (1 Bigha = 10,890 sq ft · 1/4 Acre)", bighaSqFt: 10890, note: "1 Kanal = 5,445 sq ft" },
  GUJ: { label: "Gujarat (1 Vigha = 17,424 sq ft)", bighaSqFt: 17424, note: "16 Guntha ≈ 1 Vigha" },
};

export const indiaCalcTools: CalcToolDef[] = [
  {
    slug: "indian-number-words",
    hub: "india",
    title: "Indian Number to Words Converter | Rupees in Words",
    description: "Convert numbers to lakh and crore words. Get rupees and paise in English for cheques and invoices, plus whole-rupee words in Hindi.",
    keywords: ["number to words Indian", "rupees in words", "lakh crore converter"],
    lastUpdated: UPDATED,
    examples: [
      {
        title: "₹25 and ₹50 in words",
        body: "₹25 is Twenty Five Rupees Only (पच्चीस रुपये). ₹50 is Fifty Rupees Only (पचास रुपये).",
      },
      {
        title: "₹1,25,450.50 in words",
        body: "One Lakh Twenty Five Thousand Four Hundred Fifty Rupees and Fifty Paise Only.",
      },
      {
        title: "₹1,00,00,000 in words",
        body: "One Crore Rupees Only. The Hindi result is एक करोड़ रुपये.",
      },
    ],
    faqs: [
      {
        q: "How do I write a rupee amount in words for a cheque?",
        a: "Enter the amount and use the English currency result. The converter writes the whole rupees first, then any paise, and ends with Only.",
      },
      {
        q: "Does the converter use lakh and crore or million and billion?",
        a: "It uses Indian units. One lakh is 1,00,000 and one crore is 1,00,00,000.",
      },
    ],
    fields: [
      { id: "amount", label: "Number / Amount (₹)", type: "number", defaultValue: 125450.5, min: 0, max: 9999999999, step: 0.01 },
    ],
    compute(v) {
      const val = num(v.amount);
      const totalPaise = Math.round((val + Number.EPSILON) * 100);
      const rupees = Math.floor(totalPaise / 100);
      const paise = totalPaise % 100;
      const rupeeUnit = rupees === 1 ? "Rupee" : "Rupees";
      const paiseWords = paise ? ` and ${numberToIndianWords(paise)} ${paise === 1 ? "Paisa" : "Paise"}` : "";
      const rupeeWords = `${numberToIndianWords(rupees)} ${rupeeUnit}${paiseWords} Only`;
      return {
        metrics: [
          { label: "Indian Currency Words (EN)", value: rupeeWords, highlight: true },
          { label: "Hindi Number Words (HI)", value: `${numberToHindiWords(rupees)} रुपये` },
          { label: "Indian Comma Format", value: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(totalPaise / 100) },
        ],
      };
    },
  },
  {
    slug: "date-working-days",
    hub: "india",
    title: "Date Difference & Working Days Calculator",
    description: "Calculate exact calendar days, weeks, weekdays (Mon–Fri / Mon–Sat) and working days excluding holidays.",
    keywords: ["date difference calculator", "working days calculator India", "business days"],
    lastUpdated: UPDATED,
    fields: [
      { id: "start", label: "Start Date", type: "date", defaultValue: "2026-01-01" },
      { id: "end", label: "End Date", type: "date", defaultValue: "2026-03-31" },
      {
        id: "weekMode",
        label: "Working Week",
        type: "select",
        defaultValue: "5",
        options: [
          { label: "5-day week (Mon–Fri)", value: "5" },
          { label: "6-day week (Mon–Sat)", value: "6" },
        ],
      },
      { id: "holidays", label: "Public Holidays in Period", type: "number", defaultValue: 3, min: 0, max: 100, step: 1 },
    ],
    compute(v) {
      const t1 = Date.parse(String(v.start));
      const t2 = Date.parse(String(v.end));
      if (!Number.isFinite(t1) || !Number.isFinite(t2)) return { metrics: [], error: "Select valid start and end dates." };
      const minT = Math.min(t1, t2);
      const maxT = Math.max(t1, t2);
      const totalDays = Math.round((maxT - minT) / 86_400_000) + 1;
      const sixDay = String(v.weekMode) === "6";
      let work = 0;
      const cur = new Date(minT);
      for (let i = 0; i < Math.min(totalDays, 36500); i++) {
        const d = cur.getUTCDay();
        if (d !== 0 && (sixDay || d !== 6)) work++;
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
      const netWork = Math.max(0, work - num(v.holidays));
      return {
        metrics: [
          { label: "Net Working Days", value: `${netWork} days`, highlight: true },
          { label: "Total Calendar Days (Inclusive)", value: `${totalDays} days` },
          { label: "Weeks + Remainder", value: `${Math.floor(totalDays / 7)} wk ${totalDays % 7} d` },
        ],
      };
    },
  },
  {
    slug: "indian-land-converter",
    hub: "india",
    title: "Indian Land Area Converter (State-Wise Bigha, Acre, Sq.ft, Guntha)",
    description: "Convert Square Feet, Square Meters, Acres, Hectares, Guntha, Cent and state-specific Bigha units accurately.",
    keywords: ["bigha to acre", "sqft to sqm", "Indian land area converter", "guntha to sqft"],
    lastUpdated: UPDATED,
    disclaimer: "Traditional land units such as Bigha and Katha vary by district/tehsil; confirm local revenue registry conversion on your state Bhulekh portal.",
    fields: [
      {
        id: "state",
        label: "State Bigha Standard",
        type: "select",
        defaultValue: "UP_WEST",
        options: Object.entries(STATE_SQFT).map(([k, info]) => ({ label: info.label, value: k })),
      },
      { id: "value", label: "Area Value", type: "number", defaultValue: 1, min: 0.0001, step: 0.1 },
      {
        id: "unit",
        label: "Input Unit",
        type: "select",
        defaultValue: "bigha",
        options: [
          { label: "Bigha / Vigha (selected state)", value: "bigha" },
          { label: "Square Feet (sq ft)", value: "sqft" },
          { label: "Square Meter (sq m)", value: "sqm" },
          { label: "Acre", value: "acre" },
          { label: "Hectare", value: "hectare" },
          { label: "Guntha (1,089 sq ft)", value: "guntha" },
          { label: "Cent (435.6 sq ft)", value: "cent" },
          { label: "Gaj / Sq Yard (9 sq ft)", value: "sqyd" },
        ],
      },
    ],
    compute(v) {
      const stateInfo = STATE_SQFT[String(v.state)] ?? STATE_SQFT.UP_WEST;
      const val = num(v.value);
      const u = String(v.unit);
      const factorToSqFt: Record<string, number> = {
        bigha: stateInfo.bighaSqFt,
        sqft: 1,
        sqm: 10.7639104,
        acre: 43560,
        hectare: 107639.104,
        guntha: 1089,
        cent: 435.6,
        sqyd: 9,
      };
      const sqft = val * (factorToSqFt[u] ?? 1);
      return {
        metrics: [
          { label: "Square Feet (sq ft)", value: sqft.toLocaleString("en-IN", { maximumFractionDigits: 2 }), highlight: true },
          { label: "Square Meters (sq m)", value: (sqft / 10.7639104).toLocaleString("en-IN", { maximumFractionDigits: 2 }) },
          { label: "Acres", value: (sqft / 43560).toFixed(4) },
        ],
        breakdown: [
          { label: "State Bigha / Vigha", value: (sqft / stateInfo.bighaSqFt).toFixed(4) },
          { label: "Hectares", value: (sqft / 107639.104).toFixed(4) },
          { label: "Guntha", value: (sqft / 1089).toFixed(2) },
          { label: "Cent", value: (sqft / 435.6).toFixed(2) },
          { label: "Gaj (Sq Yards)", value: (sqft / 9).toLocaleString("en-IN", { maximumFractionDigits: 2 }) },
        ],
        note: stateInfo.note,
      };
    },
  },
  {
    slug: "electricity-lpg-bill",
    hub: "india",
    title: "Electricity Bill & LPG Consumption Estimator",
    description: "Estimate monthly home electricity charges from kWh units/appliance load plus LPG cylinder days & monthly gas cost.",
    keywords: ["electricity bill calculator India", "kWh unit cost", "LPG cylinder estimator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "units", label: "Monthly Electricity Units (kWh)", type: "number", defaultValue: 280, min: 0, step: 10 },
      { id: "tariff", label: "Average Rate per Unit (₹/kWh)", type: "number", defaultValue: 6.5, min: 0, step: 0.25 },
      { id: "fixedCharge", label: "Monthly Fixed / Meter Charge (₹)", type: "number", defaultValue: 150, min: 0, step: 25 },
      { id: "lpgPrice", label: "14.2 kg LPG Cylinder Price (₹)", type: "number", defaultValue: 850, min: 0, step: 10 },
      { id: "lpgDays", label: "Average Days per Cylinder", type: "number", defaultValue: 45, min: 5, max: 180, step: 1 },
    ],
    compute(v) {
      const elec = num(v.units) * num(v.tariff) + num(v.fixedCharge);
      const lpgMonthly = (num(v.lpgPrice) / Math.max(1, num(v.lpgDays))) * 30;
      return {
        metrics: [
          { label: "Estimated Electricity Bill", value: formatInr(elec), highlight: true },
          { label: "Estimated Monthly LPG Cost", value: formatInr(lpgMonthly) },
          { label: "Combined Monthly Utility", value: formatInr(elec + lpgMonthly) },
        ],
      };
    },
  },
  {
    slug: "mileage-travel-expense",
    hub: "india",
    title: "Vehicle Mileage, Fuel Cost & Travel Expense Calculator",
    description: "Calculate real km/litre mileage, trip fuel cost, cost per km and per-person split for road trips.",
    keywords: ["mileage calculator", "fuel cost calculator", "trip expense split"],
    lastUpdated: UPDATED,
    fields: [
      { id: "distance", label: "Trip Distance (km)", type: "number", defaultValue: 420, min: 1, step: 10 },
      { id: "mileage", label: "Vehicle Mileage (km/litre)", type: "number", defaultValue: 18, min: 1, max: 120, step: 0.5 },
      { id: "fuelPrice", label: "Fuel Price (₹/litre)", type: "number", defaultValue: 96, min: 1, step: 1 },
      { id: "tolls", label: "FASTag / Tolls & Parking (₹)", type: "number", defaultValue: 650, min: 0, step: 50 },
      { id: "people", label: "Travellers Splitting Cost", type: "number", defaultValue: 4, min: 1, max: 50, step: 1 },
    ],
    compute(v) {
      const dist = num(v.distance);
      const litres = dist / Math.max(0.5, num(v.mileage, 15));
      const fuelCost = litres * num(v.fuelPrice);
      const total = fuelCost + num(v.tolls);
      const perPerson = total / Math.max(1, num(v.people));
      return {
        metrics: [
          { label: "Total Trip Cost", value: formatInr(total), highlight: true },
          { label: "Cost per Traveller", value: formatInr(perPerson), highlight: true },
          { label: "Fuel Needed / Cost per km", value: `${litres.toFixed(1)} L · ${formatInr(total / Math.max(1, dist), 2)}/km` },
        ],
      };
    },
  },
  {
    slug: "construction-material-estimator",
    hub: "india",
    title: "House Construction Material & Cost Estimator (India)",
    description: "Estimate cement bags, bricks, river sand, steel TMT bars and approximate house construction cost in India from built-up sq ft.",
    keywords: ["construction cost estimator india", "cement brick calculator", "house building material calculator"],
    lastUpdated: UPDATED,
    disclaimer: "Thumb-rule engineering quantities only. Consult a qualified civil/structural engineer for exact BOQ and soil-specific design.",
    fields: [
      { id: "areaSqFt", label: "Built-Up Area (sq ft)", type: "number", defaultValue: 1000, min: 100, step: 50 },
      { id: "rateSqFt", label: "Construction Rate (₹ / sq ft)", type: "number", defaultValue: 1850, min: 500, step: 50 },
    ],
    compute(v) {
      const area = num(v.areaSqFt, 1000);
      const rate = num(v.rateSqFt, 1850);
      const totalCost = area * rate;
      const cementBags = Math.round(area * 0.4); // ~0.4 bags/sq ft
      const steelKg = Math.round(area * 4); // ~4 kg/sq ft
      const bricks = Math.round(area * 8); // ~8 bricks/sq ft
      const sandCft = Math.round(area * 1.8); // ~1.8 cft/sq ft
      return {
        metrics: [
          { label: "Estimated Construction Budget", value: formatInr(totalCost), highlight: true },
          { label: "Cement Bags (50 kg)", value: `${cementBags.toLocaleString("en-IN")} bags` },
          { label: "Steel TMT Bars", value: `${steelKg.toLocaleString("en-IN")} kg (${(steelKg / 1000).toFixed(2)} tonnes)` },
        ],
        breakdown: [
          { label: "Bricks (Standard Red/Fly-Ash)", value: `~${bricks.toLocaleString("en-IN")} pcs` },
          { label: "Sand (M-Sand / River Sand)", value: `~${sandCft.toLocaleString("en-IN")} cu. ft` },
          { label: "Aggregate (Gitti)", value: `~${Math.round(area * 1.35).toLocaleString("en-IN")} cu. ft` },
        ],
      };
    },
  },
  {
    slug: "water-tank-capacity",
    hub: "india",
    title: "Water Tank Capacity & Supply Days Calculator",
    description: "Calculate water storage capacity in Litres and Gallons for cylindrical or rectangular overhead/sump tanks.",
    keywords: ["water tank capacity calculator", "litres in tank", "overhead tank calculator"],
    lastUpdated: UPDATED,
    fields: [
      {
        id: "shape",
        label: "Tank Shape",
        type: "select",
        defaultValue: "rect",
        options: [
          { label: "Rectangular / Cuboid Tank", value: "rect" },
          { label: "Cylindrical Tank", value: "cyl" },
        ],
      },
      { id: "lenOrDia", label: "Length (or Diameter for Cylinder) in Feet", type: "number", defaultValue: 6, min: 0.5, step: 0.5 },
      { id: "widthFt", label: "Width in Feet (ignored for Cylinder)", type: "number", defaultValue: 4, min: 0.5, step: 0.5 },
      { id: "heightFt", label: "Water Depth / Height in Feet", type: "number", defaultValue: 4, min: 0.5, step: 0.5 },
      { id: "people", label: "Household Members (at 135 L/day)", type: "number", defaultValue: 4, min: 1, step: 1 },
    ],
    compute(v) {
      const l = num(v.lenOrDia, 6);
      const w = num(v.widthFt, 4);
      const h = num(v.heightFt, 4);
      const volCuFt = String(v.shape) === "cyl" ? Math.PI * Math.pow(l / 2, 2) * h : l * w * h;
      const litres = volCuFt * 28.3168;
      const days = litres / (Math.max(1, num(v.people, 4)) * 135);
      return {
        metrics: [
          { label: "Tank Capacity (Litres)", value: `${Math.round(litres).toLocaleString("en-IN")} L`, highlight: true },
          { label: "US Gallons", value: `${Math.round(litres * 0.264172).toLocaleString("en-IN")} gal` },
          { label: "Estimated Supply Duration", value: `${days.toFixed(1)} days` },
        ],
      };
    },
  },
];

export interface IndiaPortalTool extends VerseToolMeta {
  kind: "govt-services-guide" | "sunrise-aqi";
}

export const indiaInteractiveTools: IndiaPortalTool[] = [
  {
    slug: "govt-services-guide",
    hub: "india",
    kind: "govt-services-guide",
    title: "Official Indian Citizen Portals, STD Codes & MICR Reference",
    description: "Verified .gov.in portal directory for Passport, PAN, Voter ID, Driving Licence, Govt Schemes plus major Indian city STD codes and MICR guide.",
    keywords: ["passport application guide", "PAN portal", "voter ID portal", "STD code finder", "MICR code guide"],
    lastUpdated: UPDATED,
    disclaimer: "ContentVerse is an independent information platform and never collects Aadhaar numbers, PAN numbers, OTPs or bank credentials. Always complete official applications on .gov.in portals.",
  },
  {
    slug: "sunrise-sunset-aqi",
    hub: "india",
    kind: "sunrise-aqi",
    title: "Sunrise, Sunset, Air Quality Index (AQI) & Indian Public Utilities",
    description: "Check real-time Air Quality Index via Open-Meteo, astronomical sunrise & sunset times for Indian cities, and official IRCTC, Metro & IMD links.",
    keywords: ["sunrise sunset calculator india", "aqi checker india", "air quality index city", "travelverse india"],
    lastUpdated: UPDATED,
    disclaimer: "Live AQI is fetched from Open-Meteo Air Quality API when reachable; astronomical times are computed mathematically. For bookings and advisories, verify on official portals.",
  },
];

export const allIndiaToolsMeta: VerseToolMeta[] = [...indiaCalcTools, ...indiaInteractiveTools];
export const indiaCalcMap = new Map(indiaCalcTools.map((t) => [t.slug, t]));

export const existingIndiaLinks = [
  { title: "PIN Code Finder", path: "/tools/pincode-finder", description: "India Post office & PIN lookup" },
  { title: "IFSC Code Finder", path: "/tools/ifsc-finder", description: "Bank branch, IFSC & MICR details" },
  { title: "RTO Code Finder", path: "/tools/rto-finder", description: "Indian RTO vehicle state/city codes" },
  { title: "Indian Holidays Calendar", path: "/tools/indian-holidays", description: "National & bank holidays" },
  { title: "Age Calculator", path: "/tools/age-calculator", description: "Exact age for exam eligibility" },
];
