import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";
import { global1000BusinessKpiPack } from "./business-kpi-pack";

export const global1000BusinessCalc: CalcToolDef[] = [
  ...global1000BusinessKpiPack,
  calcDef({
    slug: "saas-net-dollar-retention-nrr",
    hub: "business",
    title: "SaaS Net Dollar Retention (NDR / NRR) Calculator",
    description: "Calculate Net Revenue Retention from Starting ARR, Expansion ARR, Contraction, and Churned ARR.",
    keywords: ["net dollar retention", "saas nrr calculator", "arr expansion"],
    fields: [
      numField("startArr", "Starting Cohort ARR ($)", 1000000, { min: 1000, step: 10000 }),
      numField("expansion", "Expansion / Upsell ARR ($)", 220000, { min: 0, step: 5000 }),
      numField("contraction", "Downgrade / Contraction ARR ($)", 40000, { min: 0, step: 2000 }),
      numField("churn", "Churned ARR ($)", 60000, { min: 0, step: 5000 }),
    ],
    compute: (v) => {
      const start = Math.max(1000, n(v.startArr, 1000000));
      const end = start + Math.max(0, n(v.expansion, 220000)) - Math.max(0, n(v.contraction, 40000)) - Math.max(0, n(v.churn, 60000));
      const nrr = (end / start) * 100;
      const grr = ((start - Math.max(0, n(v.contraction, 40000)) - Math.max(0, n(v.churn, 60000))) / start) * 100;
      return {
        primary: { label: "Net Dollar Retention (NRR)", value: fmtPct(nrr, 1), hint: `Gross Retention (GRR): ${fmtPct(grr, 1)}` },
        metrics: [{ label: "Ending Cohort ARR", value: fmtUsd(end, 0) }],
      };
    },
  }),
  calcDef({
    slug: "saas-magic-number-sales-efficiency",
    hub: "business",
    title: "SaaS Magic Number (Sales & Marketing Efficiency)",
    description: "Measure Go-To-Market efficiency: (Current Qtr ARR − Prior Qtr ARR) × 4 ÷ Prior Qtr S&M Spend.",
    keywords: ["saas magic number", "sales efficiency", "gtm metrics"],
    fields: [
      numField("netNewArrQtr", "Net New ARR This Quarter ($)", 350000, { step: 10000 }),
      numField("priorSmSpend", "Prior Quarter S&M Spend ($)", 1200000, { min: 1000, step: 10000 }),
    ],
    compute: (v) => {
      const magic = (n(v.netNewArrQtr, 350000) * 4) / Math.max(1000, n(v.priorSmSpend, 1200000));
      const tier = magic >= 1.0 ? "Highly Efficient (≥1.0 — Scale S&M)" : magic >= 0.75 ? "Healthy (0.75–1.0)" : "Needs Optimization (<0.75)";
      return { primary: { label: "SaaS Magic Number", value: fmtNum(magic, 2), hint: tier } };
    },
  }),
  calcDef({
    slug: "pert-three-point-project-estimate",
    hub: "business",
    title: "PERT 3-Point Project Duration & Std Dev Calculator",
    description: "Estimate expected project duration E = (O + 4M + P)/6 and 95% confidence buffer using PERT.",
    keywords: ["pert estimate", "three point estimation", "project timeline"],
    fields: [
      numField("optimistic", "Optimistic Estimate (days/hrs)", 10, { min: 0.5, step: 1 }),
      numField("mostLikely", "Most Likely Estimate", 16, { min: 0.5, step: 1 }),
      numField("pessimistic", "Pessimistic Estimate", 28, { min: 0.5, step: 1 }),
    ],
    compute: (v) => {
      const o = Math.max(0.5, n(v.optimistic, 10));
      const m = Math.max(o, n(v.mostLikely, 16));
      const p = Math.max(m, n(v.pessimistic, 28));
      const expected = (o + 4 * m + p) / 6;
      const sd = (p - o) / 6;
      return {
        primary: { label: "Expected Duration (PERT)", value: fmtNum(expected, 2), hint: `95% Confidence Range: ${fmtNum(expected - 2 * sd, 1)} to ${fmtNum(expected + 2 * sd, 1)}` },
        metrics: [{ label: "Standard Deviation (σ)", value: fmtNum(sd, 2) }],
      };
    },
  }),
  calcDef({
    slug: "earned-value-management-cpi-spi",
    hub: "business",
    title: "Earned Value Management (CPI & SPI) Project Health",
    description: "Calculate Cost Performance Index (CPI), Schedule Performance Index (SPI), and Estimate at Completion (EAC).",
    keywords: ["earned value management", "cpi spi calculator", "pmp evm"],
    fields: [
      numField("bac", "Budget at Completion (BAC $)", 100000, { min: 100, step: 1000 }),
      numField("pv", "Planned Value (PV $)", 50000, { min: 1, step: 1000 }),
      numField("ev", "Earned Value (EV $)", 45000, { min: 0, step: 1000 }),
      numField("ac", "Actual Cost (AC $)", 52000, { min: 1, step: 1000 }),
    ],
    compute: (v) => {
      const cpi = Math.max(0, n(v.ev, 45000)) / Math.max(1, n(v.ac, 52000));
      const spi = Math.max(0, n(v.ev, 45000)) / Math.max(1, n(v.pv, 50000));
      const eac = Math.max(100, n(v.bac, 100000)) / Math.max(0.01, cpi);
      return {
        primary: { label: "CPI / SPI", value: `${fmtNum(cpi, 2)} / ${fmtNum(spi, 2)}`, hint: `${cpi >= 1 ? "Under budget" : "Over budget"} · ${spi >= 1 ? "Ahead of schedule" : "Behind schedule"}` },
        metrics: [{ label: "Estimate at Completion (EAC)", value: fmtUsd(eac, 0) }],
      };
    },
  }),
  calcDef({
    slug: "meeting-cost-attendees-hourly-calc",
    hub: "business",
    title: "Meeting Cost & Annual Recurring Burn Calculator",
    description: "Calculate the true payroll cost of a single meeting and its annual cost if held weekly.",
    keywords: ["meeting cost calculator", "recurring meeting burn", "productivity"],
    fields: [
      numField("attendees", "Number of Attendees", 7, { min: 1, max: 200, step: 1 }),
      numField("avgHourly", "Avg Loaded Hourly Cost ($)", 65, { min: 5, step: 5 }),
      numField("minutes", "Meeting Duration (mins)", 60, { min: 5, max: 480, step: 15 }),
    ],
    compute: (v) => {
      const oneCost = Math.max(1, n(v.attendees, 7)) * Math.max(5, n(v.avgHourly, 65)) * (Math.max(5, n(v.minutes, 60)) / 60);
      return {
        primary: { label: "Cost per Meeting", value: fmtUsd(oneCost, 2), hint: `If weekly (50x/yr): ${fmtUsd(oneCost * 50, 0)}/year` },
      };
    },
  }),
  calcDef({
    slug: "safety-stock-service-level-calc",
    hub: "business",
    title: "Inventory Safety Stock & Service-Level Buffer Calculator",
    description: "Calculate optimal safety stock units from demand variability, supplier lead time, and target 95%–99% service level.",
    keywords: ["safety stock calculator", "inventory buffer", "supply chain"],
    fields: [
      numField("dailyDemand", "Avg Daily Sales (units)", 80, { min: 1, step: 5 }),
      numField("demandStdDev", "Daily Demand Std Dev", 18, { min: 0, step: 2 }),
      numField("leadDays", "Supplier Lead Time (days)", 14, { min: 1, step: 1 }),
      selField("zScore", "Target Service Level", "1.65", [
        { label: "90% (Z = 1.28)", value: "1.28" },
        { label: "95% (Z = 1.65)", value: "1.65" },
        { label: "99% (Z = 2.33)", value: "2.33" },
      ]),
    ],
    compute: (v) => {
      const z = n(v.zScore, 1.65);
      const safety = Math.ceil(z * Math.max(0, n(v.demandStdDev, 18)) * Math.sqrt(Math.max(1, n(v.leadDays, 14))));
      const rop = Math.ceil(Math.max(1, n(v.dailyDemand, 80)) * Math.max(1, n(v.leadDays, 14)) + safety);
      return {
        primary: { label: "Recommended Safety Stock", value: `${fmtNum(safety, 0)} units`, hint: `Reorder Point (ROP): ${fmtNum(rop, 0)} units` },
      };
    },
  }),
  calcDef({
    slug: "employee-attrition-turnover-cost-calc",
    hub: "business",
    title: "Employee Turnover & Replacement Cost Calculator",
    description: "Estimate annual cost of employee attrition including recruiting, onboarding, and productivity ramp-up loss.",
    keywords: ["employee turnover cost", "attrition cost", "hr people ops"],
    fields: [
      numField("headcount", "Total Team Headcount", 100, { min: 1, step: 5 }),
      numField("attritionPct", "Annual Voluntary Attrition (%)", 14, { min: 0, max: 100, step: 1 }),
      numField("avgSalary", "Average Annual Salary ($)", 75000, { min: 5000, step: 2500 }),
      numField("replaceMult", "Replacement Cost Multiplier (0.5x–2.0x)", 0.75, { min: 0.2, max: 2.5, step: 0.1 }),
    ],
    compute: (v) => {
      const exits = Math.max(1, n(v.headcount, 100)) * (clamp(n(v.attritionPct, 14), 0, 100) / 100);
      const perExit = Math.max(5000, n(v.avgSalary, 75000)) * Math.max(0.2, n(v.replaceMult, 0.75));
      const total = exits * perExit;
      return {
        primary: { label: "Annual Turnover Cost", value: fmtUsd(total, 0), hint: `~${fmtNum(exits, 1)} departures/yr @ ${fmtUsd(perExit, 0)} each` },
      };
    },
  }),
  calcDef({
    slug: "straight-line-vs-ddb-depreciation",
    hub: "business",
    title: "Asset Depreciation: Straight-Line vs Double-Declining",
    description: "Compare Year 1 and annual asset depreciation schedules between Straight-Line and Double-Declining Balance (DDB).",
    keywords: ["depreciation calculator", "straight line vs ddb", "accounting"],
    fields: [
      numField("cost", "Asset Purchase Cost ($)", 50000, { min: 100, step: 500 }),
      numField("salvage", "Salvage / Residual Value ($)", 5000, { min: 0, step: 500 }),
      numField("usefulYears", "Useful Life (years)", 5, { min: 1, max: 40, step: 1 }),
    ],
    compute: (v) => {
      const c = Math.max(100, n(v.cost, 50000));
      const sVal = Math.min(c, Math.max(0, n(v.salvage, 5000)));
      const yrs = Math.max(1, n(v.usefulYears, 5));
      const slAnnual = (c - sVal) / yrs;
      const ddbYr1 = Math.min(c - sVal, c * (2 / yrs));
      return {
        primary: { label: "Annual Straight-Line Depr.", value: fmtUsd(slAnnual, 2), hint: `Year 1 Double-Declining (DDB): ${fmtUsd(ddbYr1, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "breakeven-roas-gross-margin-calc",
    hub: "business",
    title: "E-Commerce Break-Even ROAS & Max CPA Calculator",
    description: "Calculate exact Break-Even ROAS (1 ÷ Gross Margin %) and maximum allowable ad CPA before losing money.",
    keywords: ["breakeven roas", "max cpa calculator", "ecommerce ads"],
    fields: [
      numField("aov", "Average Order Value ($)", 80, { min: 1, step: 5 }),
      numField("cogsShipFees", "COGS + Shipping + Payment Fees ($)", 36, { min: 0, step: 2 }),
    ],
    compute: (v) => {
      const aov = Math.max(1, n(v.aov, 80));
      const marginDollar = Math.max(0.01, aov - Math.max(0, n(v.cogsShipFees, 36)));
      const marginPct = (marginDollar / aov) * 100;
      const beRoas = aov / marginDollar;
      return {
        primary: { label: "Break-Even ROAS", value: `${fmtNum(beRoas, 2)}x`, hint: `Max Ad CPA: ${fmtUsd(marginDollar, 2)} (${fmtPct(marginPct, 1)} margin)` },
      };
    },
  }),
  calcDef({
    slug: "sprint-velocity-release-forecast",
    hub: "business",
    title: "Agile Scrum Sprint Velocity & Release ETA Calculator",
    description: "Forecast how many sprints and calendar weeks are required to finish a story-point backlog.",
    keywords: ["sprint velocity calculator", "agile release forecast", "story points"],
    fields: [
      numField("backlogPts", "Remaining Backlog (Story Points)", 180, { min: 1, step: 10 }),
      numField("velocity", "Avg Completed Points / Sprint", 32, { min: 1, step: 2 }),
      numField("sprintWeeks", "Sprint Length (weeks)", 2, { min: 1, max: 6, step: 1 }),
    ],
    compute: (v) => {
      const sprints = Math.ceil(Math.max(1, n(v.backlogPts, 180)) / Math.max(1, n(v.velocity, 32)));
      const weeks = sprints * Math.max(1, n(v.sprintWeeks, 2));
      return { primary: { label: "Estimated Sprints Needed", value: `${sprints} sprints`, hint: `Calendar duration: ${weeks} weeks` } };
    },
  }),
  calcDef({
    slug: "support-shift-shrinkage-staffing-calc",
    hub: "business",
    title: "Support Team Staffing & Shrinkage FTE Calculator",
    description: "Calculate actual headcount needed from ticket volume, handle time, and PTO/meeting shrinkage %.",
    keywords: ["support staffing calculator", "shrinkage fte", "helpdesk headcount"],
    fields: [
      numField("dailyTickets", "Daily Incoming Tickets", 400, { min: 1, step: 25 }),
      numField("handleMins", "Avg Handle Time (mins)", 12, { min: 1, step: 1 }),
      numField("shrinkagePct", "Shrinkage (PTO, breaks, training %)", 25, { min: 0, max: 60, step: 5 }),
    ],
    compute: (v) => {
      const workHrsNeeded = (Math.max(1, n(v.dailyTickets, 400)) * Math.max(1, n(v.handleMins, 12))) / 60;
      const prodHrsPerAgent = 8 * (1 - clamp(n(v.shrinkagePct, 25), 0, 60) / 100);
      const agents = Math.ceil(workHrsNeeded / Math.max(0.5, prodHrsPerAgent));
      return { primary: { label: "Required Daily Agents (FTE)", value: `${agents} agents`, hint: `${fmtNum(workHrsNeeded, 1)} productive hours/day needed` } };
    },
  }),
  calcDef({
    slug: "overtime-payroll-15x-2x-calc",
    hub: "business",
    title: "Hourly Employee Overtime (1.5x & 2.0x) Payroll Calculator",
    description: "Compute weekly gross pay including regular hours, 1.5x overtime, and 2.0x double-time shifts.",
    keywords: ["overtime payroll calculator", "time and a half", "double time pay"],
    fields: [
      numField("rate", "Base Hourly Rate ($)", 28, { min: 1, step: 1 }),
      numField("regHrs", "Regular Hours", 40, { min: 0, max: 80, step: 1 }),
      numField("otHrs", "1.5x Overtime Hours", 6, { min: 0, max: 60, step: 1 }),
      numField("dtHrs", "2.0x Double-Time Hours", 2, { min: 0, max: 40, step: 1 }),
    ],
    compute: (v) => {
      const r = Math.max(1, n(v.rate, 28));
      const reg = Math.max(0, n(v.regHrs, 40)) * r;
      const ot = Math.max(0, n(v.otHrs, 6)) * r * 1.5;
      const dt = Math.max(0, n(v.dtHrs, 2)) * r * 2;
      return {
        primary: { label: "Total Weekly Gross Pay", value: fmtUsd(reg + ot + dt, 2), hint: `OT + DT portion: ${fmtUsd(ot + dt, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "container-pallet-carton-fit-calc",
    hub: "business",
    title: "Shipping Carton Volume & 20ft / 40ft Container Fit",
    description: "Estimate how many export cartons fit inside a standard 20ft (33 CBM) or 40ft (67 CBM) shipping container.",
    keywords: ["container load calculator", "cbm carton fit", "freight logistics"],
    fields: [
      numField("lenCm", "Carton Length (cm)", 45, { min: 5, step: 5 }),
      numField("widCm", "Carton Width (cm)", 35, { min: 5, step: 5 }),
      numField("heiCm", "Carton Height (cm)", 30, { min: 5, step: 5 }),
      selField("container", "Container Type", "20ft", [
        { label: "20ft Standard (~28 usable CBM)", value: "20ft" },
        { label: "40ft Standard (~58 usable CBM)", value: "40ft" },
        { label: "40ft High Cube (~68 usable CBM)", value: "40hc" },
      ]),
    ],
    compute: (v) => {
      const cbm = (Math.max(5, n(v.lenCm, 45)) * Math.max(5, n(v.widCm, 35)) * Math.max(5, n(v.heiCm, 30))) / 1_000_000;
      const cap = s(v.container) === "40hc" ? 68 : s(v.container) === "40ft" ? 58 : 28;
      const count = Math.floor(cap / cbm);
      return { primary: { label: "Estimated Max Cartons", value: `${fmtNum(count, 0)} cartons`, hint: `Single carton: ${fmtNum(cbm, 4)} CBM` } };
    },
  }),
  calcDef({
    slug: "event-conference-ticket-breakeven",
    hub: "business",
    title: "Event / Workshop Ticket Sales Break-Even Calculator",
    description: "Calculate minimum paid tickets needed to cover venue, catering, speaker, and marketing fixed/variable costs.",
    keywords: ["event breakeven", "workshop ticket pricing", "conference budget"],
    fields: [
      numField("fixedCost", "Venue, AV & Speaker Fixed Cost ($)", 6000, { min: 0, step: 250 }),
      numField("varPerAttendee", "Catering & Swag Cost / Attendee ($)", 35, { min: 0, step: 5 }),
      numField("ticketPrice", "Ticket Price ($)", 125, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const contrib = n(v.ticketPrice, 125) - Math.max(0, n(v.varPerAttendee, 35));
      if (contrib <= 0) return { primary: { label: "Break-Even Status", value: "Negative Margin", hint: "Ticket price must exceed variable cost/attendee" } };
      const tickets = Math.ceil(Math.max(0, n(v.fixedCost, 6000)) / contrib);
      return { primary: { label: "Break-Even Tickets", value: `${tickets} tickets`, hint: `Contribution per ticket: ${fmtUsd(contrib, 2)}` } };
    },
  }),
  calcDef({
    slug: "dead-stock-inventory-carrying-cost",
    hub: "business",
    title: "Inventory Carrying Cost & Dead-Stock Loss Calculator",
    description: "Quantify annual warehouse storage, capital tie-up, insurance, and obsolescence cost of holding slow-moving stock.",
    keywords: ["inventory carrying cost", "dead stock cost", "warehouse holding cost"],
    fields: [
      numField("invValue", "Average Inventory Value ($)", 120000, { min: 100, step: 1000 }),
      numField("carryPct", "Annual Carrying Cost % (typically 20–30%)", 24, { min: 1, max: 60, step: 1 }),
    ],
    compute: (v) => {
      const annual = Math.max(100, n(v.invValue, 120000)) * (clamp(n(v.carryPct, 24), 1, 60) / 100);
      return { primary: { label: "Annual Carrying Cost", value: fmtUsd(annual, 0), hint: `Monthly holding drain: ${fmtUsd(annual / 12, 0)}/mo` } };
    },
  }),
  calcDef({
    slug: "franchise-royalty-ad-fund-margin",
    hub: "business",
    title: "Franchise Royalty & Marketing Fund Net Profit Calculator",
    description: "Calculate net franchisee store profit after ongoing gross-sales royalty %, national ad fund %, COGS, and rent.",
    keywords: ["franchise royalty calculator", "franchise net profit", "ad fund fee"],
    fields: [
      numField("monthlySales", "Monthly Gross Sales ($)", 65000, { min: 1000, step: 1000 }),
      numField("royaltyPct", "Royalty Fee (%)", 6, { min: 0, max: 25, step: 0.5 }),
      numField("adFundPct", "Brand Ad Fund (%)", 2, { min: 0, max: 10, step: 0.5 }),
      numField("cogsOpex", "COGS, Payroll & Rent ($)", 48000, { min: 0, step: 1000 }),
    ],
    compute: (v) => {
      const sales = Math.max(1000, n(v.monthlySales, 65000));
      const fees = sales * ((clamp(n(v.royaltyPct, 6), 0, 25) + clamp(n(v.adFundPct, 2), 0, 10)) / 100);
      const net = sales - fees - Math.max(0, n(v.cogsOpex, 48000));
      return {
        primary: { label: "Monthly Store Net Profit", value: fmtUsd(net, 0), hint: `Franchise fees: ${fmtUsd(fees, 0)}/mo (${fmtPct((net / sales) * 100, 1)} net margin)` },
      };
    },
  }),
  calcDef({
    slug: "saas-annual-vs-monthly-cashflow",
    hub: "business",
    title: "SaaS Annual Prepay Discount vs Cash Runway Gain",
    description: "Analyze how offering a 2-month free (16.7%) annual prepay discount accelerates upfront cash collection.",
    keywords: ["annual prepay discount", "saas cashflow", "2 months free"],
    fields: [
      numField("monthlyPrice", "Monthly Plan Price ($)", 49, { min: 1, step: 5 }),
      numField("customers", "Converting Customers", 100, { min: 1, step: 10 }),
      numField("discountPct", "Annual Discount (%)", 16.67, { min: 0, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const mo = Math.max(1, n(v.monthlyPrice, 49));
      const cust = Math.max(1, n(v.customers, 100));
      const annualPerCust = mo * 12 * (1 - clamp(n(v.discountPct, 16.67), 0, 50) / 100);
      const upfrontCash = annualPerCust * cust;
      return {
        primary: { label: "Immediate Upfront Cash", value: fmtUsd(upfrontCash, 0), hint: `${fmtUsd(annualPerCust, 2)}/yr per customer vs ${fmtUsd(mo * cust, 0)}/mo` },
      };
    },
  }),
  calcDef({
    slug: "cost-per-hire-recruiting-funnel",
    hub: "business",
    title: "HR Cost-per-Hire & Recruiting Funnel Conversion",
    description: "Calculate blended Cost-per-Hire from internal recruiter time, job boards, agency fees, and hires made.",
    keywords: ["cost per hire", "recruiting funnel", "hr metrics"],
    fields: [
      numField("externalSpend", "Job Boards, Tools & Agency Fees ($)", 18000, { min: 0, step: 500 }),
      numField("internalSpend", "Internal Recruiter & Interviewer Cost ($)", 22000, { min: 0, step: 500 }),
      numField("hires", "Total Hires Made", 8, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const total = Math.max(0, n(v.externalSpend, 18000)) + Math.max(0, n(v.internalSpend, 22000));
      const cph = total / Math.max(1, n(v.hires, 8));
      return { primary: { label: "Blended Cost per Hire", value: fmtUsd(cph, 0), hint: `Total recruiting spend: ${fmtUsd(total, 0)}` } };
    },
  }),
];
