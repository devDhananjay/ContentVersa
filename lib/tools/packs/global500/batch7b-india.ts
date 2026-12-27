import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtInrGlobal, fmtNum, n, numField, parseSafeDate, s, selField } from "./helpers";

export const global500Batch7India: CalcToolDef[] = [
  calcDef({
    slug: "indian-financial-year-ay-finder",
    hub: "india",
    title: "Indian Financial Year (FY) & Assessment Year (AY) Finder",
    description: "Convert any calendar date into its exact Indian Financial Year (FY), Assessment Year (AY), and Advance Tax quarter.",
    keywords: ["fy ay calculator india", "financial year assessment year"],
    fields: [{ id: "date", label: "Transaction / Income Date", type: "date", defaultValue: "2026-12-26" }],
    compute(v) {
      const d = parseSafeDate(v.date, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid date (YYYY-MM-DD)." };
      const m = d.getUTCMonth() + 1;
      const y = d.getUTCFullYear();
      const fyStart = m >= 4 ? y : y - 1;
      const q = m >= 4 && m <= 6 ? "Q1 (Apr–Jun, 15% Adv Tax)" : m >= 7 && m <= 9 ? "Q2 (Jul–Sep, 45% Adv Tax)" : m >= 10 && m <= 12 ? "Q3 (Oct–Dec, 75% Adv Tax)" : "Q4 (Jan–Mar, 100% Adv Tax)";
      return {
        metrics: [
          { label: "Financial Year (FY)", value: `FY ${fyStart}-${String(fyStart + 1).slice(-2)}`, highlight: true },
          { label: "Assessment Year (AY)", value: `AY ${fyStart + 1}-${String(fyStart + 2).slice(-2)}` },
          { label: "Advance Tax Quarter", value: q },
        ],
      };
    },
  }),
  calcDef({
    slug: "indian-wedding-budget-planner",
    hub: "india",
    title: "Indian Wedding Budget & Function Cost Allocator",
    description: "Allocate Indian wedding budget across Venue/Catering, Decor, Jewellery, Outfits, Photography, and Travel.",
    keywords: ["indian wedding budget calculator", "shaadi expense planner"],
    fields: [
      numField("totalBudget", "Total Wedding Budget (₹)", 2000000, { min: 100000, step: 100000 }),
      numField("guests", "Expected Guests", 300, { min: 20, step: 25 }),
    ],
    compute(v) {
      const b = n(v.totalBudget, 2000000);
      const rows = [
        ["Venue & Catering (45%)", fmtInrGlobal(b * 0.45)],
        ["Jewellery & Gifts (20%)", fmtInrGlobal(b * 0.2)],
        ["Outfits & Makeup (12%)", fmtInrGlobal(b * 0.12)],
        ["Decor & Lighting (10%)", fmtInrGlobal(b * 0.1)],
        ["Photography & Video (7%)", fmtInrGlobal(b * 0.07)],
        ["Travel, Invites & Buffer (6%)", fmtInrGlobal(b * 0.06)],
      ];
      return {
        metrics: [
          { label: "Venue & Catering Allocation", value: fmtInrGlobal(b * 0.45), highlight: true },
          { label: "Avg Cost Per Guest", value: fmtInrGlobal(b / Math.max(1, n(v.guests))) },
        ],
        breakdown: rows.map(([label, value]) => ({ label, value })),
      };
    },
  }),
  calcDef({
    slug: "train-journey-budget-planner",
    hub: "india",
    title: "Indian Railways Family Train Trip & Tatkal Cost Planner",
    description: "Estimate total ticket cost across 1AC/2AC/3AC/SL classes including IRCTC convenience fee, GST, and Tatkal charges.",
    keywords: ["irctc tatkal ticket calculator", "train journey cost india"],
    fields: [
      numField("passengers", "Passengers", 4, { min: 1, max: 6 }),
      numField("baseFare", "Base Ticket Fare / Person (₹)", 1250, { min: 50, step: 50 }),
      selField("classType", "Travel Class (for Tatkal)", "3A", [
        { label: "3AC / 3E (Tatkal ~30%, max ₹400)", value: "3A" },
        { label: "2AC (Tatkal ~30%, max ₹500)", value: "2A" },
        { label: "Sleeper SL (Tatkal ~30%, max ₹200)", value: "SL" },
        { label: "Normal Booking (No Tatkal)", value: "NONE" },
      ]),
    ],
    compute(v) {
      const cls = s(v.classType, "3A");
      const maxTatkal = cls === "2A" ? 500 : cls === "3A" ? 400 : cls === "SL" ? 200 : 0;
      const tatkalPer = cls === "NONE" ? 0 : Math.min(maxTatkal, n(v.baseFare) * 0.3);
      const convFee = cls === "SL" ? 17.7 : 35.4;
      const total = (n(v.baseFare) + tatkalPer) * n(v.passengers) + convFee;
      return {
        metrics: [
          { label: "Estimated Total Ticket Cost", value: fmtInrGlobal(total), highlight: true },
          { label: "Tatkal Surcharge / Seat", value: fmtInrGlobal(tatkalPer) },
          { label: "IRCTC Conv. Fee (incl. GST)", value: `₹${fmtNum(convFee, 2)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "lpg-cylinder-days-estimator",
    hub: "india",
    title: "Domestic 14.2 kg LPG Cylinder Lasting Days Estimator",
    description: "Estimate how many days a 14.2 kg (or 5 kg / 19 kg) LPG cylinder will last based on household size and cooking style.",
    keywords: ["lpg cylinder days calculator", "14.2 kg gas lasting days"],
    fields: [
      numField("members", "Household Members", 4, { min: 1, max: 15 }),
      numField("burnerHrsDay", "Total Burner Usage (Hours / Day)", 2.5, { min: 0.5, max: 12, step: 0.5 }),
      numField("cylKg", "Cylinder Net Gas Weight (kg)", 14.2, { min: 2, max: 47.5 }),
    ],
    compute(v) {
      // Avg medium domestic burner consumes ~115g LPG per hour
      const gramsDay = n(v.burnerHrsDay, 2.5) * 115 * (0.85 + n(v.members, 4) * 0.04);
      const days = (n(v.cylKg, 14.2) * 1000) / Math.max(50, gramsDay);
      return {
        metrics: [
          { label: "Estimated Cylinder Duration", value: `${Math.round(days)} days`, highlight: true },
          { label: "Daily LPG Burn", value: `${Math.round(gramsDay)} g/day` },
          { label: "Cylinders Needed / Year", value: fmtNum(365 / Math.max(1, days), 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "metro-daily-pass-vs-token",
    hub: "india",
    title: "Metro Smart Card / Monthly Pass vs Single Ticket Savings",
    description: "Compare single-journey metro tokens vs 10% smart card discount or monthly commuter pass.",
    keywords: ["metro pass vs ticket calculator", "metro smart card savings"],
    fields: [
      numField("oneWayFare", "Single Journey Fare (₹)", 40, { min: 10, step: 5 }),
      numField("tripsMonth", "One-Way Trips / Month", 44, { min: 1, max: 120 }),
      numField("cardDiscPct", "Smart Card / NCMC Discount (%)", 10, { min: 0, max: 30 }),
      numField("monthlyPass", "Monthly Pass Cost (Optional ₹)", 1600, { min: 0, step: 100 }),
    ],
    compute(v) {
      const tokenCost = n(v.oneWayFare) * n(v.tripsMonth);
      const cardCost = tokenCost * (1 - n(v.cardDiscPct) / 100);
      const best = Math.min(cardCost, n(v.monthlyPass) > 0 ? n(v.monthlyPass) : Infinity);
      return {
        metrics: [
          { label: "Smart Card Monthly Cost", value: fmtInrGlobal(cardCost), highlight: true },
          { label: "Token Monthly Cost", value: fmtInrGlobal(tokenCost) },
          { label: "Best Monthly Option", value: n(v.monthlyPass) > 0 && n(v.monthlyPass) < cardCost ? `Monthly Pass saves ${fmtInrGlobal(cardCost - n(v.monthlyPass))}` : `Smart Card saves ${fmtInrGlobal(tokenCost - best)}/mo` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-home-charging-tariff-india",
    hub: "india",
    title: "EV Home Charging vs Public DC Fast Charger Cost (India)",
    description: "Compare per-km and monthly electricity cost of home AC slow charging vs ₹18–₹25/kWh public DC fast chargers.",
    keywords: ["ev home vs public charging cost india", "ev cost per km india"],
    fields: [
      numField("monthlyKm", "Monthly Driving (km)", 1200, { min: 100, step: 100 }),
      numField("kmPerKwh", "EV Efficiency (km / kWh)", 7.5, { min: 2, max: 25, step: 0.5 }),
      numField("homeRate", "Home Electricity Rate (₹ / kWh)", 7.5, { min: 2, max: 20, step: 0.5 }),
      numField("dcRate", "Public DC Fast Charger Rate (₹ / kWh)", 21, { min: 8, max: 40, step: 1 }),
    ],
    compute(v) {
      const kwhNeeded = n(v.monthlyKm) / Math.max(1, n(v.kmPerKwh));
      const homeCost = kwhNeeded * n(v.homeRate);
      const dcCost = kwhNeeded * n(v.dcRate);
      return {
        metrics: [
          { label: "Home Charging Monthly Cost", value: fmtInrGlobal(homeCost), highlight: true },
          { label: "Public DC Monthly Cost", value: fmtInrGlobal(dcCost) },
          { label: "Home Cost / km", value: `₹${fmtNum(homeCost / Math.max(1, n(v.monthlyKm)), 2)}/km` },
          { label: "Monthly Savings at Home", value: fmtInrGlobal(dcCost - homeCost) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-scooter-vs-petrol-india",
    hub: "india",
    title: "Electric Scooter vs Petrol Two-Wheeler Savings (India)",
    description: "Calculate payback period and 5-year savings of an electric scooter vs 110cc/125cc petrol scooter in India.",
    keywords: ["ev vs petrol scooter calculator india", "electric bike payback"],
    fields: [
      numField("dailyKm", "Daily Riding Distance (km)", 25, { min: 2, max: 150 }),
      numField("petrolPrice", "Petrol Price (₹ / Liter)", 102, { min: 70, max: 150 }),
      numField("mileage", "Petrol Scooter Mileage (km/L)", 48, { min: 20, max: 80 }),
      numField("priceDiff", "EV Extra Upfront Cost (₹)", 35000, { min: 0, step: 5000 }),
    ],
    compute(v) {
      const monthlyKm = n(v.dailyKm) * 28;
      const petrolMonthly = (monthlyKm / Math.max(10, n(v.mileage))) * n(v.petrolPrice);
      const evMonthly = monthlyKm * 0.28; // ~₹0.28/km electricity
      const monthlySave = Math.max(1, petrolMonthly - evMonthly);
      const paybackMos = n(v.priceDiff) / monthlySave;
      return {
        metrics: [
          { label: "Monthly Fuel Savings", value: fmtInrGlobal(monthlySave), highlight: true },
          { label: "Payback Period", value: `${fmtNum(paybackMos, 1)} months` },
          { label: "5-Year Net Savings", value: fmtInrGlobal(monthlySave * 60 - n(v.priceDiff)) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ro-water-purifier-cost-per-liter",
    hub: "india",
    title: "Home RO Purifier vs 20L Water Jar Cost Per Liter Calculator",
    description: "Compare annual cost and per-liter cost of owning an RO purifier (AMC + filters) vs ordering 20L bisleri/local jars.",
    keywords: ["ro purifier vs water jar cost", "20l water can annual cost"],
    fields: [
      numField("dailyLiters", "Drinking Water / Day (Liters)", 12, { min: 2, max: 100 }),
      numField("jarPrice", "20L Water Can Price (₹)", 45, { min: 15, max: 150 }),
      numField("roAnnualAmc", "RO Annual Filter / AMC Cost (₹)", 4200, { min: 1000, step: 200 }),
    ],
    compute(v) {
      const annualL = n(v.dailyLiters) * 365;
      const jarAnnual = (annualL / 20) * n(v.jarPrice);
      const roPerLiter = n(v.roAnnualAmc) / Math.max(1, annualL);
      return {
        metrics: [
          { label: "RO Cost Per Liter (Maint)", value: `₹${fmtNum(roPerLiter, 2)} / L`, highlight: true },
          { label: "20L Jar Annual Spend", value: fmtInrGlobal(jarAnnual) },
          { label: "Annual Savings with RO", value: fmtInrGlobal(jarAnnual - n(v.roAnnualAmc)) },
        ],
      };
    },
  }),
  calcDef({
    slug: "upi-merchant-mdr-settlement",
    hub: "india",
    title: "UPI & RuPay vs Credit Card Merchant Fee Estimator",
    description: "Compare net merchant settlement across UPI, RuPay, Debit Card, and Credit Card / Wallet transactions in India.",
    keywords: ["upi mdr fee calculator", "merchant settlement india"],
    fields: [
      numField("monthlyGmv", "Monthly Gross Sales (₹)", 500000, { min: 1000, step: 10000 }),
      numField("upiSharePct", "UPI Share (%)", 65, { min: 0, max: 100 }),
      numField("cardFeePct", "Card / Wallet Gateway Fee + GST (%)", 2.36, { min: 0, max: 5, step: 0.1 }),
    ],
    compute(v) {
      const cardAmt = n(v.monthlyGmv) * (1 - n(v.upiSharePct) / 100);
      const fee = cardAmt * (n(v.cardFeePct) / 100);
      return {
        metrics: [
          { label: "Net Merchant Settlement", value: fmtInrGlobal(n(v.monthlyGmv) - fee), highlight: true },
          { label: "Total MDR + GST Deducted", value: fmtInrGlobal(fee) },
        ],
      };
    },
  }),
  calcDef({
    slug: "nps-tier1-tax-80ccd-estimator",
    hub: "india",
    title: "NPS Section 80CCD(1B) & 80CCD(2) Extra Tax Savings",
    description: "Calculate additional income tax saved via ₹50,000 80CCD(1B) and corporate 80CCD(2) employer NPS contributions.",
    keywords: ["80ccd 1b 2 tax calculator", "corporate nps tax savings"],
    fields: [
      numField("basicDa", "Annual Basic + DA (₹)", 800000, { min: 100000, step: 25000 }),
      numField("empNpsPct", "Employer 80CCD(2) % (up to 14% New Regime)", 10, { min: 0, max: 14 }),
      numField("taxSlabPct", "Your Marginal Slab + 4% Cess (%)", 31.2, { min: 5, max: 42.74, step: 1 }),
    ],
    compute(v) {
      const ccd2 = n(v.basicDa) * (n(v.empNpsPct) / 100);
      const taxSavedNewRegime = ccd2 * (n(v.taxSlabPct) / 100);
      const taxSavedOldExtra = (ccd2 + 50000) * (n(v.taxSlabPct) / 100);
      return {
        metrics: [
          { label: "New Regime Tax Saved (80CCD(2))", value: fmtInrGlobal(taxSavedNewRegime), highlight: true },
          { label: "Old Regime Saved (incl. ₹50k 1B)", value: fmtInrGlobal(taxSavedOldExtra) },
          { label: "Annual Employer NPS Deposit", value: fmtInrGlobal(ccd2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "property-brokerage-rent-deposit",
    hub: "india",
    title: "Indian Rental Move-In Cost (Deposit + Brokerage + Moving)",
    description: "Calculate total upfront cash needed to rent a flat in Indian metros (2–10 month deposit, 1-month brokerage, shifting).",
    keywords: ["flat rent deposit brokerage calculator", "bangalore mumbai move in cost"],
    fields: [
      numField("monthlyRent", "Monthly Rent (₹)", 30000, { min: 3000, step: 1000 }),
      numField("depositMonths", "Security Deposit (Months)", 6, { min: 1, max: 12 }),
      numField("brokerageMonths", "Brokerage (Months, 0 if No-Broker)", 1, { min: 0, max: 2, step: 0.5 }),
      numField("movingCost", "Packers & Agreement Stamp Duty (₹)", 12000, { min: 0, step: 1000 }),
    ],
    compute(v) {
      const dep = n(v.monthlyRent) * n(v.depositMonths);
      const brok = n(v.monthlyRent) * n(v.brokerageMonths);
      const tot = dep + brok + n(v.monthlyRent) + n(v.movingCost);
      return {
        metrics: [
          { label: "Total Upfront Move-In Cash", value: fmtInrGlobal(tot), highlight: true },
          { label: "Refundable Deposit", value: fmtInrGlobal(dep) },
          { label: "Non-Refundable Costs", value: fmtInrGlobal(brok + n(v.movingCost)) },
        ],
      };
    },
  }),
  calcDef({
    slug: "maid-cook-driver-salary-planner",
    hub: "india",
    title: "Household Staff Monthly Budget & Annual Bonus Planner",
    description: "Plan monthly wages and Diwali/annual bonus provisions for domestic help, cook, driver, and society maintenance.",
    keywords: ["household staff budget india", "domestic help bonus calculator"],
    fields: [
      numField("maid", "Housekeeping / Maid (₹/mo)", 4500, { min: 0, step: 500 }),
      numField("cook", "Cook (₹/mo)", 6500, { min: 0, step: 500 }),
      numField("driver", "Driver / Car Cleaner (₹/mo)", 1200, { min: 0, step: 500 }),
      numField("bonusMonths", "Annual Festival Bonus (Months)", 1, { min: 0, max: 2, step: 0.5 }),
    ],
    compute(v) {
      const monthly = n(v.maid) + n(v.cook) + n(v.driver);
      const bonus = monthly * n(v.bonusMonths);
      return {
        metrics: [
          { label: "Monthly Staff Wages", value: fmtInrGlobal(monthly), highlight: true },
          { label: "Annual Diwali/Festival Bonus", value: fmtInrGlobal(bonus) },
          { label: "Total Annual Staff Budget", value: fmtInrGlobal(monthly * 12 + bonus) },
        ],
      };
    },
  }),
  calcDef({
    slug: "society-maintenance-per-sqft",
    hub: "india",
    title: "Apartment Society Maintenance & Sinking Fund Split Calculator",
    description: "Calculate per-sq.ft vs equal-flat monthly RWA maintenance charges and corpus fund contribution.",
    keywords: ["society maintenance calculator", "rwa maintenance per sqft"],
    fields: [
      numField("flatSqft", "Your Flat Super Built-Up Area (sq.ft)", 1450, { min: 200, step: 50 }),
      numField("ratePerSqft", "RWA Rate (₹ / sq.ft / month)", 3.5, { min: 0.5, max: 20, step: 0.25 }),
      numField("fixedWaterSinking", "Fixed Water + Sinking Fund (₹/mo)", 600, { min: 0, step: 100 }),
    ],
    compute(v) {
      const monthly = n(v.flatSqft) * n(v.ratePerSqft) + n(v.fixedWaterSinking);
      return {
        metrics: [
          { label: "Monthly Maintenance Bill", value: fmtInrGlobal(monthly), highlight: true },
          { label: "Annual RWA Outflow", value: fmtInrGlobal(monthly * 12) },
        ],
      };
    },
  }),
  calcDef({
    slug: "indian-number-lakhs-crores-converter",
    hub: "india",
    title: "Lakhs & Crores to Millions & Billions Converter",
    description: "Instantly convert between Indian numbering (Thousand, Lakh, Crore, Arab) and International (Million, Billion, Trillion).",
    keywords: ["crore to million converter", "lakh to million"],
    fields: [
      numField("crores", "Amount in Crores (1 Cr = 10 Million)", 1.5, { min: 0, step: 0.25 }),
    ],
    compute(v) {
      const cr = n(v.crores, 1.5);
      const raw = cr * 10000000;
      return {
        metrics: [
          { label: "Millions", value: `${fmtNum(raw / 1e6, 2)} Million`, highlight: true },
          { label: "Lakhs", value: `${fmtNum(cr * 100, 1)} Lakhs` },
          { label: "Billions", value: `${fmtNum(raw / 1e9, 4)} Billion` },
        ],
      };
    },
  }),
  calcDef({
    slug: "diesel-generator-backup-cost-india",
    hub: "india",
    title: "DG Set / Power Backup Per-Unit Electricity Cost Calculator",
    description: "Calculate effective ₹/kWh cost of Diesel Generator backup power in Indian apartments and offices.",
    keywords: ["dg backup cost per unit", "diesel generator kwh cost"],
    fields: [
      numField("dgUnits", "Monthly DG Backup Units Consumed (kWh)", 45, { min: 0, step: 5 }),
      numField("dgRate", "Society DG Tariff (₹ / Unit)", 24, { min: 10, max: 45, step: 1 }),
      numField("fixedCharge", "Monthly DG Fixed Charge (₹)", 250, { min: 0, step: 50 }),
    ],
    compute(v) {
      const total = n(v.dgUnits) * n(v.dgRate) + n(v.fixedCharge);
      return {
        metrics: [
          { label: "Monthly DG Backup Bill", value: fmtInrGlobal(total), highlight: true },
          { label: "Effective Cost / kWh", value: n(v.dgUnits) > 0 ? `₹${fmtNum(total / n(v.dgUnits), 2)}` : "—" },
        ],
      };
    },
  }),
];
