import { formatInr } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type StateLandSpec = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  unitName: string;
  sqFtPerUnit: number;
};

function makeStateLandTool(s: StateLandSpec): CalcToolDef {
  return {
    slug: s.slug,
    hub: "india",
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    lastUpdated: UPDATED,
    disclaimer: "Standard revenue reference conversion; verify local tehsil/district sub-division records before registry.",
    fields: [{ id: "qty", label: `Area in ${s.unitName}`, type: "number", defaultValue: 2, min: 0.01, step: 0.25 }],
    compute(v) {
      const q = Math.max(0.001, num(v.qty, 2));
      const sqFt = q * s.sqFtPerUnit;
      const sqM = sqFt * 0.092903;
      return {
        metrics: [
          { label: "Square Feet (sq ft)", value: `${sqFt.toLocaleString("en-IN", { maximumFractionDigits: 2 })} sq ft`, highlight: true },
          { label: "Square Yards (Gaj)", value: `${(sqFt / 9).toLocaleString("en-IN", { maximumFractionDigits: 2 })} sq yd` },
          { label: "Acres / Hectares", value: `${(sqFt / 43560).toFixed(4)} ac · ${(sqM / 10000).toFixed(4)} ha` },
        ],
      };
    },
  };
}

const STATE_LAND_SPECS: StateLandSpec[] = [
  { slug: "bigha-to-sqft-up", title: "UP Bigha (Pucca) to Sq Ft, Gaj & Acre Converter", description: "Convert Uttar Pradesh Pucca Bigha (27,225 sq ft) to Square Feet, Gaj, Acres and Hectares.", keywords: ["up bigha to sq ft", "pucca bigha converter"], unitName: "UP Pucca Bigha", sqFtPerUnit: 27225 },
  { slug: "bigha-to-sqft-bihar", title: "Bihar Bigha & Katha to Sq Ft & Decimal Converter", description: "Convert Bihar Bigha (27,220 sq ft) into Square Feet, Acres and Decimals.", keywords: ["bihar bigha to sq ft", "bihar land converter"], unitName: "Bihar Bigha", sqFtPerUnit: 27220 },
  { slug: "bigha-to-sqft-rajasthan", title: "Rajasthan Pucca Bigha to Sq Ft & Hectare Converter", description: "Convert Rajasthan Bigha (27,225 sq ft) to Square Feet, Sq Yards and Hectares.", keywords: ["rajasthan bigha to sq ft", "bigha converter rajasthan"], unitName: "Rajasthan Pucca Bigha", sqFtPerUnit: 27225 },
  { slug: "bigha-to-sqft-west-bengal", title: "West Bengal Bigha (14,400 sq ft) Converter", description: "Convert West Bengal Bigha (20 Cottah / 14,400 sq ft) to Square Feet and Acres.", keywords: ["west bengal bigha to sq ft", "cottah converter"], unitName: "West Bengal Bigha", sqFtPerUnit: 14400 },
  { slug: "bigha-to-sqft-assam", title: "Assam Bigha (14,400 sq ft) & Lecha Converter", description: "Convert Assam Bigha into Square Feet, Acres and Hectares.", keywords: ["assam bigha to sq ft", "assam land converter"], unitName: "Assam Bigha", sqFtPerUnit: 14400 },
  { slug: "guntha-to-sqft-maharashtra", title: "Guntha to Sq Ft & Acre Converter (Maharashtra / Karnataka)", description: "Convert Guntha (1,089 sq ft) into Square Feet, Square Meters and Acres.", keywords: ["guntha to sq ft", "maharashtra guntha converter"], unitName: "Guntha", sqFtPerUnit: 1089 },
  { slug: "ground-to-sqft-tamil-nadu", title: "Ground to Sq Ft & Cent Converter (Tamil Nadu)", description: "Convert Tamil Nadu Ground (2,400 sq ft) into Square Feet, Cents and Acres.", keywords: ["ground to sq ft", "tamil nadu land converter"], unitName: "Ground", sqFtPerUnit: 2400 },
  { slug: "ankanam-to-sqft-andhra", title: "Ankanam to Sq Ft & Sq Yard Converter (Andhra / Telangana)", description: "Convert Andhra/Telangana Ankanam (72 sq ft) into Square Feet and Square Yards.", keywords: ["ankanam to sq ft", "andhra land converter"], unitName: "Ankanam", sqFtPerUnit: 72 },
  { slug: "decimal-shatak-to-sqft", title: "Decimal (Shatak / Dismil) to Sq Ft Converter", description: "Convert Decimal / Shatak / Dismil (435.6 sq ft) into Square Feet and Acres.", keywords: ["decimal to sq ft", "shatak to sq ft", "dismil converter"], unitName: "Decimal (Shatak)", sqFtPerUnit: 435.6 },
  { slug: "murabba-to-acre-punjab", title: "Murabba to Acre & Hectare Converter (Punjab / Haryana)", description: "Convert Murabba (25 Acres / 1,089,000 sq ft) into Acres, Kanals and Hectares.", keywords: ["murabba to acre", "punjab land unit"], unitName: "Murabba", sqFtPerUnit: 1089000 },
];

export const indiaExtraPack: CalcToolDef[] = [
  ...STATE_LAND_SPECS.map(makeStateLandTool),
  {
    slug: "solar-rooftop-subsidy-payback",
    hub: "india",
    title: "Solar Rooftop (PM Surya Ghar) Cost, Subsidy & Payback Calculator",
    description: "Estimate 1kW–10kW rooftop solar system cost, central subsidy (up to ₹78,000), monthly units and payback period.",
    keywords: ["pm surya ghar calculator", "solar rooftop subsidy india", "solar payback calculator"],
    lastUpdated: UPDATED,
    disclaimer: "Indicative PM Surya Ghar subsidy slabs (₹30k/kW up to 2kW + ₹18k for 3rd kW, max ₹78,000 for residential). Check pmsuryaghar.gov.in.",
    fields: [
      { id: "kw", label: "System Capacity (kW)", type: "number", defaultValue: 3, min: 1, max: 20, step: 1 },
      { id: "costPerKw", label: "Installed Cost per kW (₹)", type: "number", defaultValue: 55000, min: 30000, step: 2500 },
      { id: "tariff", label: "Grid Electricity Tariff (₹/unit)", type: "number", defaultValue: 7.5, min: 2, step: 0.5 },
    ],
    compute(v) {
      const kw = Math.max(1, num(v.kw, 3)), gross = kw * num(v.costPerKw, 55000);
      const subsidy = kw === 1 ? 30000 : kw === 2 ? 60000 : 78000;
      const net = Math.max(0, gross - subsidy);
      const monthlyUnits = kw * 120;
      const monthlySave = monthlyUnits * num(v.tariff, 7.5);
      return {
        metrics: [
          { label: "Net Cost After Subsidy", value: formatInr(net), highlight: true },
          { label: "Monthly Savings (Est.)", value: formatInr(monthlySave), highlight: true },
          { label: "Estimated Payback", value: `${(net / Math.max(1, monthlySave * 12)).toFixed(1)} years` },
        ],
        breakdown: [
          { label: "Gross System Cost", value: formatInr(gross) },
          { label: "PM Surya Ghar Subsidy (Est.)", value: formatInr(subsidy) },
          { label: "Monthly Generation", value: `~${monthlyUnits} kWh units` },
        ],
      };
    },
  },
  {
    slug: "ev-vs-petrol-tco-india",
    hub: "india",
    title: "EV vs Petrol 5-Year Running Cost & Break-Even Calculator",
    description: "Compare Electric Vehicle (Car/Scooter) vs Petrol running cost, charging cost and 5-year TCO in India.",
    keywords: ["ev vs petrol calculator india", "electric car running cost", "ev payback"],
    lastUpdated: UPDATED,
    fields: [
      { id: "dailyKm", label: "Daily Driving Distance (km)", type: "number", defaultValue: 40, min: 5, step: 5 },
      { id: "petrolPrice", label: "Petrol Price (₹/L)", type: "number", defaultValue: 96, min: 50, step: 1 },
      { id: "mileage", label: "Petrol Mileage (km/L)", type: "number", defaultValue: 16, min: 5, step: 1 },
      { id: "evUnitCost", label: "Home Electricity Tariff (₹/kWh)", type: "number", defaultValue: 7.5, min: 2, step: 0.5 },
      { id: "evEff", label: "EV Range per kWh (km/kWh, Car ~7, Scooter ~35)", type: "number", defaultValue: 7, min: 3, step: 1 },
    ],
    compute(v) {
      const yrKm = num(v.dailyKm, 40) * 365;
      const petrolYr = (yrKm / Math.max(1, num(v.mileage, 16))) * num(v.petrolPrice, 96);
      const evYr = (yrKm / Math.max(1, num(v.evEff, 7))) * num(v.evUnitCost, 7.5);
      return {
        metrics: [
          { label: "5-Year Fuel Savings with EV", value: formatInr((petrolYr - evYr) * 5), highlight: true },
          { label: "Annual Petrol Cost", value: formatInr(petrolYr) },
          { label: "Annual EV Charging Cost", value: formatInr(evYr) },
        ],
      };
    },
  },
  {
    slug: "rainwater-harvesting-potential",
    hub: "india",
    title: "Rainwater Harvesting Potential Calculator (Litres/Year)",
    description: "Estimate annual rainwater collection in litres from roof area (sq ft) and local rainfall (mm).",
    keywords: ["rainwater harvesting calculator", "roof water harvesting litres"],
    lastUpdated: UPDATED,
    fields: [
      { id: "roofSqFt", label: "Roof Catchment Area (sq ft)", type: "number", defaultValue: 1200, min: 50, step: 50 },
      { id: "rainMm", label: "Annual Rainfall (mm)", type: "number", defaultValue: 850, min: 50, step: 50 },
      { id: "eff", label: "Runoff Coefficient (Concrete = 0.85)", type: "number", defaultValue: 0.85, min: 0.3, max: 0.95, step: 0.05 },
    ],
    compute(v) {
      const sqM = num(v.roofSqFt, 1200) * 0.092903;
      const litres = sqM * num(v.rainMm, 850) * num(v.eff, 0.85);
      return {
        metrics: [
          { label: "Annual Harvestable Water", value: `${Math.round(litres).toLocaleString("en-IN")} Litres`, highlight: true },
          { label: "Tanker Equivalents (10,000 L)", value: `${(litres / 10000).toFixed(1)} tankers` },
        ],
      };
    },
  },
  {
    slug: "carpet-builtup-super-builtup",
    hub: "india",
    title: "RERA Carpet Area vs Built-Up vs Super Built-Up Area Converter",
    description: "Convert between RERA Carpet Area, Built-Up Area and Super Built-Up Area using loading factor %.",
    keywords: ["carpet area to super built up", "rera carpet area calculator", "loading factor"],
    lastUpdated: UPDATED,
    fields: [
      { id: "carpet", label: "RERA Carpet Area (sq ft)", type: "number", defaultValue: 950, min: 100, step: 25 },
      { id: "loadingPct", label: "Builder Loading Factor (%)", type: "number", defaultValue: 30, min: 0, max: 60, step: 2 },
    ],
    compute(v) {
      const c = num(v.carpet, 950), l = num(v.loadingPct, 30) / 100;
      const builtUp = c * 1.12;
      const superBuilt = c * (1 + l);
      return {
        metrics: [
          { label: "Super Built-Up Area", value: `${Math.round(superBuilt).toLocaleString("en-IN")} sq ft`, highlight: true },
          { label: "Approx. Built-Up Area (+12%)", value: `${Math.round(builtUp).toLocaleString("en-IN")} sq ft` },
          { label: "Carpet Ratio", value: `${((c / Math.max(1, superBuilt)) * 100).toFixed(1)}%` },
        ],
      };
    },
  },
  {
    slug: "society-maintenance-splitter",
    hub: "india",
    title: "Housing Society Maintenance per Sq Ft & Flat Splitter",
    description: "Split monthly RWA / housing society expenses fairly by flat area (sq ft) or equal flat share.",
    keywords: ["society maintenance calculator", "rwa maintenance per sq ft"],
    lastUpdated: UPDATED,
    fields: [
      { id: "budget", label: "Total Monthly Society Expense (₹)", type: "number", defaultValue: 180000, min: 1000, step: 5000 },
      { id: "totalSqFt", label: "Total Salable Area of All Flats (sq ft)", type: "number", defaultValue: 45000, min: 500, step: 1000 },
      { id: "mySqFt", label: "Your Flat Area (sq ft)", type: "number", defaultValue: 1250, min: 100, step: 50 },
    ],
    compute(v) {
      const rate = num(v.budget, 180000) / Math.max(1, num(v.totalSqFt, 45000));
      const myShare = rate * num(v.mySqFt, 1250);
      return {
        metrics: [
          { label: "Your Monthly Maintenance", value: formatInr(Math.round(myShare)), highlight: true },
          { label: "Rate per Sq Ft", value: `₹${rate.toFixed(2)} / sq ft` },
        ],
      };
    },
  },
  {
    slug: "dairy-milk-fat-snf-rate",
    hub: "india",
    title: "Dairy Milk Fat & SNF Payment Calculator (India)",
    description: "Calculate farmer milk payout from litres, Fat %, SNF % and total solids rate.",
    keywords: ["milk fat snf calculator", "dairy payment calculator india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "litres", label: "Milk Quantity (Litres)", type: "number", defaultValue: 25, min: 0.5, step: 1 },
      { id: "fat", label: "Fat (%)", type: "number", defaultValue: 4.5, min: 1, max: 12, step: 0.1 },
      { id: "snf", label: "SNF (%)", type: "number", defaultValue: 8.5, min: 5, max: 12, step: 0.1 },
      { id: "tsRate", label: "Total Solids Rate (₹/kg TS)", type: "number", defaultValue: 380, min: 50, step: 10 },
    ],
    compute(v) {
      const l = num(v.litres, 25), tsPct = (num(v.fat, 4.5) + num(v.snf, 8.5)) / 100;
      const ratePerL = tsPct * num(v.tsRate, 380);
      return {
        metrics: [
          { label: "Total Payout", value: formatInr(l * ratePerL, 2), highlight: true },
          { label: "Rate per Litre", value: `₹${ratePerL.toFixed(2)} / L` },
        ],
      };
    },
  },
  {
    slug: "staircase-riser-tread-calc",
    hub: "india",
    title: "Staircase Steps, Riser & Tread Dimension Calculator",
    description: "Calculate exact number of steps, riser height and horizontal run for Indian residential stairs.",
    keywords: ["staircase calculator", "riser tread calculator india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "floorHeightIn", label: "Floor-to-Floor Height (Inches, 10 ft = 120)", type: "number", defaultValue: 126, min: 36, step: 2 },
      { id: "targetRiser", label: "Target Riser Height (Inches, ideal 6.5–7.5)", type: "number", defaultValue: 7, min: 5, max: 9, step: 0.25 },
      { id: "treadIn", label: "Tread Depth (Inches, ideal 10–11)", type: "number", defaultValue: 10, min: 8, max: 14, step: 0.5 },
    ],
    compute(v) {
      const h = num(v.floorHeightIn, 126), steps = Math.max(2, Math.round(h / Math.max(4, num(v.targetRiser, 7))));
      const actualRiser = h / steps;
      const totalRunFt = ((steps - 1) * num(v.treadIn, 10)) / 12;
      return {
        metrics: [
          { label: "Number of Risers (Steps)", value: `${steps} steps`, highlight: true },
          { label: "Exact Riser Height", value: `${actualRiser.toFixed(2)} inches` },
          { label: "Horizontal Run Needed", value: `${totalRunFt.toFixed(2)} ft` },
        ],
      };
    },
  },
  {
    slug: "submersible-borewell-pump-hp",
    hub: "india",
    title: "Borewell / Water Pump Horsepower (HP) Estimator",
    description: "Estimate required water pump HP from total head (depth + overhead height) and flow LPM.",
    keywords: ["submersible pump hp calculator", "water pump sizing india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "headFt", label: "Total Lifting Head (Feet)", type: "number", defaultValue: 180, min: 10, step: 10 },
      { id: "lpm", label: "Desired Flow (Litres/min)", type: "number", defaultValue: 60, min: 10, step: 5 },
    ],
    compute(v) {
      const headM = num(v.headFt, 180) * 0.3048, flowM3s = num(v.lpm, 60) / 60000;
      const watts = (1000 * 9.81 * headM * flowM3s) / 0.55;
      const hp = watts / 745.7;
      const rec = hp <= 0.5 ? 0.5 : hp <= 1 ? 1 : hp <= 1.5 ? 1.5 : Math.ceil(hp * 2) / 2;
      return {
        metrics: [
          { label: "Recommended Pump Rating", value: `${rec} HP`, highlight: true },
          { label: "Calculated Shaft Power", value: `${hp.toFixed(2)} HP (${Math.round(watts)} W)` },
        ],
      };
    },
  },
  {
    slug: "indian-gold-purity-wastage-calc",
    hub: "india",
    title: "Gold 24K / 22K / 18K / 14K Purity & Melting Weight Converter",
    description: "Convert fine gold content across 24K (999), 22K (916), 18K (750) and 14K (585) jewellery.",
    keywords: ["24k to 22k gold weight", "916 gold purity calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "grams", label: "Jewellery Weight (grams)", type: "number", defaultValue: 10, min: 0.1, step: 0.5 },
      {
        id: "karat",
        label: "Gold Karat Purity",
        type: "select",
        defaultValue: "22",
        options: [
          { label: "24K (99.9% Pure)", value: "24" },
          { label: "22K (91.6% / 916)", value: "22" },
          { label: "18K (75.0% / 750)", value: "18" },
          { label: "14K (58.5% / 585)", value: "14" },
        ],
      },
    ],
    compute(v) {
      const g = num(v.grams, 10), k = num(v.karat, 22);
      const fine = g * (k / 24);
      return {
        metrics: [
          { label: "Pure 24K Gold Content", value: `${fine.toFixed(3)} g`, highlight: true },
          { label: "Equivalent 22K Weight", value: `${((fine * 24) / 22).toFixed(3)} g` },
          { label: "Alloy / Other Metal", value: `${(g - fine).toFixed(3)} g` },
        ],
      };
    },
  },
  {
    slug: "wedding-catering-plate-budget",
    hub: "india",
    title: "Indian Wedding Catering, Tent & Guest Budget Calculator",
    description: "Estimate per-event Indian wedding catering cost, venue/decor allocation and total guest budget.",
    keywords: ["wedding budget calculator india", "catering plate calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "guests", label: "Expected Guests", type: "number", defaultValue: 350, min: 20, step: 25 },
      { id: "plate", label: "Catering Cost per Plate (₹)", type: "number", defaultValue: 1200, min: 200, step: 100 },
      { id: "decor", label: "Venue + Decor + Photography (₹)", type: "number", defaultValue: 450000, min: 0, step: 25000 },
    ],
    compute(v) {
      const cat = num(v.guests, 350) * num(v.plate, 1200), total = cat + num(v.decor, 450000);
      return {
        metrics: [
          { label: "Total Event Budget", value: formatInr(total), highlight: true },
          { label: "Catering Total", value: formatInr(cat) },
          { label: "Cost per Guest (All-In)", value: formatInr(Math.round(total / Math.max(1, num(v.guests, 350)))) },
        ],
      };
    },
  },
  {
    slug: "household-milk-newspaper-bill",
    hub: "india",
    title: "Monthly Milk, Tiffin & Newspaper Vendor Bill Calculator",
    description: "Tally monthly household vendor bills accounting for skipped days and extra deliveries.",
    keywords: ["milk bill calculator", "tiffin monthly bill calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "dailyRate", label: "Daily Rate (₹, e.g. Milk/Tiffin)", type: "number", defaultValue: 68, min: 1, step: 2 },
      { id: "daysInMonth", label: "Days in Month", type: "number", defaultValue: 30, min: 28, max: 31, step: 1 },
      { id: "skipped", label: "Skipped / Absent Days", type: "number", defaultValue: 3, min: 0, max: 31, step: 1 },
      { id: "extra", label: "Extra Units / Add-Ons (₹)", type: "number", defaultValue: 120, min: 0, step: 20 },
    ],
    compute(v) {
      const activeDays = Math.max(0, num(v.daysInMonth, 30) - num(v.skipped, 3));
      const total = activeDays * num(v.dailyRate, 68) + num(v.extra, 120);
      return {
        metrics: [
          { label: "Net Monthly Bill", value: formatInr(total), highlight: true },
          { label: "Delivered Days", value: `${activeDays} days` },
        ],
      };
    },
  },
];

export const lifestyleExtraPack: CalcToolDef[] = [
  {
    slug: "ideal-body-weight-ibw",
    hub: "lifestyle",
    title: "Ideal Body Weight (IBW) Calculator (Devine Formula)",
    description: "Estimate healthy target body weight range from height (cm) and sex.",
    keywords: ["ideal body weight calculator", "healthy weight for height"],
    lastUpdated: UPDATED,
    disclaimer: "General wellness reference only — body frame and muscle mass vary.",
    fields: [
      { id: "cm", label: "Height (cm)", type: "number", defaultValue: 170, min: 120, max: 230, step: 1 },
      { id: "sex", label: "Sex", type: "select", defaultValue: "male", options: [{ label: "Male", value: "male" }, { label: "Female", value: "female" }] },
    ],
    compute(v) {
      const inches = num(v.cm, 170) / 2.54;
      const base = String(v.sex) === "female" ? 45.5 : 50;
      const ibw = base + 2.3 * Math.max(0, inches - 60);
      return {
        metrics: [
          { label: "Ideal Body Weight (Devine)", value: `${ibw.toFixed(1)} kg`, highlight: true },
          { label: "Healthy BMI Weight Band (18.5–24.9)", value: `${(18.5 * (num(v.cm, 170) / 100) ** 2).toFixed(1)} – ${(24.9 * (num(v.cm, 170) / 100) ** 2).toFixed(1)} kg` },
        ],
      };
    },
  },
  {
    slug: "waist-to-height-hip-ratio",
    hub: "lifestyle",
    title: "Waist-to-Height & Waist-to-Hip Ratio Health Check",
    description: "Evaluate central obesity risk using Waist-to-Height (WHtR) and Waist-to-Hip (WHR) ratios.",
    keywords: ["waist to height ratio", "waist to hip ratio calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "waist", label: "Waist Circumference (cm)", type: "number", defaultValue: 84, min: 40, max: 200, step: 1 },
      { id: "hip", label: "Hip Circumference (cm)", type: "number", defaultValue: 96, min: 50, max: 200, step: 1 },
      { id: "height", label: "Height (cm)", type: "number", defaultValue: 170, min: 100, max: 230, step: 1 },
    ],
    compute(v) {
      const whtr = num(v.waist, 84) / Math.max(1, num(v.height, 170));
      const whr = num(v.waist, 84) / Math.max(1, num(v.hip, 96));
      return {
        metrics: [
          { label: "Waist-to-Height Ratio", value: whtr.toFixed(2), highlight: true },
          { label: "Waist-to-Hip Ratio", value: whr.toFixed(2) },
          { label: "WHtR Guidance", value: whtr < 0.5 ? "Healthy (< 0.50)" : "Elevated (≥ 0.50)" },
        ],
      };
    },
  },
  {
    slug: "body-fat-navy-calculator",
    hub: "lifestyle",
    title: "Body Fat Percentage Calculator (US Navy Method)",
    description: "Estimate body fat % and lean body mass from waist, neck and height measurements.",
    keywords: ["body fat calculator", "navy body fat formula"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cm", label: "Height (cm)", type: "number", defaultValue: 172, min: 120, max: 230, step: 1 },
      { id: "neck", label: "Neck (cm)", type: "number", defaultValue: 38, min: 20, max: 65, step: 0.5 },
      { id: "waist", label: "Waist (cm)", type: "number", defaultValue: 86, min: 45, max: 180, step: 0.5 },
      { id: "weight", label: "Body Weight (kg)", type: "number", defaultValue: 72, min: 25, max: 250, step: 0.5 },
    ],
    compute(v) {
      const h = num(v.cm, 172), n = num(v.neck, 38), w = num(v.waist, 86), wt = num(v.weight, 72);
      if (w <= n) return { metrics: [], error: "Waist must be larger than neck circumference." };
      const bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
      const clamped = Math.max(3, Math.min(60, bf));
      return {
        metrics: [
          { label: "Estimated Body Fat %", value: `${clamped.toFixed(1)}%`, highlight: true },
          { label: "Lean Body Mass", value: `${(wt * (1 - clamped / 100)).toFixed(1)} kg` },
          { label: "Fat Mass", value: `${(wt * (clamped / 100)).toFixed(1)} kg` },
        ],
      };
    },
  },
  {
    slug: "target-heart-rate-zones",
    hub: "lifestyle",
    title: "Target Heart Rate Training Zones (Karvonen Formula)",
    description: "Calculate Fat Burn, Aerobic and Peak cardio heart rate zones from age and resting HR.",
    keywords: ["target heart rate calculator", "karvonen heart rate zones"],
    lastUpdated: UPDATED,
    fields: [
      { id: "age", label: "Age (Years)", type: "number", defaultValue: 28, min: 10, max: 95, step: 1 },
      { id: "rhr", label: "Resting Heart Rate (bpm)", type: "number", defaultValue: 68, min: 35, max: 120, step: 1 },
    ],
    compute(v) {
      const maxHr = 220 - num(v.age, 28), rhr = num(v.rhr, 68), hrr = Math.max(20, maxHr - rhr);
      const zone = (p: number) => Math.round(rhr + hrr * p);
      return {
        metrics: [
          { label: "Zone 2 Fat-Burn (60–70%)", value: `${zone(0.6)} – ${zone(0.7)} bpm`, highlight: true },
          { label: "Zone 3 Aerobic (70–80%)", value: `${zone(0.7)} – ${zone(0.8)} bpm` },
          { label: "Max Heart Rate (Est.)", value: `${maxHr} bpm` },
        ],
      };
    },
  },
  {
    slug: "daily-protein-macro-split",
    hub: "lifestyle",
    title: "Daily Protein, Carbs & Fat Macro Calculator",
    description: "Calculate daily grams of protein, carbs and healthy fats from calorie target and goal.",
    keywords: ["macro calculator", "daily protein calculator india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cals", label: "Daily Calorie Target (kcal)", type: "number", defaultValue: 2000, min: 800, max: 6000, step: 50 },
      { id: "weight", label: "Body Weight (kg)", type: "number", defaultValue: 70, min: 30, max: 200, step: 1 },
      {
        id: "goal",
        label: "Fitness Goal",
        type: "select",
        defaultValue: "balanced",
        options: [
          { label: "Balanced Maintenance", value: "balanced" },
          { label: "Fat Loss (Higher Protein)", value: "cut" },
          { label: "Muscle Gain", value: "bulk" },
        ],
      },
    ],
    compute(v) {
      const cals = num(v.cals, 2000), wt = num(v.weight, 70), g = String(v.goal);
      const protG = Math.round(wt * (g === "cut" ? 1.8 : g === "bulk" ? 1.6 : 1.2));
      const fatG = Math.round((cals * 0.25) / 9);
      const carbG = Math.max(0, Math.round((cals - protG * 4 - fatG * 9) / 4));
      return {
        metrics: [
          { label: "Daily Protein", value: `${protG} g/day`, highlight: true },
          { label: "Daily Carbs", value: `${carbG} g/day` },
          { label: "Daily Fats", value: `${fatG} g/day` },
        ],
      };
    },
  },
  {
    slug: "sleep-cycle-wake-up-planner",
    hub: "lifestyle",
    title: "Sleep Cycle Bedtime & Wake-Up Calculator (90-Min Cycles)",
    description: "Find ideal wake-up or bedtime windows aligned with 90-minute REM sleep cycles.",
    keywords: ["sleep cycle calculator", "bedtime calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "bedHour", label: "Bedtime Hour (0–23, e.g. 23 = 11 PM)", type: "number", defaultValue: 23, min: 0, max: 23, step: 1 },
      { id: "bedMin", label: "Bedtime Minute (0–59)", type: "number", defaultValue: 0, min: 0, max: 59, step: 5 },
    ],
    compute(v) {
      const startMin = num(v.bedHour, 23) * 60 + num(v.bedMin, 0) + 15; // 15m fall-asleep buffer
      const fmt = (m: number) => {
        const mod = ((Math.round(m) % 1440) + 1440) % 1440;
        return `${String(Math.floor(mod / 60)).padStart(2, "0")}:${String(mod % 60).padStart(2, "0")}`;
      };
      return {
        metrics: [
          { label: "5 Cycles (7.5 hrs Sleep)", value: fmt(startMin + 450), highlight: true },
          { label: "6 Cycles (9.0 hrs Sleep)", value: fmt(startMin + 540) },
          { label: "4 Cycles (6.0 hrs Min)", value: fmt(startMin + 360) },
        ],
      };
    },
  },
  {
    slug: "hba1c-to-avg-glucose-eag",
    hub: "lifestyle",
    title: "HbA1c to Estimated Average Blood Glucose (eAG) Converter",
    description: "Convert lab HbA1c (%) into Estimated Average Glucose in mg/dL and mmol/L.",
    keywords: ["hba1c to glucose calculator", "eag calculator"],
    lastUpdated: UPDATED,
    disclaimer: "Educational conversion only (ADAG formula: eAG = 28.7 × HbA1c − 46.7). Consult your physician for diagnosis.",
    fields: [{ id: "a1c", label: "HbA1c (%)", type: "number", defaultValue: 6.2, min: 3.5, max: 18, step: 0.1 }],
    compute(v) {
      const a1c = num(v.a1c, 6.2), mg = 28.7 * a1c - 46.7;
      return {
        metrics: [
          { label: "Estimated Avg Glucose (mg/dL)", value: `${Math.round(mg)} mg/dL`, highlight: true },
          { label: "In mmol/L", value: `${(mg / 18.0182).toFixed(1)} mmol/L` },
        ],
      };
    },
  },
  {
    slug: "reading-book-finish-pace",
    hub: "lifestyle",
    title: "Book Reading Time & Daily Pages Finish Calculator",
    description: "Calculate how many days it takes to finish a book from total pages and daily reading minutes.",
    keywords: ["book reading time calculator", "pages per day calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "pages", label: "Total Pages in Book", type: "number", defaultValue: 320, min: 10, step: 10 },
      { id: "minsDay", label: "Daily Reading Time (Minutes)", type: "number", defaultValue: 30, min: 5, step: 5 },
      { id: "minPerPage", label: "Minutes per Page", type: "number", defaultValue: 1.5, min: 0.3, step: 0.1 },
    ],
    compute(v) {
      const pagesDay = num(v.minsDay, 30) / Math.max(0.2, num(v.minPerPage, 1.5));
      const days = Math.ceil(num(v.pages, 320) / Math.max(0.5, pagesDay));
      return {
        metrics: [
          { label: "Days to Finish Book", value: `${days} days`, highlight: true },
          { label: "Pages Read per Day", value: `~${pagesDay.toFixed(1)} pages` },
        ],
      };
    },
  },
  {
    slug: "work-hours-overtime-pay-calc",
    hub: "lifestyle",
    title: "Work Hours & Overtime Pay Calculator",
    description: "Calculate regular pay, 1.5x/2x overtime pay and total shift earnings.",
    keywords: ["overtime pay calculator", "work hours pay calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "hourly", label: "Hourly Rate (₹)", type: "number", defaultValue: 250, min: 10, step: 25 },
      { id: "regHrs", label: "Regular Hours Worked", type: "number", defaultValue: 40, min: 0, step: 1 },
      { id: "otHrs", label: "Overtime Hours", type: "number", defaultValue: 8, min: 0, step: 0.5 },
      { id: "otMult", label: "Overtime Multiplier (India Factory Act = 2x)", type: "number", defaultValue: 2, min: 1, max: 3, step: 0.25 },
    ],
    compute(v) {
      const hr = num(v.hourly, 250), reg = num(v.regHrs, 40) * hr, ot = num(v.otHrs, 8) * hr * num(v.otMult, 2);
      return {
        metrics: [
          { label: "Total Pay", value: formatInr(reg + ot), highlight: true },
          { label: "Overtime Pay", value: formatInr(ot) },
          { label: "Regular Pay", value: formatInr(reg) },
        ],
      };
    },
  },
  {
    slug: "cooking-recipe-servings-scaler",
    hub: "lifestyle",
    title: "Recipe Servings & Ingredient Multiplier Calculator",
    description: "Scale any recipe ingredient quantity cleanly from original servings to target guests.",
    keywords: ["recipe scaler calculator", "ingredient multiplier"],
    lastUpdated: UPDATED,
    fields: [
      { id: "origServ", label: "Original Recipe Servings", type: "number", defaultValue: 4, min: 1, step: 1 },
      { id: "targetServ", label: "Target Servings", type: "number", defaultValue: 15, min: 1, step: 1 },
      { id: "ingQty", label: "Sample Ingredient Amount (g / mL)", type: "number", defaultValue: 250, min: 1, step: 10 },
    ],
    compute(v) {
      const factor = num(v.targetServ, 15) / Math.max(1, num(v.origServ, 4));
      return {
        metrics: [
          { label: "Scaled Ingredient Amount", value: `${(num(v.ingQty, 250) * factor).toFixed(1)}`, highlight: true },
          { label: "Recipe Scale Factor", value: `${factor.toFixed(2)}×` },
        ],
      };
    },
  },
];

export const educationExtraPack: CalcToolDef[] = [
  {
    slug: "exam-negative-marking-score",
    hub: "education",
    title: "Competitive Exam Negative Marking Score Calculator",
    description: "Calculate net exam score for UPSC, SSC, JEE, NEET or Banking with +ve and -ve marking rules.",
    keywords: ["negative marking calculator", "ssc score calculator", "upsc marks calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "correct", label: "Correct Answers", type: "number", defaultValue: 68, min: 0, step: 1 },
      { id: "wrong", label: "Wrong Answers", type: "number", defaultValue: 16, min: 0, step: 1 },
      { id: "posMark", label: "Marks per Correct Answer", type: "number", defaultValue: 2, min: 0.5, step: 0.5 },
      { id: "negMark", label: "Negative Deduction per Wrong", type: "number", defaultValue: 0.5, min: 0, step: 0.25 },
    ],
    compute(v) {
      const c = num(v.correct, 68), w = num(v.wrong, 16), pos = num(v.posMark, 2), neg = num(v.negMark, 0.5);
      const net = c * pos - w * neg;
      const acc = c + w > 0 ? (c / (c + w)) * 100 : 0;
      return {
        metrics: [
          { label: "Net Exam Score", value: net.toFixed(2), highlight: true },
          { label: "Accuracy %", value: `${acc.toFixed(1)}%` },
          { label: "Marks Lost to Negative", value: `-${(w * neg).toFixed(2)}` },
        ],
      };
    },
  },
  {
    slug: "gpa-4-to-10-cgpa-converter",
    hub: "education",
    title: "4.0 US GPA ↔ 10.0 Indian CGPA Scale Converter",
    description: "Convert 10-point Indian university CGPA to approximate 4.0 US GPA scale and vice versa.",
    keywords: ["cgpa to 4.0 gpa converter", "indian cgpa to us gpa"],
    lastUpdated: UPDATED,
    disclaimer: "Indicative proportional conversion (WES/university evaluations vary by institution grading scale).",
    fields: [
      { id: "cgpa10", label: "Indian CGPA (out of 10)", type: "number", defaultValue: 8.2, min: 0, max: 10, step: 0.1 },
    ],
    compute(v) {
      const c = Math.min(10, Math.max(0, num(v.cgpa10, 8.2)));
      return {
        metrics: [
          { label: "Approx. 4.0 GPA Scale", value: `${((c / 10) * 4).toFixed(2)} / 4.0`, highlight: true },
          { label: "Approx. Percentage (×9.5)", value: `${Math.min(100, c * 9.5).toFixed(1)}%` },
        ],
      };
    },
  },
  {
    slug: "thesis-assignment-word-pace",
    hub: "education",
    title: "Thesis & Assignment Daily Word Goal Calculator",
    description: "Break down a dissertation, essay or project report into manageable daily word targets.",
    keywords: ["word goal calculator", "thesis writing planner"],
    lastUpdated: UPDATED,
    fields: [
      { id: "targetWords", label: "Target Total Words", type: "number", defaultValue: 10000, min: 100, step: 500 },
      { id: "written", label: "Words Already Written", type: "number", defaultValue: 2200, min: 0, step: 100 },
      { id: "daysLeft", label: "Days Until Deadline", type: "number", defaultValue: 14, min: 1, step: 1 },
    ],
    compute(v) {
      const rem = Math.max(0, num(v.targetWords, 10000) - num(v.written, 2200));
      const daily = Math.ceil(rem / Math.max(1, num(v.daysLeft, 14)));
      return {
        metrics: [
          { label: "Words Needed per Day", value: `${daily.toLocaleString("en-IN")} words/day`, highlight: true },
          { label: "Remaining Words", value: rem.toLocaleString("en-IN") },
        ],
      };
    },
  },
  {
    slug: "typing-net-wpm-accuracy",
    hub: "education",
    title: "Typing Net WPM, Gross WPM & Accuracy Calculator",
    description: "Calculate SSC/Court typing test Net WPM and error penalty from total keystrokes and errors.",
    keywords: ["net wpm calculator", "ssc typing speed calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "chars", label: "Total Characters Typed (incl. spaces)", type: "number", defaultValue: 1850, min: 1, step: 50 },
      { id: "errors", label: "Unfixed Mistakes / Errors", type: "number", defaultValue: 6, min: 0, step: 1 },
      { id: "minutes", label: "Test Duration (Minutes)", type: "number", defaultValue: 10, min: 1, step: 1 },
    ],
    compute(v) {
      const mins = Math.max(0.5, num(v.minutes, 10)), gross = num(v.chars, 1850) / 5 / mins;
      const net = Math.max(0, gross - num(v.errors, 6) / mins);
      const acc = Math.max(0, ((num(v.chars, 1850) - num(v.errors, 6) * 5) / Math.max(1, num(v.chars, 1850))) * 100);
      return {
        metrics: [
          { label: "Net Typing Speed", value: `${net.toFixed(1)} WPM`, highlight: true },
          { label: "Gross Speed / Accuracy", value: `${gross.toFixed(1)} WPM · ${acc.toFixed(1)}%` },
        ],
      };
    },
  },
];
