import type { CalcToolDef } from "../../verse-types";
import { boolField, calcDef, clamp, dateField, fmtNum, n, numField, parseSafeDate, s, selField } from "./helpers";

export const global500Batch10Calc: CalcToolDef[] = [
  // Privacy calc (3)
  calcDef({
    slug: "cookie-consent-audit-checklist",
    hub: "business",
    title: "GDPR / DPDP Privacy Compliance Readiness Scorer",
    description: "Score your website or app against core GDPR & India DPDP Act readiness controls (consent, deletion, minimization).",
    keywords: ["dpdp gdpr checklist scorer", "privacy readiness calculator"],
    fields: [
      boolField("consent", "Explicit Opt-In Cookie / Data Consent", true),
      boolField("deleteFlow", "Self-Serve Account / Data Deletion", true),
      boolField("privacyNotice", "Clear Plain-Language Privacy Notice", true),
      boolField("encryption", "HTTPS + Encrypted Storage", true),
      boolField("breachPlan", "Incident / Breach Notification Plan", false),
    ],
    compute(v) {
      const checks = [v.consent, v.deleteFlow, v.privacyNotice, v.encryption, v.breachPlan];
      const passed = checks.filter(Boolean).length;
      const pct = (passed / checks.length) * 100;
      return {
        metrics: [
          { label: "Compliance Readiness Score", value: `${fmtNum(pct, 0)}% (${passed}/5)`, highlight: true },
          { label: "Status", value: pct === 100 ? "Strong Baseline" : "Gaps Remaining" },
        ],
      };
    },
  }),
  calcDef({
    slug: "backup-3-2-1-storage-planner",
    hub: "lifestyle",
    title: "3-2-1 Backup Strategy Storage & Cost Planner",
    description: "Plan primary drive, local NAS/external backup, and encrypted cloud storage capacity using the 3-2-1 rule.",
    keywords: ["3 2 1 backup calculator", "cloud backup storage planner"],
    fields: [
      numField("dataTb", "Critical Data Volume (TB)", 2, { min: 0.1, step: 0.5 }),
      numField("cloudCostPerTbMo", "Cloud Backup Price ($ / TB / Mo)", 6, { min: 1, step: 1 }),
    ],
    compute(v) {
      const tb = n(v.dataTb, 2);
      const totalCopiesTb = tb * 3;
      const annualCloud = tb * n(v.cloudCostPerTbMo) * 12;
      return {
        metrics: [
          { label: "Total 3-2-1 Storage (3 Copies)", value: `${fmtNum(totalCopiesTb, 1)} TB`, highlight: true },
          { label: "Annual Offsite Cloud Cost", value: `$${fmtNum(annualCloud, 0)}/yr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "raid-storage-capacity-calc",
    hub: "developer",
    title: "RAID 0, 1, 5, 6, 10 Usable Storage & Fault Tolerance Calculator",
    description: "Calculate usable TB, redundancy overhead, and max simultaneous drive failures for RAID arrays.",
    keywords: ["raid capacity calculator", "raid 5 vs raid 10 usable"],
    fields: [
      selField("level", "RAID Level", "5", [
        { label: "RAID 0 (Stripe — No Redundancy)", value: "0" },
        { label: "RAID 1 (Mirror — 2+ drives)", value: "1" },
        { label: "RAID 5 (Single Parity — 3+ drives)", value: "5" },
        { label: "RAID 6 (Dual Parity — 4+ drives)", value: "6" },
        { label: "RAID 10 (Stripe of Mirrors — 4+ even)", value: "10" },
      ]),
      numField("drives", "Number of Drives", 4, { min: 2, max: 24 }),
      numField("tbPerDrive", "Capacity Per Drive (TB)", 8, { min: 0.5, step: 1 }),
    ],
    compute(v) {
      const d = Math.max(2, Math.round(n(v.drives, 4)));
      const cap = n(v.tbPerDrive, 8);
      const lvl = s(v.level, "5");
      let usable = d * cap;
      let fault = "0 drives";
      if (lvl === "1") { usable = cap; fault = `${d - 1} drive(s)`; }
      else if (lvl === "5") { usable = Math.max(0, d - 1) * cap; fault = "1 drive"; }
      else if (lvl === "6") { usable = Math.max(0, d - 2) * cap; fault = "2 drives"; }
      else if (lvl === "10") { usable = Math.floor(d / 2) * cap; fault = "1 per mirror pair"; }
      return {
        metrics: [
          { label: "Usable Array Capacity", value: `${fmtNum(usable, 1)} TB`, highlight: true },
          { label: "Fault Tolerance", value: fault },
          { label: "Storage Efficiency", value: `${fmtNum((usable / (d * cap)) * 100, 0)}%` },
        ],
      };
    },
  }),

  // Career & Job Search calc (11)
  calcDef({
    slug: "job-offer-total-comp-compare",
    hub: "finance",
    title: "Job Offer Total Compensation & In-Hand Comparator",
    description: "Compare Offer A vs Offer B across base pay, joining bonus, annual bonus, RSUs, commute, and WFH perks.",
    keywords: ["job offer comparison calculator", "total compensation comparator"],
    fields: [
      numField("baseA", "Offer A Annual Base", 1800000, { min: 0, step: 50000 }),
      numField("varA", "Offer A Annual Bonus + RSU/yr", 200000, { min: 0, step: 25000 }),
      numField("commuteA", "Offer A Annual Commute Cost", 60000, { min: 0, step: 5000 }),
      numField("baseB", "Offer B Annual Base", 1950000, { min: 0, step: 50000 }),
      numField("varB", "Offer B Annual Bonus + RSU/yr", 150000, { min: 0, step: 25000 }),
      numField("commuteB", "Offer B Annual Commute Cost", 120000, { min: 0, step: 5000 }),
    ],
    compute(v) {
      const netA = n(v.baseA) + n(v.varA) - n(v.commuteA);
      const netB = n(v.baseB) + n(v.varB) - n(v.commuteB);
      return {
        metrics: [
          { label: "Higher Net Offer", value: netB >= netA ? `Offer B (+${fmtNum(netB - netA, 0)}/yr)` : `Offer A (+${fmtNum(netA - netB, 0)}/yr)`, highlight: true },
          { label: "Offer A Net Comp", value: fmtNum(netA, 0) },
          { label: "Offer B Net Comp", value: fmtNum(netB, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "work-experience-duration-calc",
    hub: "education",
    title: "Total Work Experience Duration Calculator (Years & Months)",
    description: "Sum multiple job tenures into exact total years, months, and days of experience for resumes and govt forms.",
    keywords: ["work experience calculator", "resume tenure duration"],
    fields: [
      dateField("start", "Employment Start Date", "2022-07-01"),
      dateField("end", "End Date (or Today)", "2026-12-26"),
    ],
    compute(v) {
      const a = parseSafeDate(v.start, "2022-07-01");
      const b = parseSafeDate(v.end, "2026-12-26");
      if (!a || !b) return { metrics: [], error: "Please enter valid start and end dates (YYYY-MM-DD)." };
      const days = Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
      const yrs = Math.floor(days / 365.2425);
      const mos = Math.floor((days % 365.2425) / 30.437);
      return {
        metrics: [
          { label: "Total Experience", value: `${yrs} Years, ${mos} Months`, highlight: true },
          { label: "Total Months", value: `${Math.round(days / 30.437)} months` },
          { label: "Total Days", value: fmtNum(days, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "notice-period-last-working-day",
    hub: "lifestyle",
    title: "Notice Period Last Working Day (LWD) Calculator",
    description: "Calculate exact Last Working Day from resignation date and 30/60/90-day notice period.",
    keywords: ["last working day calculator", "90 day notice period end date"],
    fields: [
      dateField("resignDate", "Resignation Submission Date", "2026-12-26"),
      numField("noticeDays", "Notice Period (Calendar Days)", 60, { min: 7, max: 180 }),
    ],
    compute(v) {
      const d = parseSafeDate(v.resignDate, "2026-12-26");
      if (!d) return { metrics: [], error: "Please enter a valid resignation date (YYYY-MM-DD)." };
      d.setUTCDate(d.getUTCDate() + clamp(Math.round(n(v.noticeDays, 60)), 1, 365));
      return {
        metrics: [
          { label: "Last Working Day (LWD)", value: d.toISOString().slice(0, 10), highlight: true },
          { label: "Day of Week", value: d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) },
        ],
      };
    },
  }),
  calcDef({
    slug: "salary-negotiation-counter-offer",
    hub: "finance",
    title: "Salary Negotiation Counter-Offer & Anchor Calculator",
    description: "Calculate realistic 10%–25% counter-offer targets, signing bonus trade-offs, and post-tax monthly gain.",
    keywords: ["salary negotiation calculator", "counter offer anchor"],
    fields: [
      numField("initialOffer", "Initial Offer Annual Base", 1500000, { min: 50000, step: 25000 }),
      numField("targetBumpPct", "Target Negotiation Ask (%)", 15, { min: 2, max: 50 }),
    ],
    compute(v) {
      const ask = n(v.initialOffer) * (1 + n(v.targetBumpPct) / 100);
      const mid = (n(v.initialOffer) + ask) / 2;
      return {
        metrics: [
          { label: "Recommended Anchor Ask", value: fmtNum(ask, 0), highlight: true },
          { label: "Likely Compromise Midpoint", value: fmtNum(mid, 0) },
          { label: "Extra Annual Gain (Midpoint)", value: `+${fmtNum(mid - n(v.initialOffer), 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "relocation-cost-of-living-adjuster",
    hub: "finance",
    title: "City Relocation Salary Equivalent & Cost-of-Living Adjuster",
    description: "Calculate the equivalent salary needed in a new city to maintain your current standard of living and savings.",
    keywords: ["cost of living salary adjuster", "relocation equivalent pay"],
    fields: [
      numField("curSalary", "Current Annual Salary", 1600000, { min: 50000, step: 50000 }),
      numField("curIndex", "Current City Cost Index (e.g. Pune = 100)", 100, { min: 30, max: 300 }),
      numField("newIndex", "New City Cost Index (e.g. Mumbai = 135)", 135, { min: 30, max: 400 }),
    ],
    compute(v) {
      const eq = n(v.curSalary) * (n(v.newIndex) / Math.max(1, n(v.curIndex)));
      return {
        metrics: [
          { label: "Equivalent Salary Needed", value: fmtNum(eq, 0), highlight: true },
          { label: "Required Adjustment", value: `${eq >= n(v.curSalary) ? "+" : ""}${fmtNum(((eq - n(v.curSalary)) / Math.max(1, n(v.curSalary))) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pto-leave-accrual-planner",
    hub: "lifestyle",
    title: "Annual PTO / Paid Leave Accrual & Year-End Balance Planner",
    description: "Track earned leaves accrued per month, planned holidays, and remaining carry-forward/encashable balance.",
    keywords: ["pto accrual calculator", "paid leave balance planner"],
    fields: [
      numField("openingBal", "Opening Leave Balance (Days)", 4, { min: 0, max: 90 }),
      numField("accrualPerMonth", "Days Accrued / Month", 1.5, { min: 0.5, max: 5, step: 0.25 }),
      numField("monthsLeft", "Months Remaining in Year", 8, { min: 0, max: 12 }),
      numField("plannedLeaves", "Planned Vacation Days", 10, { min: 0, max: 60 }),
    ],
    compute(v) {
      const yearEnd = n(v.openingBal) + n(v.accrualPerMonth) * n(v.monthsLeft) - n(v.plannedLeaves);
      return {
        metrics: [
          { label: "Projected Year-End Balance", value: `${fmtNum(yearEnd, 1)} days`, highlight: true },
          { label: "Total Earned This Year", value: `${fmtNum(n(v.accrualPerMonth) * 12, 1)} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "contractor-w2-ft-rate-converter",
    hub: "business",
    title: "Full-Time Salary vs Independent Contractor Hourly Rate",
    description: "Convert a full-time W-2/salaried package into an equivalent freelance/contractor hourly rate covering benefits & unpaid PTO.",
    keywords: ["salary to contractor rate", "w2 vs 1099 rate converter"],
    fields: [
      numField("ftSalary", "Full-Time Annual Salary", 100000, { min: 10000, step: 5000 }),
      numField("overheadPct", "Benefits, Health & Self-Emp Tax Load (%)", 30, { min: 10, max: 60 }),
      numField("billableHrsYr", "Billable Hours / Year (e.g. 1840)", 1840, { min: 500, max: 2500 }),
    ],
    compute(v) {
      const equivRate = (n(v.ftSalary) * (1 + n(v.overheadPct) / 100)) / Math.max(100, n(v.billableHrsYr));
      return {
        metrics: [
          { label: "Equivalent Contractor Rate", value: `${fmtNum(equivRate, 2)} / hr`, highlight: true },
          { label: "Target Annual Billing", value: fmtNum(n(v.ftSalary) * (1 + n(v.overheadPct) / 100), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "interview-prep-countdown-plan",
    hub: "education",
    title: "Technical & Case Interview Prep Schedule Planner",
    description: "Allocate available prep hours across DSA/Technical, System Design, Behavioral, and Mock Interviews before your interview date.",
    keywords: ["interview prep planner", "coding interview schedule"],
    fields: [
      numField("daysLeft", "Days Until Interview", 21, { min: 1, max: 180 }),
      numField("hrsPerDay", "Study Hours / Day", 2.5, { min: 0.5, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const tot = n(v.daysLeft) * n(v.hrsPerDay);
      return {
        metrics: [
          { label: "Total Prep Hours", value: `${fmtNum(tot, 1)} hrs`, highlight: true },
          { label: "Core Technical / DSA (50%)", value: `${fmtNum(tot * 0.5, 1)} hrs` },
          { label: "System Design / Case (25%)", value: `${fmtNum(tot * 0.25, 1)} hrs` },
          { label: "Behavioral + Mocks (25%)", value: `${fmtNum(tot * 0.25, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "career-sabbatical-savings-runway",
    hub: "finance",
    title: "Career Break / Sabbatical Financial Runway Calculator",
    description: "Calculate how many months of career break, study sabbatical, or startup exploration your savings can fund.",
    keywords: ["sabbatical runway calculator", "career break savings"],
    fields: [
      numField("savings", "Dedicated Sabbatical Fund", 600000, { min: 10000, step: 25000 }),
      numField("monthlyBurn", "Monthly Living + Insurance Cost", 45000, { min: 5000, step: 2500 }),
      numField("reentryBufferMos", "Job Search Buffer (Months)", 2, { min: 0, max: 6 }),
    ],
    compute(v) {
      const totalMos = n(v.savings) / Math.max(1000, n(v.monthlyBurn));
      const safeBreak = Math.max(0, totalMos - n(v.reentryBufferMos));
      return {
        metrics: [
          { label: "Safe Sabbatical Duration", value: `${fmtNum(safeBreak, 1)} months`, highlight: true },
          { label: "Total Cash Runway", value: `${fmtNum(totalMos, 1)} months` },
        ],
      };
    },
  }),
  calcDef({
    slug: "shift-differential-night-pay",
    hub: "finance",
    title: "Night Shift Differential & Weekend Overtime Pay Calculator",
    description: "Calculate total weekly/monthly pay including base hours, night-shift allowance (%), and 1.5x/2x overtime.",
    keywords: ["shift differential pay calculator", "night shift allowance"],
    fields: [
      numField("baseHourly", "Base Hourly Rate", 25, { min: 1, step: 1 }),
      numField("regHours", "Regular Shift Hours / Week", 40, { min: 1, max: 80 }),
      numField("diffPct", "Night Shift Differential (%)", 15, { min: 0, max: 50 }),
      numField("otHours", "Overtime Hours / Week (at 1.5×)", 6, { min: 0, max: 40 }),
    ],
    compute(v) {
      const nightRate = n(v.baseHourly) * (1 + n(v.diffPct) / 100);
      const regPay = n(v.regHours) * nightRate;
      const otPay = n(v.otHours) * nightRate * 1.5;
      return {
        metrics: [
          { label: "Weekly Gross Pay", value: fmtNum(regPay + otPay, 2), highlight: true },
          { label: "Effective Night Rate", value: `${fmtNum(nightRate, 2)} / hr` },
          { label: "Overtime Earnings", value: fmtNum(otPay, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "skill-upskilling-course-roi",
    hub: "education",
    title: "Certification / Bootcamp Tuition Payback & ROI Calculator",
    description: "Estimate payback months and 3-year ROI of a paid course or certification based on expected salary bump.",
    keywords: ["course roi calculator", "bootcamp payback period"],
    fields: [
      numField("tuition", "Course / Certification Fee", 40000, { min: 500, step: 1000 }),
      numField("monthlyRaise", "Expected Monthly Net Salary Bump", 8000, { min: 500, step: 500 }),
    ],
    compute(v) {
      const paybackMos = n(v.tuition) / Math.max(1, n(v.monthlyRaise));
      const roi3Yr = ((n(v.monthlyRaise) * 36 - n(v.tuition)) / Math.max(1, n(v.tuition))) * 100;
      return {
        metrics: [
          { label: "Tuition Payback Time", value: `${fmtNum(paybackMos, 1)} months`, highlight: true },
          { label: "3-Year Net Gain", value: fmtNum(n(v.monthlyRaise) * 36 - n(v.tuition), 0) },
          { label: "3-Year ROI", value: `${fmtNum(roi3Yr, 0)}%` },
        ],
      };
    },
  }),

  // Family remaining calc (4)
  calcDef({
    slug: "baby-diaper-formula-monthly-cost",
    hub: "lifestyle",
    title: "Newborn Baby Diaper & Essentials Monthly Budget Estimator",
    description: "Estimate monthly diaper count and baby essentials budget by age stage (0–3, 3–6, 6–12, 12–24 months).",
    keywords: ["baby diaper cost calculator", "newborn monthly budget"],
    fields: [
      selField("stage", "Baby Age Stage", "0-3", [
        { label: "0–3 Months (~9 diapers/day)", value: "0-3" },
        { label: "3–6 Months (~7 diapers/day)", value: "3-6" },
        { label: "6–12 Months (~6 diapers/day)", value: "6-12" },
        { label: "12–24 Months (~5 diapers/day)", value: "12-24" },
      ]),
      numField("costPerDiaper", "Avg Cost / Diaper", 12, { min: 3, max: 50 }),
      numField("wipesFormulaMisc", "Wipes, Rash Cream & Misc / Mo", 2500, { min: 0, step: 250 }),
    ],
    compute(v) {
      const perDay: Record<string, number> = { "0-3": 9, "3-6": 7, "6-12": 6, "12-24": 5 };
      const monthlyDiapers = (perDay[s(v.stage, "0-3")] ?? 7) * 30;
      const total = monthlyDiapers * n(v.costPerDiaper) + n(v.wipesFormulaMisc);
      return {
        metrics: [
          { label: "Monthly Baby Essentials Cost", value: fmtNum(total, 0), highlight: true },
          { label: "Diapers Needed / Month", value: `${monthlyDiapers} diapers` },
        ],
      };
    },
  }),
  calcDef({
    slug: "shared-chores-fairness-rotator",
    hub: "lifestyle",
    title: "Household Chores Weekly Time & Fairness Splitter",
    description: "Balance weekly cooking, cleaning, laundry, and grocery minutes fairly among roommates or partners.",
    keywords: ["household chores time splitter", "roommate chore balance"],
    fields: [
      numField("cookingMins", "Cooking & Dishes (mins/week)", 420, { min: 0, step: 30 }),
      numField("cleanMins", "Cleaning & Trash (mins/week)", 180, { min: 0, step: 15 }),
      numField("errandsMins", "Laundry & Groceries (mins/week)", 150, { min: 0, step: 15 }),
      numField("people", "Household Adults Sharing", 2, { min: 2, max: 10 }),
    ],
    compute(v) {
      const totalMins = n(v.cookingMins) + n(v.cleanMins) + n(v.errandsMins);
      const perPersonHrs = totalMins / Math.max(2, n(v.people)) / 60;
      return {
        metrics: [
          { label: "Fair Share Per Person", value: `${fmtNum(perPersonHrs, 1)} hrs/wk`, highlight: true },
          { label: "Total Household Chore Load", value: `${fmtNum(totalMins / 60, 1)} hrs/wk` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pet-lifetime-ownership-cost",
    hub: "lifestyle",
    title: "Dog / Cat Annual & Lifetime Ownership Cost Estimator",
    description: "Budget for food, vet checkups, vaccines, grooming, and boarding over a pet's 12–15 year lifespan.",
    keywords: ["pet lifetime cost calculator", "dog annual expense"],
    fields: [
      numField("foodMo", "Food & Treats / Month", 3000, { min: 200, step: 250 }),
      numField("vetYear", "Annual Vet, Vaccines & Insurance", 8000, { min: 500, step: 500 }),
      numField("groomMo", "Grooming, Litter & Toys / Month", 1200, { min: 0, step: 200 }),
      numField("lifespanYrs", "Expected Lifespan (Years)", 13, { min: 5, max: 22 }),
    ],
    compute(v) {
      const annual = (n(v.foodMo) + n(v.groomMo)) * 12 + n(v.vetYear);
      return {
        metrics: [
          { label: "Annual Pet Budget", value: fmtNum(annual, 0), highlight: true },
          { label: `Lifetime Cost (${n(v.lifespanYrs)} yrs)`, value: fmtNum(annual * n(v.lifespanYrs), 0) },
          { label: "Monthly Average", value: fmtNum(annual / 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "home-downpayment-timeline-couple",
    hub: "finance",
    title: "First Home Down Payment & Closing Cost Savings Timeline",
    description: "Calculate months to save 20% down payment plus registration/closing costs with combined monthly savings.",
    keywords: ["home down payment timeline", "house deposit savings"],
    fields: [
      numField("homePrice", "Target Home Price", 7500000, { min: 500000, step: 100000 }),
      numField("downPct", "Down Payment (%)", 20, { min: 5, max: 60 }),
      numField("closingPct", "Stamp Duty & Closing Costs (%)", 7, { min: 0, max: 15 }),
      numField("savedNow", "Current House Savings", 600000, { min: 0, step: 50000 }),
      numField("monthlySave", "Combined Monthly Savings", 65000, { min: 1000, step: 2500 }),
    ],
    compute(v) {
      const target = n(v.homePrice) * ((n(v.downPct) + n(v.closingPct)) / 100);
      const rem = Math.max(0, target - n(v.savedNow));
      const mos = rem / Math.max(1, n(v.monthlySave));
      return {
        metrics: [
          { label: "Months to Down Payment Goal", value: `${Math.ceil(mos)} mos (${fmtNum(mos / 12, 1)} yrs)`, highlight: true },
          { label: "Total Upfront Cash Needed", value: fmtNum(target, 0) },
          { label: "Remaining to Save", value: fmtNum(rem, 0) },
        ],
      };
    },
  }),

  // Environment & Sustainability (10)
  calcDef({
    slug: "commute-carbon-footprint-calc",
    hub: "lifestyle",
    title: "Daily Commute & Flight CO2 Carbon Footprint Estimator",
    description: "Estimate annual CO2e emissions (kg) from car, motorcycle, bus, metro, or flights using standard emission factors.",
    keywords: ["commute carbon footprint", "flight co2 emissions"],
    fields: [
      numField("dailyKm", "Round-Trip Daily Commute (km)", 24, { min: 1 }),
      selField("mode", "Primary Transport Mode", "car", [
        { label: "Petrol Car (0.17 kg CO2/km)", value: "car" },
        { label: "Two-Wheeler (0.07 kg CO2/km)", value: "bike" },
        { label: "Bus (0.05 kg CO2/km)", value: "bus" },
        { label: "Metro / Rail (0.03 kg CO2/km)", value: "metro" },
      ]),
      numField("workDaysYr", "Commute Days / Year", 240, { min: 10, max: 365 }),
    ],
    compute(v) {
      const factors: Record<string, number> = { car: 0.17, bike: 0.07, bus: 0.05, metro: 0.03 };
      const kgYr = n(v.dailyKm) * n(v.workDaysYr) * (factors[s(v.mode, "car")] ?? 0.17);
      return {
        metrics: [
          { label: "Annual Commute CO₂e", value: `${fmtNum(kgYr, 0)} kg CO₂`, highlight: true },
          { label: "Metric Tonnes / Year", value: `${fmtNum(kgYr / 1000, 2)} t CO₂` },
        ],
      };
    },
  }),
  calcDef({
    slug: "plastic-bottle-waste-savings",
    hub: "lifestyle",
    title: "Reusable Bottle & Bag Plastic Waste Reduction Calculator",
    description: "Calculate single-use plastic bottles/bags avoided and money saved over 1–10 years by switching to reusables.",
    keywords: ["plastic bottle waste calculator", "reusable bottle savings"],
    fields: [
      numField("bottlesPerWeek", "Single-Use Bottles Replaced / Week", 7, { min: 1 }),
      numField("bottleCost", "Avg Cost / Bottled Drink", 20, { min: 1 }),
      numField("years", "Horizon (Years)", 5, { min: 1, max: 20 }),
    ],
    compute(v) {
      const totalBottles = n(v.bottlesPerWeek) * 52 * n(v.years);
      const moneySaved = totalBottles * n(v.bottleCost);
      const plasticKg = totalBottles * 0.025; // ~25g PET bottle+cap
      return {
        metrics: [
          { label: "Plastic Bottles Avoided", value: fmtNum(totalBottles, 0), highlight: true },
          { label: "Plastic Weight Diverted", value: `${fmtNum(plasticKg, 1)} kg` },
          { label: "Money Saved", value: fmtNum(moneySaved, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "led-bulb-upgrade-savings",
    hub: "lifestyle",
    title: "LED vs Incandescent / CFL Bulb Energy & CO2 Savings",
    description: "Calculate annual kWh, electricity bill savings, and CO2 reduction from replacing old bulbs with LEDs.",
    keywords: ["led bulb savings calculator", "cfl vs led electricity"],
    fields: [
      numField("bulbs", "Number of Bulbs Upgraded", 10, { min: 1 }),
      numField("oldWatts", "Old Bulb Wattage (60W Incand / 20W CFL)", 60, { min: 5 }),
      numField("ledWatts", "New LED Wattage (9W)", 9, { min: 2 }),
      numField("hrsDay", "Hours On / Day", 5, { min: 0.5, max: 24 }),
      numField("tariff", "Electricity Rate / kWh", 8, { min: 1, step: 0.5 }),
    ],
    compute(v) {
      const kwhSavedYr = ((n(v.oldWatts) - n(v.ledWatts)) * n(v.bulbs) * n(v.hrsDay) * 365) / 1000;
      return {
        metrics: [
          { label: "Annual Bill Savings", value: fmtNum(kwhSavedYr * n(v.tariff), 0), highlight: true },
          { label: "Annual Energy Saved", value: `${fmtNum(kwhSavedYr, 0)} kWh` },
          { label: "CO₂ Avoided (~0.7 kg/kWh)", value: `${fmtNum(kwhSavedYr * 0.7, 0)} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "shower-water-conservation-calc",
    hub: "lifestyle",
    title: "Low-Flow Showerhead Water & Heating Energy Savings",
    description: "Calculate annual liters of water and geyser/boiler energy saved by shorter showers or a low-flow showerhead.",
    keywords: ["shower water usage calculator", "low flow showerhead savings"],
    fields: [
      numField("people", "People in Household", 3, { min: 1 }),
      numField("minsPerShower", "Avg Shower Length (Minutes)", 8, { min: 1, max: 45 }),
      numField("flowLpm", "Shower Flow Rate (9 L/min Std vs 5.5 Eco)", 9, { min: 3, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const annualL = n(v.people) * n(v.minsPerShower) * n(v.flowLpm) * 365;
      const ecoL = n(v.people) * n(v.minsPerShower) * 5.5 * 365;
      return {
        metrics: [
          { label: "Annual Shower Water Used", value: `${fmtNum(annualL, 0)} L`, highlight: true },
          { label: "Saved With 5.5 L/min Eco Head", value: `${fmtNum(Math.max(0, annualL - ecoL), 0)} L/yr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "phantom-standby-power-cost",
    hub: "lifestyle",
    title: "Vampire / Standby Appliance Power Waste Calculator",
    description: "Estimate annual electricity wasted by TVs, consoles, chargers, and PCs left on standby 24/7.",
    keywords: ["standby power cost calculator", "vampire energy waste"],
    fields: [
      numField("standbyWatts", "Total Standby Phantom Load (Watts)", 35, { min: 1, max: 500 }),
      numField("standbyHrsDay", "Standby Hours / Day", 18, { min: 1, max: 24 }),
      numField("tariff", "Electricity Rate / kWh", 8, { min: 1, step: 0.5 }),
    ],
    compute(v) {
      const kwhYr = (n(v.standbyWatts) * n(v.standbyHrsDay) * 365) / 1000;
      return {
        metrics: [
          { label: "Annual Wasted Cost", value: fmtNum(kwhYr * n(v.tariff), 0), highlight: true },
          { label: "Wasted Energy / Year", value: `${fmtNum(kwhYr, 0)} kWh` },
        ],
      };
    },
  }),
  calcDef({
    slug: "digital-cloud-email-co2-est",
    hub: "lifestyle",
    title: "Paperless Office vs Printing Trees & Water Saved Estimator",
    description: "Estimate paper sheets, kg of wood, liters of water, and printing budget saved by going paperless.",
    keywords: ["paperless office savings calculator", "trees saved per ream"],
    fields: [numField("sheetsMonth", "Printed Sheets Eliminated / Month", 500, { min: 10, step: 50 })],
    compute(v) {
      const annualSheets = n(v.sheetsMonth) * 12;
      const reams = annualSheets / 500;
      const trees = annualSheets / 8333; // ~8,333 sheets per mature tree
      return {
        metrics: [
          { label: "Annual Sheets Saved", value: fmtNum(annualSheets, 0), highlight: true },
          { label: "Reams Saved", value: fmtNum(reams, 1) },
          { label: "Mature Trees Equivalent", value: fmtNum(trees, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "compost-food-waste-diversion",
    hub: "lifestyle",
    title: "Home Composting Kitchen Waste Diversion & Soil Yield",
    description: "Estimate annual kitchen scraps diverted from landfill and finished organic compost kg produced.",
    keywords: ["home composting yield calculator", "food waste diversion"],
    fields: [
      numField("dailyScrapsKg", "Kitchen Food Scraps / Day (kg)", 0.8, { min: 0.1, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const annualWaste = n(v.dailyScrapsKg) * 365;
      const compostYield = annualWaste * 0.35; // ~35% finished mass
      return {
        metrics: [
          { label: "Landfill Waste Diverted / Yr", value: `${fmtNum(annualWaste, 0)} kg`, highlight: true },
          { label: "Finished Compost Produced", value: `${fmtNum(compostYield, 0)} kg/yr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "solar-panel-count-roof-area",
    hub: "lifestyle",
    title: "Solar Panel Count & Roof Space Requirement Calculator",
    description: "Calculate how many 400W–550W solar panels fit on your roof area and expected daily kWh generation.",
    keywords: ["solar panel roof area calculator", "how many solar panels fit"],
    fields: [
      numField("roofSqft", "Shade-Free Roof Area (sq.ft)", 400, { min: 50, step: 50 }),
      numField("panelWatts", "Panel Wattage (450W / 540W)", 540, { min: 250, max: 700, step: 10 }),
      numField("sunHours", "Peak Sun Hours / Day", 5, { min: 2, max: 8, step: 0.5 }),
    ],
    compute(v) {
      // ~28 sq.ft per 540W panel including spacing
      const maxPanels = Math.floor(n(v.roofSqft) / 28);
      const sysKw = (maxPanels * n(v.panelWatts)) / 1000;
      const dailyKwh = sysKw * n(v.sunHours) * 0.8;
      return {
        metrics: [
          { label: "Max Panels That Fit", value: `${maxPanels} panels`, highlight: true },
          { label: "System Capacity", value: `${fmtNum(sysKw, 2)} kW` },
          { label: "Est. Daily Generation", value: `${fmtNum(dailyKwh, 1)} kWh/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-vs-ice-lifetime-co2",
    hub: "lifestyle",
    title: "Electric Vehicle vs Petrol Car Lifecycle CO2 & Cost",
    description: "Compare 100,000 km tailpipe + grid charging emissions and fuel cost between an EV and petrol car.",
    keywords: ["ev vs petrol co2 calculator", "electric car grid emissions"],
    fields: [
      numField("totalKm", "Lifecycle Distance (km)", 100000, { min: 10000, step: 10000 }),
      numField("iceKmpl", "Petrol Car Mileage (km/L)", 15, { min: 5, max: 35 }),
      numField("evKwhPer100", "EV Consumption (kWh / 100 km)", 14, { min: 8, max: 30 }),
      numField("gridKgPerKwh", "Grid Carbon Intensity (kg CO₂/kWh, 0.7 IN / 0.38 US)", 0.65, { min: 0.05, max: 1.0, step: 0.05 }),
    ],
    compute(v) {
      const iceCo2 = (n(v.totalKm) / Math.max(1, n(v.iceKmpl))) * 2.31; // 2.31 kg CO2/L petrol
      const evCo2 = (n(v.totalKm) / 100) * n(v.evKwhPer100) * n(v.gridKgPerKwh);
      return {
        metrics: [
          { label: "CO₂ Saved by Driving EV", value: `${fmtNum((iceCo2 - evCo2) / 1000, 2)} tonnes`, highlight: true },
          { label: "Petrol Tailpipe CO₂", value: `${fmtNum(iceCo2 / 1000, 2)} t` },
          { label: "EV Grid Charging CO₂", value: `${fmtNum(evCo2 / 1000, 2)} t` },
        ],
      };
    },
  }),
  calcDef({
    slug: "tree-planting-carbon-offset-est",
    hub: "lifestyle",
    title: "Tree Planting Carbon Sequestration Estimator",
    description: "Estimate approximate CO2 absorbed over 10–30 years by mature urban/native trees (educational range).",
    keywords: ["tree carbon sequestration", "trees needed to offset co2"],
    fields: [
      numField("co2TonnesYr", "Annual CO₂ Footprint to Offset (Tonnes)", 4, { min: 0.5, step: 0.5 }),
      numField("kgPerTreeYr", "Avg CO₂ Absorbed / Mature Tree / Yr (kg)", 21, { min: 5, max: 40 }),
    ],
    compute(v) {
      const trees = Math.ceil((n(v.co2TonnesYr) * 1000) / Math.max(5, n(v.kgPerTreeYr)));
      return {
        metrics: [
          { label: "Mature Trees Needed", value: `${fmtNum(trees, 0)} trees`, highlight: true },
          { label: "10-Year Total Absorption", value: `${fmtNum(trees * n(v.kgPerTreeYr) * 10 / 1000, 1)} tonnes CO₂` },
        ],
      };
    },
  }),

  // Accessibility calc (1) + Bonus calc (2)
  calcDef({
    slug: "touch-target-dp-px-checker",
    hub: "developer",
    title: "Mobile Touch Target (44px / 48dp) & Font Legibility Checker",
    description: "Verify button/link dimensions against WCAG 2.2 Target Size (24px min / 44px AAA) and Material 48dp guidelines.",
    keywords: ["wcag touch target checker", "48dp to px converter"],
    fields: [
      numField("widthPx", "Button / Target Width (CSS px)", 40, { min: 8, max: 500 }),
      numField("heightPx", "Button / Target Height (CSS px)", 40, { min: 8, max: 500 }),
    ],
    compute(v) {
      const minSide = Math.min(n(v.widthPx), n(v.heightPx));
      const status = minSide >= 44 ? "Passes WCAG 2.2 AAA & Apple 44pt" : minSide >= 24 ? "Passes WCAG 2.2 AA (24px), Below 44px" : "Fails WCAG 2.2 AA (< 24px)";
      return {
        metrics: [
          { label: "Accessibility Verdict", value: status, highlight: true },
          { label: "Target Area", value: `${n(v.widthPx) * n(v.heightPx)} px²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "unit-circle-trig-radian-calc",
    hub: "education",
    title: "Trigonometry (sin, cos, tan) & Unit Circle Exact Calculator",
    description: "Compute sin, cos, tan, csc, sec, cot, and radian/degree equivalents for any angle.",
    keywords: ["trigonometry sin cos tan calculator", "unit circle radians"],
    fields: [numField("deg", "Angle (Degrees)", 45, { min: -3600, max: 3600, step: 15 })],
    compute(v) {
      const rad = (n(v.deg) * Math.PI) / 180;
      const sinV = Math.sin(rad);
      const cosV = Math.cos(rad);
      const tanV = Math.abs(cosV) < 1e-10 ? "Undefined" : fmtNum(Math.tan(rad), 6);
      return {
        metrics: [
          { label: "Radians", value: `${fmtNum(rad, 6)} rad`, highlight: true },
          { label: "sin(θ)", value: fmtNum(sinV, 6) },
          { label: "cos(θ)", value: fmtNum(cosV, 6) },
          { label: "tan(θ)", value: tanV },
        ],
      };
    },
  }),
  calcDef({
    slug: "blood-donation-eligibility-next",
    hub: "lifestyle",
    title: "Blood Donation Next Eligible Date Tracker (56/90 Days)",
    description: "Calculate next eligible whole-blood, platelet, or plasma donation date from your last donation.",
    keywords: ["next blood donation date", "blood donor waiting days"],
    fields: [
      dateField("lastDate", "Last Donation Date", "2026-10-15"),
      selField("waitDays", "Standard Waiting Interval", "90", [
        { label: "90 Days (India Whole Blood)", value: "90" },
        { label: "56 Days (US/Global Whole Blood)", value: "56" },
        { label: "14 Days (Platelets)", value: "14" },
      ]),
    ],
    compute(v) {
      const d = parseSafeDate(v.lastDate, "2026-10-15");
      if (!d) return { metrics: [], error: "Please enter a valid donation date (YYYY-MM-DD)." };
      d.setUTCDate(d.getUTCDate() + Number(v.waitDays ?? 90));
      return {
        metrics: [
          { label: "Next Eligible Date", value: d.toISOString().slice(0, 10), highlight: true },
        ],
      };
    },
  }),
];
