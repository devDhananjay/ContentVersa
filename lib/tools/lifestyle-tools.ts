import type { CalcToolDef, VerseToolMeta } from "./verse-types";
import { unitMathPackLifestyle } from "./packs/unit-math-tools";
import { lifestyleExtraPack } from "./packs/india-daily-health-tools";
import { specializedLifestyleTools } from "./packs/specialized-indian-tools";
import { matrixLifestylePack } from "./packs/converter-calculator-matrix";
import { exp500Lifestyle } from "./packs/expansion-500-pack";
import { topNotchLifestyleTools } from "./packs/top-notch-missing-tools";
import { global500LifestyleCalc, global500LifestyleInteractive } from "./packs/global500";
import { global1000LifestyleCalc } from "./packs/global1000/lifestyle";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";

export const LIFESTYLE_TOOLS_PATH = "/tools/lifestyle";
const UPDATED = "2026-12-10";
const HEALTH_DISCLAIMER = "This calculator provides educational wellness estimates only and is not medical advice, diagnosis or treatment.";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const lifestyleCalcTools: CalcToolDef[] = [
  {
    slug: "bmi-bmr-calories",
    hub: "lifestyle",
    title: "BMI, BMR, Calorie & Water Intake Estimator",
    description: "Estimate Body Mass Index (BMI), Basal Metabolic Rate (Mifflin-St Jeor), daily calorie needs and hydration targets.",
    keywords: ["BMI calculator", "BMR calculator", "calorie requirement", "water intake estimator"],
    ymylKind: "health",
    lastUpdated: UPDATED,
    disclaimer: HEALTH_DISCLAIMER,
    fields: [
      { id: "sex", label: "Sex", type: "select", defaultValue: "male", options: [{ label: "Male", value: "male" }, { label: "Female", value: "female" }] },
      { id: "age", label: "Age (Years)", type: "number", defaultValue: 28, min: 10, max: 100, step: 1 },
      { id: "weight", label: "Weight (kg)", type: "number", defaultValue: 70, min: 20, max: 250, step: 0.5 },
      { id: "height", label: "Height (cm)", type: "number", defaultValue: 172, min: 90, max: 230, step: 1 },
      {
        id: "activity",
        label: "Activity Level",
        type: "select",
        defaultValue: "1.375",
        options: [
          { label: "Sedentary (desk job)", value: "1.2" },
          { label: "Lightly active (1–3 days/wk)", value: "1.375" },
          { label: "Moderately active (3–5 days/wk)", value: "1.55" },
          { label: "Very active (6–7 days/wk)", value: "1.725" },
        ],
      },
    ],
    compute(v) {
      const w = num(v.weight);
      const h = num(v.height);
      const age = num(v.age);
      const hm = h / 100;
      const bmi = hm > 0 ? w / (hm * hm) : 0;
      const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Standard range" : bmi < 30 ? "Overweight" : "Obese range";
      const bmr = 10 * w + 6.25 * h - 5 * age + (v.sex === "male" ? 5 : -161);
      const tdee = bmr * num(v.activity, 1.375);
      const waterL = w * 0.035;
      return {
        metrics: [
          { label: "BMI (Educational)", value: `${bmi.toFixed(1)} (${cat})`, highlight: true },
          { label: "BMR / Daily Maintenance Calories", value: `${Math.round(bmr)} / ${Math.round(tdee)} kcal` },
          { label: "Suggested Hydration Guide", value: `${waterL.toFixed(1)} L / day` },
        ],
        note: "BMI does not distinguish between muscle mass and body fat, and South Asian thresholds may differ. Consult a clinician for personal advice.",
      };
    },
  },
  {
    slug: "walking-steps-pace",
    hub: "lifestyle",
    title: "Walking Distance, Steps to Km, Pace & Sleep Cycle Calculator",
    description: "Convert daily steps into kilometers and walking time, compute running pace per km and plan 90-minute sleep cycles.",
    keywords: ["steps to km", "walking distance calculator", "pace calculator", "sleep duration calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "steps", label: "Daily Steps", type: "number", defaultValue: 8000, min: 0, step: 500 },
      { id: "strideCm", label: "Average Stride Length (cm)", type: "number", defaultValue: 74, min: 40, max: 120, step: 1 },
      { id: "runKm", label: "Run / Walk Distance (km)", type: "number", defaultValue: 5, min: 0.1, step: 0.5 },
      { id: "runMinutes", label: "Duration (Minutes)", type: "number", defaultValue: 32, min: 1, step: 1 },
      { id: "sleepHours", label: "Planned Sleep Hours", type: "number", defaultValue: 7.5, min: 3, max: 12, step: 0.5 },
    ],
    compute(v) {
      const distKm = (num(v.steps) * num(v.strideCm)) / 100_000;
      const paceMin = num(v.runMinutes) / Math.max(0.1, num(v.runKm));
      const pM = Math.floor(paceMin);
      const pS = Math.round((paceMin - pM) * 60);
      const cycles = (num(v.sleepHours) / 1.5).toFixed(1);
      return {
        metrics: [
          { label: "Walking Distance from Steps", value: `${distKm.toFixed(2)} km`, highlight: true },
          { label: "Running / Walking Pace", value: `${pM}:${String(pS).padStart(2, "0")} min/km` },
          { label: "90-Minute Sleep Cycles", value: `${cycles} cycles` },
        ],
      };
    },
  },
  {
    slug: "unit-measurement-converter",
    hub: "lifestyle",
    title: "Universal Unit & Cooking Measurement Converter",
    description: "Convert Temperature, Length, Weight, Area, Volume, Speed and Cooking Cups/Tablespoons/Millilitres.",
    keywords: ["unit converter", "cooking converter", "temperature converter", "speed volume area converter"],
    lastUpdated: UPDATED,
    fields: [
      {
        id: "category",
        label: "Measurement Category",
        type: "select",
        defaultValue: "cooking",
        options: [
          { label: "Cooking (Metric Cup 250 ml / Tbsp 15 ml / Tsp 5 ml)", value: "cooking" },
          { label: "Temperature (°C / °F / K)", value: "temp" },
          { label: "Speed (km/h / mph / m/s)", value: "speed" },
          { label: "Volume (Litre / ml / Gallon / Fl oz)", value: "volume" },
          { label: "Weight (kg / g / lb / oz)", value: "weight" },
          { label: "Length (m / km / mile / ft / inch)", value: "length" },
          { label: "Area (sq m / sq ft / acre / hectare)", value: "area" },
        ],
      },
      { id: "value", label: "Value to Convert", type: "number", defaultValue: 2, step: 0.1 },
    ],
    compute(v) {
      const val = num(v.value);
      const c = String(v.category);
      if (c === "cooking") {
        return {
          metrics: [
            { label: `${val} Metric Cup(s) (250 ml)`, value: `${(val * 250).toFixed(0)} ml · ${(val * 16.67).toFixed(1)} tbsp`, highlight: true },
            { label: `${val} Tablespoon(s)`, value: `${(val * 15).toFixed(1)} ml · ${(val * 3).toFixed(1)} tsp` },
            { label: `${val} ml`, value: `${(val / 250).toFixed(3)} cups · ${(val / 15).toFixed(2)} tbsp` },
          ],
        };
      }
      if (c === "temp") {
        return {
          metrics: [
            { label: `${val} °C`, value: `${((val * 9) / 5 + 32).toFixed(2)} °F · ${(val + 273.15).toFixed(2)} K`, highlight: true },
            { label: `${val} °F`, value: `${(((val - 32) * 5) / 9).toFixed(2)} °C` },
          ],
        };
      }
      if (c === "speed") {
        return {
          metrics: [
            { label: `${val} km/h`, value: `${(val * 0.621371).toFixed(2)} mph · ${(val / 3.6).toFixed(2)} m/s`, highlight: true },
            { label: `${val} mph`, value: `${(val * 1.60934).toFixed(2)} km/h` },
          ],
        };
      }
      if (c === "volume") {
        return {
          metrics: [
            { label: `${val} Litre(s)`, value: `${(val * 1000).toFixed(0)} ml · ${(val * 0.264172).toFixed(3)} US gal`, highlight: true },
            { label: `${val} US Gallon(s)`, value: `${(val * 3.78541).toFixed(3)} L` },
          ],
        };
      }
      if (c === "weight") {
        return {
          metrics: [
            { label: `${val} kg`, value: `${(val * 1000).toFixed(0)} g · ${(val * 2.20462).toFixed(3)} lb`, highlight: true },
            { label: `${val} lb`, value: `${(val * 0.453592).toFixed(3)} kg · ${(val * 16).toFixed(1)} oz` },
          ],
        };
      }
      if (c === "area") {
        return {
          metrics: [
            { label: `${val} sq m`, value: `${(val * 10.7639).toFixed(2)} sq ft`, highlight: true },
            { label: `${val} acre`, value: `${(val * 43560).toLocaleString("en-IN")} sq ft · ${(val * 0.404686).toFixed(4)} ha` },
          ],
        };
      }
      return {
        metrics: [
          { label: `${val} km`, value: `${(val * 1000).toFixed(0)} m · ${(val * 0.621371).toFixed(3)} miles`, highlight: true },
          { label: `${val} ft`, value: `${(val * 12).toFixed(1)} in · ${(val * 0.3048).toFixed(3)} m` },
        ],
      };
    },
  },
  {
    slug: "percentage-tip-bill-split",
    hub: "lifestyle",
    title: "Percentage, Discount, Tip & Bill Split Calculator",
    description: "Split restaurant bills with optional tip/service charge, calculate percentage of a number or discount savings.",
    keywords: ["bill split calculator", "tip calculator", "percentage calculator", "discount calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "bill", label: "Base Bill / Original Price (₹)", type: "number", defaultValue: 2400, min: 0, step: 50 },
      { id: "discountPct", label: "Discount (%)", type: "number", defaultValue: 0, min: 0, max: 100, step: 5 },
      { id: "tipPct", label: "Tip / Service Charge (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 2 },
      { id: "people", label: "Split Between People", type: "number", defaultValue: 4, min: 1, max: 100, step: 1 },
    ],
    compute(v) {
      const b = num(v.bill);
      const afterDisc = b * (1 - num(v.discountPct) / 100);
      const tip = (afterDisc * num(v.tipPct)) / 100;
      const total = afterDisc + tip;
      const perPerson = total / Math.max(1, num(v.people));
      return {
        metrics: [
          { label: "Per Person Share", value: `₹${perPerson.toFixed(2)}`, highlight: true },
          { label: "Final Payable Total", value: `₹${total.toFixed(2)}` },
          { label: "Discount Saved / Tip Added", value: `₹${(b - afterDisc).toFixed(2)} / ₹${tip.toFixed(2)}` },
        ],
      };
    },
  },
  {
    slug: "appliance-power-cost",
    hub: "lifestyle",
    title: "Appliance Wattage, Time Duration & Running Cost Calculator",
    description: "Estimate electricity kWh and monthly ₹ cost for AC, geyser, fridge or PC based on wattage and daily runtime hours.",
    keywords: ["appliance running cost calculator", "electricity consumption calculator", "wattage kWh"],
    lastUpdated: UPDATED,
    fields: [
      { id: "watts", label: "Appliance Power Rating (Watts)", type: "number", defaultValue: 1500, min: 1, step: 50 },
      { id: "hoursDay", label: "Daily Usage (Hours)", type: "number", defaultValue: 6, min: 0.1, max: 24, step: 0.5 },
      { id: "days", label: "Days per Month", type: "number", defaultValue: 30, min: 1, max: 31, step: 1 },
      { id: "rate", label: "Tariff Rate (₹ per kWh unit)", type: "number", defaultValue: 7, min: 0.5, step: 0.5 },
    ],
    compute(v) {
      const kwh = (num(v.watts) * num(v.hoursDay) * num(v.days)) / 1000;
      const cost = kwh * num(v.rate);
      return {
        metrics: [
          { label: "Estimated Monthly Cost", value: `₹${cost.toFixed(2)}`, highlight: true },
          { label: "Monthly Energy Consumed", value: `${kwh.toFixed(2)} kWh (units)` },
          { label: "Daily Cost", value: `₹${(cost / Math.max(1, num(v.days))).toFixed(2)}` },
        ],
      };
    },
  },
  {
    slug: "rent-split-calculator",
    hub: "lifestyle",
    title: "Flatmate Rent, Utilities & Deposit Split Calculator",
    description: "Split monthly flat rent, electricity, Wi-Fi, maid charges and security deposit fairly among flatmates.",
    keywords: ["rent split calculator", "roommate expense split", "flatmate rent calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "rent", label: "Monthly Flat Rent (₹)", type: "number", defaultValue: 28000, min: 0, step: 500 },
      { id: "utilities", label: "Electricity + Wi-Fi + Maintenance (₹)", type: "number", defaultValue: 4500, min: 0, step: 250 },
      { id: "maid", label: "Cook / Maid / Groceries Shared (₹)", type: "number", defaultValue: 3500, min: 0, step: 250 },
      { id: "flatmates", label: "Number of Flatmates", type: "number", defaultValue: 3, min: 1, max: 20, step: 1 },
    ],
    compute(v) {
      const total = num(v.rent) + num(v.utilities) + num(v.maid);
      const count = Math.max(1, num(v.flatmates, 1));
      const each = total / count;
      return {
        metrics: [
          { label: "Monthly Share per Person", value: `₹${Math.round(each).toLocaleString("en-IN")}`, highlight: true },
          { label: "Total Monthly Flat Cost", value: `₹${Math.round(total).toLocaleString("en-IN")}` },
          { label: "Base Rent Only per Person", value: `₹${Math.round(num(v.rent) / count).toLocaleString("en-IN")}` },
        ],
      };
    },
  },
  {
    slug: "random-picker-generator",
    hub: "lifestyle",
    title: "Random Number Generator & Name Picker",
    description: "Pick unbiased random integers within any range or draw a random winner from a list of names.",
    keywords: ["random number generator", "random name picker", "lucky draw picker"],
    lastUpdated: UPDATED,
    fields: [
      { id: "minVal", label: "Minimum Number", type: "number", defaultValue: 1, step: 1 },
      { id: "maxVal", label: "Maximum Number", type: "number", defaultValue: 100, step: 1 },
      { id: "names", label: "Optional Names (comma-separated)", type: "text", defaultValue: "Aarav, Diya, Kabir, Meera, Rohan" },
    ],
    compute(v) {
      const minV = Math.ceil(num(v.minVal, 1));
      const maxV = Math.floor(num(v.maxVal, 100));
      if (maxV < minV) return { metrics: [], error: "Maximum must be greater than or equal to minimum." };
      const randNum = Math.floor(Math.random() * (maxV - minV + 1)) + minV;
      const list = String(v.names ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const pickedName = list.length ? list[Math.floor(Math.random() * list.length)] : "—";
      return {
        metrics: [
          { label: "Random Number", value: String(randNum), highlight: true },
          { label: "Picked Name (from list)", value: pickedName, highlight: true },
        ],
      };
    },
  },
  {
    slug: "cricket-nrr-calculator",
    hub: "lifestyle",
    title: "Cricket Net Run Rate (NRR) Calculator",
    description: "Calculate tournament Net Run Rate from total runs scored, overs faced, runs conceded and overs bowled (all-out rules included).",
    keywords: ["net run rate calculator", "cricket NRR calculator", "IPL NRR"],
    lastUpdated: UPDATED,
    formula: "NRR = (Total Runs Scored ÷ Overs Faced) − (Total Runs Conceded ÷ Overs Bowled)",
    fields: [
      { id: "runsFor", label: "Total Runs Scored", type: "number", defaultValue: 540, min: 0, step: 1 },
      { id: "oversFor", label: "Overs Faced (e.g. 58.3 = 58 overs 3 balls)", type: "number", defaultValue: 60, min: 0.1, step: 0.1 },
      { id: "runsAgainst", label: "Total Runs Conceded", type: "number", defaultValue: 495, min: 0, step: 1 },
      { id: "oversAgainst", label: "Overs Bowled (use full quota if opponent all-out)", type: "number", defaultValue: 60, min: 0.1, step: 0.1 },
    ],
    compute(v) {
      const toDecimalOvers = (val: number) => {
        const whole = Math.floor(val);
        const balls = Math.round((val - whole) * 10);
        return whole + Math.min(5, Math.max(0, balls)) / 6;
      };
      const of = Math.max(0.1667, toDecimalOvers(num(v.oversFor, 20)));
      const oa = Math.max(0.1667, toDecimalOvers(num(v.oversAgainst, 20)));
      const rrFor = num(v.runsFor) / of;
      const rrAgainst = num(v.runsAgainst) / oa;
      const nrr = rrFor - rrAgainst;
      return {
        metrics: [
          { label: "Net Run Rate (NRR)", value: `${nrr >= 0 ? "+" : ""}${nrr.toFixed(3)}`, highlight: true },
          { label: "Run Rate For", value: rrFor.toFixed(3) },
          { label: "Run Rate Against", value: rrAgainst.toFixed(3) },
        ],
      };
    },
  },
  {
    slug: "home-renovation-estimator",
    hub: "lifestyle",
    title: "Paint, Tile & Concrete Estimator for Home Renovation",
    description: "Estimate wall paint litres (2 coats), floor tile boxes (with wastage), or concrete cement-sand-aggregate quantities.",
    keywords: ["paint calculator sq ft", "tile calculator box", "concrete cement estimator india"],
    lastUpdated: UPDATED,
    fields: [
      {
        id: "mode",
        label: "Estimation Type",
        type: "select",
        defaultValue: "paint",
        options: [
          { label: "Wall Paint (2 Coats, ~110 sq ft/L)", value: "paint" },
          { label: "Floor Tiles (2x2 ft box = 16 sq ft)", value: "tiles" },
          { label: "Concrete Slab (M20 1:1.5:3 mix)", value: "concrete" },
        ],
      },
      { id: "area", label: "Area in sq ft", type: "number", defaultValue: 400, min: 10, step: 10 },
      { id: "wastage", label: "Wastage / Allowance (%)", type: "number", defaultValue: 10, min: 0, max: 30, step: 1 },
    ],
    compute(v) {
      const area = Math.max(1, num(v.area, 400));
      const mult = 1 + num(v.wastage, 10) / 100;
      const mode = String(v.mode);
      if (mode === "tiles") {
        const effectiveArea = area * mult;
        const boxes = Math.ceil(effectiveArea / 16);
        return {
          metrics: [
            { label: "Tile Boxes Needed (16 sq ft/box)", value: `${boxes} boxes`, highlight: true },
            { label: "Effective Area incl. Wastage", value: `${effectiveArea.toFixed(0)} sq ft` },
            { label: "2×2 ft Tiles Count", value: `${boxes * 4} tiles` },
          ],
        };
      }
      if (mode === "concrete") {
        const wetVolCuFt = area * 0.333 * mult; // ~4-inch slab
        const dryVol = wetVolCuFt * 1.54;
        const cementBags = Math.ceil((dryVol * (1 / 5.5)) / 1.25);
        return {
          metrics: [
            { label: "Cement Bags (50 kg, 4\" slab)", value: `${cementBags} bags`, highlight: true },
            { label: "Sand Quantity", value: `${(dryVol * (1.5 / 5.5)).toFixed(1)} cu. ft` },
            { label: "Aggregate (Gitti)", value: `${(dryVol * (3 / 5.5)).toFixed(1)} cu. ft` },
          ],
        };
      }
      const litres = (area * 2 * mult) / 110;
      return {
        metrics: [
          { label: "Paint Needed (2 Coats)", value: `${litres.toFixed(1)} Litres`, highlight: true },
          { label: "Primer Estimate (1 Coat)", value: `${((area * mult) / 130).toFixed(1)} Litres` },
          { label: "Suggested Pack", value: `${Math.ceil(litres / 4)} × 4L or ${Math.ceil(litres)} × 1L` },
        ],
      };
    },
  },
  {
    slug: "ac-inverter-backup",
    hub: "lifestyle",
    title: "AC Tonnage & Inverter Battery Backup Calculator",
    description: "Find the recommended AC tonnage for your Indian room size (sq ft) or estimate inverter battery backup hours from connected watt load.",
    keywords: ["ac tonnage calculator", "inverter battery backup calculator", "how many ah battery for home"],
    lastUpdated: UPDATED,
    fields: [
      { id: "roomSqFt", label: "Room Size for AC (sq ft)", type: "number", defaultValue: 160, min: 40, max: 1200, step: 10 },
      { id: "topFloor", label: "Top Floor / Direct Sunlight", type: "checkbox", defaultValue: false },
      { id: "loadWatts", label: "Inverter Connected Load (Watts)", type: "number", defaultValue: 450, min: 50, max: 5000, step: 50 },
      { id: "batteryAh", label: "Battery Capacity (Ah, 12V)", type: "number", defaultValue: 150, min: 40, max: 400, step: 10 },
      { id: "batteries", label: "Number of 12V Batteries", type: "number", defaultValue: 1, min: 1, max: 4, step: 1 },
    ],
    compute(v) {
      const sqFt = num(v.roomSqFt, 160);
      const top = Boolean(v.topFloor);
      const baseTons = sqFt <= 110 ? 1.0 : sqFt <= 170 ? 1.5 : sqFt <= 260 ? 2.0 : Math.ceil((sqFt / 130) * 2) / 2;
      const acTons = top && baseTons < 2.5 ? baseTons + 0.5 : baseTons;
      const watts = Math.max(20, num(v.loadWatts, 450));
      const ah = Math.max(20, num(v.batteryAh, 150));
      const count = Math.max(1, num(v.batteries, 1));
      const usableWh = count * ah * 12 * 0.8;
      const hours = usableWh / watts;
      return {
        metrics: [
          { label: "Recommended AC Capacity", value: `${acTons.toFixed(1)} Ton`, highlight: true },
          { label: "Estimated Inverter Backup", value: `${hours.toFixed(1)} hours`, highlight: true },
          { label: "Usable Battery Energy (80% DoD)", value: `${Math.round(usableWh)} Wh` },
        ],
      };
    },
  },
  {
    slug: "pregnancy-due-date",
    hub: "lifestyle",
    title: "Pregnancy Due Date (EDD) & Trimester Calculator",
    description: "Estimate your Expected Due Date (EDD), current gestational week and trimester from your Last Menstrual Period (LMP).",
    keywords: ["pregnancy due date calculator", "edd calculator", "trimester calculator india"],
    lastUpdated: UPDATED,
    disclaimer: "For informational use only — not medical advice. Always confirm gestational age and due date with your obstetrician/gynaecologist via ultrasound.",
    fields: [
      { id: "lmp", label: "First Day of Last Period (LMP)", type: "date", defaultValue: new Date(Date.now() - 84 * 86400000).toISOString().slice(0, 10) },
      { id: "cycle", label: "Average Cycle Length (Days)", type: "number", defaultValue: 28, min: 21, max: 40, step: 1 },
    ],
    compute(v) {
      const lmpDate = new Date(String(v.lmp || ""));
      if (Number.isNaN(lmpDate.getTime())) return { metrics: [], error: "Enter a valid LMP date." };
      const cycleAdj = num(v.cycle, 28) - 28;
      const edd = new Date(lmpDate.getTime() + (280 + cycleAdj) * 86400000);
      const diffDays = Math.max(0, Math.floor((Date.now() - lmpDate.getTime()) / 86400000));
      const weeks = Math.floor(diffDays / 7);
      const remDays = diffDays % 7;
      const trimester = weeks < 13 ? "1st Trimester" : weeks < 28 ? "2nd Trimester" : "3rd Trimester";
      return {
        metrics: [
          { label: "Estimated Due Date (EDD)", value: edd.toLocaleDateString("en-IN", { dateStyle: "medium" }), highlight: true },
          { label: "Current Gestational Age", value: `${weeks}w ${remDays}d` },
          { label: "Current Stage", value: trimester },
        ],
      };
    },
  },
];

export interface LifestyleInteractiveTool extends VerseToolMeta {
  kind:
    | "clock-timer-timezone"
    | "online-notepad"
    | "smart-calculator"
    | "daily-planner-todo"
    | "wellness-trackers";
}

export const lifestyleInteractiveTools: LifestyleInteractiveTool[] = [
  {
    slug: "online-notepad",
    hub: "lifestyle",
    kind: "online-notepad",
    title: "Online Notepad & Markdown Notes (Auto-Save)",
    description: "Write, search, import and export plain text or Markdown notes locally in your browser with automatic saving and word counts.",
    keywords: ["online notepad", "markdown notes", "browser notepad auto save", "free text editor"],
    lastUpdated: UPDATED,
  },
  {
    slug: "smart-calculator",
    hub: "lifestyle",
    kind: "smart-calculator",
    title: "Smart Calculator with Percentage, GST & History Tape",
    description: "Evaluate math expressions, Indian GST/percentage shortcuts (+18%), memory keys and local calculation history tape.",
    keywords: ["smart calculator online", "calculator with history tape", "percentage calculator"],
    lastUpdated: UPDATED,
  },
  {
    slug: "daily-planner-todo",
    hub: "lifestyle",
    kind: "daily-planner-todo",
    title: "Daily To-Do List, Habit Tracker, Grocery & Journal",
    description: "Manage daily tasks, shopping lists, personal goals, birthday reminders, habit streaks and daily journal locally in your browser.",
    keywords: ["daily to do list", "habit tracker online", "daily planner", "grocery list maker"],
    lastUpdated: UPDATED,
  },
  {
    slug: "clock-timer-timezone",
    hub: "lifestyle",
    kind: "clock-timer-timezone",
    title: "Online Clock, Countdown Timer, Stopwatch, Alarm & Time Zone Converter",
    description: "Run a stopwatch with lap times, set a countdown in minutes and seconds, or set a browser alarm. Check live IST and convert between time zones.",
    keywords: ["online clock IST", "stopwatch", "countdown timer", "time zone converter", "online alarm"],
    lastUpdated: "2026-12-21",
    faqs: [
      { q: "How do I record stopwatch lap times?", a: "Start the stopwatch and select Record lap at the end of each segment. The list shows the duration of each lap. Reset clears both the elapsed time and the laps." },
      { q: "Can the countdown timer play an alarm?", a: "Set the minutes and seconds and start the countdown. At zero, the timer shows a completion alert and plays a chime if sound is enabled." },
      { q: "Does the online alarm work when the tab is closed?", a: "Keep the tab open for alarms. A sleeping device or suspended tab can delay the alert. Browser notifications require permission." },
    ],
  },
  {
    slug: "wellness-trackers",
    hub: "lifestyle",
    kind: "wellness-trackers",
    title: "Daily Water, Weight, Sleep Tracker & Wellness Medicine Reminders",
    description: "Log daily water intake, weight progress, sleep duration and personal wellness/medicine reminders privately in your browser with full data export and deletion.",
    keywords: ["water intake tracker", "weight tracker", "sleep duration calculator", "medicine reminder", "healthverse"],
    lastUpdated: UPDATED,
    disclaimer: "For general wellness tracking only — not medical advice, diagnosis, or prescription guidance. Data stays in your browser.",
  },
];

export const allLifestyleToolsMeta: VerseToolMeta[] = [...lifestyleCalcTools, ...unitMathPackLifestyle, ...lifestyleExtraPack, ...specializedLifestyleTools, ...matrixLifestylePack, ...exp500Lifestyle, ...topNotchLifestyleTools, ...global500LifestyleCalc, ...global500LifestyleInteractive, ...global1000LifestyleCalc, ...global3000MetaForHub("lifestyle"), ...lifestyleInteractiveTools];
export const lifestyleCalcMap = new Map([...lifestyleCalcTools, ...unitMathPackLifestyle, ...lifestyleExtraPack, ...specializedLifestyleTools, ...matrixLifestylePack, ...exp500Lifestyle, ...topNotchLifestyleTools, ...global500LifestyleCalc].map((t) => [t.slug, t]));
