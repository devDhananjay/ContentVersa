import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

export const global500Batch9HomeHealth: CalcToolDef[] = [
  // Home remaining (5)
  calcDef({
    slug: "meal-prep-macro-batch-splitter",
    hub: "lifestyle",
    title: "Weekly Meal Prep Container & Macro Batch Splitter",
    description: "Divide cooked batch weight and total protein/carbs/calories evenly across 3–14 meal prep containers.",
    keywords: ["meal prep macro splitter", "batch cooking portion"],
    fields: [
      numField("cookedG", "Total Cooked Batch Weight (g)", 1800, { min: 100, step: 50 }),
      numField("totalKcal", "Total Batch Calories (kcal)", 2600, { min: 100, step: 100 }),
      numField("totalProteinG", "Total Batch Protein (g)", 180, { min: 0, step: 10 }),
      numField("containers", "Number of Meal Containers", 5, { min: 1, max: 21 }),
    ],
    compute(v) {
      const c = Math.max(1, n(v.containers));
      return {
        metrics: [
          { label: "Weight Per Container", value: `${fmtNum(n(v.cookedG) / c, 0)} g`, highlight: true },
          { label: "Calories / Meal", value: `${fmtNum(n(v.totalKcal) / c, 0)} kcal` },
          { label: "Protein / Meal", value: `${fmtNum(n(v.totalProteinG) / c, 1)} g` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pressure-cooker-rice-water-ratio",
    hub: "lifestyle",
    title: "Grain, Rice, Dal & Lentil Water-to-Grain Ratio Scaler",
    description: "Get exact water volume and cooked yield for Basmati, Brown Rice, Quinoa, Oats, and Moong/Toor Dal.",
    keywords: ["rice water ratio calculator", "quinoa oats water ratio"],
    fields: [
      selField("grain", "Grain / Lentil Type", "basmati", [
        { label: "Basmati / White Rice (1 : 1.5)", value: "basmati" },
        { label: "Brown Rice (1 : 2.25)", value: "brown" },
        { label: "Quinoa (1 : 1.75)", value: "quinoa" },
        { label: "Rolled Oats (1 : 2)", value: "oats" },
        { label: "Toor / Moong Dal (1 : 3)", value: "dal" },
      ]),
      numField("cups", "Dry Cups", 2, { min: 0.25, max: 20, step: 0.25 }),
    ],
    compute(v) {
      const ratios: Record<string, number> = { basmati: 1.5, brown: 2.25, quinoa: 1.75, oats: 2, dal: 3 };
      const r = ratios[s(v.grain, "basmati")] ?? 1.5;
      const waterCups = n(v.cups) * r;
      return {
        metrics: [
          { label: "Water Needed", value: `${fmtNum(waterCups, 2)} cups (${Math.round(waterCups * 240)} ml)`, highlight: true },
          { label: "Approx. Cooked Yield", value: `${fmtNum(n(v.cups) * (r + 1) * 0.85, 1)} cups` },
        ],
      };
    },
  }),
  calcDef({
    slug: "wine-beer-party-drink-calc",
    hub: "lifestyle",
    title: "Beverage & Ice Quantity Estimator for Gatherings",
    description: "Estimate mocktails, soft drinks, coffee/tea cups, and ice bag weight for events by guest count and hours.",
    keywords: ["party drink ice calculator", "event beverage estimator"],
    fields: [
      numField("guests", "Total Guests", 25, { min: 2 }),
      numField("hours", "Party Duration (Hours)", 3, { min: 1, max: 12 }),
    ],
    compute(v) {
      const drinks = Math.ceil(n(v.guests) * (1 + n(v.hours) * 0.75));
      const iceKg = Math.ceil(n(v.guests) * 0.65);
      return {
        metrics: [
          { label: "Total Drink Servings", value: `${drinks} servings`, highlight: true },
          { label: "Ice Needed (Drinks + Cooler)", value: `${iceKg} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ramp-slope-ada-accessibility",
    hub: "lifestyle",
    title: "Wheelchair & Driveway Ramp Slope Gradient (1:12 ADA) Calculator",
    description: "Calculate required ramp length, slope angle (degrees), and percentage grade for 1:12 ADA accessibility.",
    keywords: ["wheelchair ramp slope calculator", "1:12 ramp length"],
    fields: [
      numField("riseCm", "Vertical Rise / Height (cm)", 45, { min: 2, step: 5 }),
      numField("runCm", "Horizontal Ramp Run (cm)", 540, { min: 10, step: 20 }),
    ],
    compute(v) {
      const ratio = n(v.runCm) / Math.max(1, n(v.riseCm));
      const gradePct = (n(v.riseCm) / Math.max(1, n(v.runCm))) * 100;
      const deg = (Math.atan(n(v.riseCm) / Math.max(1, n(v.runCm))) * 180) / Math.PI;
      const adaMinRun = n(v.riseCm) * 12;
      return {
        metrics: [
          { label: "Slope Ratio", value: `1 : ${fmtNum(ratio, 1)}`, highlight: true },
          { label: "Grade % / Angle", value: `${fmtNum(gradePct, 1)}% (${fmtNum(deg, 1)}°)` },
          { label: "ADA 1:12 Required Run", value: `${fmtNum(adaMinRun / 100, 2)} m` },
        ],
      };
    },
  }),
  calcDef({
    slug: "candle-wax-fragrance-load",
    hub: "lifestyle",
    title: "DIY Candle Wax & Fragrance Oil Weight Calculator",
    description: "Calculate exact soy/beeswax grams and 6%–10% fragrance oil grams for batch candle making.",
    keywords: ["candle wax fragrance calculator", "soy wax oil percentage"],
    fields: [
      numField("jars", "Number of Candle Jars", 6, { min: 1 }),
      numField("jarFillG", "Net Fill Weight / Jar (g)", 200, { min: 20, step: 10 }),
      numField("fragPct", "Fragrance Oil Load (%)", 8, { min: 0, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const totalFill = n(v.jars) * n(v.jarFillG);
      const wax = totalFill / (1 + n(v.fragPct) / 100);
      const oil = totalFill - wax;
      return {
        metrics: [
          { label: "Wax Weight Needed", value: `${fmtNum(wax, 0)} g`, highlight: true },
          { label: "Fragrance Oil Weight", value: `${fmtNum(oil, 1)} g` },
          { label: "Total Batch Weight", value: `${fmtNum(totalFill, 0)} g` },
        ],
      };
    },
  }),

  // Health, Fitness & Wellness (20)
  calcDef({
    slug: "ketogenic-net-carbs-ratio",
    hub: "lifestyle",
    title: "Ketogenic Diet Fat, Protein & Net-Carb Ratio Calculator",
    description: "Calculate daily ketogenic grams (70% Fat / 25% Protein / 5% Net Carbs) from your calorie budget.",
    keywords: ["keto macro ratio calculator", "net carbs keto grams"],
    fields: [
      numField("calories", "Daily Calorie Target (kcal)", 1800, { min: 800, max: 5000, step: 50 }),
      numField("carbPct", "Net Carbs (% kcal, 5% std)", 5, { min: 2, max: 15 }),
      numField("proteinPct", "Protein (% kcal, 20–25%)", 25, { min: 10, max: 40 }),
    ],
    compute(v) {
      const cal = n(v.calories, 1800);
      const fatPct = Math.max(40, 100 - n(v.carbPct) - n(v.proteinPct));
      return {
        metrics: [
          { label: `Fat (${fatPct}%)`, value: `${Math.round((cal * (fatPct / 100)) / 9)} g`, highlight: true },
          { label: `Protein (${n(v.proteinPct)}%)`, value: `${Math.round((cal * (n(v.proteinPct) / 100)) / 4)} g` },
          { label: `Net Carbs (${n(v.carbPct)}%)`, value: `${Math.round((cal * (n(v.carbPct) / 100)) / 4)} g` },
        ],
      };
    },
  }),
  calcDef({
    slug: "lean-body-mass-boer-hume",
    hub: "lifestyle",
    title: "Lean Body Mass (Boer & Hume Formulas) Estimator",
    description: "Estimate Lean Body Mass (LBM) and skeletal muscle target using validated Boer and Hume clinical equations.",
    keywords: ["lean body mass boer calculator", "hume lbm formula"],
    fields: [
      selField("sex", "Biological Sex", "male", [
        { label: "Male", value: "male" },
        { label: "Female", value: "female" },
      ]),
      numField("weightKg", "Body Weight (kg)", 74, { min: 30, max: 250 }),
      numField("heightCm", "Height (cm)", 175, { min: 120, max: 230 }),
    ],
    compute(v) {
      const w = n(v.weightKg, 74);
      const h = n(v.heightCm, 175);
      const boer = s(v.sex) === "male" ? 0.407 * w + 0.267 * h - 19.2 : 0.252 * w + 0.473 * h - 48.3;
      const hume = s(v.sex) === "male" ? 0.3281 * w + 0.33929 * h - 29.5336 : 0.29569 * w + 0.41813 * h - 43.2933;
      return {
        metrics: [
          { label: "Boer Lean Body Mass", value: `${fmtNum(boer, 1)} kg`, highlight: true },
          { label: "Hume Lean Body Mass", value: `${fmtNum(hume, 1)} kg` },
          { label: "Est. Fat Mass (Boer)", value: `${fmtNum(Math.max(0, w - boer), 1)} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ideal-body-weight-waist-height",
    hub: "lifestyle",
    title: "Waist-to-Height Ratio (WHtR) & Ideal Weight Range Checker",
    description: "Check Waist-to-Height Ratio (0.5 rule) alongside Devine/Robinson healthy weight reference ranges.",
    keywords: ["waist to height ratio calculator", "ideal weight devine formula"],
    fields: [
      numField("waistCm", "Waist Circumference (cm)", 84, { min: 40, max: 200 }),
      numField("heightCm", "Height (cm)", 172, { min: 120, max: 230 }),
    ],
    compute(v) {
      const ratio = n(v.waistCm) / Math.max(1, n(v.heightCm));
      const status = ratio < 0.4 ? "Slim / Underweight" : ratio <= 0.5 ? "Healthy (< 0.5 Rule)" : ratio <= 0.6 ? "Elevated Central Fat" : "High Cardiometabolic Risk";
      return {
        metrics: [
          { label: "Waist-to-Height Ratio", value: fmtNum(ratio, 3), highlight: true },
          { label: "Health Range", value: status },
          { label: "Target Max Waist (0.5×H)", value: `${fmtNum(n(v.heightCm) * 0.5, 1)} cm` },
        ],
      };
    },
  }),
  calcDef({
    slug: "wilks-dots-powerlifting-score",
    hub: "lifestyle",
    title: "Powerlifting DOTS & Bodyweight Strength Ratio Calculator",
    description: "Calculate IPF/DOTS relative strength score and bodyweight multipliers for Squat, Bench, and Deadlift.",
    keywords: ["powerlifting dots calculator", "strength to bodyweight ratio"],
    fields: [
      numField("bwKg", "Bodyweight (kg)", 75, { min: 35, max: 200 }),
      numField("squatKg", "Squat 1RM (kg)", 140, { min: 0 }),
      numField("benchKg", "Bench Press 1RM (kg)", 95, { min: 0 }),
      numField("deadliftKg", "Deadlift 1RM (kg)", 175, { min: 0 }),
    ],
    compute(v) {
      const bw = Math.max(40, n(v.bwKg, 75));
      const total = n(v.squatKg) + n(v.benchKg) + n(v.deadliftKg);
      // Male DOTS polynomial denominator
      const denom = -307.75076 + 24.0900756 * bw - 0.1918759221 * bw ** 2 + 0.0007391293 * bw ** 3 - 0.000001093 * bw ** 4;
      const dots = total * (500 / Math.max(100, denom));
      return {
        metrics: [
          { label: "Powerlifting Total", value: `${fmtNum(total, 1)} kg`, highlight: true },
          { label: "DOTS Score (Male Coeff)", value: fmtNum(dots, 1) },
          { label: "Total / Bodyweight", value: `${fmtNum(total / bw, 2)}× BW` },
        ],
      };
    },
  }),
  calcDef({
    slug: "running-pace-split-predictor",
    hub: "lifestyle",
    title: "Running Pace, 5K/10K/Half/Marathon Finish Time Predictor",
    description: "Calculate min/km and min/mile pace, race splits, and Riegel finish-time predictions across race distances.",
    keywords: ["running pace race predictor", "5k to marathon predictor"],
    fields: [
      numField("distKm", "Recent Race Distance (km)", 5, { min: 1, max: 100 }),
      numField("timeMins", "Finish Time (Minutes)", 25, { min: 3, max: 600 }),
    ],
    compute(v) {
      const paceKm = n(v.timeMins) / Math.max(0.5, n(v.distKm));
      const riegel = (targetKm: number) => {
        const mins = n(v.timeMins) * Math.pow(targetKm / Math.max(0.5, n(v.distKm)), 1.06);
        const h = Math.floor(mins / 60);
        const m = Math.round(mins % 60);
        return h > 0 ? `${h}h ${m}m` : `${m} mins`;
      };
      return {
        metrics: [
          { label: "Pace (min/km)", value: `${Math.floor(paceKm)}:${String(Math.round((paceKm % 1) * 60)).padStart(2, "0")} /km`, highlight: true },
          { label: "Predicted 10K", value: riegel(10) },
          { label: "Predicted Half Marathon", value: riegel(21.0975) },
          { label: "Predicted Marathon", value: riegel(42.195) },
        ],
      };
    },
  }),
  calcDef({
    slug: "heart-rate-training-zones",
    hub: "lifestyle",
    title: "Heart Rate Training Zones (Karvonen HRR Method) Calculator",
    description: "Calculate Zone 1–Zone 5 target BPM ranges using age, resting heart rate, and Karvonen Heart Rate Reserve.",
    keywords: ["karvonen heart rate zones", "zone 2 cardio bpm"],
    fields: [
      numField("age", "Age (Years)", 30, { min: 12, max: 95 }),
      numField("restHr", "Resting Heart Rate (BPM)", 62, { min: 35, max: 110 }),
    ],
    compute(v) {
      const maxHr = 208 - 0.7 * n(v.age, 30);
      const hrr = maxHr - n(v.restHr, 62);
      const z = (p: number) => Math.round(n(v.restHr) + hrr * p);
      return {
        metrics: [
          { label: "Zone 2 Aerobic Base (60–70%)", value: `${z(0.6)} – ${z(0.7)} BPM`, highlight: true },
          { label: "Zone 3 Tempo (70–80%)", value: `${z(0.7)} – ${z(0.8)} BPM` },
          { label: "Zone 4 Threshold (80–90%)", value: `${z(0.8)} – ${z(0.9)} BPM` },
          { label: "Est. Max HR (Tanaka)", value: `${Math.round(maxHr)} BPM` },
        ],
      };
    },
  }),
  calcDef({
    slug: "vo2-max-cooper-rockport-est",
    hub: "lifestyle",
    title: "VO2 Max Fitness Estimator (Cooper 12-Min Run / Step Test)",
    description: "Estimate aerobic VO2 Max (mL/kg/min) and fitness age category from your 12-minute Cooper run distance.",
    keywords: ["vo2 max cooper calculator", "aerobic fitness score"],
    fields: [numField("meters12Min", "Distance Run in 12 Minutes (Meters)", 2400, { min: 600, max: 5000, step: 50 })],
    compute(v) {
      const vo2 = (n(v.meters12Min, 2400) - 504.9) / 44.73;
      const tier = vo2 >= 52 ? "Superior" : vo2 >= 43 ? "Good" : vo2 >= 35 ? "Fair" : "Needs Base Conditioning";
      return {
        metrics: [
          { label: "Estimated VO2 Max", value: `${fmtNum(vo2, 1)} mL/kg/min`, highlight: true },
          { label: "Cardio Fitness Tier", value: tier },
        ],
      };
    },
  }),
  calcDef({
    slug: "calorie-deficit-weight-timeline",
    hub: "lifestyle",
    title: "Calorie Deficit & Realistic Weight Goal Timeline Planner",
    description: "Estimate weeks to reach target weight safely from daily calorie deficit without extreme crash dieting.",
    keywords: ["calorie deficit timeline", "weeks to lose weight"],
    fields: [
      numField("loseKg", "Weight to Lose (kg)", 6, { min: 0.5, max: 60, step: 0.5 }),
      numField("dailyDeficit", "Daily Calorie Deficit (kcal, 300–600 safe)", 450, { min: 100, max: 1200, step: 50 }),
    ],
    compute(v) {
      const totalKcal = n(v.loseKg) * 7700;
      const days = totalKcal / Math.max(50, n(v.dailyDeficit));
      return {
        metrics: [
          { label: "Estimated Timeline", value: `${fmtNum(days / 7, 1)} weeks`, highlight: true },
          { label: "Weekly Loss Pace", value: `${fmtNum((n(v.dailyDeficit) * 7) / 7700, 2)} kg/wk` },
        ],
      };
    },
  }),
  calcDef({
    slug: "caffeine-half-life-sleep-cutoff",
    hub: "lifestyle",
    title: "Caffeine Daily Intake & Sleep Cutoff Time Calculator",
    description: "Track total mg of caffeine from coffee/tea/energy drinks and see remaining mg at bedtime (5-hr half-life).",
    keywords: ["caffeine half life calculator", "coffee sleep cutoff time"],
    fields: [
      numField("mgDose", "Last Caffeine Dose (mg, 1 Espresso ~75mg)", 150, { min: 10, max: 600, step: 15 }),
      numField("hoursBeforeBed", "Hours Between Last Cup & Bedtime", 8, { min: 1, max: 20, step: 1 }),
    ],
    compute(v) {
      const rem = n(v.mgDose) * Math.pow(0.5, n(v.hoursBeforeBed) / 5);
      return {
        metrics: [
          { label: "Caffeine Remaining at Bedtime", value: `${fmtNum(rem, 1)} mg`, highlight: true },
          { label: "Sleep Quality Impact", value: rem <= 25 ? "Low Impact (Safe Cutoff)" : rem <= 50 ? "Mild — Consider Earlier Cutoff" : "High — May Disrupt Deep Sleep" },
        ],
      };
    },
  }),
  calcDef({
    slug: "sleep-debt-recovery-planner",
    hub: "lifestyle",
    title: "Weekly Sleep Debt & Bedtime Window Calculator",
    description: "Quantify accumulated weekly sleep debt and calculate 90-minute REM sleep cycle wake-up times.",
    keywords: ["sleep debt calculator", "90 minute sleep cycle"],
    fields: [
      numField("targetHrs", "Target Sleep / Night (Hours)", 8, { min: 6, max: 10, step: 0.5 }),
      numField("actualHrs", "Actual Avg Sleep / Night (Hours)", 6.5, { min: 3, max: 10, step: 0.5 }),
    ],
    compute(v) {
      const debt = Math.max(0, (n(v.targetHrs) - n(v.actualHrs)) * 7);
      return {
        metrics: [
          { label: "Weekly Sleep Debt", value: `${fmtNum(debt, 1)} hrs`, highlight: true },
          { label: "5-Cycle (7.5h) + 15m Fall-Asleep", value: "7h 45m in bed" },
          { label: "6-Cycle (9.0h) + 15m Fall-Asleep", value: "9h 15m in bed" },
        ],
      };
    },
  }),
  calcDef({
    slug: "intermittent-fasting-window",
    hub: "lifestyle",
    title: "Intermittent Fasting (16:8, 18:6, 14:10) Meal Window Planner",
    description: "Calculate exact fasting start/end times and eating window hours for 14:10, 16:8, 18:6, or 20:4 schedules.",
    keywords: ["intermittent fasting schedule", "16 8 fasting window"],
    fields: [
      numField("firstMealHr", "First Meal Hour (24h, e.g. 12 = Noon)", 12, { min: 5, max: 20 }),
      selField("protocol", "Fasting Protocol", "16", [
        { label: "14:10 (Gentle)", value: "14" },
        { label: "16:8 (Standard Leangains)", value: "16" },
        { label: "18:6 (Intermediate)", value: "18" },
        { label: "20:4 (Warrior)", value: "20" },
      ]),
    ],
    compute(v) {
      const fastHrs = Number(v.protocol ?? 16);
      const eatHrs = 24 - fastHrs;
      const start = Math.round(n(v.firstMealHr, 12));
      const end = (start + eatHrs) % 24;
      return {
        metrics: [
          { label: "Eating Window", value: `${String(start).padStart(2, "0")}:00 – ${String(end).padStart(2, "0")}:00 (${eatHrs}h)`, highlight: true },
          { label: "Fasting Window", value: `${String(end).padStart(2, "0")}:00 – ${String(start).padStart(2, "0")}:00 (${fastHrs}h)` },
        ],
      };
    },
  }),
  calcDef({
    slug: "met-activity-calories-burned",
    hub: "lifestyle",
    title: "Exercise Calories Burned Estimator (METs Formula)",
    description: "Calculate calories burned for running, cycling, swimming, yoga, HIIT, or brisk walking using clinical MET values.",
    keywords: ["calories burned met calculator", "exercise calorie burn"],
    fields: [
      numField("weightKg", "Body Weight (kg)", 70, { min: 30, max: 220 }),
      numField("mins", "Workout Duration (Minutes)", 45, { min: 5, max: 360 }),
      selField("met", "Activity Intensity (MET)", "7", [
        { label: "Brisk Walking (4.3 MET)", value: "4.3" },
        { label: "Yoga / Mobility (3.0 MET)", value: "3.0" },
        { label: "Cycling Moderate (7.0 MET)", value: "7" },
        { label: "Running 9.5 km/h (9.8 MET)", value: "9.8" },
        { label: "Jump Rope / HIIT (10.5 MET)", value: "10.5" },
      ]),
    ],
    compute(v) {
      const kcal = (Number(v.met ?? 7) * 3.5 * n(v.weightKg) * n(v.mins)) / 200;
      return {
        metrics: [
          { label: "Estimated Calories Burned", value: `${Math.round(kcal)} kcal`, highlight: true },
          { label: "Burn Rate", value: `${fmtNum(kcal / Math.max(1, n(v.mins)), 1)} kcal/min` },
        ],
      };
    },
  }),
  calcDef({
    slug: "glycemic-load-meal-checker",
    hub: "lifestyle",
    title: "Food Glycemic Load (GL) Estimator from GI & Carbs",
    description: "Calculate Glycemic Load (GI × Net Carbs / 100) to classify a food portion as Low, Medium, or High GL.",
    keywords: ["glycemic load calculator", "gi to gl formula"],
    fields: [
      numField("gi", "Food Glycemic Index (GI, 0–100)", 55, { min: 0, max: 115 }),
      numField("netCarbsG", "Available Net Carbs in Serving (g)", 30, { min: 0, max: 200 }),
    ],
    compute(v) {
      const gl = (n(v.gi) * n(v.netCarbsG)) / 100;
      const tier = gl <= 10 ? "Low GL (≤ 10)" : gl <= 19 ? "Medium GL (11–19)" : "High GL (≥ 20)";
      return {
        metrics: [
          { label: "Glycemic Load (GL)", value: fmtNum(gl, 1), highlight: true },
          { label: "Classification", value: tier },
        ],
      };
    },
  }),
  calcDef({
    slug: "creatine-electrolyte-dosing",
    hub: "lifestyle",
    title: "Daily Fiber, Sodium & Creatine Intake Guideline Calculator",
    description: "Calculate weight-based daily maintenance creatine (g), dietary fiber target (14g/1000 kcal), and fluid needs.",
    keywords: ["creatine dosage calculator", "daily fiber target"],
    fields: [
      numField("weightKg", "Body Weight (kg)", 72, { min: 35, max: 200 }),
      numField("dailyKcal", "Daily Calorie Intake (kcal)", 2200, { min: 1000, max: 5000 }),
    ],
    compute(v) {
      const creatine = Math.max(3, Math.min(8, n(v.weightKg) * 0.05));
      const fiber = (n(v.dailyKcal) / 1000) * 14;
      return {
        metrics: [
          { label: "Daily Creatine Monohydrate", value: `${fmtNum(creatine, 1)} g/day`, highlight: true },
          { label: "Daily Dietary Fiber Target", value: `${Math.round(fiber)} g/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cycling-watts-per-kg-ftp",
    hub: "lifestyle",
    title: "Cycling Power-to-Weight (W/kg) & FTP Training Zones",
    description: "Calculate Functional Threshold Power (FTP) from a 20-minute test, W/kg ratio, and 7 Coggan power zones.",
    keywords: ["cycling ftp watts per kg", "coggan power zones"],
    fields: [
      numField("avg20MinWatts", "20-Minute All-Out Avg Power (Watts)", 240, { min: 50, max: 600 }),
      numField("weightKg", "Rider Weight (kg)", 70, { min: 40, max: 150 }),
    ],
    compute(v) {
      const ftp = n(v.avg20MinWatts) * 0.95;
      const wkg = ftp / Math.max(30, n(v.weightKg));
      return {
        metrics: [
          { label: "Estimated FTP", value: `${Math.round(ftp)} W`, highlight: true },
          { label: "Power-to-Weight", value: `${fmtNum(wkg, 2)} W/kg` },
          { label: "Zone 2 Endurance (56–75%)", value: `${Math.round(ftp * 0.56)} – ${Math.round(ftp * 0.75)} W` },
        ],
      };
    },
  }),
  calcDef({
    slug: "blood-alcohol-bac-educational",
    hub: "lifestyle",
    title: "Educational Widmark Blood Alcohol Concentration (BAC) Estimator",
    description: "Educational Widmark formula estimator showing approximate BAC and hours to reach zero (never rely on this to drive).",
    keywords: ["bac widmark calculator", "alcohol metabolism hours"],
    disclaimer: "Educational estimate only. Absorption varies widely by food, liver metabolism, and medication — never drink and drive.",
    fields: [
      numField("drinks", "Standard Drinks (14g pure alcohol each)", 2, { min: 0.5, max: 15, step: 0.5 }),
      numField("weightKg", "Body Weight (kg)", 72, { min: 35, max: 200 }),
      selField("sex", "Biological Sex Constant (r)", "0.68", [
        { label: "Male (r = 0.68)", value: "0.68" },
        { label: "Female (r = 0.55)", value: "0.55" },
      ]),
      numField("hoursSinceStart", "Hours Since First Drink", 2, { min: 0, max: 24, step: 0.5 }),
    ],
    compute(v) {
      const r = Number(v.sex ?? 0.68);
      const alcoholG = n(v.drinks) * 14;
      const rawBac = (alcoholG / (n(v.weightKg) * 1000 * r)) * 100 - 0.015 * n(v.hoursSinceStart);
      const bac = Math.max(0, rawBac);
      return {
        metrics: [
          { label: "Est. BAC (%)", value: `${fmtNum(bac, 3)}%`, highlight: true },
          { label: "Est. Hours to 0.00%", value: `${fmtNum(bac / 0.015, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "eye-strain-20-20-20-screen-audit",
    hub: "lifestyle",
    title: "Daily Screen Time & 20-20-20 Eye Break Counter",
    description: "Calculate annual screen-years from daily phone/laptop hours and schedule 20-20-20 eye-rest intervals.",
    keywords: ["screen time lifetime calculator", "20 20 20 eye break"],
    fields: [
      numField("workScreenHrs", "Laptop / Desktop Hours / Day", 8, { min: 0, max: 18 }),
      numField("phoneHrs", "Phone / TV Hours / Day", 3.5, { min: 0, max: 18, step: 0.5 }),
    ],
    compute(v) {
      const daily = n(v.workScreenHrs) + n(v.phoneHrs);
      const breaksNeeded = Math.round(daily * 3); // every 20 mins
      const yrsPerDecade = (daily / 24) * 10;
      return {
        metrics: [
          { label: "Total Daily Screen Time", value: `${fmtNum(daily, 1)} hrs/day`, highlight: true },
          { label: "20-20-20 Eye Breaks / Day", value: `${breaksNeeded} breaks` },
          { label: "Waking Years Per Decade", value: `${fmtNum(yrsPerDecade, 1)} yrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "sunscreen-spf-reapply-timer",
    hub: "lifestyle",
    title: "Sunscreen Quantity (2-Finger Rule) & Reapplication Planner",
    description: "Calculate monthly sunscreen ml needed for face/neck/body and reapplication intervals during outdoor UV exposure.",
    keywords: ["sunscreen amount calculator", "spf reapplication guide"],
    fields: [
      numField("applicationsDay", "Applications / Day", 2, { min: 1, max: 6 }),
      numField("mlPerUse", "Amount Per Use (2.5ml Face+Neck / 30ml Full Body)", 2.5, { min: 1, max: 40, step: 0.5 }),
      numField("bottleMl", "Bottle Size (ml)", 50, { min: 15, max: 500 }),
    ],
    compute(v) {
      const dailyMl = n(v.applicationsDay) * n(v.mlPerUse);
      const daysPerBottle = n(v.bottleMl) / Math.max(0.5, dailyMl);
      return {
        metrics: [
          { label: "1 Bottle Lasts", value: `${Math.round(daysPerBottle)} days`, highlight: true },
          { label: "Monthly Sunscreen Need", value: `${Math.round(dailyMl * 30)} ml` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pregnancy-weight-gain-guide",
    hub: "lifestyle",
    title: "Pregnancy Healthy Weight Gain Range (IOM Guidelines)",
    description: "Check IOM/ACOG recommended total and weekly second/third-trimester weight gain based on pre-pregnancy BMI.",
    keywords: ["pregnancy weight gain calculator", "iom gestational weight"],
    fields: [
      numField("preWeightKg", "Pre-Pregnancy Weight (kg)", 58, { min: 35, max: 160 }),
      numField("heightCm", "Height (cm)", 162, { min: 130, max: 210 }),
    ],
    compute(v) {
      const bmi = n(v.preWeightKg) / Math.pow(n(v.heightCm) / 100, 2);
      const range = bmi < 18.5 ? "12.5 – 18 kg" : bmi < 25 ? "11.5 – 16 kg" : bmi < 30 ? "7 – 11.5 kg" : "5 – 9 kg";
      return {
        metrics: [
          { label: "Recommended Total Gain (IOM)", value: range, highlight: true },
          { label: "Pre-Pregnancy BMI", value: fmtNum(bmi, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "step-cadence-stride-length",
    hub: "lifestyle",
    title: "Stride Length, Walking Cadence & 10,000-Step Time Calculator",
    description: "Estimate personal stride length from height and calculate minutes needed to hit 7,500 or 10,000 daily steps.",
    keywords: ["stride length step time calculator", "10000 steps minutes"],
    fields: [
      numField("heightCm", "Your Height (cm)", 170, { min: 120, max: 220 }),
      numField("targetSteps", "Daily Step Goal", 10000, { min: 1000, max: 40000, step: 500 }),
      numField("cadence", "Walking Cadence (Steps / Min, ~110 brisk)", 110, { min: 60, max: 160 }),
    ],
    compute(v) {
      const stepLenM = (n(v.heightCm) * 0.414) / 100;
      const distKm = (n(v.targetSteps) * stepLenM) / 1000;
      const mins = n(v.targetSteps) / Math.max(40, n(v.cadence));
      return {
        metrics: [
          { label: "Time for Goal Steps", value: `${Math.round(mins)} mins`, highlight: true },
          { label: "Distance Covered", value: `${fmtNum(distKm, 2)} km` },
          { label: "Est. Step Length", value: `${fmtNum(stepLenM * 100, 1)} cm` },
        ],
      };
    },
  }),
];
