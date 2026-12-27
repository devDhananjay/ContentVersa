import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a)), y = Math.abs(Math.round(b));
  while (y) { const t = y; y = x % y; x = t; }
  return x || 1;
}

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "image-megapixels-aspect-ratio-calc",
    hub: "media",
    title: "Image Megapixels, Aspect Ratio & Uncompressed Size Calc",
    description: "Calculate exact Megapixels (MP), simplified aspect ratio (e.g. 16:9), and 24-bit RGB memory size.",
    keywords: ["megapixel calculator", "aspect ratio calculator", "image resolution"],
    fields: [
      numField("widthPx", "Width (pixels)", 3840, { min: 1, max: 100000 }),
      numField("heightPx", "Height (pixels)", 2160, { min: 1, max: 100000 }),
    ],
    compute(v) {
      const w = Math.max(1, Math.round(n(v.widthPx, 3840)));
      const h = Math.max(1, Math.round(n(v.heightPx, 2160)));
      const g = gcd(w, h);
      const mp = (w * h) / 1e6;
      const rawMb = (w * h * 3) / (1024 * 1024);
      return {
        primary: { label: "Resolution", value: `${fmtNum(mp, 2)} MP` },
        metrics: [
          { label: "Simplified Aspect Ratio", value: `${w / g}:${h / g}` },
          { label: "Uncompressed 24-bit RGB", value: `${fmtNum(rawMb, 2)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "screen-ppi-dot-pitch-calc",
    hub: "media",
    title: "Display Screen PPI (Pixels Per Inch) & Dot Pitch Calc",
    description: "Calculate monitor, phone, or TV pixel density (PPI) and pixel pitch (mm) from resolution and diagonal inches.",
    keywords: ["ppi calculator", "pixels per inch", "monitor retina density"],
    fields: [
      numField("widthPx", "Horizontal Pixels", 2560, { min: 100, max: 20000 }),
      numField("heightPx", "Vertical Pixels", 1440, { min: 100, max: 20000 }),
      numField("diagIn", "Diagonal Screen Size (inches)", 27, { min: 1, max: 200, step: 0.1 }),
    ],
    compute(v) {
      const w = Math.max(100, n(v.widthPx, 2560)), h = Math.max(100, n(v.heightPx, 1440));
      const d = Math.max(1, n(v.diagIn, 27));
      const ppi = Math.hypot(w, h) / d;
      const pitchMm = 25.4 / ppi;
      return {
        primary: { label: "Pixel Density", value: `${fmtNum(ppi, 1)} PPI` },
        metrics: [{ label: "Dot / Pixel Pitch", value: `${fmtNum(pitchMm, 3)} mm` }],
      };
    },
  }),
  calcDef({
    slug: "modular-typography-scale-rem-calc",
    hub: "media",
    title: "Modular Typography Type Scale (H1–H6 `rem`) Calculator",
    description: "Generate harmonious H1–H4 heading sizes in `px` and `rem` from base font size and modular ratio (e.g. 1.25 Major Third).",
    keywords: ["type scale calculator", "modular typography", "css rem scale"],
    fields: [
      numField("basePx", "Base Body Font Size (px)", 16, { min: 10, max: 32 }),
      numField("ratio", "Scale Ratio (1.20, 1.25, 1.333, 1.618)", 1.25, { min: 1.05, max: 2.0, step: 0.05 }),
    ],
    compute(v) {
      const b = Math.max(10, n(v.basePx, 16));
      const r = Math.max(1.05, n(v.ratio, 1.25));
      return {
        primary: { label: "H1 Heading Size", value: `${fmtNum(b * Math.pow(r, 4), 1)} px (${fmtNum(Math.pow(r, 4), 2)} rem)` },
        metrics: [
          { label: "H2 Size", value: `${fmtNum(b * Math.pow(r, 3), 1)} px` },
          { label: "H3 Size", value: `${fmtNum(b * Math.pow(r, 2), 1)} px` },
          { label: "H4 Size", value: `${fmtNum(b * r, 1)} px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bmr-tdee-mifflin-st-jeor-calc",
    hub: "media",
    title: "BMR (Mifflin-St Jeor) & Daily TDEE Calorie Calculator",
    description: "Calculate Basal Metabolic Rate (BMR) and Total Daily Energy Expenditure (TDEE) for weight maintenance, cut, or bulk.",
    keywords: ["tdee calculator", "bmr mifflin st jeor", "daily calories"],
    fields: [
      numField("weightKg", "Weight (kg)", 72, { min: 25, max: 300 }),
      numField("heightCm", "Height (cm)", 175, { min: 100, max: 250 }),
      numField("age", "Age (years)", 28, { min: 12, max: 100 }),
      numField("actMult", "Activity Multiplier (1.2–1.9)", 1.55, { min: 1.1, max: 2.2, step: 0.05 }),
    ],
    compute(v) {
      const bmr = 10 * Math.max(25, n(v.weightKg, 72)) + 6.25 * Math.max(100, n(v.heightCm, 175)) - 5 * Math.max(12, n(v.age, 28)) + 5;
      const tdee = bmr * Math.max(1.1, n(v.actMult, 1.55));
      return {
        primary: { label: "Maintenance Calories (TDEE)", value: `${fmtNum(tdee, 0)} kcal/day` },
        metrics: [
          { label: "Basal Metabolic Rate (BMR)", value: `${fmtNum(bmr, 0)} kcal/day` },
          { label: "Mild Fat Loss (-500 kcal)", value: `${fmtNum(tdee - 500, 0)} kcal/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "karvonen-target-heart-rate-zones-calc",
    hub: "media",
    title: "Karvonen Target Heart Rate Training Zones Calculator",
    description: "Compute Zone 2 aerobic fat-burn and Zone 4 threshold heart rates using Heart Rate Reserve (HRR).",
    keywords: ["karvonen heart rate calculator", "zone 2 cardio", "hr training zones"],
    fields: [
      numField("age", "Age (years)", 30, { min: 10, max: 100 }),
      numField("restHr", "Resting Heart Rate (bpm)", 62, { min: 30, max: 120 }),
    ],
    compute(v) {
      const maxHr = 220 - Math.max(10, n(v.age, 30));
      const rhr = Math.min(maxHr - 20, Math.max(30, n(v.restHr, 62)));
      const hrr = maxHr - rhr;
      const z = (pct: number) => Math.round(hrr * pct + rhr);
      return {
        primary: { label: "Zone 2 Aerobic (60%–70%)", value: `${z(0.6)}–${z(0.7)} bpm` },
        metrics: [
          { label: "Estimated Max HR", value: `${maxHr} bpm` },
          { label: "Zone 4 Threshold (80%–90%)", value: `${z(0.8)}–${z(0.9)} bpm` },
        ],
      };
    },
  }),
  calcDef({
    slug: "one-rep-max-epley-brzycki-calc",
    hub: "media",
    title: "One-Rep Max (1RM) Strength Lifting Calculator",
    description: "Estimate your 1-Rep Max (bench, squat, deadlift) and 80% / 70% training weights using Epley & Brzycki formulas.",
    keywords: ["1rm calculator", "one rep max", "strength training epley"],
    fields: [
      numField("weight", "Weight Lifted (kg or lb)", 100, { min: 1, max: 2000 }),
      numField("reps", "Repetitions Completed (1–15)", 5, { min: 1, max: 20 }),
    ],
    compute(v) {
      const w = Math.max(1, n(v.weight, 100));
      const r = Math.min(20, Math.max(1, Math.round(n(v.reps, 5))));
      const epley = r === 1 ? w : w * (1 + r / 30);
      const brzycki = r === 1 ? w : w * (36 / (37 - r));
      const avg = (epley + brzycki) / 2;
      return {
        primary: { label: "Estimated 1-Rep Max (1RM)", value: `${fmtNum(avg, 1)} units` },
        metrics: [
          { label: "80% Working Weight (~8 reps)", value: `${fmtNum(avg * 0.8, 1)}` },
          { label: "70% Hypertrophy (~12 reps)", value: `${fmtNum(avg * 0.7, 1)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "running-pace-marathon-split-calc",
    hub: "media",
    title: "Running Pace (min/km & min/mi) & Race Finish Predictor",
    description: "Calculate running pace per km/mile and predict 5K, 10K, Half Marathon, and Marathon finish times.",
    keywords: ["running pace calculator", "marathon split predictor", "min per km"],
    fields: [
      numField("distKm", "Distance Run (km)", 10, { min: 0.1, max: 250, step: 0.1 }),
      numField("timeMin", "Total Time (minutes)", 50, { min: 1, max: 3000 }),
    ],
    compute(v) {
      const d = Math.max(0.1, n(v.distKm, 10));
      const t = Math.max(1, n(v.timeMin, 50));
      const paceKm = t / d;
      const fmtPace = (m: number) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, "0")}`;
      return {
        primary: { label: "Pace per Kilometer", value: `${fmtPace(paceKm)} /km` },
        metrics: [
          { label: "Pace per Mile", value: `${fmtPace(paceKm * 1.60934)} /mi` },
          { label: "Half Marathon (21.1 km) Est.", value: `${fmtNum(paceKm * 21.0975, 1)} min` },
          { label: "Marathon (42.2 km) Est.", value: `${fmtNum((paceKm * 42.195) / 60, 2)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "macronutrient-daily-grams-calc",
    hub: "media",
    title: "Daily Macronutrient (Protein / Carbs / Fat) Grams Calc",
    description: "Convert daily calorie target and macro % split into exact grams of Protein, Carbohydrates, and Dietary Fat.",
    keywords: ["macro calculator", "protein carbs fat grams", "fitness nutrition"],
    fields: [
      numField("calories", "Daily Calorie Target (kcal)", 2200, { min: 800, max: 10000 }),
      numField("protPct", "Protein (%)", 30, { min: 10, max: 60 }),
      numField("carbPct", "Carbohydrates (%)", 40, { min: 5, max: 75 }),
      numField("fatPct", "Fats (%)", 30, { min: 10, max: 75 }),
    ],
    compute(v) {
      const cal = Math.max(800, n(v.calories, 2200));
      const p = Math.max(10, n(v.protPct, 30)), c = Math.max(5, n(v.carbPct, 40)), f = Math.max(10, n(v.fatPct, 30));
      const sum = p + c + f;
      const pG = (cal * (p / sum)) / 4;
      const cG = (cal * (c / sum)) / 4;
      const fG = (cal * (f / sum)) / 9;
      return {
        primary: { label: "Daily Macros (P / C / F)", value: `${Math.round(pG)}g / ${Math.round(cG)}g / ${Math.round(fG)}g` },
        metrics: [
          { label: "Protein (4 kcal/g)", value: `${Math.round(pG)} g (${fmtPct((p / sum) * 100, 0)})` },
          { label: "Carbs (4 kcal/g)", value: `${Math.round(cG)} g` },
          { label: "Fats (9 kcal/g)", value: `${Math.round(fG)} g` },
        ],
      };
    },
  }),
];
