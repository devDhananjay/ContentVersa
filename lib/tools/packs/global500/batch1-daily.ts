import type { CalcToolDef } from "../../verse-types";
import { boolField, calcDef, clamp, dateField, fmtNum, n, numField, parseSafeDate, s, selField, textField } from "./helpers";

export const global500Batch1Lifestyle: CalcToolDef[] = [
  // 1. Grocery Budget Planner
  calcDef({
    slug: "grocery-budget-planner",
    hub: "lifestyle",
    title: "Monthly Grocery Budget & Per-Meal Cost Planner",
    description: "Plan weekly and monthly grocery spending across staples, produce, dairy, and household supplies with per-person cost.",
    keywords: ["grocery budget planner", "monthly food budget", "per meal cost"],
    fields: [
      numField("people", "Household Members", 3, { min: 1, max: 20 }),
      numField("staples", "Grains, Pulses & Oil / Month", 4500, { min: 0, step: 100 }),
      numField("produce", "Fresh Fruits & Vegetables / Month", 3600, { min: 0, step: 100 }),
      numField("dairy", "Dairy, Protein & Eggs / Month", 3200, { min: 0, step: 100 }),
      numField("supplies", "Snacks & Household Supplies / Month", 2200, { min: 0, step: 100 }),
    ],
    compute(v) {
      const people = Math.max(1, n(v.people, 3));
      const total = n(v.staples) + n(v.produce) + n(v.dairy) + n(v.supplies);
      const perPerson = total / people;
      const perMeal = total / (people * 90);
      return {
        metrics: [
          { label: "Total Monthly Grocery", value: fmtNum(total, 0), highlight: true },
          { label: "Weekly Budget", value: fmtNum(total / 4.33, 0) },
          { label: "Per Person / Month", value: fmtNum(perPerson, 0) },
          { label: "Est. Cost Per Meal", value: fmtNum(perMeal, 2) },
        ],
        chart: [
          { label: "Staples", value: n(v.staples), formatted: fmtNum(n(v.staples), 0) },
          { label: "Produce", value: n(v.produce), formatted: fmtNum(n(v.produce), 0) },
          { label: "Dairy/Protein", value: n(v.dairy), formatted: fmtNum(n(v.dairy), 0) },
          { label: "Supplies", value: n(v.supplies), formatted: fmtNum(n(v.supplies), 0) },
        ],
      };
    },
  }),
  // 2. Subscription Renewal Audit
  calcDef({
    slug: "subscription-renewal-audit",
    hub: "lifestyle",
    title: "Subscription Annual Cost & Renewal Analyzer",
    description: "Calculate total annual and 5-year cost of streaming, SaaS, gym, and app subscriptions plus potential savings.",
    keywords: ["subscription cost analyzer", "annual subscription calculator"],
    fields: [
      numField("streaming", "Streaming & Music / Month", 799, { min: 0, step: 50 }),
      numField("software", "Cloud, AI & App Plans / Month", 1200, { min: 0, step: 50 }),
      numField("fitness", "Gym / Club / News / Month", 1500, { min: 0, step: 100 }),
      numField("trimPct", "Unused Subscriptions to Cut (%)", 25, { min: 0, max: 100, step: 5 }),
    ],
    compute(v) {
      const monthly = n(v.streaming) + n(v.software) + n(v.fitness);
      const annual = monthly * 12;
      const savedAnnual = annual * (Math.min(100, Math.max(0, n(v.trimPct))) / 100);
      return {
        metrics: [
          { label: "Total Annual Spend", value: fmtNum(annual, 0), highlight: true },
          { label: "Monthly Burn", value: fmtNum(monthly, 0) },
          { label: "5-Year Cumulative", value: fmtNum(annual * 5, 0) },
          { label: "Annual Savings if Trimmed", value: fmtNum(savedAnnual, 0) },
        ],
      };
    },
  }),
  // 3. Mobile Data Usage Estimator
  calcDef({
    slug: "mobile-data-usage-estimator",
    hub: "lifestyle",
    title: "Mobile Data Usage & Monthly Plan Estimator",
    description: "Estimate daily and monthly GB consumption from video streaming, video calls, social scrolling, and music.",
    keywords: ["mobile data usage estimator", "monthly gb calculator"],
    fields: [
      numField("hdVideoHrs", "HD Video Streaming (hrs/day)", 1.5, { min: 0, max: 24, step: 0.5 }),
      numField("socialHrs", "Social Media & Reels (hrs/day)", 1.5, { min: 0, max: 24, step: 0.5 }),
      numField("callsHrs", "Video Calls / Zoom (hrs/day)", 1, { min: 0, max: 24, step: 0.5 }),
      numField("musicHrs", "Music Streaming (hrs/day)", 1, { min: 0, max: 24, step: 0.5 }),
      numField("browsingHrs", "Web & Messaging (hrs/day)", 2, { min: 0, max: 24, step: 0.5 }),
    ],
    compute(v) {
      const dailyGb =
        n(v.hdVideoHrs) * 1.5 +
        n(v.socialHrs) * 0.45 +
        n(v.callsHrs) * 0.8 +
        n(v.musicHrs) * 0.09 +
        n(v.browsingHrs) * 0.06;
      const monthlyGb = dailyGb * 30;
      return {
        metrics: [
          { label: "Estimated Monthly Data", value: `${fmtNum(monthlyGb, 1)} GB`, highlight: true },
          { label: "Daily Average", value: `${fmtNum(dailyGb, 2)} GB/day` },
          { label: "Recommended Daily Pack", value: `${Math.ceil(dailyGb * 2) / 2} GB/day` },
        ],
      };
    },
  }),
  // 4. Daily Commute Cost Analyzer
  calcDef({
    slug: "daily-commute-cost-analyzer",
    hub: "lifestyle",
    title: "Daily Commute Cost & Time Analyzer (Car vs Metro vs Bike)",
    description: "Compare monthly and annual commute cost, fuel/fare spend, and hours spent in transit.",
    keywords: ["daily commute cost calculator", "office travel cost"],
    fields: [
      numField("oneWayKm", "One-Way Distance (km)", 14, { min: 0.5, step: 1 }),
      numField("daysPerMonth", "Office Days / Month", 22, { min: 1, max: 31 }),
      numField("dailyMins", "Round-Trip Time (Minutes)", 75, { min: 5, step: 5 }),
      numField("costPerKm", "Vehicle Cost per km (Fuel+Maint)", 6.5, { min: 0, step: 0.5 }),
      numField("parkingDaily", "Daily Parking / Toll", 60, { min: 0, step: 10 }),
      numField("transitDaily", "Metro / Bus Round-Trip Fare", 90, { min: 0, step: 10 }),
    ],
    compute(v) {
      const days = Math.max(1, n(v.daysPerMonth, 22));
      const vehicleMonthly = (n(v.oneWayKm) * 2 * n(v.costPerKm) + n(v.parkingDaily)) * days;
      const transitMonthly = n(v.transitDaily) * days;
      const hoursMonth = (n(v.dailyMins) * days) / 60;
      return {
        metrics: [
          { label: "Vehicle Monthly Cost", value: fmtNum(vehicleMonthly, 0), highlight: true },
          { label: "Public Transit Monthly", value: fmtNum(transitMonthly, 0) },
          { label: "Annual Savings on Transit", value: fmtNum((vehicleMonthly - transitMonthly) * 12, 0) },
          { label: "Monthly Hours in Transit", value: `${fmtNum(hoursMonth, 1)} hrs` },
        ],
      };
    },
  }),
  // 5. Queue Waiting Time Estimator
  calcDef({
    slug: "queue-waiting-time-estimator",
    hub: "lifestyle",
    title: "Queue Waiting Time & Service Rate Estimator",
    description: "Estimate total wait time in bank, clinic, airport, or ticket queues from people ahead, counters, and service time.",
    keywords: ["queue waiting time estimator", "line wait time"],
    fields: [
      numField("ahead", "People Ahead of You", 18, { min: 0, step: 1 }),
      numField("counters", "Active Service Counters", 3, { min: 1, max: 50 }),
      numField("avgMins", "Avg Minutes Per Person", 4.5, { min: 0.2, step: 0.5 }),
    ],
    compute(v) {
      const ahead = Math.max(0, n(v.ahead));
      const counters = Math.max(1, n(v.counters, 1));
      const avg = Math.max(0.1, n(v.avgMins, 1));
      const waitMins = (ahead * avg) / counters;
      const throughput = (60 / avg) * counters;
      return {
        metrics: [
          { label: "Estimated Wait Time", value: `${fmtNum(waitMins, 1)} mins`, highlight: true },
          { label: "Queue Throughput", value: `${fmtNum(throughput, 1)} people/hr` },
          { label: "Wait with +20% Buffer", value: `${fmtNum(waitMins * 1.2, 1)} mins` },
        ],
      };
    },
  }),
  // 6. Product Warranty Expiry Checker
  calcDef({
    slug: "product-warranty-expiry-checker",
    hub: "lifestyle",
    title: "Product Warranty Expiry & Remaining Coverage Calculator",
    description: "Find exact warranty end date, days remaining, and extended warranty value for electronics and appliances.",
    keywords: ["warranty expiry calculator", "warranty end date"],
    fields: [
      dateField("purchaseDate", "Purchase Date", "2025-06-15"),
      numField("months", "Warranty Duration (Months)", 24, { min: 1, max: 120 }),
      numField("itemPrice", "Product Price", 45000, { min: 0, step: 500 }),
      numField("extCost", "Extended Warranty Cost (Optional)", 3500, { min: 0, step: 100 }),
    ],
    compute(v) {
      const start = parseSafeDate(v.purchaseDate, "2025-06-15");
      if (!start) return { metrics: [], error: "Please enter a valid purchase date (YYYY-MM-DD)." };
      const end = new Date(start);
      end.setUTCMonth(end.getUTCMonth() + clamp(Math.round(n(v.months, 12)), 1, 1200));
      const now = new Date();
      const daysLeft = Math.ceil((end.getTime() - now.getTime()) / 86400000);
      const extPct = n(v.itemPrice) > 0 ? (n(v.extCost) / n(v.itemPrice)) * 100 : 0;
      return {
        metrics: [
          { label: "Warranty Expiry Date", value: end.toISOString().slice(0, 10), highlight: true },
          { label: "Coverage Status", value: daysLeft >= 0 ? `${daysLeft} days left` : `Expired ${Math.abs(daysLeft)} days ago` },
          { label: "Extended Plan % of Price", value: `${fmtNum(extPct, 1)}%` },
        ],
      };
    },
  }),
  // 7. Laundry Load Cost Calculator
  calcDef({
    slug: "laundry-load-cost-calculator",
    hub: "lifestyle",
    title: "Laundry Machine Water, Detergent & Electricity Cost Calculator",
    description: "Calculate cost per wash cycle and monthly laundry spend including electricity, water, and detergent.",
    keywords: ["laundry cost calculator", "washing machine running cost"],
    fields: [
      numField("loadsPerWeek", "Wash Loads / Week", 4, { min: 1, max: 30 }),
      numField("kwhPerLoad", "Electricity / Load (kWh)", 0.85, { min: 0.1, step: 0.05 }),
      numField("elecRate", "Electricity Rate / kWh", 8, { min: 0, step: 0.5 }),
      numField("detergentPerLoad", "Detergent + Softener / Load", 14, { min: 0, step: 1 }),
      numField("waterLiters", "Water / Load (Liters)", 55, { min: 10, step: 5 }),
    ],
    compute(v) {
      const perLoad = n(v.kwhPerLoad) * n(v.elecRate) + n(v.detergentPerLoad);
      const monthlyLoads = n(v.loadsPerWeek) * 4.33;
      const monthlyCost = perLoad * monthlyLoads;
      return {
        metrics: [
          { label: "Cost Per Wash Load", value: fmtNum(perLoad, 2), highlight: true },
          { label: "Monthly Laundry Cost", value: fmtNum(monthlyCost, 0) },
          { label: "Annual Laundry Cost", value: fmtNum(monthlyCost * 12, 0) },
          { label: "Monthly Water Used", value: `${fmtNum(n(v.waterLiters) * monthlyLoads, 0)} L` },
        ],
      };
    },
  }),
  // 8. Battery Charge Time Estimator
  calcDef({
    slug: "battery-charge-time-estimator",
    hub: "lifestyle",
    title: "Phone, Laptop & EV Battery Charging Time Estimator",
    description: "Estimate time to charge a battery from current to target percentage given capacity (mAh/Wh) and charger wattage.",
    keywords: ["battery charge time calculator", "ev charging time"],
    fields: [
      numField("capacityWh", "Battery Capacity (Wh)", 75, { min: 1, step: 1, help: "Phone ~18 Wh, Laptop ~60 Wh, EV ~40,000 Wh" }),
      numField("chargerWatts", "Charger Power (Watts)", 33, { min: 1, step: 5 }),
      numField("startPct", "Current Charge (%)", 15, { min: 0, max: 99 }),
      numField("endPct", "Target Charge (%)", 90, { min: 1, max: 100 }),
      numField("efficiency", "Charging Efficiency (%)", 85, { min: 50, max: 98 }),
    ],
    compute(v) {
      const deltaPct = Math.max(0, Math.min(100, n(v.endPct)) - Math.max(0, n(v.startPct))) / 100;
      const energyNeeded = n(v.capacityWh) * deltaPct;
      const effectiveWatts = Math.max(0.5, n(v.chargerWatts) * (n(v.efficiency, 85) / 100));
      const hours = energyNeeded / effectiveWatts;
      const mins = Math.round(hours * 60);
      return {
        metrics: [
          { label: "Estimated Charge Time", value: `${Math.floor(mins / 60)}h ${mins % 60}m`, highlight: true },
          { label: "Energy Added", value: `${fmtNum(energyNeeded, 2)} Wh` },
          { label: "Wall Draw (incl. loss)", value: `${fmtNum(energyNeeded / (n(v.efficiency, 85) / 100), 2)} Wh` },
        ],
      };
    },
  }),
  // 9. Luggage Weight Allowance Checker
  calcDef({
    slug: "luggage-weight-allowance-checker",
    hub: "lifestyle",
    title: "Flight Baggage Weight & Excess Fee Estimator",
    description: "Check remaining cabin and check-in baggage allowance and estimate excess baggage charges before reaching the airport.",
    keywords: ["baggage weight calculator", "excess luggage fee"],
    fields: [
      numField("allowanceKg", "Ticket Check-In Allowance (kg)", 15, { min: 0, step: 1 }),
      numField("bag1Kg", "Bag 1 Weight (kg)", 14.2, { min: 0, step: 0.5 }),
      numField("bag2Kg", "Bag 2 / Extra Weight (kg)", 3.5, { min: 0, step: 0.5 }),
      numField("feePerKg", "Airline Excess Fee / kg", 600, { min: 0, step: 50 }),
    ],
    compute(v) {
      const total = n(v.bag1Kg) + n(v.bag2Kg);
      const excess = Math.max(0, total - n(v.allowanceKg));
      const remaining = Math.max(0, n(v.allowanceKg) - total);
      return {
        metrics: [
          { label: "Total Baggage Weight", value: `${fmtNum(total, 1)} kg`, highlight: true },
          { label: excess > 0 ? "Overweight By" : "Remaining Allowance", value: `${fmtNum(excess > 0 ? excess : remaining, 1)} kg` },
          { label: "Est. Excess Fee", value: fmtNum(excess * n(v.feePerKg), 0) },
        ],
      };
    },
  }),
  // 10. Tire Pressure Unit Converter
  calcDef({
    slug: "tire-pressure-unit-converter",
    hub: "lifestyle",
    title: "Tire Pressure Converter (PSI, Bar, kPa, kg/cm²)",
    description: "Convert vehicle and bicycle tire pressure between PSI, Bar, kPa, and kg/cm² with cold-to-hot adjustment.",
    keywords: ["psi to bar converter", "tire pressure converter"],
    fields: [
      numField("value", "Pressure Value", 33, { min: 0, step: 0.5 }),
      selField("unit", "Input Unit", "psi", [
        { label: "PSI (lb/in²)", value: "psi" },
        { label: "Bar", value: "bar" },
        { label: "kPa", value: "kpa" },
        { label: "kg/cm²", value: "kgcm2" },
      ]),
    ],
    compute(v) {
      const val = n(v.value, 33);
      const unit = s(v.unit, "psi");
      const psi =
        unit === "psi" ? val : unit === "bar" ? val * 14.50377 : unit === "kpa" ? val * 0.1450377 : val * 14.2233;
      return {
        metrics: [
          { label: "PSI", value: fmtNum(psi, 2), highlight: unit !== "psi" },
          { label: "Bar", value: fmtNum(psi / 14.50377, 3), highlight: unit === "psi" },
          { label: "kPa", value: fmtNum(psi / 0.1450377, 1) },
          { label: "kg/cm²", value: fmtNum(psi / 14.2233, 2) },
        ],
      };
    },
  }),
  // 11. Noise Exposure Safety Checker
  calcDef({
    slug: "noise-exposure-safety-checker",
    hub: "lifestyle",
    title: "Daily Noise Exposure & Hearing Safety Limit Checker",
    description: "Check safe daily listening duration at a given decibel (dB) level based on NIOSH/WHO occupational guidelines.",
    keywords: ["noise exposure calculator", "safe listening time db"],
    fields: [
      numField("db", "Sound Level (dBA)", 91, { min: 40, max: 140, step: 1 }),
      numField("exposureMins", "Your Daily Exposure (Minutes)", 90, { min: 1, max: 1440, step: 5 }),
    ],
    compute(v) {
      const db = n(v.db, 91);
      // NIOSH: 85 dBA = 8 hours (480 min), 3 dB exchange rate
      const safeMins = db <= 75 ? 1440 : 480 / Math.pow(2, (db - 85) / 3);
      const dosePct = (n(v.exposureMins) / safeMins) * 100;
      return {
        metrics: [
          { label: "NIOSH Safe Daily Limit", value: safeMins >= 60 ? `${fmtNum(safeMins / 60, 1)} hrs` : `${fmtNum(safeMins, 1)} mins`, highlight: true },
          { label: "Your Daily Noise Dose", value: `${fmtNum(dosePct, 0)}%` },
          { label: "Risk Assessment", value: dosePct > 100 ? "Exceeds Safe Limit" : "Within Safe Limit" },
        ],
      };
    },
  }),
  // 12. Paper Ream & Print Cost
  calcDef({
    slug: "paper-ream-print-cost-calculator",
    hub: "lifestyle",
    title: "Home & Office Printing Cost Per Page & Toner Estimator",
    description: "Calculate true cost per printed page combining ink/toner cartridge yield, paper ream cost, and duplex savings.",
    keywords: ["printing cost per page", "toner cost estimator"],
    fields: [
      numField("cartridgePrice", "Toner / Ink Cartridge Price", 1800, { min: 0, step: 50 }),
      numField("cartridgeYield", "Cartridge Page Yield", 1500, { min: 50, step: 100 }),
      numField("reamPrice", "Paper Ream Price (500 sheets)", 320, { min: 0, step: 10 }),
      boolField("duplex", "Double-Sided (Duplex) Printing", true),
    ],
    compute(v) {
      const tonerPerPage = n(v.cartridgePrice) / Math.max(1, n(v.cartridgeYield, 1500));
      const paperPerPage = (n(v.reamPrice) / 500) * (v.duplex ? 0.5 : 1);
      const totalPerPage = tonerPerPage + paperPerPage;
      return {
        metrics: [
          { label: "Total Cost / Page", value: fmtNum(totalPerPage, 2), highlight: true },
          { label: "Toner / Ink / Page", value: fmtNum(tonerPerPage, 2) },
          { label: "Paper / Page", value: fmtNum(paperPerPage, 2) },
          { label: "Cost Per 100 Pages", value: fmtNum(totalPerPage * 100, 0) },
        ],
      };
    },
  }),
  // 13. Pet Food Portion & Cost
  calcDef({
    slug: "pet-food-portion-cost-calculator",
    hub: "lifestyle",
    title: "Pet Daily Food Portion & Monthly Care Cost Estimator",
    description: "Estimate daily calorie/gram food portion for dogs or cats by weight and activity, plus monthly food bag budget.",
    keywords: ["pet food calculator", "dog calorie portion"],
    fields: [
      selField("species", "Pet Type", "dog", [
        { label: "Dog", value: "dog" },
        { label: "Cat", value: "cat" },
      ]),
      numField("weightKg", "Pet Weight (kg)", 15, { min: 0.5, max: 90, step: 0.5 }),
      numField("factor", "Activity Factor (1.2 Inactive – 2.0 Active)", 1.6, { min: 1, max: 3, step: 0.1 }),
      numField("kcalPerKg", "Kibble Density (kcal / kg)", 3600, { min: 2000, max: 5000, step: 100 }),
      numField("bagPricePerKg", "Food Price / kg", 450, { min: 50, step: 25 }),
    ],
    compute(v) {
      const rer = 70 * Math.pow(Math.max(0.5, n(v.weightKg, 15)), 0.75);
      const mer = rer * n(v.factor, 1.6);
      const gramsDay = (mer / Math.max(1000, n(v.kcalPerKg, 3600))) * 1000;
      const monthlyKg = (gramsDay * 30) / 1000;
      return {
        metrics: [
          { label: "Daily Food Portion", value: `${fmtNum(gramsDay, 0)} g/day`, highlight: true },
          { label: "Daily Energy Need", value: `${fmtNum(mer, 0)} kcal` },
          { label: "Monthly Food Needed", value: `${fmtNum(monthlyKg, 1)} kg` },
          { label: "Monthly Food Budget", value: fmtNum(monthlyKg * n(v.bagPricePerKg), 0) },
        ],
      };
    },
  }),
  // 14. Tip Etiquette Country Calculator
  calcDef({
    slug: "tip-etiquette-country-calculator",
    hub: "lifestyle",
    title: "Global Tipping Etiquette & Bill Split Calculator",
    description: "Calculate fair tips and split restaurant bills using country-specific tipping norms across US, UK, EU, India, and Japan.",
    keywords: ["global tipping calculator", "restaurant tip by country"],
    fields: [
      numField("bill", "Bill Amount (Local Currency)", 120, { min: 1, step: 5 }),
      selField("region", "Country / Region Norm", "us", [
        { label: "United States / Canada (18%)", value: "us" },
        { label: "United Kingdom (12.5%)", value: "uk" },
        { label: "Europe / Schengen (10%)", value: "eu" },
        { label: "India (5–10% if no service charge)", value: "in" },
        { label: "Japan / South Korea (0% - Not Expected)", value: "jp" },
      ]),
      numField("people", "Split Between People", 2, { min: 1, max: 30 }),
    ],
    compute(v) {
      const rates: Record<string, number> = { us: 0.18, uk: 0.125, eu: 0.1, in: 0.08, jp: 0 };
      const pct = rates[s(v.region, "us")] ?? 0.15;
      const tip = n(v.bill) * pct;
      const total = n(v.bill) + tip;
      const perPerson = total / Math.max(1, n(v.people, 1));
      return {
        metrics: [
          { label: "Total With Tip", value: fmtNum(total, 2), highlight: true },
          { label: `Suggested Tip (${fmtNum(pct * 100, 1)}%)`, value: fmtNum(tip, 2) },
          { label: "Per Person", value: fmtNum(perPerson, 2) },
        ],
      };
    },
  }),
  // 15. Greywater Garden Reuse Estimator
  calcDef({
    slug: "greywater-garden-reuse-estimator",
    hub: "lifestyle",
    title: "Household Greywater Reuse & Garden Irrigation Estimator",
    description: "Estimate daily greywater liters from laundry/shower and how many square meters of garden it can irrigate.",
    keywords: ["greywater reuse calculator", "household water reuse"],
    fields: [
      numField("people", "Household Members", 4, { min: 1, max: 20 }),
      numField("showerLitersPerPerson", "Shower Greywater / Person / Day (L)", 35, { min: 0, step: 5 }),
      numField("laundryLitersDay", "Washing Machine Rinse / Day (L)", 50, { min: 0, step: 5 }),
      numField("gardenNeedLPerSqm", "Garden Need (Liters / m² / day)", 4, { min: 1, max: 15, step: 0.5 }),
    ],
    compute(v) {
      const dailyL = n(v.people) * n(v.showerLitersPerPerson) + n(v.laundryLitersDay);
      const areaSqm = dailyL / Math.max(0.5, n(v.gardenNeedLPerSqm, 4));
      return {
        metrics: [
          { label: "Recoverable Greywater", value: `${fmtNum(dailyL, 0)} L/day`, highlight: true },
          { label: "Garden Area Irrigated", value: `${fmtNum(areaSqm, 1)} m²` },
          { label: "Annual Water Saved", value: `${fmtNum((dailyL * 365) / 1000, 1)} kL` },
        ],
      };
    },
  }),
  // 16. Inverter & UPS Battery Backup Runtime
  calcDef({
    slug: "solar-inverter-backup-runtime",
    hub: "lifestyle",
    title: "Inverter & UPS Battery Backup Runtime Calculator",
    description: "Calculate how many hours your home inverter or UPS battery will run fans, lights, router, and TV during power cuts.",
    keywords: ["inverter backup time calculator", "ups runtime estimator"],
    fields: [
      numField("batteryAh", "Battery Capacity (Ah)", 150, { min: 7, max: 500, step: 10 }),
      numField("voltage", "System Voltage (12V / 24V / 48V)", 12, { min: 12, max: 48, step: 12 }),
      numField("loadWatts", "Connected Load (Watts)", 350, { min: 10, max: 10000, step: 25 }),
      numField("dod", "Usable Depth of Discharge (%)", 80, { min: 40, max: 95, step: 5 }),
    ],
    compute(v) {
      const usableWh = n(v.batteryAh) * n(v.voltage) * (n(v.dod, 80) / 100) * 0.85;
      const hours = usableWh / Math.max(1, n(v.loadWatts, 350));
      const mins = Math.round(hours * 60);
      return {
        metrics: [
          { label: "Estimated Backup Runtime", value: `${Math.floor(mins / 60)}h ${mins % 60}m`, highlight: true },
          { label: "Usable Battery Energy", value: `${fmtNum(usableWh, 0)} Wh` },
          { label: "Safe Max Load (1h)", value: `${fmtNum(usableWh, 0)} W` },
        ],
      };
    },
  }),
  // 17. AC Tonnage & BTU Sizer
  calcDef({
    slug: "ac-tonnage-room-size-calculator",
    hub: "lifestyle",
    title: "Room Air Conditioner Tonnage & BTU Size Calculator",
    description: "Determine ideal AC tonnage (1.0, 1.5, 2.0 Ton) and BTU capacity from room dimensions, floor level, and sun exposure.",
    keywords: ["ac tonnage calculator", "room btu calculator"],
    fields: [
      numField("lengthFt", "Room Length (ft)", 14, { min: 4, max: 100 }),
      numField("widthFt", "Room Width (ft)", 12, { min: 4, max: 100 }),
      boolField("topFloor", "Top Floor / Direct Afternoon Sun", false),
      numField("occupants", "Regular Occupants", 2, { min: 1, max: 20 }),
    ],
    compute(v) {
      const sqft = n(v.lengthFt) * n(v.widthFt);
      let btu = sqft * 25 + (v.topFloor ? 3500 : 0) + Math.max(0, n(v.occupants) - 2) * 600;
      const tons = btu / 12000;
      const rec = tons <= 1.05 ? "1.0 Ton" : tons <= 1.55 ? "1.5 Ton" : tons <= 2.1 ? "2.0 Ton" : "2.5+ Ton / Dual Split";
      return {
        metrics: [
          { label: "Recommended AC Size", value: rec, highlight: true },
          { label: "Calculated Cooling Load", value: `${fmtNum(btu, 0)} BTU/hr` },
          { label: "Exact Tonnage", value: `${fmtNum(tons, 2)} Ton` },
          { label: "Room Area", value: `${fmtNum(sqft, 0)} sq.ft` },
        ],
      };
    },
  }),
  // 18. Ceiling Fan Blade Span Sizer
  calcDef({
    slug: "ceiling-fan-room-cfm-sizer",
    hub: "lifestyle",
    title: "Ceiling Fan Blade Span & Room Airflow Sizer",
    description: "Find the recommended ceiling fan sweep size (mm/inch) and number of fans for any room area.",
    keywords: ["ceiling fan size calculator", "fan blade span"],
    fields: [
      numField("lengthFt", "Room Length (ft)", 13, { min: 4, max: 60 }),
      numField("widthFt", "Room Width (ft)", 11, { min: 4, max: 60 }),
    ],
    compute(v) {
      const sqft = n(v.lengthFt) * n(v.widthFt);
      const sweep = sqft <= 75 ? "900 mm (36 in)" : sqft <= 140 ? "1200 mm (48 in)" : sqft <= 225 ? "1400 mm (56 in)" : "2 × 1200 mm Fans";
      const cfm = sqft * 35;
      return {
        metrics: [
          { label: "Recommended Fan Sweep", value: sweep, highlight: true },
          { label: "Room Area", value: `${fmtNum(sqft, 0)} sq.ft` },
          { label: "Target Airflow", value: `${fmtNum(cfm, 0)} CFM` },
        ],
      };
    },
  }),
  // 19. Moving Box & Truck Estimator
  calcDef({
    slug: "moving-box-truck-volume-estimator",
    hub: "lifestyle",
    title: "House Shifting Box Count & Truck Volume Estimator",
    description: "Estimate cardboard boxes, packing tape rolls, and moving truck size needed for 1BHK, 2BHK, 3BHK, or studio moves.",
    keywords: ["moving box calculator", "house shifting truck size"],
    fields: [
      selField("homeSize", "Home Size", "2bhk", [
        { label: "Studio / 1RK", value: "studio" },
        { label: "1 BHK / 1 Bed", value: "1bhk" },
        { label: "2 BHK / 2 Bed", value: "2bhk" },
        { label: "3 BHK / 3 Bed", value: "3bhk" },
        { label: "4+ BHK / Villa", value: "4bhk" },
      ]),
      selField("clutter", "Belongings Density", "medium", [
        { label: "Minimalist", value: "low" },
        { label: "Average Household", value: "medium" },
        { label: "Packed / Books & Kitchen Heavy", value: "high" },
      ]),
    ],
    compute(v) {
      const baseBoxes: Record<string, number> = { studio: 18, "1bhk": 30, "2bhk": 48, "3bhk": 68, "4bhk": 90 };
      const mult: Record<string, number> = { low: 0.75, medium: 1, high: 1.35 };
      const boxes = Math.round((baseBoxes[s(v.homeSize, "2bhk")] ?? 48) * (mult[s(v.clutter, "medium")] ?? 1));
      const truck = boxes <= 25 ? "Tata Ace / Cargo Van (8 ft)" : boxes <= 50 ? "14 ft Eicher / 16 ft Box Truck" : boxes <= 75 ? "17–19 ft Medium Truck" : "20–24 ft Full Container Truck";
      return {
        metrics: [
          { label: "Estimated Packing Boxes", value: `${boxes} boxes`, highlight: true },
          { label: "Recommended Truck", value: truck },
          { label: "Packing Tape Rolls", value: `${Math.ceil(boxes / 8)} rolls` },
          { label: "Bubble Wrap Rolls", value: `${Math.ceil(boxes / 20)} rolls` },
        ],
      };
    },
  }),
  // 20. Storage Unit Size Estimator
  calcDef({
    slug: "storage-unit-size-estimator",
    hub: "lifestyle",
    title: "Self-Storage & Closet Space Volume Estimator",
    description: "Calculate total cubic feet / cubic meters needed for furniture, boxes, and appliances to pick the right storage unit.",
    keywords: ["storage unit size calculator", "cubic feet storage"],
    fields: [
      numField("medBoxes", "Medium Boxes (18×18×16 in)", 20, { min: 0 }),
      numField("sofasBeds", "Large Items (Beds / Sofas / Fridges)", 3, { min: 0 }),
      numField("tablesChairs", "Medium Items (Desks / Chairs / Bikes)", 5, { min: 0 }),
    ],
    compute(v) {
      const cuft = n(v.medBoxes) * 3 + n(v.sofasBeds) * 45 + n(v.tablesChairs) * 15;
      const sqft8ft = cuft / 7; // assuming 7 ft usable stack height
      const unit = sqft8ft <= 25 ? "5×5 ft (25 sq.ft)" : sqft8ft <= 50 ? "5×10 ft (50 sq.ft)" : sqft8ft <= 100 ? "10×10 ft (100 sq.ft)" : "10×15 or 10×20 ft";
      return {
        metrics: [
          { label: "Recommended Unit Size", value: unit, highlight: true },
          { label: "Total Volume", value: `${fmtNum(cuft, 0)} cu.ft` },
          { label: "Metric Volume", value: `${fmtNum(cuft * 0.0283, 1)} m³` },
        ],
      };
    },
  }),
  // 21. Event Seating & Catering Planner
  calcDef({
    slug: "event-seating-catering-planner",
    hub: "lifestyle",
    title: "Party & Event Food, Drink & Seating Planner",
    description: "Estimate food weight, beverages, plates, chairs, and table count for house parties and community gatherings.",
    keywords: ["party food quantity calculator", "event catering estimator"],
    fields: [
      numField("adults", "Adult Guests", 30, { min: 1, max: 2000 }),
      numField("kids", "Kids", 8, { min: 0, max: 500 }),
      numField("hours", "Event Duration (Hours)", 3, { min: 1, max: 12 }),
    ],
    compute(v) {
      const equiv = n(v.adults) + n(v.kids) * 0.6;
      const foodKg = equiv * 0.45;
      const drinksL = equiv * n(v.hours, 3) * 0.35;
      const tables8 = Math.ceil((n(v.adults) + n(v.kids)) / 8);
      return {
        metrics: [
          { label: "Total Cooked Food", value: `${fmtNum(foodKg, 1)} kg`, highlight: true },
          { label: "Beverages Needed", value: `${fmtNum(drinksL, 1)} L` },
          { label: "8-Seater Tables", value: `${tables8} tables` },
          { label: "Plates & Napkins (+15%)", value: `${Math.ceil((n(v.adults) + n(v.kids)) * 1.15)}` },
        ],
      };
    },
  }),
  // 22. Coffee-to-Water Brew Ratio
  calcDef({
    slug: "coffee-water-brew-ratio-calculator",
    hub: "lifestyle",
    title: "Coffee-to-Water Brew Ratio & Grind Weight Calculator",
    description: "Calculate exact coffee bean grams and water milliliters for Pour Over, French Press, Espresso, AeroPress, and Cold Brew.",
    keywords: ["coffee ratio calculator", "french press grams water"],
    fields: [
      selField("method", "Brew Method", "pourover", [
        { label: "Pour Over / Drip (1:16)", value: "pourover" },
        { label: "French Press (1:15)", value: "french" },
        { label: "AeroPress (1:14)", value: "aeropress" },
        { label: "Espresso (1:2)", value: "espresso" },
        { label: "Cold Brew Concentrate (1:8)", value: "coldbrew" },
      ]),
      numField("cups", "Number of Cups / Servings", 2, { min: 1, max: 20 }),
      numField("cupMl", "Water Per Cup (ml)", 240, { min: 30, max: 500, step: 10 }),
    ],
    compute(v) {
      const ratios: Record<string, number> = { pourover: 16, french: 15, aeropress: 14, espresso: 2, coldbrew: 8 };
      const ratio = ratios[s(v.method, "pourover")] ?? 16;
      const waterMl = n(v.cups) * n(v.cupMl);
      const coffeeG = waterMl / ratio;
      return {
        metrics: [
          { label: "Coffee Grounds Needed", value: `${fmtNum(coffeeG, 1)} g`, highlight: true },
          { label: "Total Water", value: `${fmtNum(waterMl, 0)} ml` },
          { label: "Brew Ratio", value: `1 : ${ratio}` },
          { label: "Approx. Tablespoons", value: `${fmtNum(coffeeG / 5.5, 1)} tbsp` },
        ],
      };
    },
  }),
  // 23. Shoe Size International Converter
  calcDef({
    slug: "shoe-size-international-converter",
    hub: "lifestyle",
    title: "Global Shoe Size Converter (US, UK, EU, India, CM)",
    description: "Convert men's, women's, and kids' shoe sizes across US, UK, EU, India, and foot length in cm/inches.",
    keywords: ["shoe size converter", "uk to us shoe size"],
    fields: [
      selField("gender", "Sizing Chart", "men", [
        { label: "Men's", value: "men" },
        { label: "Women's", value: "women" },
      ]),
      numField("usSize", "US Shoe Size", 9, { min: 4, max: 16, step: 0.5 }),
    ],
    compute(v) {
      const us = n(v.usSize, 9);
      const isWomen = s(v.gender) === "women";
      const uk = isWomen ? us - 2 : us - 1;
      const eu = Math.round(isWomen ? us + 31 : us + 33);
      const cm = (isWomen ? us + 16 : us + 17.5) * 0.846;
      return {
        metrics: [
          { label: "UK / India Size", value: fmtNum(uk, 1), highlight: true },
          { label: "EU Size", value: String(eu) },
          { label: "Foot Length (CM)", value: `${fmtNum(cm, 1)} cm` },
          { label: "Foot Length (Inches)", value: `${fmtNum(cm / 2.54, 2)} in` },
        ],
      };
    },
  }),
  // 24. Ring & Bangle Size Converter
  calcDef({
    slug: "ring-bracelet-size-converter",
    hub: "lifestyle",
    title: "Ring & Bangle Size Converter (US, UK, India, mm)",
    description: "Convert ring diameter/circumference (mm) into US, UK, EU, and Indian ring/bangle sizes accurately.",
    keywords: ["ring size converter", "indian ring size chart"],
    fields: [
      numField("diameterMm", "Inner Ring Diameter (mm)", 17.3, { min: 13, max: 24, step: 0.1 }),
    ],
    compute(v) {
      const d = n(v.diameterMm, 17.3);
      const circ = d * Math.PI;
      const us = Math.max(1, (d - 11.54) / 0.8128);
      const india = Math.round(us * 2.1 + 1);
      const eu = Math.round(circ);
      return {
        metrics: [
          { label: "US Ring Size", value: fmtNum(us, 1), highlight: true },
          { label: "Indian Ring Size", value: String(india) },
          { label: "EU / ISO Size", value: String(eu) },
          { label: "Inner Circumference", value: `${fmtNum(circ, 1)} mm` },
        ],
      };
    },
  }),
  // 25. Screen Viewing Distance & PPI
  calcDef({
    slug: "screen-viewing-distance-calculator",
    hub: "lifestyle",
    title: "TV & Monitor Optimal Viewing Distance & PPI Calculator",
    description: "Find ideal sofa-to-TV viewing distance, pixel density (PPI), and ergonomic desk monitor spacing.",
    keywords: ["tv viewing distance calculator", "monitor ppi calculator"],
    fields: [
      numField("diagIn", "Screen Diagonal (Inches)", 55, { min: 10, max: 150, step: 1 }),
      numField("resW", "Horizontal Resolution (px)", 3840, { min: 640, max: 7680 }),
      numField("resH", "Vertical Resolution (px)", 2160, { min: 480, max: 4320 }),
    ],
    compute(v) {
      const diag = Math.max(5, n(v.diagIn, 55));
      const ppi = Math.hypot(n(v.resW), n(v.resH)) / diag;
      const minFt = (diag * 1.2) / 12;
      const maxFt = (diag * 2.0) / 12;
      return {
        metrics: [
          { label: "Ideal 4K Viewing Range", value: `${fmtNum(minFt, 1)} – ${fmtNum(maxFt, 1)} ft`, highlight: true },
          { label: "Pixel Density", value: `${fmtNum(ppi, 1)} PPI` },
          { label: "Metric Distance", value: `${fmtNum(minFt * 0.3048, 1)} – ${fmtNum(maxFt * 0.3048, 1)} m` },
        ],
      };
    },
  }),
  // 26. File Download & Upload Time
  calcDef({
    slug: "wifi-download-transfer-time",
    hub: "lifestyle",
    title: "File Download & Upload Time Calculator (Mbps vs MB/s)",
    description: "Calculate exact download or upload time for large files, backups, or games at your real internet speed.",
    keywords: ["download time calculator", "mbps to mbps transfer"],
    fields: [
      numField("sizeGb", "File Size (GB)", 25, { min: 0.01, step: 0.5 }),
      numField("speedMbps", "Internet Speed (Mbps)", 100, { min: 0.5, step: 5 }),
      numField("overheadPct", "Protocol Overhead (%)", 10, { min: 0, max: 40, step: 2 }),
    ],
    compute(v) {
      const effMbps = n(v.speedMbps, 100) * (1 - n(v.overheadPct, 10) / 100);
      const mbPerSec = effMbps / 8;
      const totalMb = n(v.sizeGb) * 1024;
      const secs = totalMb / Math.max(0.01, mbPerSec);
      const mins = Math.floor(secs / 60);
      return {
        metrics: [
          { label: "Estimated Transfer Time", value: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m ${Math.round(secs % 60)}s`, highlight: true },
          { label: "Effective Speed", value: `${fmtNum(mbPerSec, 2)} MB/s` },
          { label: "Total Megabytes", value: `${fmtNum(totalMb, 0)} MB` },
        ],
      };
    },
  }),
  // 27. Photo Print Size & Megapixel Quality
  calcDef({
    slug: "photo-print-dpi-aspect-sizer",
    hub: "lifestyle",
    title: "Photo Print Size & Megapixel Quality Checker",
    description: "Check maximum crisp print dimensions (4x6, 8x10, A4, Poster) from your image pixel resolution at 150–300 DPI.",
    keywords: ["photo print size calculator", "pixels to inches 300 dpi"],
    fields: [
      numField("pxW", "Image Width (px)", 4000, { min: 100, step: 100 }),
      numField("pxH", "Image Height (px)", 3000, { min: 100, step: 100 }),
      numField("dpi", "Target Print DPI (300 Sharp / 150 Poster)", 300, { min: 72, max: 600, step: 25 }),
    ],
    compute(v) {
      const dpi = Math.max(72, n(v.dpi, 300));
      const wIn = n(v.pxW) / dpi;
      const hIn = n(v.pxH) / dpi;
      const mp = (n(v.pxW) * n(v.pxH)) / 1000000;
      return {
        metrics: [
          { label: `Max Print at ${dpi} DPI`, value: `${fmtNum(wIn, 1)} × ${fmtNum(hIn, 1)} in`, highlight: true },
          { label: "Metric Print Size", value: `${fmtNum(wIn * 2.54, 1)} × ${fmtNum(hIn * 2.54, 1)} cm` },
          { label: "Resolution", value: `${fmtNum(mp, 2)} MP` },
        ],
      };
    },
  }),
  // 28. Reading Glasses Diopter Estimator
  calcDef({
    slug: "reading-glasses-diopter-estimator",
    hub: "lifestyle",
    title: "Reading Print Magnification & Focal Distance Helper",
    description: "Understand lens diopter to focal distance in cm/inches and recommended font size for comfortable reading.",
    keywords: ["diopter focal distance calculator", "reading lens power"],
    fields: [
      numField("diopters", "Lens Power (Diopters, e.g. +1.5)", 1.5, { min: 0.25, max: 6, step: 0.25 }),
    ],
    compute(v) {
      const d = Math.max(0.25, n(v.diopters, 1.5));
      const focalCm = 100 / d;
      const mag = 1 + d / 4;
      return {
        metrics: [
          { label: "Focal Distance", value: `${fmtNum(focalCm, 1)} cm`, highlight: true },
          { label: "Focal Distance (Inches)", value: `${fmtNum(focalCm / 2.54, 1)} in` },
          { label: "Angular Magnification", value: `${fmtNum(mag, 2)}×` },
        ],
      };
    },
  }),
  // 29. Parcel Volumetric Weight Calculator
  calcDef({
    slug: "parcel-volumetric-weight-calculator",
    hub: "lifestyle",
    title: "Courier Volumetric & Chargeable Weight Calculator",
    description: "Calculate volumetric (DIM) weight vs actual weight for domestic and international couriers using L×W×H divisor.",
    keywords: ["volumetric weight calculator", "dim weight courier"],
    fields: [
      numField("lenCm", "Length (cm)", 40, { min: 1 }),
      numField("widCm", "Width (cm)", 30, { min: 1 }),
      numField("hgtCm", "Height (cm)", 25, { min: 1 }),
      numField("actualKg", "Actual Scale Weight (kg)", 4.2, { min: 0.1, step: 0.1 }),
      numField("divisor", "DIM Divisor (5000 Intl / 4500 Domestic)", 5000, { min: 3000, max: 6000, step: 500 }),
    ],
    compute(v) {
      const volKg = (n(v.lenCm) * n(v.widCm) * n(v.hgtCm)) / Math.max(1000, n(v.divisor, 5000));
      const chargeable = Math.max(volKg, n(v.actualKg));
      return {
        metrics: [
          { label: "Chargeable Weight", value: `${fmtNum(chargeable, 2)} kg`, highlight: true },
          { label: "Volumetric Weight", value: `${fmtNum(volKg, 2)} kg` },
          { label: "Actual Weight", value: `${fmtNum(n(v.actualKg), 2)} kg` },
          { label: "Billing Basis", value: volKg > n(v.actualKg) ? "Volumetric" : "Actual Scale" },
        ],
      };
    },
  }),
  // 30. Habit Streak Consistency Score
  calcDef({
    slug: "habit-streak-consistency-score",
    hub: "lifestyle",
    title: "Habit Consistency Rate & 21/66/90-Day Streak Planner",
    description: "Measure habit adherence percentage, miss-day recovery buffer, and projected milestone dates.",
    keywords: ["habit consistency calculator", "habit streak tracker"],
    fields: [
      numField("totalDays", "Days Since Starting", 30, { min: 1, max: 3650 }),
      numField("completedDays", "Days Completed", 24, { min: 0, max: 3650 }),
      numField("targetDays", "Goal Milestone (21 / 66 / 90 Days)", 66, { min: 7, max: 365 }),
    ],
    compute(v) {
      const total = Math.max(1, n(v.totalDays, 30));
      const done = Math.min(total, Math.max(0, n(v.completedDays, 24)));
      const rate = done / total;
      const daysToGoal = rate > 0 ? Math.max(0, Math.ceil((n(v.targetDays, 66) - done) / rate)) : 0;
      return {
        metrics: [
          { label: "Consistency Rate", value: `${fmtNum(rate * 100, 1)}%`, highlight: true },
          { label: "Missed Days", value: String(total - done) },
          { label: "Est. Days to Milestone", value: rate > 0 ? `${daysToGoal} days` : "N/A" },
        ],
      };
    },
  }),

  // =========================================================================
  // Date, Time and Calendar (20)
  // =========================================================================
  calcDef({
    slug: "world-meeting-time-overlap",
    hub: "lifestyle",
    title: "International Meeting Time Overlap & Fair Slot Finder",
    description: "Find overlapping business hours between two or three global time zones (IST, EST, PST, GMT, CET, SGT, JST).",
    keywords: ["international meeting time planner", "timezone overlap finder"],
    fields: [
      numField("utcOffsetA", "Team A UTC Offset (e.g. 5.5 for IST)", 5.5, { min: -12, max: 14, step: 0.5 }),
      numField("utcOffsetB", "Team B UTC Offset (e.g. -5 for EST)", -5, { min: -12, max: 14, step: 0.5 }),
      numField("workStart", "Workday Start Hour (0–23)", 9, { min: 0, max: 23 }),
      numField("workEnd", "Workday End Hour (0–23)", 18, { min: 1, max: 24 }),
    ],
    compute(v) {
      const aOff = n(v.utcOffsetA, 5.5);
      const bOff = n(v.utcOffsetB, -5);
      const start = n(v.workStart, 9);
      const end = n(v.workEnd, 18);
      const overlapSlots: string[] = [];
      for (let utc = 0; utc < 24; utc += 0.5) {
        const aHr = ((utc + aOff) % 24 + 24) % 24;
        const bHr = ((utc + bOff) % 24 + 24) % 24;
        if (aHr >= start && aHr < end && bHr >= start && bHr < end) {
          const ah = `${String(Math.floor(aHr)).padStart(2, "0")}:${aHr % 1 ? "30" : "00"}`;
          const bh = `${String(Math.floor(bHr)).padStart(2, "0")}:${bHr % 1 ? "30" : "00"}`;
          overlapSlots.push(`A ${ah} / B ${bh}`);
        }
      }
      const diff = aOff - bOff;
      return {
        metrics: [
          { label: "Time Difference (A - B)", value: `${diff >= 0 ? "+" : ""}${diff} hrs`, highlight: true },
          { label: "Overlap Window", value: overlapSlots.length ? `${fmtNum(overlapSlots.length * 0.5, 1)} hrs/day` : "0 hrs (Async)" },
          { label: "First Overlapping Slot", value: overlapSlots[0] ?? "No standard 9-6 overlap" },
        ],
      };
    },
  }),
  calcDef({
    slug: "iso-week-number-finder",
    hub: "lifestyle",
    title: "ISO Week Number, Day of Year & Quarter Calculator",
    description: "Get ISO-8601 week number (1–53), Julian day of year, quarter, and leap-year status for any date.",
    keywords: ["iso week number calculator", "day of year finder"],
    fields: [dateField("date", "Select Date", "2026-12-26")],
    compute(v) {
      const d = parseSafeDate(v.date, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid date (YYYY-MM-DD)." };
      const target = new Date(d.valueOf());
      const dayNr = (d.getUTCDay() + 6) % 7;
      target.setUTCDate(target.getUTCDate() - dayNr + 3);
      const firstThursday = target.valueOf();
      target.setUTCMonth(0, 1);
      if (target.getUTCDay() !== 4) {
        target.setUTCMonth(0, 1 + ((4 - target.getUTCDay() + 7) % 7));
      }
      const isoWeek = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
      const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86400000) + 1;
      const quarter = Math.floor(d.getUTCMonth() / 3) + 1;
      return {
        metrics: [
          { label: "ISO Week Number", value: `Week ${isoWeek}`, highlight: true },
          { label: "Day of Year", value: `${dayOfYear} / 365` },
          { label: "Calendar Quarter", value: `Q${quarter}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "billing-cycle-proration-days",
    hub: "lifestyle",
    title: "Subscription & Rent Proration Days Calculator",
    description: "Calculate exact prorated amount for partial month rent, SaaS subscriptions, or utility cycles.",
    keywords: ["proration calculator", "prorated rent days"],
    fields: [
      numField("monthlyFee", "Full Monthly Fee / Rent", 24000, { min: 1, step: 100 }),
      numField("daysUsed", "Days Used in Cycle", 12, { min: 1, max: 31 }),
      numField("daysInMonth", "Total Days in Month (28/30/31)", 30, { min: 28, max: 31 }),
    ],
    compute(v) {
      const daily = n(v.monthlyFee) / Math.max(1, n(v.daysInMonth, 30));
      const prorated = daily * n(v.daysUsed);
      return {
        metrics: [
          { label: "Prorated Amount", value: fmtNum(prorated, 2), highlight: true },
          { label: "Daily Rate", value: fmtNum(daily, 2) },
          { label: "Unused Credit", value: fmtNum(Math.max(0, n(v.monthlyFee) - prorated), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "countdown-milestone-date-adder",
    hub: "lifestyle",
    title: "Add or Subtract Days, Weeks & Months to Date Calculator",
    description: "Find the exact future or past calendar date by adding/subtracting days, weeks, months, or years.",
    keywords: ["add days to date calculator", "90 days from today"],
    fields: [
      dateField("startDate", "Start Date", "2026-12-26"),
      numField("daysOffset", "Days to Add (+ or -)", 90, { min: -36500, max: 36500 }),
      numField("monthsOffset", "Months to Add (+ or -)", 0, { min: -1200, max: 1200 }),
    ],
    compute(v) {
      const d = parseSafeDate(v.startDate, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid start date (YYYY-MM-DD)." };
      d.setUTCMonth(d.getUTCMonth() + clamp(Math.round(n(v.monthsOffset)), -1200, 1200));
      d.setUTCDate(d.getUTCDate() + clamp(Math.round(n(v.daysOffset)), -36500, 36500));
      const weekday = d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
      return {
        metrics: [
          { label: "Resulting Date", value: d.toISOString().slice(0, 10), highlight: true },
          { label: "Day of Week", value: weekday },
        ],
      };
    },
  }),
  calcDef({
    slug: "shift-rotation-hours-calculator",
    hub: "lifestyle",
    title: "Work Shift Hours, Break Deduction & Overtime Calculator",
    description: "Calculate net payable work hours per shift and weekly overtime after unpaid meal/break deductions.",
    keywords: ["shift hours calculator", "timesheet hours"],
    fields: [
      numField("shiftHrs", "Gross Shift Length (Hours)", 9, { min: 1, max: 24, step: 0.5 }),
      numField("breakMins", "Unpaid Break (Minutes)", 45, { min: 0, max: 180, step: 15 }),
      numField("shiftsWeek", "Shifts Per Week", 5, { min: 1, max: 7 }),
      numField("stdWeekHrs", "Standard Weekly Threshold (hrs)", 40, { min: 1, max: 60 }),
    ],
    compute(v) {
      const netShift = Math.max(0, n(v.shiftHrs) - n(v.breakMins) / 60);
      const weeklyNet = netShift * n(v.shiftsWeek);
      const overtime = Math.max(0, weeklyNet - n(v.stdWeekHrs, 40));
      return {
        metrics: [
          { label: "Net Payable / Shift", value: `${fmtNum(netShift, 2)} hrs`, highlight: true },
          { label: "Weekly Net Hours", value: `${fmtNum(weeklyNet, 2)} hrs` },
          { label: "Weekly Overtime", value: `${fmtNum(overtime, 2)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "leap-year-birthday-planner",
    hub: "lifestyle",
    title: "Leap Year Checker & Next Century Leap Years List",
    description: "Check whether any year (1582–3000) is a Gregorian leap year and view upcoming leap years.",
    keywords: ["leap year checker", "is this a leap year"],
    fields: [numField("year", "Year", 2028, { min: 1582, max: 3000 })],
    compute(v) {
      const y = Math.round(n(v.year, 2028));
      const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      const next: number[] = [];
      for (let i = y + 1; next.length < 5; i++) {
        if ((i % 4 === 0 && i % 100 !== 0) || i % 400 === 0) next.push(i);
      }
      return {
        metrics: [
          { label: `Year ${y}`, value: isLeap ? "Leap Year (366 days)" : "Common Year (365 days)", highlight: true },
          { label: "Upcoming Leap Years", value: next.join(", ") },
        ],
      };
    },
  }),
  calcDef({
    slug: "flight-jet-lag-recovery-planner",
    hub: "lifestyle",
    title: "Flight Time Zone Crossing & Jet Lag Adjustment Planner",
    description: "Calculate time zone difference, direction (east/west), and estimated days to adapt sleep schedule.",
    keywords: ["jet lag recovery calculator", "time zones crossed"],
    fields: [
      numField("originUtc", "Origin UTC Offset", 5.5, { min: -12, max: 14, step: 0.5 }),
      numField("destUtc", "Destination UTC Offset", -5, { min: -12, max: 14, step: 0.5 }),
      selField("direction", "Travel Direction", "west", [
        { label: "Westbound (Easier to Adapt)", value: "west" },
        { label: "Eastbound (Harder to Adapt)", value: "east" },
      ]),
    ],
    compute(v) {
      const zones = Math.abs(n(v.destUtc) - n(v.originUtc));
      const capped = zones > 12 ? 24 - zones : zones;
      const days = s(v.direction) === "east" ? capped * 1 : capped * 0.65;
      return {
        metrics: [
          { label: "Time Zones Crossed", value: `${fmtNum(capped, 1)} hrs`, highlight: true },
          { label: "Est. Adaptation Time", value: `${fmtNum(days, 1)} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "age-gap-two-dates-calculator",
    hub: "lifestyle",
    title: "Exact Age Difference Between Two Birthdates",
    description: "Calculate exact age gap in years, months, days, and total days between two people or events.",
    keywords: ["age difference calculator", "gap between two birthdays"],
    fields: [
      dateField("dateA", "First Date / Birthdate", "1994-05-12"),
      dateField("dateB", "Second Date / Birthdate", "1997-11-28"),
    ],
    compute(v) {
      const a = parseSafeDate(v.dateA, "1994-05-12");
      const b = parseSafeDate(v.dateB, "1997-11-28");
      if (!a || !b) return { metrics: [], error: "Please enter valid dates (YYYY-MM-DD)." };
      const [early, late] = a <= b ? [a, b] : [b, a];
      const totalDays = Math.round((late.getTime() - early.getTime()) / 86400000);
      let yrs = late.getUTCFullYear() - early.getUTCFullYear();
      let mos = late.getUTCMonth() - early.getUTCMonth();
      let dys = late.getUTCDate() - early.getUTCDate();
      if (dys < 0) {
        mos -= 1;
        dys += 30;
      }
      if (mos < 0) {
        yrs -= 1;
        mos += 12;
      }
      return {
        metrics: [
          { label: "Exact Age Gap", value: `${yrs}y ${mos}m ${dys}d`, highlight: true },
          { label: "Total Days Apart", value: `${fmtNum(totalDays, 0)} days` },
          { label: "Total Weeks Apart", value: `${fmtNum(totalDays / 7, 1)} weeks` },
        ],
      };
    },
  }),
  calcDef({
    slug: "quarter-fiscal-dates-finder",
    hub: "lifestyle",
    title: "Calendar & Fiscal Quarter Start/End Date Finder",
    description: "Find exact start/end dates and remaining days for Calendar (Jan–Dec) or Indian/UK Fiscal (Apr–Mar) quarters.",
    keywords: ["fiscal quarter calculator", "q1 q2 q3 q4 dates"],
    fields: [
      dateField("refDate", "Reference Date", "2026-12-26"),
      selField("system", "Quarter System", "india", [
        { label: "Indian / UK Fiscal (Apr–Mar)", value: "india" },
        { label: "Calendar Year (Jan–Dec)", value: "cal" },
      ]),
    ],
    compute(v) {
      const d = parseSafeDate(v.refDate, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid reference date (YYYY-MM-DD)." };
      const m = d.getUTCMonth();
      const y = d.getUTCFullYear();
      const calQ = Math.floor(m / 3) + 1;
      const q = s(v.system) === "india" ? ((calQ + 2) % 4) + 1 : calQ;
      const qStartMonth = (calQ - 1) * 3;
      const qEnd = new Date(Date.UTC(y, qStartMonth + 3, 0));
      const daysLeft = Math.max(0, Math.round((qEnd.getTime() - d.getTime()) / 86400000));
      return {
        metrics: [
          { label: "Current Quarter", value: `Q${q}`, highlight: true },
          { label: "Quarter Ends On", value: qEnd.toISOString().slice(0, 10) },
          { label: "Days Left in Quarter", value: `${daysLeft} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "time-duration-sum-calculator",
    hub: "lifestyle",
    title: "Hours, Minutes & Seconds Duration Adder",
    description: "Add or subtract multiple time durations (HH:MM:SS) for podcasts, playlists, workouts, and timesheets.",
    keywords: ["time duration adder", "add hours and minutes"],
    fields: [
      textField("durations", "Comma-Separated Durations (HH:MM:SS or MM:SS)", "12:45, 08:30, 1:05:15, 22:10"),
    ],
    compute(v) {
      const parts = s(v.durations).split(",").map((p) => p.trim()).filter(Boolean);
      let totalSecs = 0;
      for (const p of parts) {
        const segs = p.split(":").map(Number);
        if (segs.some((x) => !Number.isFinite(x))) continue;
        if (segs.length === 3) totalSecs += segs[0] * 3600 + segs[1] * 60 + segs[2];
        else if (segs.length === 2) totalSecs += segs[0] * 60 + segs[1];
        else if (segs.length === 1) totalSecs += segs[0];
      }
      const h = Math.floor(totalSecs / 3600);
      const m = Math.floor((totalSecs % 3600) / 60);
      const sec = Math.round(totalSecs % 60);
      return {
        metrics: [
          { label: "Total Duration", value: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`, highlight: true },
          { label: "Total Minutes", value: fmtNum(totalSecs / 60, 2) },
          { label: "Items Summed", value: String(parts.length) },
        ],
      };
    },
  }),
  calcDef({
    slug: "decimal-hours-to-hhmm",
    hub: "lifestyle",
    title: "Decimal Hours to Hours:Minutes Converter (Payroll)",
    description: "Convert decimal hours (e.g., 7.75 hrs) to HH:MM format and vice versa for accurate payroll and freelancing.",
    keywords: ["decimal hours converter", "payroll time converter"],
    fields: [
      numField("decHours", "Decimal Hours (e.g. 7.75)", 7.75, { min: 0, max: 1000, step: 0.05 }),
      numField("hourlyRate", "Hourly Rate (Optional)", 50, { min: 0, step: 5 }),
    ],
    compute(v) {
      const dec = Math.max(0, n(v.decHours));
      const h = Math.floor(dec);
      const m = Math.round((dec - h) * 60);
      return {
        metrics: [
          { label: "HH:MM Format", value: `${h}h ${String(m).padStart(2, "0")}m`, highlight: true },
          { label: "Total Minutes", value: `${Math.round(dec * 60)} mins` },
          { label: "Payable Amount", value: fmtNum(dec * n(v.hourlyRate), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "visa-90-180-stay-calculator",
    hub: "lifestyle",
    title: "90/180-Day Visa Stay & Passport Validity Checker",
    description: "Track days used in a rolling 180-day Schengen/tourist window and verify 6-month passport validity before travel.",
    keywords: ["90 180 visa stay calculator", "passport 6 month rule"],
    fields: [
      numField("daysUsed", "Days Already Stayed in Last 180 Days", 42, { min: 0, max: 180 }),
      dateField("tripStart", "Planned Departure Date", "2026-12-26"),
      dateField("passportExpiry", "Passport Expiry Date", "2027-08-15"),
    ],
    compute(v) {
      const rem = Math.max(0, 90 - n(v.daysUsed));
      const start = parseSafeDate(v.tripStart, "2026-12-26");
      const exp = parseSafeDate(v.passportExpiry, "2027-08-15");
      if (!start || !exp) return { metrics: [], error: "Please enter valid travel and expiry dates (YYYY-MM-DD)." };
      const validityDays = Math.round((exp.getTime() - start.getTime()) / 86400000);
      return {
        metrics: [
          { label: "Remaining 90-Day Allowance", value: `${rem} days`, highlight: true },
          { label: "Passport Validity at Travel", value: `${validityDays} days` },
          { label: "6-Month Rule Status", value: validityDays >= 180 ? "Passes 6-Month Rule" : "Renew Passport Soon" },
        ],
      };
    },
  }),
  calcDef({
    slug: "pregnancy-due-date-trimester",
    hub: "lifestyle",
    title: "Pregnancy Due Date & Trimester Milestone Estimator",
    description: "Estimate expected due date (Naegele's rule), current gestational week, and trimester transition dates.",
    keywords: ["pregnancy due date calculator", "trimester dates"],
    fields: [
      dateField("lmp", "First Day of Last Menstrual Period (LMP)", "2026-06-01"),
    ],
    compute(v) {
      const lmp = parseSafeDate(v.lmp, "2026-06-01");
      if (!lmp) return { metrics: [], error: "Please enter a valid LMP date (YYYY-MM-DD)." };
      const due = new Date(lmp);
      due.setUTCDate(due.getUTCDate() + 280);
      const t2 = new Date(lmp);
      t2.setUTCDate(t2.getUTCDate() + 98);
      const t3 = new Date(lmp);
      t3.setUTCDate(t3.getUTCDate() + 196);
      return {
        metrics: [
          { label: "Estimated Due Date (40w)", value: due.toISOString().slice(0, 10), highlight: true },
          { label: "2nd Trimester Starts (14w)", value: t2.toISOString().slice(0, 10) },
          { label: "3rd Trimester Starts (28w)", value: t3.toISOString().slice(0, 10) },
        ],
      };
    },
  }),
  calcDef({
    slug: "anniversary-milestone-finder",
    hub: "lifestyle",
    title: "1000-Day & 10,000-Day Life Milestone Date Finder",
    description: "Discover exact dates when you or a relationship reach 1,000, 5,000, 10,000, or 25,000 days.",
    keywords: ["10000 days old calculator", "life milestone date"],
    fields: [
      dateField("startDate", "Birthdate or Anniversary Date", "2000-01-01"),
      numField("targetDays", "Milestone Days (e.g. 10000)", 10000, { min: 100, max: 50000, step: 500 }),
    ],
    compute(v) {
      const start = parseSafeDate(v.startDate, "2000-01-01");
      if (!start) return { metrics: [], error: "Please enter a valid start date (YYYY-MM-DD)." };
      const days = clamp(Math.round(n(v.targetDays, 10000)), 1, 50000);
      const target = new Date(start);
      target.setUTCDate(target.getUTCDate() + days);
      return {
        metrics: [
          { label: `${fmtNum(days, 0)}-Day Milestone Date`, value: target.toISOString().slice(0, 10), highlight: true },
          { label: "Equivalent Years", value: `${fmtNum(days / 365.2425, 2)} years` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pomodoro-session-schedule-builder",
    hub: "lifestyle",
    title: "Pomodoro & Deep Work Session End-Time Planner",
    description: "Calculate total focus minutes, break cycles, and exact finish time for N Pomodoro intervals.",
    keywords: ["pomodoro schedule calculator", "deep work planner"],
    fields: [
      numField("cycles", "Number of Focus Cycles", 4, { min: 1, max: 16 }),
      numField("focusMins", "Focus Block (Minutes)", 25, { min: 10, max: 90, step: 5 }),
      numField("breakMins", "Short Break (Minutes)", 5, { min: 2, max: 30 }),
    ],
    compute(v) {
      const cycles = Math.max(1, Math.round(n(v.cycles, 4)));
      const focusTotal = cycles * n(v.focusMins, 25);
      const breakTotal = Math.max(0, cycles - 1) * n(v.breakMins, 5);
      const total = focusTotal + breakTotal;
      return {
        metrics: [
          { label: "Total Session Duration", value: `${Math.floor(total / 60)}h ${total % 60}m`, highlight: true },
          { label: "Net Focus Time", value: `${focusTotal} mins` },
          { label: "Total Break Time", value: `${breakTotal} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "business-sla-deadline-calculator",
    hub: "lifestyle",
    title: "Business Hours SLA & Turnaround Deadline Calculator",
    description: "Compute exact ticket/contract SLA due date excluding weekends and non-working hours.",
    keywords: ["sla deadline calculator", "working hours due date"],
    fields: [
      dateField("startDate", "Ticket / Request Date", "2026-12-26"),
      numField("slaHours", "SLA Turnaround (Business Hours)", 24, { min: 1, max: 500 }),
      numField("hoursPerDay", "Business Hours / Workday", 8, { min: 1, max: 24 }),
    ],
    compute(v) {
      const workDaysNeeded = clamp(Math.ceil(n(v.slaHours, 24) / Math.max(1, n(v.hoursPerDay, 8))), 1, 2000);
      const d = parseSafeDate(v.startDate, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid start date (YYYY-MM-DD)." };
      let added = 0;
      while (added < workDaysNeeded) {
        d.setUTCDate(d.getUTCDate() + 1);
        const day = d.getUTCDay();
        if (day !== 0 && day !== 6) added++;
      }
      return {
        metrics: [
          { label: "SLA Due Date", value: d.toISOString().slice(0, 10), highlight: true },
          { label: "Business Days Required", value: `${workDaysNeeded} workdays` },
        ],
      };
    },
  }),
  calcDef({
    slug: "weekday-occurrences-in-year",
    hub: "lifestyle",
    title: "Count Mondays/Fridays/Weekends Between Dates",
    description: "Count exact occurrences of any chosen weekday (e.g., Fridays or Saturdays) between two calendar dates.",
    keywords: ["count weekdays between dates", "how many mondays in year"],
    fields: [
      dateField("startDate", "Start Date", "2026-01-01"),
      dateField("endDate", "End Date", "2026-12-31"),
      selField("weekday", "Target Weekday", "5", [
        { label: "Sunday", value: "0" },
        { label: "Monday", value: "1" },
        { label: "Tuesday", value: "2" },
        { label: "Wednesday", value: "3" },
        { label: "Thursday", value: "4" },
        { label: "Friday", value: "5" },
        { label: "Saturday", value: "6" },
      ]),
    ],
    compute(v) {
      const start = new Date(`${s(v.startDate, "2026-01-01")}T00:00:00Z`);
      const end = new Date(`${s(v.endDate, "2026-12-31")}T00:00:00Z`);
      const target = Number(v.weekday ?? 5);
      let count = 0;
      let weekends = 0;
      const cur = new Date(start);
      let guard = 0;
      while (cur <= end && guard < 20000) {
        const day = cur.getUTCDay();
        if (day === target) count++;
        if (day === 0 || day === 6) weekends++;
        cur.setUTCDate(cur.getUTCDate() + 1);
        guard++;
      }
      return {
        metrics: [
          { label: "Matching Weekday Count", value: String(count), highlight: true },
          { label: "Weekend Days (Sat+Sun)", value: String(weekends) },
          { label: "Total Span Days", value: String(guard) },
        ],
      };
    },
  }),
  calcDef({
    slug: "unix-epoch-batch-converter",
    hub: "lifestyle",
    title: "Unix Epoch (Seconds/ms) & ISO-8601 Date Converter",
    description: "Convert Unix timestamps in seconds or milliseconds to local, UTC, and ISO-8601 date strings.",
    keywords: ["unix epoch date converter", "milliseconds to date"],
    fields: [
      numField("epoch", "Unix Timestamp (Seconds or ms)", 1798281600, { min: 0, step: 1 }),
    ],
    compute(v) {
      const raw = n(v.epoch, 1798281600);
      const ms = raw > 1e12 ? raw : raw * 1000;
      const d = new Date(ms);
      return {
        metrics: [
          { label: "ISO-8601 UTC", value: d.toISOString(), highlight: true },
          { label: "Detected Unit", value: raw > 1e12 ? "Milliseconds" : "Seconds" },
          { label: "UTC String", value: d.toUTCString() },
        ],
      };
    },
  }),
  calcDef({
    slug: "golden-hour-solar-noon-estimator",
    hub: "lifestyle",
    title: "Solar Noon, Day Length & Golden Hour Estimator",
    description: "Estimate daylight duration, solar noon, and approximate golden hour windows by latitude and day of year.",
    keywords: ["daylight length calculator", "golden hour estimator"],
    fields: [
      numField("latitude", "Latitude (°N positive, °S negative)", 28.6, { min: -66, max: 66, step: 0.5 }),
      numField("dayOfYear", "Day of Year (1–365)", 172, { min: 1, max: 365 }),
    ],
    compute(v) {
      const latRad = (n(v.latitude, 28.6) * Math.PI) / 180;
      const decl = 23.44 * (Math.PI / 180) * Math.sin(((2 * Math.PI) / 365) * (n(v.dayOfYear, 172) - 81));
      const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(decl)));
      const dayHrs = (2 * Math.acos(cosH) * 180) / Math.PI / 15;
      const sunrise = 12 - dayHrs / 2;
      const sunset = 12 + dayHrs / 2;
      const fmtHr = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
      return {
        metrics: [
          { label: "Daylight Duration", value: `${fmtNum(dayHrs, 2)} hrs`, highlight: true },
          { label: "Approx. Solar Sunrise", value: fmtHr(sunrise) },
          { label: "Evening Golden Hour", value: `${fmtHr(sunset - 1)} – ${fmtHr(sunset)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "recurring-event-dates-generator",
    hub: "lifestyle",
    title: "Recurring Event & Bi-Weekly Payday Date Generator",
    description: "Generate a clean schedule of upcoming bi-weekly, monthly, or quarterly dates from a start date.",
    keywords: ["biweekly payday calculator", "recurring date schedule"],
    fields: [
      dateField("startDate", "First Event / Payday Date", "2026-01-02"),
      selField("cadence", "Repeat Cadence", "14", [
        { label: "Weekly (Every 7 Days)", value: "7" },
        { label: "Bi-Weekly (Every 14 Days)", value: "14" },
        { label: "Monthly (Every 30 Days)", value: "30" },
        { label: "Quarterly (Every 90 Days)", value: "90" },
      ]),
      numField("count", "Occurrences to Show", 6, { min: 2, max: 24 }),
    ],
    compute(v) {
      const d = parseSafeDate(v.startDate, "2026-01-02");
      if (!d) return { metrics: [], error: "Please enter a valid start date (YYYY-MM-DD)." };
      const step = Number(v.cadence ?? 14);
      const count = Math.min(24, Math.max(2, Math.round(n(v.count, 6))));
      const rows: Array<Array<string | number>> = [];
      for (let i = 0; i < count; i++) {
        const cur = new Date(d);
        cur.setUTCDate(cur.getUTCDate() + i * step);
        rows.push([i + 1, cur.toISOString().slice(0, 10), cur.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })]);
      }
      return {
        metrics: [
          { label: "Next Occurrence", value: String(rows[1]?.[1] ?? rows[0][1]), highlight: true },
          { label: "Final Scheduled Date", value: String(rows[rows.length - 1][1]) },
        ],
        schedule: { headers: ["#", "Date", "Day"], rows },
      };
    },
  }),
];
