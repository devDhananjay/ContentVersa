import { formatInr, formatPct } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type PairSpec = {
  slug: string;
  hub: CalcToolDef["hub"];
  title: string;
  description: string;
  keywords: string[];
  fromLabel: string;
  toLabel: string;
  defaultVal: number;
  convert: (x: number) => { primary: string; secondary?: string };
};

function makePairTool(s: PairSpec): CalcToolDef {
  return {
    slug: s.slug,
    hub: s.hub,
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    lastUpdated: UPDATED,
    fields: [{ id: "val", label: s.fromLabel, type: "number", defaultValue: s.defaultVal, step: 0.1 }],
    compute(v) {
      const x = num(v.val, s.defaultVal);
      const res = s.convert(x);
      return {
        metrics: [
          { label: s.toLabel, value: res.primary, highlight: true },
          ...(res.secondary ? [{ label: "Additional Equivalent", value: res.secondary }] : []),
        ],
      };
    },
  };
}

const PAIR_SPECS: PairSpec[] = [
  { slug: "cm-to-feet-inches", hub: "lifestyle", title: "CM to Feet & Inches Height Converter", description: "Convert height in centimeters (cm) to feet and inches accurately.", keywords: ["cm to feet inches", "height converter cm"], fromLabel: "Height (cm)", toLabel: "Height in Feet & Inches", defaultVal: 170, convert: (cm) => { const totalIn = cm / 2.54; const ft = Math.floor(totalIn / 12); const inc = totalIn % 12; return { primary: `${ft} ft ${inc.toFixed(1)} in`, secondary: `${(cm / 30.48).toFixed(3)} ft` }; } },
  { slug: "kg-to-pounds-lbs", hub: "lifestyle", title: "Kilograms (kg) to Pounds (lbs) Converter", description: "Convert body or parcel weight from kg to pounds and ounces.", keywords: ["kg to lbs", "kilograms to pounds"], fromLabel: "Weight (kg)", toLabel: "Weight in Pounds (lbs)", defaultVal: 70, convert: (kg) => ({ primary: `${(kg * 2.20462262).toFixed(3)} lbs`, secondary: `${(kg * 35.274).toFixed(1)} oz` }) },
  { slug: "km-to-miles-converter", hub: "lifestyle", title: "Kilometers (km) to Miles Converter", description: "Convert road or running distances from km to miles.", keywords: ["km to miles", "kilometers to miles"], fromLabel: "Distance (km)", toLabel: "Distance in Miles", defaultVal: 42.2, convert: (km) => ({ primary: `${(km * 0.621371).toFixed(3)} miles`, secondary: `${Math.round(km * 1000).toLocaleString("en-IN")} meters` }) },
  { slug: "inches-to-cm-mm", hub: "lifestyle", title: "Inches to Centimeters (cm) & Millimeters (mm)", description: "Convert screen, paper or furniture inches to cm and mm.", keywords: ["inches to cm", "inch to mm"], fromLabel: "Length (inches)", toLabel: "Length in cm", defaultVal: 15.6, convert: (i) => ({ primary: `${(i * 2.54).toFixed(2)} cm`, secondary: `${(i * 25.4).toFixed(1)} mm` }) },
  { slug: "celsius-to-fahrenheit", hub: "lifestyle", title: "Celsius (°C) to Fahrenheit (°F) Converter", description: "Convert °C weather or body temperature to °F and Kelvin.", keywords: ["celsius to fahrenheit", "c to f"], fromLabel: "Temperature (°C)", toLabel: "Temperature (°F)", defaultVal: 37, convert: (c) => ({ primary: `${((c * 9) / 5 + 32).toFixed(2)} °F`, secondary: `${(c + 273.15).toFixed(2)} K` }) },
  { slug: "litres-to-gallons-us-uk", hub: "lifestyle", title: "Litres to US & Imperial Gallons Converter", description: "Convert fuel or tank volume from litres to US and UK gallons.", keywords: ["litres to gallons", "l to gal"], fromLabel: "Volume (Litres)", toLabel: "US Gallons", defaultVal: 50, convert: (l) => ({ primary: `${(l * 0.264172).toFixed(3)} US gal`, secondary: `${(l * 0.219969).toFixed(3)} UK gal` }) },
  { slug: "sqft-to-sqm-converter", hub: "india", title: "Square Feet (sq ft) to Square Meters (sq m) Converter", description: "Convert flat or plot area from sq ft to sq m and sq yards.", keywords: ["sq ft to sq m", "sqft to sqm"], fromLabel: "Area (sq ft)", toLabel: "Area in sq m", defaultVal: 1200, convert: (s) => ({ primary: `${(s * 0.092903).toFixed(2)} sq m`, secondary: `${(s / 9).toFixed(2)} sq yd (Gaj)` }) },
  { slug: "sqft-to-gaj-sqyard", hub: "india", title: "Square Feet (sq ft) to Gaj (Square Yard) Converter", description: "Convert Indian plot area from sq ft to Gaj (9 sq ft = 1 Gaj).", keywords: ["sq ft to gaj", "sqft to sq yard"], fromLabel: "Area (sq ft)", toLabel: "Area in Gaj (sq yd)", defaultVal: 1800, convert: (s) => ({ primary: `${(s / 9).toFixed(2)} Gaj`, secondary: `${(s * 0.092903).toFixed(2)} sq m` }) },
  { slug: "acre-to-hectare-sqft", hub: "india", title: "Acre to Hectare & Square Feet Converter", description: "Convert agricultural land from acres to hectares and sq ft.", keywords: ["acre to hectare", "acre to sq ft"], fromLabel: "Area (Acres)", toLabel: "Area in Hectares", defaultVal: 5, convert: (a) => ({ primary: `${(a * 0.404686).toFixed(4)} ha`, secondary: `${Math.round(a * 43560).toLocaleString("en-IN")} sq ft` }) },
  { slug: "grams-to-tola-gold", hub: "india", title: "Grams to Indian Tola (11.664 g) Gold Converter", description: "Convert bullion or jewellery weight between grams and traditional Indian Tola.", keywords: ["grams to tola", "tola to grams gold"], fromLabel: "Weight (grams)", toLabel: "Weight in Tola", defaultVal: 11.664, convert: (g) => ({ primary: `${(g / 11.6638).toFixed(4)} Tola`, secondary: `${(g / 10).toFixed(3)} × 10g units` }) },
  { slug: "carat-to-grams-diamond", hub: "india", title: "Diamond Carat to Grams & Milligrams Converter", description: "Convert gemstone/diamond carats (1 ct = 0.2 g) to grams and mg.", keywords: ["carat to grams", "diamond carat weight"], fromLabel: "Gem Weight (Carats)", toLabel: "Weight in Grams", defaultVal: 1.5, convert: (c) => ({ primary: `${(c * 0.2).toFixed(3)} g`, secondary: `${(c * 200).toFixed(1)} mg` }) },
  { slug: "lakh-crore-to-million-billion", hub: "india", title: "Indian Lakh & Crore to Million & Billion Converter", description: "Convert Indian Crore values into international Millions and Billions.", keywords: ["crore to million", "lakh to million converter"], fromLabel: "Amount in Crores (₹ Cr)", toLabel: "Value in Millions", defaultVal: 10, convert: (cr) => ({ primary: `${(cr * 10).toLocaleString("en-IN")} Million`, secondary: `${(cr / 100).toFixed(4)} Billion (${(cr * 100).toLocaleString("en-IN")} Lakh)` }) },
  { slug: "watts-to-amps-230v", hub: "education", title: "Watts to Amps Converter (Indian 230V Single-Phase)", description: "Convert appliance wattage to current in Amperes at 230V AC.", keywords: ["watts to amps 230v", "amps calculator"], fromLabel: "Power (Watts)", toLabel: "Current (Amps @ 230V)", defaultVal: 1500, convert: (w) => ({ primary: `${(w / 230).toFixed(2)} A`, secondary: `${(w / 1000).toFixed(3)} kW` }) },
  { slug: "kw-to-hp-motor", hub: "education", title: "Kilowatts (kW) to Horsepower (HP) Motor Converter", description: "Convert electric motor kW rating to mechanical Horsepower (HP).", keywords: ["kw to hp", "motor kw to hp"], fromLabel: "Power (kW)", toLabel: "Horsepower (HP)", defaultVal: 5, convert: (kw) => ({ primary: `${(kw * 1.34102).toFixed(3)} HP`, secondary: `${Math.round(kw * 1000).toLocaleString("en-IN")} W` }) },
  { slug: "mph-to-kmh-converter", hub: "lifestyle", title: "Miles per Hour (mph) to km/h Converter", description: "Convert speed from mph to km/h and m/s.", keywords: ["mph to kmh", "miles per hour to kmh"], fromLabel: "Speed (mph)", toLabel: "Speed (km/h)", defaultVal: 60, convert: (m) => ({ primary: `${(m * 1.60934).toFixed(2)} km/h`, secondary: `${(m * 0.44704).toFixed(2)} m/s` }) },
  { slug: "knots-to-kmh-marine", hub: "lifestyle", title: "Knots to km/h & mph (Marine / Aviation) Converter", description: "Convert nautical knots to km/h and mph.", keywords: ["knots to kmh", "knots to mph"], fromLabel: "Speed (Knots)", toLabel: "Speed (km/h)", defaultVal: 25, convert: (k) => ({ primary: `${(k * 1.852).toFixed(2)} km/h`, secondary: `${(k * 1.15078).toFixed(2)} mph` }) },
  { slug: "days-to-hours-minutes", hub: "lifestyle", title: "Days to Hours, Minutes & Seconds Converter", description: "Convert any number of days into total hours, minutes and seconds.", keywords: ["days to hours", "days to minutes"], fromLabel: "Duration (Days)", toLabel: "Total Hours", defaultVal: 7, convert: (d) => ({ primary: `${(d * 24).toLocaleString("en-IN")} hours`, secondary: `${(d * 1440).toLocaleString("en-IN")} mins` }) },
  { slug: "weeks-to-days-months", hub: "lifestyle", title: "Weeks to Days & Approximate Months Converter", description: "Convert weeks (e.g. pregnancy or notice period) into days and months.", keywords: ["weeks to months", "weeks to days"], fromLabel: "Duration (Weeks)", toLabel: "Total Days", defaultVal: 12, convert: (w) => ({ primary: `${(w * 7).toFixed(0)} days`, secondary: `~${((w * 7) / 30.4375).toFixed(2)} months` }) },
  { slug: "ml-to-cups-spoons", hub: "lifestyle", title: "Millilitres (mL) to Kitchen Cups & Tablespoons", description: "Convert liquid mL recipes into metric cups (250 mL) and tablespoons (15 mL).", keywords: ["ml to cups", "ml to tbsp"], fromLabel: "Volume (mL)", toLabel: "Metric Cups (250 mL)", defaultVal: 375, convert: (m) => ({ primary: `${(m / 250).toFixed(2)} cups`, secondary: `${(m / 15).toFixed(1)} tbsp` }) },
  { slug: "dpi-to-pixels-print", hub: "lifestyle", title: "Print Inches & DPI to Exact Pixel Dimensions", description: "Calculate exact image pixel dimensions needed for crisp 300 DPI printing.", keywords: ["dpi to pixels", "print size to pixels"], fromLabel: "Print Width (Inches @ 300 DPI)", toLabel: "Pixels Required", defaultVal: 6, convert: (i) => ({ primary: `${Math.round(i * 300)} px (@300 DPI)`, secondary: `${Math.round(i * 150)} px (@150 DPI)` }) },
  { slug: "cgpa-to-percentage-cbse-vtu", hub: "education", title: "CGPA to Percentage (CBSE ×9.5 & VTU ×10−7.5)", description: "Convert 10-point CGPA to percentage using CBSE (×9.5) and VTU/Engineering conventions.", keywords: ["cbse cgpa to percentage", "vtu cgpa to percentage"], fromLabel: "CGPA (out of 10)", toLabel: "CBSE Percentage (×9.5)", defaultVal: 8.6, convert: (c) => ({ primary: `${Math.min(100, c * 9.5).toFixed(2)}%`, secondary: `VTU ((CGPA-0.75)×10): ${Math.max(0, Math.min(100, (c - 0.75) * 10)).toFixed(2)}%` }) },
  { slug: "percentage-to-cgpa-10", hub: "education", title: "Percentage (%) to 10-Point CGPA Converter", description: "Convert marks percentage into approximate 10-point CGPA (÷ 9.5).", keywords: ["percentage to cgpa", "marks to cgpa"], fromLabel: "Percentage (%)", toLabel: "Approx. CGPA (÷ 9.5)", defaultVal: 85, convert: (p) => ({ primary: `${Math.min(10, p / 9.5).toFixed(2)} / 10`, secondary: `10-pt Linear: ${(p / 10).toFixed(2)} / 10` }) },
  { slug: "decimal-to-binary-hex", hub: "education", title: "Decimal Integer to Binary, Octal & Hexadecimal Converter", description: "Convert any non-negative decimal integer to Binary, Octal and Hex.", keywords: ["decimal to binary", "decimal to hex"], fromLabel: "Decimal Integer", toLabel: "Binary (Base 2)", defaultVal: 255, convert: (n) => { const v = Math.max(0, Math.floor(n)); return { primary: v.toString(2), secondary: `Hex: 0x${v.toString(16).toUpperCase()} · Oct: ${v.toString(8)}` }; } },
  { slug: "roman-numeral-converter", hub: "education", title: "Number to Roman Numeral Converter (1 – 3999)", description: "Convert standard integers (1–3999) into Roman numerals cleanly.", keywords: ["roman numeral converter", "number to roman"], fromLabel: "Integer (1 – 3999)", toLabel: "Roman Numeral", defaultVal: 2026, convert: (n) => { let v = Math.min(3999, Math.max(1, Math.floor(n))); const map: Array<[number, string]> = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let out = ""; for (const [k, s] of map) { while (v >= k) { out += s; v -= k; } } return { primary: out }; } },
  { slug: "doubling-time-exact-log", hub: "finance", title: "Exact Compounding Doubling Time Calculator (ln 2 / ln(1+r))", description: "Compute exact years to double an investment using logarithmic compounding.", keywords: ["exact doubling time", "money double years"], fromLabel: "Annual Return (%)", toLabel: "Exact Years to Double", defaultVal: 10, convert: (r) => ({ primary: `${(Math.log(2) / Math.log(1 + Math.max(0.001, r / 100))).toFixed(2)} years`, secondary: `Rule of 72: ${(72 / Math.max(0.1, r)).toFixed(2)} years` }) },
];

type SimpleCalcSpec = {
  slug: string;
  hub: CalcToolDef["hub"];
  title: string;
  description: string;
  keywords: string[];
  disclaimer?: string;
  fields: CalcToolDef["fields"];
  compute: CalcToolDef["compute"];
};

function makeCalc(s: SimpleCalcSpec): CalcToolDef {
  return { ...s, lastUpdated: UPDATED };
}

const MATRIX_CALC_SPECS: CalcToolDef[] = [
  // Finance (20)
  makeCalc({
    slug: "nps-80ccd-1b-tax-saver",
    hub: "finance",
    title: "NPS Extra ₹50,000 Tax Deduction Calculator (u/s 80CCD(1B))",
    description: "Calculate extra Old Regime tax saved by contributing ₹50,000/yr to NPS Tier-1.",
    keywords: ["80ccd 1b calculator", "nps 50000 tax saving"],
    fields: [{ id: "contrib", label: "Annual NPS 80CCD(1B) Contribution (₹)", type: "number", defaultValue: 50000, min: 0, step: 5000 }, { id: "slab", label: "Tax Slab (%)", type: "number", defaultValue: 30, min: 5, max: 30, step: 5 }],
    compute(v) { const ded = Math.min(50000, num(v.contrib, 50000)); return { metrics: [{ label: "Extra Tax Saved (+4% Cess)", value: formatInr(ded * (num(v.slab, 30) / 100) * 1.04), highlight: true }, { label: "Eligible 80CCD(1B)", value: formatInr(ded) }] }; },
  }),
  makeCalc({
    slug: "education-loan-80e-tax",
    hub: "finance",
    title: "Education Loan Interest Tax Deduction (Section 80E)",
    description: "Estimate Old Regime tax saved on full education loan interest (no upper cap u/s 80E for 8 years).",
    keywords: ["80e education loan tax", "education loan tax saving"],
    fields: [{ id: "interest", label: "Annual Education Loan Interest Paid (₹)", type: "number", defaultValue: 140000, min: 0, step: 5000 }, { id: "slab", label: "Tax Slab (%)", type: "number", defaultValue: 20, min: 5, max: 30, step: 5 }],
    compute(v) { const i = num(v.interest, 140000); return { metrics: [{ label: "Annual Tax Saved (80E)", value: formatInr(i * (num(v.slab, 20) / 100) * 1.04), highlight: true }, { label: "Effective Interest After Tax", value: formatInr(i * (1 - (num(v.slab, 20) / 100) * 1.04)) }] }; },
  }),
  makeCalc({
    slug: "senior-citizen-80ttb-tax",
    hub: "finance",
    title: "Senior Citizen Bank/FD Interest Deduction (Section 80TTB ₹50,000)",
    description: "Calculate Section 80TTB deduction on savings + FD + Post Office interest for senior citizens (60+).",
    keywords: ["80ttb calculator", "senior citizen fd tax"],
    fields: [{ id: "interest", label: "Total Annual Bank/FD/PO Interest (₹)", type: "number", defaultValue: 65000, min: 0, step: 2500 }, { id: "slab", label: "Tax Slab (%)", type: "number", defaultValue: 20, min: 5, max: 30, step: 5 }],
    compute(v) { const ded = Math.min(50000, num(v.interest, 65000)); return { metrics: [{ label: "Tax Saved u/s 80TTB", value: formatInr(ded * (num(v.slab, 20) / 100) * 1.04), highlight: true }, { label: "Taxable Balance Interest", value: formatInr(Math.max(0, num(v.interest, 65000) - ded)) }] }; },
  }),
  makeCalc({
    slug: "fd-tds-10pct-threshold",
    hub: "finance",
    title: "Bank FD 10% TDS Threshold & Net Interest Checker",
    description: "Check whether your annual FD interest crosses ₹40,000 (₹50,000 senior) TDS threshold.",
    keywords: ["fd tds calculator", "bank fd 10 percent tds"],
    fields: [{ id: "interest", label: "Annual FD Interest Across Bank (₹)", type: "number", defaultValue: 55000, min: 0, step: 2500 }, { id: "senior", label: "Senior Citizen (60+)", type: "checkbox", defaultValue: false }],
    compute(v) { const i = num(v.interest, 55000), cap = Boolean(v.senior) ? 50000 : 40000, tds = i > cap ? i * 0.1 : 0; return { metrics: [{ label: "Estimated 10% TDS", value: formatInr(tds), highlight: true }, { label: "Net Interest Credited", value: formatInr(i - tds) }] }; },
  }),
  makeCalc({
    slug: "mutual-fund-expense-ratio-drag",
    hub: "finance",
    title: "Mutual Fund Regular vs Direct Plan Expense Ratio Drag",
    description: "Compare 20-year wealth difference between a 0.4% Direct plan and a 1.4% Regular plan.",
    keywords: ["regular vs direct mutual fund", "expense ratio calculator"],
    fields: [{ id: "sip", label: "Monthly SIP (₹)", type: "number", defaultValue: 15000, min: 500, step: 1000 }, { id: "years", label: "Years", type: "number", defaultValue: 20, min: 1, max: 40, step: 1 }, { id: "grossRet", label: "Gross Portfolio Return (%)", type: "number", defaultValue: 13, min: 4, max: 25, step: 0.5 }],
    compute(v) {
      const sip = num(v.sip, 15000), n = num(v.years, 20) * 12, g = num(v.grossRet, 13);
      const fv = (rate: number) => { const r = rate / 1200; return sip * ((Math.pow(1 + r, n) - 1) / r) * (1 + r); };
      const direct = fv(g - 0.4), regular = fv(g - 1.4);
      return { metrics: [{ label: "Extra Wealth in Direct Plan", value: formatInr(direct - regular), highlight: true }, { label: "Direct Plan Corpus", value: formatInr(direct) }, { label: "Regular Plan Corpus", value: formatInr(regular) }] };
    },
  }),
  makeCalc({
    slug: "nps-annuity-40pct-pension",
    hub: "finance",
    title: "NPS 60% Lump-Sum vs 40% Annuity Monthly Pension Split",
    description: "Split an NPS retirement corpus into 60% tax-free lump sum and 40% annuity monthly pension.",
    keywords: ["nps 60 40 calculator", "nps pension calculator"],
    fields: [{ id: "corpus", label: "Total NPS Corpus at Age 60 (₹)", type: "number", defaultValue: 10000000, min: 100000, step: 100000 }, { id: "annuityPct", label: "Annuity Allocation (% min 40%)", type: "number", defaultValue: 40, min: 40, max: 100, step: 5 }, { id: "annRate", label: "Annuity Yield (% p.a.)", type: "number", defaultValue: 6.5, min: 3, max: 10, step: 0.25 }],
    compute(v) {
      const c = num(v.corpus, 10000000), aPct = Math.max(40, num(v.annuityPct, 40)) / 100, annAmt = c * aPct;
      return { metrics: [{ label: "Tax-Free Lump Sum", value: formatInr(c - annAmt), highlight: true }, { label: "Estimated Monthly Pension", value: formatInr((annAmt * (num(v.annRate, 6.5) / 100)) / 12), highlight: true }] };
    },
  }),
  makeCalc({
    slug: "nocost-emi-vs-cashback-check",
    hub: "finance",
    title: "No-Cost EMI (Processing Fee + GST) vs Instant Cashback",
    description: "Compare true cost of No-Cost EMI (processing fee + 18% GST on interest) against upfront card discount.",
    keywords: ["no cost emi calculator", "no cost emi hidden charges"],
    fields: [{ id: "price", label: "Product Price (₹)", type: "number", defaultValue: 60000, min: 1000, step: 1000 }, { id: "procFee", label: "EMI Processing Fee (₹)", type: "number", defaultValue: 299, min: 0, step: 50 }, { id: "months", label: "EMI Months", type: "number", defaultValue: 6, min: 3, max: 24, step: 3 }, { id: "rate", label: "Card Interest Rate (% p.a.)", type: "number", defaultValue: 15, min: 8, max: 24, step: 1 }],
    compute(v) {
      const p = num(v.price, 60000), fee = num(v.procFee, 299), m = num(v.months, 6), r = num(v.rate, 15) / 1200;
      const approxInt = p * r * ((m + 1) / 2);
      const gstOnInt = approxInt * 0.18;
      const extraCost = fee * 1.18 + gstOnInt;
      return { metrics: [{ label: "Extra GST + Fee Cost", value: formatInr(extraCost, 2), highlight: true }, { label: "Effective Total Paid", value: formatInr(p + extraCost, 2) }] };
    },
  }),
  makeCalc({
    slug: "savings-rate-income-ratio",
    hub: "finance",
    title: "Monthly Savings Rate & 50/30/20 Budget Rule Check",
    description: "Check your monthly savings rate % and ideal Needs (50%), Wants (30%), Savings (20%) split.",
    keywords: ["50 30 20 rule calculator", "savings rate calculator"],
    fields: [{ id: "income", label: "Monthly Take-Home Income (₹)", type: "number", defaultValue: 90000, min: 5000, step: 5000 }, { id: "saved", label: "Monthly Amount Saved/Invested (₹)", type: "number", defaultValue: 25000, min: 0, step: 1000 }],
    compute(v) {
      const inc = Math.max(1, num(v.income, 90000)), sav = num(v.saved, 25000);
      return { metrics: [{ label: "Your Savings Rate", value: formatPct((sav / inc) * 100), highlight: true }, { label: "50/30/20 Targets", value: `${formatInr(inc * 0.5)} / ${formatInr(inc * 0.3)} / ${formatInr(inc * 0.2)}` }] };
    },
  }),
  makeCalc({
    slug: "notice-period-buyout-cost",
    hub: "finance",
    title: "Notice Period Shortfall Buyout Estimator",
    description: "Estimate notice period buyout cost from monthly gross/basic salary and unserved days.",
    keywords: ["notice period buyout calculator", "shortfall recovery"],
    fields: [{ id: "monthly", label: "Monthly Basic/Gross for Recovery (₹)", type: "number", defaultValue: 60000, min: 5000, step: 2500 }, { id: "days", label: "Unserved Notice Days", type: "number", defaultValue: 30, min: 1, max: 90, step: 1 }],
    compute(v) { const cost = (num(v.monthly, 60000) / 30) * num(v.days, 30); return { metrics: [{ label: "Estimated Buyout Amount", value: formatInr(cost), highlight: true }, { label: "Per-Day Rate", value: formatInr(num(v.monthly, 60000) / 30) }] }; },
  }),
  makeCalc({
    slug: "hourly-to-annual-ctc-calc",
    hub: "finance",
    title: "Hourly Rate to Monthly & Annual CTC Converter",
    description: "Convert freelance or contract hourly rate into monthly and annual earnings.",
    keywords: ["hourly to annual salary", "hourly rate to ctc"],
    fields: [{ id: "hourly", label: "Hourly Rate (₹)", type: "number", defaultValue: 1200, min: 50, step: 50 }, { id: "hrsWeek", label: "Hours per Week", type: "number", defaultValue: 40, min: 5, max: 80, step: 5 }, { id: "weeks", label: "Working Weeks / Year", type: "number", defaultValue: 50, min: 10, max: 52, step: 1 }],
    compute(v) { const annual = num(v.hourly, 1200) * num(v.hrsWeek, 40) * num(v.weeks, 50); return { metrics: [{ label: "Annual Gross Income", value: formatInr(annual), highlight: true }, { label: "Average Monthly Income", value: formatInr(annual / 12) }] }; },
  }),

  // Business (12)
  makeCalc({
    slug: "msme-udyam-tier-classifier",
    hub: "business",
    title: "MSME Udyam Micro / Small / Medium Classifier (India)",
    description: "Check whether your business qualifies as Micro, Small or Medium under Indian MSME investment & turnover norms.",
    keywords: ["msme udyam classification", "micro small medium turnover"],
    fields: [{ id: "investCr", label: "Plant & Machinery Investment (₹ Crore)", type: "number", defaultValue: 0.8, min: 0, step: 0.2 }, { id: "turnCr", label: "Annual Turnover (₹ Crore)", type: "number", defaultValue: 4.5, min: 0, step: 0.5 }],
    compute(v) {
      const i = num(v.investCr, 0.8), t = num(v.turnCr, 4.5);
      const tier = i <= 1 && t <= 5 ? "Micro Enterprise" : i <= 10 && t <= 50 ? "Small Enterprise" : i <= 50 && t <= 250 ? "Medium Enterprise" : "Large Enterprise (> MSME)";
      return { metrics: [{ label: "MSME Category", value: tier, highlight: true }, { label: "Investment / Turnover", value: `₹${i} Cr / ₹${t} Cr` }] };
    },
  }),
  makeCalc({
    slug: "gst-late-fee-interest-calc",
    hub: "business",
    title: "GST Late Return Fee & 18% Interest Calculator",
    description: "Estimate GSTR-3B late fee (₹50/day or ₹20/day nil) and 18% p.a. interest on delayed net tax.",
    keywords: ["gst late fee calculator", "gstr 3b interest calculator"],
    fields: [{ id: "taxDue", label: "Net Cash GST Due (₹, 0 for Nil)", type: "number", defaultValue: 25000, min: 0, step: 1000 }, { id: "daysLate", label: "Days Delayed", type: "number", defaultValue: 15, min: 1, step: 1 }],
    compute(v) {
      const tax = num(v.taxDue, 25000), d = num(v.daysLate, 15);
      const lateFee = Math.min(tax === 0 ? 500 : 10000, d * (tax === 0 ? 20 : 50));
      const interest = tax * 0.18 * (d / 365);
      return { metrics: [{ label: "Total Late Fee + Interest", value: formatInr(lateFee + interest, 2), highlight: true }, { label: "Late Fee", value: formatInr(lateFee) }, { label: "18% Interest", value: formatInr(interest, 2) }] };
    },
  }),
  makeCalc({
    slug: "eway-bill-validity-days",
    hub: "business",
    title: "GST E-Way Bill Validity Days Calculator (200 km/day)",
    description: "Calculate E-Way Bill validity duration from transport distance (1 day per 200 km for normal cargo).",
    keywords: ["eway bill validity calculator", "eway bill 200 km"],
    fields: [{ id: "km", label: "Approximate Distance (km)", type: "number", defaultValue: 540, min: 1, step: 20 }, { id: "odc", label: "Over-Dimensional Cargo (20 km/day)", type: "checkbox", defaultValue: false }],
    compute(v) {
      const step = Boolean(v.odc) ? 20 : 200;
      const days = Math.max(1, Math.ceil(num(v.km, 540) / step));
      return { metrics: [{ label: "E-Way Bill Validity", value: `${days} day${days === 1 ? "" : "s"}`, highlight: true }, { label: "Distance Slab Rate", value: `${step} km / day` }] };
    },
  }),
  makeCalc({
    slug: "youtube-rpm-earnings-india",
    hub: "business",
    title: "YouTube Creator RPM & Monthly AdSense Earnings Estimator",
    description: "Estimate monthly creator ad earnings from views and RPM (₹30–₹250 per 1,000 views).",
    keywords: ["youtube earnings calculator india", "youtube rpm calculator"],
    fields: [{ id: "views", label: "Monthly Monetized Views", type: "number", defaultValue: 250000, min: 1000, step: 10000 }, { id: "rpm", label: "Estimated RPM (₹ per 1,000 views)", type: "number", defaultValue: 65, min: 5, step: 5 }],
    compute(v) { const earn = (num(v.views, 250000) / 1000) * num(v.rpm, 65); return { metrics: [{ label: "Estimated Monthly Earnings", value: formatInr(earn), highlight: true }, { label: "Annualized Run-Rate", value: formatInr(earn * 12) }] }; },
  }),
  makeCalc({
    slug: "coaching-batch-revenue-breakeven",
    hub: "business",
    title: "Coaching / Tuition Batch Revenue & Break-Even Students",
    description: "Calculate students needed to break even on classroom rent and faculty costs.",
    keywords: ["coaching break even calculator", "tuition batch revenue"],
    fields: [{ id: "fixed", label: "Monthly Hall Rent + Faculty Cost (₹)", type: "number", defaultValue: 60000, min: 1000, step: 5000 }, { id: "fee", label: "Monthly Fee per Student (₹)", type: "number", defaultValue: 2500, min: 200, step: 100 }, { id: "students", label: "Enrolled Students", type: "number", defaultValue: 40, min: 1, step: 1 }],
    compute(v) {
      const fixed = num(v.fixed, 60000), fee = Math.max(1, num(v.fee, 2500)), st = num(v.students, 40);
      return { metrics: [{ label: "Monthly Net Profit", value: formatInr(st * fee - fixed), highlight: true }, { label: "Break-Even Students", value: `${Math.ceil(fixed / fee)} students` }] };
    },
  }),
  makeCalc({
    slug: "cloud-kitchen-aggregator-payout",
    hub: "business",
    title: "Cloud Kitchen Swiggy/Zomato Net Payout Calculator",
    description: "Estimate net restaurant payout after aggregator commission (~22%), GST on commission and ad/discount spend.",
    keywords: ["zomato swiggy commission calculator", "cloud kitchen payout"],
    fields: [{ id: "orderVal", label: "Item Menu Price (₹)", type: "number", defaultValue: 400, min: 50, step: 25 }, { id: "commPct", label: "Aggregator Commission (%)", type: "number", defaultValue: 22, min: 5, max: 40, step: 1 }, { id: "discount", label: "Merchant-Funded Discount (₹)", type: "number", defaultValue: 40, min: 0, step: 10 }],
    compute(v) {
      const gross = Math.max(0, num(v.orderVal, 400) - num(v.discount, 40));
      const comm = gross * (num(v.commPct, 22) / 100) * 1.18;
      return { metrics: [{ label: "Net Bank Payout", value: formatInr(gross - comm, 2), highlight: true }, { label: "Commission + 18% GST", value: formatInr(comm, 2) }] };
    },
  }),

  // India / Construction / Agriculture / Travel (12)
  makeCalc({
    slug: "septic-tank-capacity-sizing",
    hub: "india",
    title: "Residential Septic Tank Size & Capacity Calculator",
    description: "Estimate septic tank volume (Litres) and dimensions from household size.",
    keywords: ["septic tank size calculator", "septic tank dimensions india"],
    fields: [{ id: "users", label: "Number of Users / Residents", type: "number", defaultValue: 6, min: 2, step: 1 }, { id: "cleanYrs", label: "Desludging Interval (Years)", type: "number", defaultValue: 2, min: 1, max: 5, step: 1 }],
    compute(v) {
      const litres = Math.max(2000, num(v.users, 6) * 150 * num(v.cleanYrs, 2) * 2.5);
      return { metrics: [{ label: "Recommended Tank Volume", value: `${Math.round(litres).toLocaleString("en-IN")} Litres`, highlight: true }, { label: "Cubic Feet Volume", value: `${Math.round(litres / 28.3168)} cu. ft` }] };
    },
  }),
  makeCalc({
    slug: "solar-battery-bank-ah",
    hub: "india",
    title: "Off-Grid Solar Battery Bank (Ah) Sizing Calculator",
    description: "Size 12V/24V/48V solar battery bank capacity in Ah for daily kWh backup needs.",
    keywords: ["solar battery sizing calculator", "ah battery calculator"],
    fields: [{ id: "dailyKwh", label: "Daily Backup Energy Needed (kWh)", type: "number", defaultValue: 3.6, min: 0.5, step: 0.5 }, { id: "sysVolts", label: "System DC Voltage (12V / 24V / 48V)", type: "number", defaultValue: 24, min: 12, max: 48, step: 12 }],
    compute(v) {
      const ah = (num(v.dailyKwh, 3.6) * 1000) / (Math.max(12, num(v.sysVolts, 24)) * 0.8);
      return { metrics: [{ label: "Required Battery Bank", value: `${Math.ceil(ah)} Ah @ ${num(v.sysVolts, 24)}V`, highlight: true }, { label: "150Ah Batteries Needed", value: `${Math.ceil(ah / 150)} units` }] };
    },
  }),
  makeCalc({
    slug: "drip-irrigation-water-calc",
    hub: "india",
    title: "Drip Irrigation Flow & Emitter Run-Time Calculator",
    description: "Calculate drip system water delivery (LPH) and irrigation run minutes per day.",
    keywords: ["drip irrigation calculator", "emitter flow rate"],
    fields: [{ id: "plants", label: "Number of Plants / Trees", type: "number", defaultValue: 500, min: 10, step: 50 }, { id: "lph", label: "Emitter Flow (Litres/hour per plant)", type: "number", defaultValue: 4, min: 1, step: 1 }, { id: "needL", label: "Daily Water Need per Plant (Litres)", type: "number", defaultValue: 6, min: 0.5, step: 0.5 }],
    compute(v) {
      const mins = (num(v.needL, 6) / Math.max(0.5, num(v.lph, 4))) * 60;
      const totalL = num(v.plants, 500) * num(v.needL, 6);
      return { metrics: [{ label: "Daily Pump Run Time", value: `${Math.round(mins)} minutes`, highlight: true }, { label: "Total Daily Water", value: `${totalL.toLocaleString("en-IN")} Litres` }] };
    },
  }),
  makeCalc({
    slug: "hotel-stay-gst-slab-calc",
    hub: "india",
    title: "Hotel Room Tariff GST Slab Calculator (0% / 12% / 18%)",
    description: "Calculate Indian hotel GST (12% up to ₹7,500/night, 18% above ₹7,500/night) and total stay bill.",
    keywords: ["hotel gst calculator india", "hotel room gst slab"],
    fields: [{ id: "nightly", label: "Room Tariff per Night (₹)", type: "number", defaultValue: 4500, min: 500, step: 250 }, { id: "nights", label: "Number of Nights", type: "number", defaultValue: 3, min: 1, step: 1 }],
    compute(v) {
      const n = num(v.nightly, 4500), nights = num(v.nights, 3), gstPct = n > 7500 ? 18 : 12;
      const base = n * nights, gst = base * (gstPct / 100);
      return { metrics: [{ label: `Total Bill (incl. ${gstPct}% GST)`, value: formatInr(base + gst), highlight: true }, { label: "GST Amount", value: formatInr(gst) }] };
    },
  }),
  makeCalc({
    slug: "working-days-excluding-sundays",
    hub: "india",
    title: "Working Days & Net Payroll Days Calculator",
    description: "Calculate payable working days in a month/period excluding Sundays and public holidays.",
    keywords: ["working days calculator india", "payroll days calculator"],
    fields: [{ id: "totalDays", label: "Total Calendar Days in Period", type: "number", defaultValue: 30, min: 1, max: 366, step: 1 }, { id: "sundays", label: "Sundays / Weekly Offs", type: "number", defaultValue: 4, min: 0, max: 105, step: 1 }, { id: "holidays", label: "Public / Gazetted Holidays", type: "number", defaultValue: 2, min: 0, max: 30, step: 1 }],
    compute(v) { const wd = Math.max(0, num(v.totalDays, 30) - num(v.sundays, 4) - num(v.holidays, 2)); return { metrics: [{ label: "Net Working Days", value: `${wd} days`, highlight: true }, { label: "Total Non-Working Days", value: `${num(v.sundays, 4) + num(v.holidays, 2)} days` }] }; },
  }),

  // Education & Math (15)
  makeCalc({
    slug: "trapezoid-area-perimeter",
    hub: "education",
    title: "Trapezoid (Trapezium) Area Calculator",
    description: "Calculate trapezoid area from parallel bases a, b and vertical height h.",
    keywords: ["trapezoid area calculator", "trapezium area"],
    fields: [{ id: "a", label: "Base a", type: "number", defaultValue: 8, min: 0.1 }, { id: "b", label: "Base b", type: "number", defaultValue: 14, min: 0.1 }, { id: "h", label: "Height h", type: "number", defaultValue: 5, min: 0.1 }],
    compute(v) { return { metrics: [{ label: "Area ((a+b)/2 × h)", value: (((num(v.a, 8) + num(v.b, 14)) / 2) * num(v.h, 5)).toFixed(4), highlight: true }] }; },
  }),
  makeCalc({
    slug: "rhombus-area-diagonals",
    hub: "education",
    title: "Rhombus Area & Side Calculator from Diagonals",
    description: "Calculate rhombus area, side length and perimeter from diagonals d1 and d2.",
    keywords: ["rhombus area calculator", "rhombus diagonal calculator"],
    fields: [{ id: "d1", label: "Diagonal d₁", type: "number", defaultValue: 12, min: 0.1 }, { id: "d2", label: "Diagonal d₂", type: "number", defaultValue: 16, min: 0.1 }],
    compute(v) { const d1 = num(v.d1, 12), d2 = num(v.d2, 16), side = Math.hypot(d1 / 2, d2 / 2); return { metrics: [{ label: "Area (½ × d₁ × d₂)", value: ((d1 * d2) / 2).toFixed(4), highlight: true }, { label: "Side / Perimeter", value: `${side.toFixed(3)} / ${(4 * side).toFixed(3)}` }] }; },
  }),
  makeCalc({
    slug: "cuboid-box-volume-surface",
    hub: "education",
    title: "Cuboid / Rectangular Box Volume & Surface Area",
    description: "Calculate volume, total surface area and space diagonal of a cuboid.",
    keywords: ["cuboid volume calculator", "rectangular prism calculator"],
    fields: [{ id: "l", label: "Length", type: "number", defaultValue: 10, min: 0.1 }, { id: "w", label: "Width", type: "number", defaultValue: 6, min: 0.1 }, { id: "h", label: "Height", type: "number", defaultValue: 4, min: 0.1 }],
    compute(v) { const l = num(v.l, 10), w = num(v.w, 6), h = num(v.h, 4); return { metrics: [{ label: "Volume (L×W×H)", value: (l * w * h).toFixed(3), highlight: true }, { label: "Total Surface Area", value: (2 * (l * w + w * h + h * l)).toFixed(3) }, { label: "Space Diagonal", value: Math.hypot(l, w, h).toFixed(3) }] }; },
  }),
  makeCalc({
    slug: "hemisphere-volume-area",
    hub: "education",
    title: "Hemisphere Volume & Surface Area Calculator",
    description: "Compute hemisphere volume, curved surface area and total surface area.",
    keywords: ["hemisphere volume calculator", "hemisphere surface area"],
    fields: [{ id: "r", label: "Radius (r)", type: "number", defaultValue: 7, min: 0.1 }],
    compute(v) { const r = num(v.r, 7); return { metrics: [{ label: "Volume (⅔ πr³)", value: ((2 / 3) * Math.PI * r ** 3).toFixed(4), highlight: true }, { label: "Total Surface Area (3πr²)", value: (3 * Math.PI * r * r).toFixed(4) }] }; },
  }),
  makeCalc({
    slug: "regular-polygon-interior-angle",
    hub: "education",
    title: "Regular Polygon Area & Interior Angle Calculator",
    description: "Find interior angle, exterior angle and area of any regular N-sided polygon.",
    keywords: ["polygon angle calculator", "regular polygon area"],
    fields: [{ id: "n", label: "Number of Sides (n ≥ 3)", type: "number", defaultValue: 6, min: 3, max: 100, step: 1 }, { id: "s", label: "Side Length", type: "number", defaultValue: 10, min: 0.1 }],
    compute(v) {
      const n = Math.max(3, Math.round(num(v.n, 6))), s = num(v.s, 10);
      const area = (n * s * s) / (4 * Math.tan(Math.PI / n));
      return { metrics: [{ label: "Polygon Area", value: area.toFixed(4), highlight: true }, { label: "Each Interior Angle", value: `${(((n - 2) * 180) / n).toFixed(2)}°` }, { label: "Each Exterior Angle", value: `${(360 / n).toFixed(2)}°` }] };
    },
  }),
  makeCalc({
    slug: "distance-midpoint-2d-points",
    hub: "education",
    title: "2D Coordinate Distance, Midpoint & Slope Calculator",
    description: "Calculate Euclidean distance, midpoint and line slope between (x1, y1) and (x2, y2).",
    keywords: ["distance formula calculator", "midpoint slope calculator"],
    fields: [{ id: "x1", label: "x₁", type: "number", defaultValue: 2 }, { id: "y1", label: "y₁", type: "number", defaultValue: 3 }, { id: "x2", label: "x₂", type: "number", defaultValue: 8 }, { id: "y2", label: "y₂", type: "number", defaultValue: 11 }],
    compute(v) {
      const x1 = num(v.x1, 2), y1 = num(v.y1, 3), x2 = num(v.x2, 8), y2 = num(v.y2, 11);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const slope = x2 !== x1 ? ((y2 - y1) / (x2 - x1)).toFixed(4) : "Undefined (Vertical)";
      return { metrics: [{ label: "Distance", value: dist.toFixed(4), highlight: true }, { label: "Midpoint", value: `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})` }, { label: "Slope (m)", value: slope }] };
    },
  }),
  makeCalc({
    slug: "matrix-2x2-determinant-inverse",
    hub: "education",
    title: "2×2 Matrix Determinant & Trace Calculator",
    description: "Compute determinant (ad − bc) and trace (a + d) of a 2×2 matrix.",
    keywords: ["2x2 determinant calculator", "matrix determinant"],
    fields: [{ id: "a", label: "a (row 1, col 1)", type: "number", defaultValue: 4 }, { id: "b", label: "b (row 1, col 2)", type: "number", defaultValue: 7 }, { id: "c", label: "c (row 2, col 1)", type: "number", defaultValue: 2 }, { id: "d", label: "d (row 2, col 2)", type: "number", defaultValue: 6 }],
    compute(v) {
      const det = num(v.a, 4) * num(v.d, 6) - num(v.b, 7) * num(v.c, 2);
      return { metrics: [{ label: "Determinant (ad − bc)", value: det.toFixed(4), highlight: true }, { label: "Invertible?", value: det !== 0 ? "Yes (det ≠ 0)" : "Singular (det = 0)" }] };
    },
  }),
  makeCalc({
    slug: "resistor-series-parallel-calc",
    hub: "education",
    title: "Series & Parallel Resistor Calculator (R₁, R₂, R₃)",
    description: "Compute total equivalent resistance in both Series and Parallel circuits.",
    keywords: ["parallel resistor calculator", "series resistance calculator"],
    fields: [{ id: "r1", label: "R₁ (Ω)", type: "number", defaultValue: 100, min: 0.1 }, { id: "r2", label: "R₂ (Ω)", type: "number", defaultValue: 220, min: 0.1 }, { id: "r3", label: "R₃ (Ω, 0 if unused)", type: "number", defaultValue: 330, min: 0 }],
    compute(v) {
      const rs = [num(v.r1, 100), num(v.r2, 220), num(v.r3, 330)].filter((x) => x > 0);
      if (rs.length === 0) return { error: "Enter at least one positive resistor value (Ω).", metrics: [] };
      const series = rs.reduce((s, x) => s + x, 0);
      const parallel = 1 / rs.reduce((s, x) => s + 1 / x, 0);
      return { metrics: [{ label: "Parallel Equivalent (Ω)", value: `${parallel.toFixed(3)} Ω`, highlight: true }, { label: "Series Equivalent (Ω)", value: `${series.toFixed(3)} Ω` }] };
    },
  }),
  makeCalc({
    slug: "capacitor-energy-charge-calc",
    hub: "education",
    title: "Capacitor Stored Energy (½CV²) & Charge (Q=CV)",
    description: "Calculate electrical energy in Joules/mJ and charge in Coulombs stored in a capacitor.",
    keywords: ["capacitor energy calculator", "capacitor charge formula"],
    fields: [{ id: "uf", label: "Capacitance (µF)", type: "number", defaultValue: 1000, min: 0.001 }, { id: "volts", label: "Voltage (V)", type: "number", defaultValue: 24, min: 0.1 }],
    compute(v) {
      const C = num(v.uf, 1000) * 1e-6, V = num(v.volts, 24);
      const E = 0.5 * C * V * V, Q = C * V;
      return { metrics: [{ label: "Stored Energy", value: `${(E * 1000).toFixed(3)} mJ (${E.toFixed(5)} J)`, highlight: true }, { label: "Stored Charge (Q)", value: `${(Q * 1000).toFixed(3)} mC` }] };
    },
  }),
  makeCalc({
    slug: "battery-charging-time-calc",
    hub: "lifestyle",
    title: "Battery / Powerbank Charging Time Estimator",
    description: "Estimate charging hours for a phone, EV or inverter battery from Ah/mAh and charger Amps.",
    keywords: ["battery charging time calculator", "inverter charging time"],
    fields: [{ id: "ah", label: "Battery Capacity (Ah, e.g. 5 Ah = 5000 mAh)", type: "number", defaultValue: 150, min: 0.5, step: 5 }, { id: "amps", label: "Charger Current (Amps)", type: "number", defaultValue: 15, min: 0.5, step: 1 }],
    compute(v) {
      const hrs = (num(v.ah, 150) / Math.max(0.2, num(v.amps, 15))) * 1.2;
      return { metrics: [{ label: "Estimated Full Charge Time", value: `${hrs.toFixed(1)} hours`, highlight: true }, { label: "Includes 20% Efficiency Loss", value: "Standard CC/CV taper" }] };
    },
  }),
  makeCalc({
    slug: "heat-index-feels-like-india",
    hub: "lifestyle",
    title: "Summer Heat Index ('Feels Like' °C) Calculator",
    description: "Calculate apparent 'feels like' temperature in Indian summers from air temp (°C) and humidity (%).",
    keywords: ["heat index calculator", "feels like temperature humidity"],
    fields: [{ id: "tempC", label: "Air Temperature (°C)", type: "number", defaultValue: 38, min: 20, max: 55, step: 0.5 }, { id: "rh", label: "Relative Humidity (%)", type: "number", defaultValue: 60, min: 10, max: 100, step: 5 }],
    compute(v) {
      const T = (num(v.tempC, 38) * 9) / 5 + 32, R = num(v.rh, 60);
      const hiF = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R - 0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
      const hiC = ((hiF - 32) * 5) / 9;
      return { metrics: [{ label: "Feels Like Temperature", value: `${hiC.toFixed(1)} °C (${hiF.toFixed(1)} °F)`, highlight: true }, { label: "Advisory", value: hiC >= 41 ? "Danger — Heatstroke Risk" : hiC >= 32 ? "Extreme Caution" : "Moderate" }] };
    },
  }),
  makeCalc({
    slug: "upsc-csat-qualifying-check",
    hub: "education",
    title: "UPSC Prelims CSAT 33% Qualifying Score Calculator",
    description: "Check if your UPSC Paper-II (CSAT) attempts clear the 66/200 (33%) qualifying mark (+2.5 / -0.833).",
    keywords: ["upsc csat score calculator", "csat 66 marks calculator"],
    fields: [{ id: "correct", label: "Correct Answers (out of 80)", type: "number", defaultValue: 34, min: 0, max: 80, step: 1 }, { id: "wrong", label: "Wrong Answers", type: "number", defaultValue: 14, min: 0, max: 80, step: 1 }],
    compute(v) {
      const score = num(v.correct, 34) * 2.5 - num(v.wrong, 14) * (2.5 / 3);
      return { metrics: [{ label: "CSAT Score (out of 200)", value: score.toFixed(2), highlight: true }, { label: "Qualifying Status (≥ 66)", value: score >= 66 ? "Qualified (≥ 66)" : "Below 66 Cutoff" }] };
    },
  }),
  makeCalc({
    slug: "probability-independent-events",
    hub: "education",
    title: "Probability Calculator (P(A and B), P(A or B), Complement)",
    description: "Compute joint, union and complement probabilities for two independent events A and B.",
    keywords: ["probability calculator", "p a and b calculator"],
    fields: [{ id: "pa", label: "P(A) (0 to 1)", type: "number", defaultValue: 0.4, min: 0, max: 1, step: 0.05 }, { id: "pb", label: "P(B) (0 to 1)", type: "number", defaultValue: 0.5, min: 0, max: 1, step: 0.05 }],
    compute(v) {
      const a = Math.min(1, Math.max(0, num(v.pa, 0.4))), b = Math.min(1, Math.max(0, num(v.pb, 0.5)));
      return { metrics: [{ label: "P(A and B)", value: (a * b).toFixed(4), highlight: true }, { label: "P(A or B)", value: (a + b - a * b).toFixed(4) }, { label: "P(Neither A nor B)", value: ((1 - a) * (1 - b)).toFixed(4) }] };
    },
  }),
  makeCalc({
    slug: "study-hours-chapter-planner",
    hub: "education",
    title: "Exam Syllabus & Daily Chapters Planner",
    description: "Divide remaining syllabus chapters across days left before exam with revision buffer.",
    keywords: ["syllabus planner calculator", "chapters per day calculator"],
    fields: [{ id: "chapters", label: "Total Chapters Remaining", type: "number", defaultValue: 36, min: 1, step: 1 }, { id: "days", label: "Days Left for Exam", type: "number", defaultValue: 30, min: 2, step: 1 }, { id: "revDays", label: "Days Reserved for Final Revision", type: "number", defaultValue: 6, min: 0, step: 1 }],
    compute(v) {
      const studyDays = Math.max(1, num(v.days, 30) - num(v.revDays, 6));
      const perDay = num(v.chapters, 36) / studyDays;
      return { metrics: [{ label: "Chapters per Study Day", value: `${perDay.toFixed(2)} ch/day`, highlight: true }, { label: "Effective Study Days", value: `${studyDays} days` }] };
    },
  }),
  makeCalc({
    slug: "factorial-fibonacci-nth",
    hub: "education",
    title: "Factorial (n!) & Fibonacci Nth Term Calculator",
    description: "Compute n! factorial and the nth Fibonacci number for math and CS problems.",
    keywords: ["factorial calculator", "fibonacci calculator"],
    fields: [{ id: "n", label: "Integer n (0 – 50)", type: "number", defaultValue: 10, min: 0, max: 50, step: 1 }],
    compute(v) {
      const n = Math.min(50, Math.max(0, Math.floor(num(v.n, 10))));
      let fact = 1; for (let i = 2; i <= n; i++) fact *= i;
      let a = 0, b = 1; for (let i = 0; i < n; i++) { const t = a + b; a = b; b = t; }
      return { metrics: [{ label: `${n}! (Factorial)`, value: fact.toLocaleString("en-IN"), highlight: true }, { label: `F(${n}) Fibonacci`, value: a.toLocaleString("en-IN") }] };
    },
  }),
];

export const matrixFinancePack: CalcToolDef[] = [
  ...PAIR_SPECS.filter((p) => p.hub === "finance").map(makePairTool),
  ...MATRIX_CALC_SPECS.filter((t) => t.hub === "finance"),
];

export const matrixBusinessPack: CalcToolDef[] = MATRIX_CALC_SPECS.filter((t) => t.hub === "business");

export const matrixIndiaPack: CalcToolDef[] = [
  ...PAIR_SPECS.filter((p) => p.hub === "india").map(makePairTool),
  ...MATRIX_CALC_SPECS.filter((t) => t.hub === "india"),
];

export const matrixLifestylePack: CalcToolDef[] = [
  ...PAIR_SPECS.filter((p) => p.hub === "lifestyle").map(makePairTool),
  ...MATRIX_CALC_SPECS.filter((t) => t.hub === "lifestyle"),
];

export const matrixEducationPack: CalcToolDef[] = [
  ...PAIR_SPECS.filter((p) => p.hub === "education").map(makePairTool),
  ...MATRIX_CALC_SPECS.filter((t) => t.hub === "education"),
];
