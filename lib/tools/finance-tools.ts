import { DEFAULT_FINANCE_RULES, formatInr, formatPct, type FinanceRuleVersion } from "./finance-rules";
import { financeExtraPack } from "./packs/finance-business-tools";
import { specializedFinanceTools } from "./packs/specialized-indian-tools";
import { matrixFinancePack } from "./packs/converter-calculator-matrix";
import { exp500Finance } from "./packs/expansion-500-pack";
import { topNotchFinanceTools } from "./packs/top-notch-missing-tools";
import { global500FinanceCalc, global500FinanceInteractive } from "./packs/global500";
import { global1000FinanceCalc } from "./packs/global1000/finance";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";
import type { CalcToolDef } from "./verse-types";

export const FINANCE_TOOLS_PATH = "/tools/finance";
const UPDATED = "2026-12-10";
const FINANCE_DISCLAIMER =
  "Outputs are educational estimates based on the assumptions and rates you enter. Verify statutory tax, PF, ESI, and lender terms with official circulars or a qualified advisor.";
const TAX_SOURCES = [
  { label: "Income Tax India", href: "https://www.incometax.gov.in/" },
  { label: "CBIC GST Portal", href: "https://www.gst.gov.in/" },
];
const LABOUR_SOURCES = [
  { label: "EPFO India", href: "https://www.epfindia.gov.in/" },
  { label: "ESIC India", href: "https://www.esic.gov.in/" },
];
const INVEST_SOURCES = [
  { label: "SEBI Investor", href: "https://investor.sebi.gov.in/" },
  { label: "RBI", href: "https://www.rbi.org.in/" },
  { label: "PFRDA / NPS", href: "https://www.pfrda.org.in/" },
];

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function calcEmi(principal: number, annualRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

export const financeTools: CalcToolDef[] = [
  // --- SALARY & EMPLOYMENT ---
  {
    slug: "ctc-salary-breakup",
    hub: "finance",
    title: "CTC to In-Hand Salary Calculator India",
    description: "Break annual CTC into Basic, HRA, Special Allowance, Employer PF, Gratuity, Professional Tax and estimated monthly take-home.",
    keywords: [
      "CTC calculator",
      "salary breakup",
      "in hand salary",
      "basic HRA PF",
      "salary kitni milegi",
      "सैलरी कितनी मिलेगी",
      "in hand salary calculator",
      "CTC breakup",
    ],
    faqs: [
      {
        q: "How is in-hand salary different from CTC?",
        a: "CTC includes employer costs such as employer PF and gratuity. Monthly take-home is what remains after employee PF, professional tax, and the income-tax TDS you enter. This page estimates that split; it does not file your return.",
      },
      {
        q: "सैलरी कितनी मिलेगी अगर CTC पता हो?",
        a: "सालाना CTC, बेसिक प्रतिशत, HRA, PF और अनुमानित मासिक TDS भरें। नतीजा अनुमानित इन-हैंड है। नया या पुराना टैक्स रेजिम TDS बदल देता है, इसलिए टैक्स की रकम अपने स्लैब से मिलाकर डालें।",
      },
      {
        q: "Does this calculator choose the new or old tax regime?",
        a: "No. Enter the monthly TDS you expect under the regime you will use. The new and old regimes change taxable income and slabs, so the same CTC can produce a different take-home. Confirm the active financial-year rules before you rely on the figure.",
      },
      {
        q: "How does EPF affect take-home pay?",
        a: "Employee PF (often 12% of basic, subject to wage rules) is deducted from your pay. Employer PF is part of CTC but is not paid to you in-hand. Gratuity, when included, is also an employer cost. Professional tax and TDS reduce take-home further.",
      },
      {
        q: "Where can I see regime charts, Professional Tax, FnF and two offers?",
        a: "This page estimates one CTC breakup. For old versus new regime charts, state Professional Tax, Full and Final settlement, and side-by-side job offers, use the SalaryVerse hub at /salaryverse. Confirm the labelled financial year on incometax.gov.in before you rely on a figure.",
      },
    ],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: LABOUR_SOURCES,
    formula: "Monthly In-Hand = (Annual Gross Salary − Annual Employee PF) ÷ 12 − Monthly Professional Tax − Monthly TDS",
    fields: [
      { id: "ctc", label: "Annual CTC (₹)", type: "number", defaultValue: 1200000, min: 60000, max: 100000000, step: 10000, slider: true },
      { id: "basicPct", label: "Basic (% of CTC)", type: "number", defaultValue: 40, min: 20, max: 70, step: 1 },
      { id: "hraPct", label: "HRA (% of Basic)", type: "number", defaultValue: 40, min: 0, max: 60, step: 5 },
      { id: "pfPct", label: "PF Contribution (% of Basic, each)", type: "number", defaultValue: 12, min: 0, max: 12, step: 1 },
      { id: "includeGratuity", label: "Deduct employer gratuity (4.81% of Basic) from CTC", type: "checkbox", defaultValue: true },
      { id: "ptMonthly", label: "Monthly Professional Tax (₹)", type: "number", defaultValue: 200, min: 0, max: 300, step: 50 },
      { id: "monthlyTax", label: "Estimated Monthly Income Tax / TDS (₹)", type: "number", defaultValue: 4500, min: 0, max: 500000, step: 500 },
    ],
    compute(v) {
      const ctc = num(v.ctc);
      const basic = (ctc * num(v.basicPct, 40)) / 100;
      const hra = (basic * num(v.hraPct, 40)) / 100;
      const empPf = (basic * num(v.pfPct, 12)) / 100;
      const employerPf = empPf;
      const gratuity = v.includeGratuity ? basic * 0.0481 : 0;
      const grossAnnual = Math.max(0, ctc - employerPf - gratuity);
      const special = Math.max(0, grossAnnual - basic - hra);
      const ptAnnual = num(v.ptMonthly) * 12;
      const tdsAnnual = num(v.monthlyTax) * 12;
      const netAnnual = Math.max(0, grossAnnual - empPf - ptAnnual - tdsAnnual);
      return {
        metrics: [
          { label: "Estimated Monthly In-Hand", value: formatInr(netAnnual / 12), highlight: true },
          { label: "Annual Net Take-Home", value: formatInr(netAnnual) },
          { label: "Gross Annual Salary", value: formatInr(grossAnnual) },
        ],
        breakdown: [
          { label: "Basic Salary (Annual)", value: formatInr(basic) },
          { label: "HRA (Annual)", value: formatInr(hra) },
          { label: "Special / Other Allowances", value: formatInr(special) },
          { label: "Employer PF + Gratuity", value: formatInr(employerPf + gratuity) },
          { label: "Employee PF (Annual)", value: formatInr(empPf) },
          { label: "PT + Estimated TDS (Annual)", value: formatInr(ptAnnual + tdsAnnual) },
        ],
      };
    },
  },
  {
    slug: "salary-hike",
    hub: "finance",
    title: "Salary Hike Calculator",
    description: "Calculate new CTC, percentage raise, annual increment and monthly pay jump from old and new salary figures.",
    keywords: ["salary hike calculator", "increment percentage", "appraisal calculator"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    formula: "New Salary = Current Salary × (1 + Hike% / 100)",
    fields: [
      { id: "current", label: "Current Annual CTC (₹)", type: "number", defaultValue: 800000, min: 10000, step: 10000 },
      { id: "hikePct", label: "Hike Percentage (%)", type: "number", defaultValue: 18, min: -50, max: 500, step: 0.5, slider: true },
    ],
    compute(v) {
      const cur = num(v.current);
      const pct = num(v.hikePct);
      const next = cur * (1 + pct / 100);
      const diff = next - cur;
      return {
        metrics: [
          { label: "New Annual CTC", value: formatInr(next), highlight: true },
          { label: "Annual Increase", value: formatInr(diff) },
          { label: "Monthly Gross Increase", value: formatInr(diff / 12) },
        ],
        breakdown: [
          { label: "Previous Monthly Gross", value: formatInr(cur / 12) },
          { label: "New Monthly Gross", value: formatInr(next / 12) },
        ],
      };
    },
  },
  {
    slug: "gratuity",
    hub: "finance",
    title: "Gratuity Calculator India",
    description: "Estimate statutory gratuity payable after 5+ years of continuous service under the Payment of Gratuity Act.",
    keywords: ["gratuity calculator", "gratuity formula 15/26", "retirement gratuity"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: LABOUR_SOURCES,
    formula: "Covered organizations: (15 × Last Drawn Basic + DA × Completed Years) ÷ 26",
    fields: [
      { id: "basicDa", label: "Last Drawn Monthly Basic + DA (₹)", type: "number", defaultValue: 50000, min: 1000, step: 1000 },
      { id: "years", label: "Completed Years of Service", type: "number", defaultValue: 7, min: 1, max: 50, step: 1, help: "6+ months in the final year counts as +1 full year under the Act." },
      { id: "covered", label: "Covered under Payment of Gratuity Act", type: "checkbox", defaultValue: true },
    ],
    compute(v, rules: FinanceRuleVersion = DEFAULT_FINANCE_RULES) {
      const sal = num(v.basicDa);
      const yrs = num(v.years);
      const divisor = v.covered ? 26 : 30;
      const gratuity = (15 * sal * yrs) / divisor;
      const exemptCap = rules.gratuityTaxExemptCap;
      return {
        metrics: [
          { label: "Estimated Gratuity", value: formatInr(gratuity), highlight: true },
          { label: "Tax-Exempt Cap (Private)", value: formatInr(exemptCap) },
          { label: "Estimated Taxable Excess", value: formatInr(Math.max(0, gratuity - exemptCap)) },
        ],
        note: `${rules.label} rule verified ${rules.verifiedOn}.${yrs < 5 ? " Under statutory rules, 5 continuous years are generally required (except death/disablement)." : ""}`,
      };
    },
  },
  {
    slug: "esi",
    hub: "finance",
    title: "ESI Contribution Calculator",
    description: "Calculate monthly Employee (0.75%) and Employer (3.25%) ESIC contributions and check wage ceiling eligibility.",
    keywords: ["ESI calculator", "ESIC contribution", "0.75% 3.25%"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: LABOUR_SOURCES,
    formula: "Employee = 0.75% of Gross Wages; Employer = 3.25% of Gross Wages (up to ₹21,000/month ceiling)",
    fields: [
      { id: "gross", label: "Monthly Gross Wages (₹)", type: "number", defaultValue: 18000, min: 0, max: 100000, step: 500 },
      { id: "ceiling", label: "ESI Wage Ceiling (₹)", type: "number", defaultValue: DEFAULT_FINANCE_RULES.esiWageCeilingMonthly, min: 10000, max: 50000, step: 500 },
    ],
    compute(v, rules: FinanceRuleVersion = DEFAULT_FINANCE_RULES) {
      const gross = num(v.gross);
      const ceiling = num(v.ceiling, rules.esiWageCeilingMonthly);
      const eligible = gross > 0 && gross <= ceiling;
      const emp = eligible ? Math.ceil(gross * (rules.esiEmployeeRatePct / 100)) : 0;
      const empyr = eligible ? Math.ceil(gross * (rules.esiEmployerRatePct / 100)) : 0;
      return {
        metrics: [
          { label: "ESI Eligibility", value: eligible ? "Eligible" : "Above Wage Ceiling", highlight: true },
          { label: `Employee Share (${rules.esiEmployeeRatePct}%)`, value: formatInr(emp) },
          { label: `Employer Share (${rules.esiEmployerRatePct}%)`, value: formatInr(empyr) },
        ],
        breakdown: [
          { label: "Total Monthly ESIC Deposit", value: formatInr(emp + empyr) },
          { label: "Annualized Contribution", value: formatInr((emp + empyr) * 12) },
        ],
        note: `Using ${rules.label} ceiling ₹${ceiling.toLocaleString("en-IN")} (verified ${rules.verifiedOn}).`,
      };
    },
  },
  {
    slug: "professional-tax",
    hub: "finance",
    title: "Professional Tax Calculator (State Slabs)",
    description: "Estimate monthly and annual state Professional Tax (PT) for major Indian states or a custom rate.",
    keywords: ["professional tax calculator", "Maharashtra PT", "Karnataka PT"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    fields: [
      {
        id: "state",
        label: "State",
        type: "select",
        defaultValue: "MH",
        options: [
          { label: "Maharashtra (up to ₹2,500/yr)", value: "MH" },
          { label: "Karnataka (₹200/mo if ≥₹25k)", value: "KA" },
          { label: "West Bengal (slabs up to ₹200/mo)", value: "WB" },
          { label: "Gujarat (₹200/mo if ≥₹12k)", value: "GJ" },
          { label: "Telangana / AP (up to ₹200/mo)", value: "TS" },
        ],
      },
      { id: "monthlySalary", label: "Monthly Gross Salary (₹)", type: "number", defaultValue: 45000, min: 0, step: 1000 },
    ],
    compute(v) {
      const sal = num(v.monthlySalary);
      const st = String(v.state);
      let monthly = 0;
      let annual = 0;
      if (st === "MH") {
        monthly = sal <= 7500 ? 0 : sal <= 10000 ? 175 : 200;
        annual = sal > 10000 ? 2500 : monthly * 12; // Feb ₹300 in MH
      } else if (st === "KA") {
        monthly = sal >= 25000 ? 200 : 0;
        annual = monthly * 12;
      } else if (st === "WB") {
        monthly = sal <= 10000 ? 0 : sal <= 15000 ? 110 : sal <= 25000 ? 130 : sal <= 40000 ? 150 : 200;
        annual = monthly * 12;
      } else if (st === "GJ") {
        monthly = sal >= 12000 ? 200 : 0;
        annual = monthly * 12;
      } else {
        monthly = sal <= 15000 ? 0 : sal <= 20000 ? 150 : 200;
        annual = monthly * 12;
      }
      return {
        metrics: [
          { label: "Typical Monthly PT", value: formatInr(monthly), highlight: true },
          { label: "Estimated Annual PT", value: formatInr(annual) },
        ],
        note: "State PT slabs and gender/disability exemptions vary by notification; check your state commercial tax schedule.",
      };
    },
  },
  {
    slug: "bonus-overtime",
    hub: "finance",
    title: "Bonus & Overtime Pay Calculator",
    description: "Calculate annual percentage bonus, statutory bonus estimate and overtime earnings at 1.5× or 2× hourly rates.",
    keywords: ["bonus calculator", "overtime pay calculator", "hourly overtime India"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "monthlyPay", label: "Monthly Basic / Wage (₹)", type: "number", defaultValue: 30000, min: 0, step: 500 },
      { id: "bonusPct", label: "Bonus Rate (%)", type: "number", defaultValue: 8.33, min: 0, max: 100, step: 0.5 },
      { id: "otHours", label: "Overtime Hours (Month)", type: "number", defaultValue: 12, min: 0, max: 200, step: 1 },
      { id: "otMultiplier", label: "Overtime Multiplier", type: "number", defaultValue: 2, min: 1, max: 3, step: 0.25 },
    ],
    compute(v) {
      const m = num(v.monthlyPay);
      const bonusAnnual = (m * 12 * num(v.bonusPct)) / 100;
      const hourlyRate = m / (26 * 8);
      const otPay = hourlyRate * num(v.otHours) * num(v.otMultiplier);
      return {
        metrics: [
          { label: "Annual Bonus Amount", value: formatInr(bonusAnnual), highlight: true },
          { label: "Monthly Overtime Pay", value: formatInr(otPay), highlight: true },
          { label: "Derived Hourly Rate (208 hrs)", value: formatInr(hourlyRate, 2) },
        ],
      };
    },
  },
  {
    slug: "notice-period-buyout",
    hub: "finance",
    title: "Notice Period Salary & Recovery Calculator",
    description: "Estimate shortfall buyout amount or recoverable salary for unserved notice period days.",
    keywords: ["notice period buyout calculator", "shortfall recovery", "resignation pay"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "monthlyGross", label: "Monthly Gross or Basic (per contract) (₹)", type: "number", defaultValue: 65000, min: 0, step: 1000 },
      { id: "noticeDays", label: "Required Notice Days", type: "number", defaultValue: 60, min: 1, max: 180, step: 1 },
      { id: "servedDays", label: "Days Served / Adjusted Leave", type: "number", defaultValue: 35, min: 0, max: 180, step: 1 },
    ],
    compute(v) {
      const monthly = num(v.monthlyGross);
      const req = num(v.noticeDays, 60);
      const served = num(v.servedDays);
      const shortfall = Math.max(0, req - served);
      const recovery = (monthly / 30) * shortfall;
      return {
        metrics: [
          { label: "Shortfall Days", value: `${shortfall} days` },
          { label: "Estimated Buyout / Recovery", value: formatInr(recovery), highlight: true },
          { label: "Daily Pro-Rata Rate (÷30)", value: formatInr(monthly / 30) },
        ],
      };
    },
  },
  {
    slug: "leave-encashment",
    hub: "finance",
    title: "Leave Encashment Calculator",
    description: "Calculate gross leave encashment value from accumulated earned leave days and monthly Basic + DA.",
    keywords: ["leave encashment calculator", "earned leave value", "section 10(10AA)"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    fields: [
      { id: "monthlyBasicDa", label: "Monthly Basic + DA (₹)", type: "number", defaultValue: 45000, min: 0, step: 1000 },
      { id: "leaveDays", label: "Unavailed Earned Leave Days", type: "number", defaultValue: 42, min: 0, max: 300, step: 1 },
      { id: "divisor", label: "Days per Month Basis", type: "number", defaultValue: 30, min: 26, max: 30, step: 4 },
    ],
    compute(v) {
      const basic = num(v.monthlyBasicDa);
      const days = num(v.leaveDays);
      const div = num(v.divisor, 30);
      const amount = (basic / div) * days;
      return {
        metrics: [
          { label: "Gross Leave Encashment", value: formatInr(amount), highlight: true },
          { label: "Per-Day Value", value: formatInr(basic / div, 2) },
        ],
        note: "On retirement, private-sector leave encashment exemption up to ₹25,00,000 is subject to Section 10(10AA) conditions.",
      };
    },
  },
  {
    slug: "hourly-wage",
    hub: "finance",
    title: "Hourly, Daily & Monthly Wage Converter",
    description: "Convert between hourly wage, daily rate, weekly pay and annual salary based on your working hours and days.",
    keywords: ["hourly wage calculator", "salary to hourly", "daily rate converter"],
    lastUpdated: UPDATED,
    fields: [
      { id: "amount", label: "Input Pay Amount (₹)", type: "number", defaultValue: 500, min: 0, step: 50 },
      {
        id: "period",
        label: "Input Period",
        type: "select",
        defaultValue: "hour",
        options: [
          { label: "Per Hour", value: "hour" },
          { label: "Per Day", value: "day" },
          { label: "Per Month", value: "month" },
          { label: "Per Year", value: "year" },
        ],
      },
      { id: "hoursPerDay", label: "Working Hours / Day", type: "number", defaultValue: 8, min: 1, max: 16, step: 0.5 },
      { id: "daysPerWeek", label: "Working Days / Week", type: "number", defaultValue: 5, min: 1, max: 7, step: 1 },
    ],
    compute(v) {
      const amt = num(v.amount);
      const hpd = num(v.hoursPerDay, 8);
      const dpw = num(v.daysPerWeek, 5);
      const hoursPerYear = hpd * dpw * 52;
      let annual = amt;
      if (v.period === "hour") annual = amt * hoursPerYear;
      else if (v.period === "day") annual = amt * dpw * 52;
      else if (v.period === "month") annual = amt * 12;
      const hourly = annual / hoursPerYear;
      return {
        metrics: [
          { label: "Hourly Rate", value: formatInr(hourly, 2), highlight: true },
          { label: "Daily Rate", value: formatInr(hourly * hpd) },
          { label: "Monthly Pay", value: formatInr(annual / 12) },
          { label: "Annual Salary", value: formatInr(annual) },
        ],
      };
    },
  },

  // --- INVESTMENT ---
  {
    slug: "step-up-sip",
    hub: "finance",
    title: "Step-Up SIP Calculator",
    description: "Project mutual fund SIP wealth when you increase your monthly SIP by a fixed percentage every year.",
    keywords: ["step up SIP calculator", "top up SIP", "increasing SIP India"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: INVEST_SOURCES,
    fields: [
      { id: "monthly", label: "Starting Monthly SIP (₹)", type: "number", defaultValue: 10000, min: 500, max: 1000000, step: 500, slider: true },
      { id: "stepUp", label: "Annual Step-Up (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 1, slider: true },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: 12, min: 1, max: 30, step: 0.5, slider: true },
      { id: "years", label: "Tenure (Years)", type: "number", defaultValue: 15, min: 1, max: 40, step: 1, slider: true },
    ],
    compute(v) {
      const base = num(v.monthly, 10000);
      const step = num(v.stepUp) / 100;
      const rMonthly = num(v.rate) / 12 / 100;
      const years = Math.min(40, Math.max(1, Math.round(num(v.years, 15))));
      let corpus = 0;
      let invested = 0;
      let sip = base;
      const rows: Array<Array<string | number>> = [];
      for (let y = 1; y <= years; y++) {
        for (let m = 0; m < 12; m++) {
          invested += sip;
          corpus = (corpus + sip) * (1 + rMonthly);
        }
        rows.push([`Year ${y}`, formatInr(sip), formatInr(invested), formatInr(corpus)]);
        sip = sip * (1 + step);
      }
      const gains = corpus - invested;
      return {
        metrics: [
          { label: "Projected Future Value", value: formatInr(corpus), highlight: true },
          { label: "Total Invested", value: formatInr(invested) },
          { label: "Estimated Wealth Gain", value: formatInr(gains) },
        ],
        chart: [
          { label: "Total Invested", value: invested, formatted: formatInr(invested), colorClass: "h-full rounded-full bg-slate-500" },
          { label: "Estimated Gain", value: gains, formatted: formatInr(gains), colorClass: "h-full rounded-full bg-emerald-500" },
        ],
        schedule: { headers: ["Year", "Monthly SIP", "Cumulative Invested", "Year-End Corpus"], rows },
      };
    },
  },
  {
    slug: "lumpsum",
    hub: "finance",
    title: "Lumpsum Investment Calculator",
    description: "Calculate compounded future value of a one-time investment with optional inflation-adjusted real value.",
    keywords: ["lumpsum calculator", "one time investment return", "mutual fund lumpsum"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: INVEST_SOURCES,
    formula: "FV = P × (1 + r)^n",
    fields: [
      { id: "principal", label: "Investment Amount (₹)", type: "number", defaultValue: 200000, min: 1000, max: 100000000, step: 5000, slider: true },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: 12, min: 1, max: 35, step: 0.5, slider: true },
      { id: "years", label: "Years", type: "number", defaultValue: 10, min: 1, max: 50, step: 1, slider: true },
      { id: "inflation", label: "Annual Inflation (%)", type: "number", defaultValue: 6, min: 0, max: 15, step: 0.5 },
    ],
    compute(v) {
      const p = num(v.principal);
      const r = num(v.rate) / 100;
      const y = num(v.years);
      const inf = num(v.inflation) / 100;
      const fv = p * Math.pow(1 + r, y);
      const realFv = fv / Math.pow(1 + inf, y);
      return {
        metrics: [
          { label: "Future Value", value: formatInr(fv), highlight: true },
          { label: "Total Gain", value: formatInr(fv - p) },
          { label: "Inflation-Adjusted Value", value: formatInr(realFv) },
        ],
      };
    },
  },
  {
    slug: "swp",
    hub: "finance",
    title: "SWP (Systematic Withdrawal Plan) Calculator",
    description: "Simulate regular monthly withdrawals from an investment corpus and check whether your corpus sustains.",
    keywords: ["SWP calculator", "systematic withdrawal plan", "retirement monthly income"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: INVEST_SOURCES,
    fields: [
      { id: "corpus", label: "Initial Corpus (₹)", type: "number", defaultValue: 2500000, min: 10000, step: 50000, slider: true },
      { id: "withdrawal", label: "Monthly Withdrawal (₹)", type: "number", defaultValue: 20000, min: 500, step: 1000, slider: true },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: 8, min: 1, max: 20, step: 0.5 },
      { id: "years", label: "Duration (Years)", type: "number", defaultValue: 15, min: 1, max: 40, step: 1 },
    ],
    compute(v) {
      let bal = num(v.corpus);
      const w = num(v.withdrawal);
      const rm = num(v.rate) / 12 / 100;
      const months = Math.min(480, Math.max(1, Math.round(num(v.years) * 12)));
      let withdrawn = 0;
      let depletedMonth = 0;
      for (let m = 1; m <= months; m++) {
        bal = bal * (1 + rm);
        const take = Math.min(bal, w);
        withdrawn += take;
        bal -= take;
        if (bal <= 0 && !depletedMonth) {
          depletedMonth = m;
          break;
        }
      }
      return {
        metrics: [
          { label: "Final Remaining Balance", value: formatInr(bal), highlight: true },
          { label: "Total Withdrawn", value: formatInr(withdrawn) },
          { label: "Status", value: depletedMonth ? `Depleted at month ${depletedMonth}` : "Corpus sustained" },
        ],
      };
    },
  },
  {
    slug: "stp",
    hub: "finance",
    title: "STP (Systematic Transfer Plan) Calculator",
    description: "Model transferring fixed monthly instalments from a liquid fund to an equity fund over time.",
    keywords: ["STP calculator", "systematic transfer plan", "liquid to equity"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "initial", label: "Source Fund Corpus (₹)", type: "number", defaultValue: 600000, min: 10000, step: 10000 },
      { id: "transfer", label: "Monthly Transfer (₹)", type: "number", defaultValue: 50000, min: 1000, step: 5000 },
      { id: "sourceRate", label: "Source Fund Return (% p.a.)", type: "number", defaultValue: 6.5, min: 0, max: 15, step: 0.25 },
      { id: "targetRate", label: "Target Fund Return (% p.a.)", type: "number", defaultValue: 12, min: 0, max: 25, step: 0.5 },
      { id: "months", label: "Transfer Period (Months)", type: "number", defaultValue: 12, min: 1, max: 60, step: 1 },
    ],
    compute(v) {
      let src = num(v.initial);
      let dst = 0;
      const tr = num(v.transfer);
      const rs = num(v.sourceRate) / 12 / 100;
      const rt = num(v.targetRate) / 12 / 100;
      const months = Math.min(60, Math.max(1, Math.round(num(v.months))));
      for (let m = 0; m < months; m++) {
        src = src * (1 + rs);
        const amt = Math.min(src, tr);
        src -= amt;
        dst = (dst + amt) * (1 + rt);
      }
      return {
        metrics: [
          { label: "Combined End Value", value: formatInr(src + dst), highlight: true },
          { label: "Target Fund Value", value: formatInr(dst) },
          { label: "Source Fund Remaining", value: formatInr(src) },
        ],
      };
    },
  },
  {
    slug: "cagr",
    hub: "finance",
    title: "CAGR Calculator",
    description: "Compute Compound Annual Growth Rate from starting value, ending value and investment duration.",
    keywords: ["CAGR calculator", "annualized growth rate", "mutual fund CAGR"],
    lastUpdated: UPDATED,
    formula: "CAGR = ((Ending Value ÷ Beginning Value)^(1 ÷ Years) − 1) × 100",
    fields: [
      { id: "start", label: "Initial Value (₹)", type: "number", defaultValue: 100000, min: 1, step: 1000 },
      { id: "end", label: "Final Value (₹)", type: "number", defaultValue: 220000, min: 1, step: 1000 },
      { id: "years", label: "Duration (Years)", type: "number", defaultValue: 5, min: 0.1, max: 100, step: 0.5 },
    ],
    compute(v) {
      const s = num(v.start);
      const e = num(v.end);
      const y = num(v.years);
      if (s <= 0 || e <= 0 || y <= 0) return { metrics: [], error: "Enter positive values for start, end, and years." };
      const cagr = (Math.pow(e / s, 1 / y) - 1) * 100;
      const abs = ((e - s) / s) * 100;
      return {
        metrics: [
          { label: "CAGR", value: formatPct(cagr), highlight: true },
          { label: "Absolute Return", value: formatPct(abs) },
          { label: "Net Gain", value: formatInr(e - s) },
        ],
      };
    },
  },
  {
    slug: "xirr",
    hub: "finance",
    title: "XIRR Calculator (Irregular Cashflows)",
    description: "Calculate annualized XIRR for irregular investments and redemptions entered as YYYY-MM-DD,amount lines.",
    keywords: ["XIRR calculator", "mutual fund XIRR", "cashflow return"],
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      {
        id: "cashflows",
        label: "Cashflows (YYYY-MM-DD,Amount — negative for investment, positive for payout)",
        type: "text",
        defaultValue: "2024-01-01,-100000; 2024-07-01,-50000; 2025-01-01,-50000; 2026-01-01,245000",
      },
    ],
    compute(v) {
      const rows = String(v.cashflows)
        .split(/[;\n]+/)
        .map((row) => row.trim())
        .filter(Boolean);
      if (rows.length < 2) {
        return { metrics: [], error: "Enter at least 2 entries as YYYY-MM-DD,amount separated by semicolons or newlines." };
      }

      const entries: Array<{ time: number; amount: number }> = [];
      for (const row of rows) {
        const parts = row.split(",").map((s) => s.trim());
        if (parts.length !== 2) {
          return { metrics: [], error: `Invalid cashflow format: "${row}". Use YYYY-MM-DD,amount.` };
        }
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(parts[0]);
        if (!m) {
          return { metrics: [], error: `Invalid date "${parts[0]}". Use YYYY-MM-DD.` };
        }
        const yr = Number(m[1]), mo = Number(m[2]), dy = Number(m[3]);
        const dt = new Date(Date.UTC(yr, mo - 1, dy));
        if (dt.getUTCFullYear() !== yr || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== dy) {
          return { metrics: [], error: `Calendar date does not exist: "${parts[0]}".` };
        }
        const amount = Number(parts[1]);
        if (!Number.isFinite(amount) || parts[1] === "") {
          return { metrics: [], error: `Invalid amount in "${row}".` };
        }
        entries.push({ time: dt.getTime(), amount });
      }

      const times = entries.map((e) => e.time);
      const t0 = Math.min(...times);
      const tMax = Math.max(...times);
      if (t0 === tMax) {
        return { metrics: [], error: "All cashflows share the same date; at least two distinct dates are required for an annualized XIRR." };
      }
      if (!entries.some((e) => e.amount < 0) || !entries.some((e) => e.amount > 0)) {
        return { metrics: [], error: "Include at least one negative investment and one positive payout." };
      }

      const dayMs = 86_400_000;
      const npv = (rate: number) =>
        entries.reduce((sum, e) => sum + e.amount / Math.pow(1 + rate, (e.time - t0) / (365 * dayMs)), 0);

      // Scan wide bracket (-0.9999 up to +10000 => -99.99% to +1,000,000%) to find a root sign change.
      const probes = [-0.9999, -0.99, -0.9, -0.5, -0.2, 0, 0.1, 0.5, 1, 2, 5, 10, 25, 100, 500, 2000, 10000];
      let low: number | null = null;
      let high: number | null = null;
      let fLow = npv(probes[0]);
      for (let i = 1; i < probes.length; i++) {
        const fCur = npv(probes[i]);
        if (Math.abs(fCur) < 1e-10) {
          low = probes[i];
          high = probes[i];
          break;
        }
        if ((fLow > 0 && fCur < 0) || (fLow < 0 && fCur > 0)) {
          low = probes[i - 1];
          high = probes[i];
          break;
        }
        fLow = fCur;
      }

      if (low === null || high === null) {
        return { metrics: [], error: "No real annualized XIRR root exists within -99.99% to +1,000,000% for these cashflows." };
      }

      let lo: number = low;
      let hi: number = high;
      if (lo !== hi) {
        let valLow = npv(lo);
        for (let i = 0; i < 100; i++) {
          const mid: number = (lo + hi) / 2;
          const valMid = npv(mid);
          if (Math.abs(valMid) < 1e-9 || Math.abs(hi - lo) < 1e-10) {
            lo = mid;
            hi = mid;
            break;
          }
          if ((valLow > 0 && valMid > 0) || (valLow < 0 && valMid < 0)) {
            lo = mid;
            valLow = valMid;
          } else {
            hi = mid;
          }
        }
      }

      const rate = (lo + hi) / 2;
      if (!Number.isFinite(rate) || Math.abs(npv(rate)) > 1e-3) {
        return { metrics: [], error: "Could not converge to a valid XIRR for these cashflows." };
      }
      const xirr = rate * 100;
      const totalInvested = entries.filter((e) => e.amount < 0).reduce((s, e) => s + Math.abs(e.amount), 0);
      const totalReturned = entries.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
      return {
        metrics: [
          { label: "Estimated XIRR", value: formatPct(xirr), highlight: true },
          { label: "Total Invested", value: formatInr(totalInvested) },
          { label: "Total Value / Payout", value: formatInr(totalReturned) },
        ],
      };
    },
  },
  {
    slug: "roi",
    hub: "finance",
    title: "ROI Calculator",
    description: "Calculate Return on Investment (ROI %) and annualized ROI from cost and final value.",
    keywords: ["ROI calculator", "return on investment"],
    lastUpdated: UPDATED,
    formula: "ROI = ((Final Value − Invested Cost) ÷ Invested Cost) × 100",
    fields: [
      { id: "cost", label: "Amount Invested (₹)", type: "number", defaultValue: 150000, min: 1, step: 1000 },
      { id: "returned", label: "Amount Returned / Current Value (₹)", type: "number", defaultValue: 210000, min: 0, step: 1000 },
      { id: "years", label: "Holding Period (Years)", type: "number", defaultValue: 2.5, min: 0.1, max: 100, step: 0.5 },
    ],
    compute(v) {
      const c = num(v.cost);
      const r = num(v.returned);
      const y = num(v.years, 1);
      if (c <= 0) return { metrics: [], error: "Investment amount must be greater than zero." };
      const profit = r - c;
      const roi = (profit / c) * 100;
      const ann = r > 0 ? (Math.pow(r / c, 1 / y) - 1) * 100 : -100;
      return {
        metrics: [
          { label: "Total ROI", value: formatPct(roi), highlight: true },
          { label: "Net Profit / Loss", value: formatInr(profit) },
          { label: "Annualized ROI", value: formatPct(ann) },
        ],
      };
    },
  },
  {
    slug: "compound-simple-interest",
    hub: "finance",
    title: "Compound & Simple Interest Calculator",
    description: "Compare Simple Interest against Compound Interest (monthly, quarterly, half-yearly or yearly compounding).",
    keywords: ["compound interest calculator", "simple interest calculator"],
    lastUpdated: UPDATED,
    formula: "CI = P × (1 + r/n)^(n×t) − P; SI = P × r × t",
    fields: [
      { id: "principal", label: "Principal (₹)", type: "number", defaultValue: 100000, min: 100, step: 1000 },
      { id: "rate", label: "Annual Interest Rate (%)", type: "number", defaultValue: 8, min: 0.1, max: 50, step: 0.25 },
      { id: "years", label: "Time Period (Years)", type: "number", defaultValue: 5, min: 0.5, max: 50, step: 0.5 },
      {
        id: "freq",
        label: "Compounding Frequency",
        type: "select",
        defaultValue: "4",
        options: [
          { label: "Monthly (12/yr)", value: "12" },
          { label: "Quarterly (4/yr)", value: "4" },
          { label: "Half-yearly (2/yr)", value: "2" },
          { label: "Yearly (1/yr)", value: "1" },
        ],
      },
    ],
    compute(v) {
      const p = num(v.principal);
      const r = num(v.rate) / 100;
      const t = num(v.years);
      const n = num(v.freq, 4);
      const si = p * r * t;
      const ciTotal = p * Math.pow(1 + r / n, n * t);
      const ci = ciTotal - p;
      return {
        metrics: [
          { label: "Compound Maturity Amount", value: formatInr(ciTotal), highlight: true },
          { label: "Compound Interest Earned", value: formatInr(ci) },
          { label: "Simple Interest Earned", value: formatInr(si) },
        ],
        breakdown: [
          { label: "Simple Interest Maturity", value: formatInr(p + si) },
          { label: "Extra Earned from Compounding", value: formatInr(ci - si) },
        ],
      };
    },
  },
  {
    slug: "mutual-fund-return",
    hub: "finance",
    title: "Mutual Fund Return & Expense Ratio Calculator",
    description: "Compare Direct vs Regular mutual fund returns over time after factoring in annual expense ratio (TER).",
    keywords: ["mutual fund return calculator", "direct vs regular TER", "expense ratio impact"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: INVEST_SOURCES,
    fields: [
      { id: "amount", label: "Lumpsum Investment (₹)", type: "number", defaultValue: 500000, min: 1000, step: 10000 },
      { id: "grossReturn", label: "Gross Fund Return (% p.a.)", type: "number", defaultValue: 13, min: 1, max: 30, step: 0.5 },
      { id: "directTer", label: "Direct Plan Expense Ratio (%)", type: "number", defaultValue: 0.5, min: 0, max: 3, step: 0.1 },
      { id: "regularTer", label: "Regular Plan Expense Ratio (%)", type: "number", defaultValue: 1.5, min: 0, max: 3.5, step: 0.1 },
      { id: "years", label: "Years", type: "number", defaultValue: 15, min: 1, max: 40, step: 1 },
    ],
    compute(v) {
      const p = num(v.amount);
      const g = num(v.grossReturn);
      const y = num(v.years);
      const directFv = p * Math.pow(1 + (g - num(v.directTer)) / 100, y);
      const regularFv = p * Math.pow(1 + (g - num(v.regularTer)) / 100, y);
      return {
        metrics: [
          { label: "Direct Plan Corpus", value: formatInr(directFv), highlight: true },
          { label: "Regular Plan Corpus", value: formatInr(regularFv) },
          { label: "Difference Saved via Lower TER", value: formatInr(directFv - regularFv) },
        ],
      };
    },
  },
  {
    slug: "nps",
    hub: "finance",
    title: "NPS (National Pension System) Calculator",
    description: "Estimate NPS retirement corpus at age 60, 60% tax-free lump sum, 40% annuity allocation and illustrative monthly pension.",
    keywords: ["NPS calculator", "national pension system India", "retirement pension"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: INVEST_SOURCES,
    fields: [
      { id: "monthly", label: "Monthly NPS Contribution (₹)", type: "number", defaultValue: 5000, min: 500, step: 500, slider: true },
      { id: "age", label: "Current Age", type: "number", defaultValue: 28, min: 18, max: 59, step: 1 },
      { id: "retireAge", label: "Exit Age", type: "number", defaultValue: 60, min: 60, max: 75, step: 1 },
      { id: "returnPct", label: "Expected Return (% p.a.)", type: "number", defaultValue: 10, min: 4, max: 16, step: 0.5 },
      { id: "annuityPct", label: "Annuity Share (%)", type: "number", defaultValue: 40, min: 40, max: 100, step: 5 },
      { id: "annuityRate", label: "Expected Annuity Rate (% p.a.)", type: "number", defaultValue: 6, min: 3, max: 10, step: 0.25 },
    ],
    compute(v) {
      const years = Math.max(1, num(v.retireAge, 60) - num(v.age, 28));
      const months = years * 12;
      const m = num(v.monthly);
      const rm = num(v.returnPct) / 12 / 100;
      const corpus = rm === 0 ? m * months : m * ((Math.pow(1 + rm, months) - 1) / rm) * (1 + rm);
      const invested = m * months;
      const annuityShare = num(v.annuityPct, 40) / 100;
      const annuityCorpus = corpus * annuityShare;
      const lumpSum = corpus - annuityCorpus;
      const pension = (annuityCorpus * (num(v.annuityRate) / 100)) / 12;
      return {
        metrics: [
          { label: "Total NPS Corpus", value: formatInr(corpus), highlight: true },
          { label: "Lump Sum Withdrawal", value: formatInr(lumpSum) },
          { label: "Estimated Monthly Pension", value: formatInr(pension) },
        ],
        breakdown: [
          { label: "Total Invested", value: formatInr(invested) },
          { label: "Annuity Purchase Amount", value: formatInr(annuityCorpus) },
        ],
      };
    },
  },
  {
    slug: "sukanya-samriddhi",
    hub: "finance",
    title: "Sukanya Samriddhi Yojana (SSY) Calculator",
    description: "Project SSY maturity value after 21 years (with 15 years of annual deposits) at configurable interest rates.",
    keywords: ["Sukanya Samriddhi calculator", "SSY calculator India", "girl child scheme"],
    ymylKind: "schemes",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "yearly", label: "Yearly Deposit (₹250 – ₹1,50,000)", type: "number", defaultValue: 100000, min: 250, max: 150000, step: 5000, slider: true },
      { id: "rate", label: "Annual SSY Interest Rate (%)", type: "number", defaultValue: DEFAULT_FINANCE_RULES.sukanyaDefaultRatePct, min: 5, max: 12, step: 0.1 },
    ],
    compute(v) {
      const dep = Math.min(150000, Math.max(250, num(v.yearly)));
      const r = num(v.rate) / 100;
      let bal = 0;
      for (let y = 1; y <= 21; y++) {
        if (y <= 15) bal += dep;
        bal = bal * (1 + r);
      }
      const invested = dep * 15;
      return {
        metrics: [
          { label: "Maturity Value (21 Years)", value: formatInr(bal), highlight: true },
          { label: "Total Deposited (15 Years)", value: formatInr(invested) },
          { label: "Total Interest Earned", value: formatInr(bal - invested) },
        ],
      };
    },
  },
  {
    slug: "retirement-fire",
    hub: "finance",
    title: "Retirement & Financial Independence (FIRE) Calculator",
    description: "Calculate your inflation-adjusted retirement corpus target and monthly SIP needed for financial independence.",
    keywords: ["retirement calculator India", "FIRE calculator", "financial independence"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "monthlyExpense", label: "Current Monthly Living Expense (₹)", type: "number", defaultValue: 60000, min: 5000, step: 5000 },
      { id: "yearsToRetire", label: "Years Until Retirement", type: "number", defaultValue: 20, min: 1, max: 45, step: 1 },
      { id: "inflation", label: "Expected Inflation (%)", type: "number", defaultValue: 6, min: 1, max: 12, step: 0.5 },
      { id: "postReturn", label: "Post-Retirement Annual Return (%)", type: "number", defaultValue: 7.5, min: 2, max: 15, step: 0.5 },
      { id: "retireYears", label: "Years in Retirement", type: "number", defaultValue: 30, min: 5, max: 50, step: 1 },
      { id: "preReturn", label: "Pre-Retirement Investment Return (%)", type: "number", defaultValue: 12, min: 4, max: 20, step: 0.5 },
    ],
    compute(v) {
      const exp = num(v.monthlyExpense);
      const y = num(v.yearsToRetire);
      const inf = num(v.inflation) / 100;
      const post = num(v.postReturn) / 100;
      const retY = num(v.retireYears);
      const futureAnnualExp = exp * 12 * Math.pow(1 + inf, y);
      const realRate = (1 + post) / (1 + inf) - 1;
      const corpus = Math.abs(realRate) < 0.0001
        ? futureAnnualExp * retY
        : futureAnnualExp * ((1 - Math.pow(1 + realRate, -retY)) / realRate);
      const rm = num(v.preReturn) / 12 / 100;
      const months = y * 12;
      const sip = rm === 0 ? corpus / months : corpus / (((Math.pow(1 + rm, months) - 1) / rm) * (1 + rm));
      return {
        metrics: [
          { label: "Required Retirement Corpus", value: formatInr(corpus), highlight: true },
          { label: "Required Monthly SIP Today", value: formatInr(sip), highlight: true },
          { label: "Monthly Expense at Retirement", value: formatInr(futureAnnualExp / 12) },
        ],
      };
    },
  },
  {
    slug: "inflation-tvom",
    hub: "finance",
    title: "Inflation, Future Value & Present Value Calculator",
    description: "See how inflation erodes purchasing power or discount a future target back to today's money.",
    keywords: ["inflation calculator", "present value", "future value", "purchasing power"],
    lastUpdated: UPDATED,
    formula: "FV = PV × (1 + i)^n; PV = FV ÷ (1 + i)^n",
    fields: [
      { id: "amount", label: "Amount (₹)", type: "number", defaultValue: 1000000, min: 100, step: 10000 },
      { id: "rate", label: "Inflation / Discount Rate (%)", type: "number", defaultValue: 6, min: 0, max: 25, step: 0.5 },
      { id: "years", label: "Years", type: "number", defaultValue: 10, min: 1, max: 50, step: 1 },
    ],
    compute(v) {
      const a = num(v.amount);
      const r = num(v.rate) / 100;
      const y = num(v.years);
      const fv = a * Math.pow(1 + r, y);
      const pv = a / Math.pow(1 + r, y);
      return {
        metrics: [
          { label: "Future Cost of Today's Amount", value: formatInr(fv), highlight: true },
          { label: "Today's Purchasing Power of Future Sum", value: formatInr(pv) },
        ],
      };
    },
  },
  {
    slug: "investment-goal",
    hub: "finance",
    title: "Investment Goal Calculator",
    description: "Find the monthly SIP or one-time lumpsum required today to reach a financial milestone.",
    keywords: ["goal SIP calculator", "target corpus planner", "child education planner"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "target", label: "Target Goal Amount (₹)", type: "number", defaultValue: 5000000, min: 10000, step: 50000, slider: true },
      { id: "years", label: "Years to Goal", type: "number", defaultValue: 10, min: 1, max: 40, step: 1, slider: true },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: 12, min: 1, max: 25, step: 0.5 },
      { id: "existing", label: "Existing Savings Earmarked (₹)", type: "number", defaultValue: 0, min: 0, step: 10000 },
    ],
    compute(v) {
      const target = num(v.target);
      const y = num(v.years);
      const r = num(v.rate) / 100;
      const existingFuture = num(v.existing) * Math.pow(1 + r, y);
      const gap = Math.max(0, target - existingFuture);
      const rm = r / 12;
      const months = y * 12;
      const sip = rm === 0 ? gap / months : gap / (((Math.pow(1 + rm, months) - 1) / rm) * (1 + rm));
      const lumpsum = gap / Math.pow(1 + r, y);
      return {
        metrics: [
          { label: "Monthly SIP Needed", value: formatInr(sip), highlight: true },
          { label: "Or Lumpsum Needed Today", value: formatInr(lumpsum) },
          { label: "Remaining Goal Gap", value: formatInr(gap) },
        ],
      };
    },
  },

  // --- LOANS ---
  {
    slug: "loan-eligibility",
    hub: "finance",
    title: "Home & Personal Loan Eligibility Calculator",
    description: "Estimate maximum loan eligibility from monthly net income, existing EMIs, FOIR ratio, tenure and interest rate.",
    keywords: ["home loan eligibility calculator", "FOIR loan calculator", "maximum loan amount"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "income", label: "Monthly Net Income (₹)", type: "number", defaultValue: 100000, min: 10000, step: 5000 },
      { id: "existingEmi", label: "Existing Monthly EMIs (₹)", type: "number", defaultValue: 10000, min: 0, step: 1000 },
      { id: "foirPct", label: "Max EMI-to-Income FOIR (%)", type: "number", defaultValue: 50, min: 30, max: 65, step: 5 },
      { id: "rate", label: "Interest Rate (% p.a.)", type: "number", defaultValue: 8.75, min: 5, max: 24, step: 0.25 },
      { id: "years", label: "Loan Tenure (Years)", type: "number", defaultValue: 20, min: 1, max: 30, step: 1 },
    ],
    compute(v) {
      const maxEmi = Math.max(0, (num(v.income) * num(v.foirPct)) / 100 - num(v.existingEmi));
      const rm = num(v.rate) / 12 / 100;
      const n = num(v.years) * 12;
      const eligible = rm === 0 ? maxEmi * n : maxEmi * ((Math.pow(1 + rm, n) - 1) / (rm * Math.pow(1 + rm, n)));
      return {
        metrics: [
          { label: "Estimated Max Loan Eligible", value: formatInr(eligible), highlight: true },
          { label: "Affordable Monthly EMI", value: formatInr(maxEmi) },
        ],
      };
    },
  },
  {
    slug: "loan-prepayment",
    hub: "finance",
    title: "Loan Prepayment Calculator India — Part Payment & Foreclosure",
    description: "Estimate interest and tenure savings on a home or personal loan. Compare part payment, extra monthly EMI and full prepayment using your outstanding balance.",
    keywords: ["loan prepayment calculator India", "home loan part payment calculator", "personal loan foreclosure calculator"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    assumptions: [
      "The interest rate stays fixed. Interest is calculated monthly on the remaining balance.",
      "A lump-sum prepayment reduces the principal before the next monthly payment. The regular EMI stays the same and extra monthly payments shorten the tenure.",
      "Results exclude lender fees, taxes and daily interest adjustments.",
    ],
    examples: [
      {
        title: "Compare a ₹1 lakh prepayment with extra monthly payments",
        body: "Enter your current balance, annual rate and remaining term. Try ₹1,00,000 as a one-time payment with ₹0 extra monthly, then try ₹5,000 extra monthly with ₹0 upfront. Compare the interest saved and months cut.",
      },
    ],
    faqs: [
      {
        q: "Should I enter my original loan amount or the outstanding balance?",
        a: "Use the current outstanding principal and the remaining term from your latest loan statement.",
      },
      {
        q: "Does this estimate the lender’s foreclosure amount?",
        a: "To model full prepayment, enter your outstanding principal as the one-time payment. The tool estimates savings. Ask your lender for a payoff statement that includes interest accrued to the payment date and any fees.",
      },
    ],
    fields: [
      { id: "principal", label: "Outstanding Loan Principal (₹)", type: "number", defaultValue: 3500000, min: 10000, step: 50000 },
      { id: "rate", label: "Interest Rate (% p.a.)", type: "number", defaultValue: 8.75, min: 1, max: 30, step: 0.25 },
      { id: "years", label: "Remaining Tenure (Years)", type: "number", defaultValue: 18, min: 1, max: 30, step: 1 },
      { id: "extraMonthly", label: "Extra Monthly Payment (₹)", type: "number", defaultValue: 5000, min: 0, step: 1000 },
      { id: "lumpsumPrepay", label: "One-Time Prepayment Now (₹)", type: "number", defaultValue: 100000, min: 0, step: 10000 },
    ],
    compute(v) {
      const p = num(v.principal);
      const rate = num(v.rate);
      const months = Math.round(num(v.years) * 12);
      const baseEmi = calcEmi(p, rate, months);
      const baseTotalInterest = baseEmi * months - p;

      let bal = Math.max(0, p - num(v.lumpsumPrepay));
      const rm = rate / 12 / 100;
      const pay = baseEmi + num(v.extraMonthly);
      let newMonths = 0;
      let newInterest = 0;
      while (bal > 1 && newMonths < months + 120) {
        const interest = bal * rm;
        newInterest += interest;
        bal = bal + interest - pay;
        newMonths++;
      }
      const savedInterest = Math.max(0, baseTotalInterest - newInterest);
      const savedMonths = Math.max(0, months - newMonths);
      return {
        metrics: [
          { label: "Total Interest Saved", value: formatInr(savedInterest), highlight: true },
          { label: "Tenure Reduced By", value: `${savedMonths} months`, highlight: true },
          { label: "Regular Monthly EMI", value: formatInr(baseEmi) },
        ],
        breakdown: [
          { label: "Original Total Interest", value: formatInr(baseTotalInterest) },
          { label: "New Total Interest", value: formatInr(newInterest) },
        ],
      };
    },
  },
  {
    slug: "loan-comparison",
    hub: "finance",
    title: "Loan Offer Comparison Calculator",
    description: "Compare two home, car, personal or education loan offers including interest rate, tenure and processing fees.",
    keywords: ["loan comparison calculator", "compare bank loans", "effective loan cost"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "principal", label: "Loan Amount (₹)", type: "number", defaultValue: 1000000, min: 10000, step: 10000 },
      { id: "rateA", label: "Offer A Interest Rate (%)", type: "number", defaultValue: 8.6, min: 1, max: 35, step: 0.1 },
      { id: "yearsA", label: "Offer A Tenure (Years)", type: "number", defaultValue: 10, min: 1, max: 30, step: 1 },
      { id: "feeA", label: "Offer A Processing Fee (₹)", type: "number", defaultValue: 5000, min: 0, step: 500 },
      { id: "rateB", label: "Offer B Interest Rate (%)", type: "number", defaultValue: 9.1, min: 1, max: 35, step: 0.1 },
      { id: "yearsB", label: "Offer B Tenure (Years)", type: "number", defaultValue: 10, min: 1, max: 30, step: 1 },
      { id: "feeB", label: "Offer B Processing Fee (₹)", type: "number", defaultValue: 0, min: 0, step: 500 },
    ],
    compute(v) {
      const p = num(v.principal);
      const emiA = calcEmi(p, num(v.rateA), num(v.yearsA) * 12);
      const emiB = calcEmi(p, num(v.rateB), num(v.yearsB) * 12);
      const totalA = emiA * num(v.yearsA) * 12 + num(v.feeA);
      const totalB = emiB * num(v.yearsB) * 12 + num(v.feeB);
      const cheaper = totalA <= totalB ? "Offer A saves" : "Offer B saves";
      return {
        metrics: [
          { label: "Lower Total Cost", value: `${cheaper} ${formatInr(Math.abs(totalA - totalB))}`, highlight: true },
          { label: "Offer A EMI / Total Outflow", value: `${formatInr(emiA)} / ${formatInr(totalA)}` },
          { label: "Offer B EMI / Total Outflow", value: `${formatInr(emiB)} / ${formatInr(totalB)}` },
        ],
      };
    },
  },
  {
    slug: "loan-amortization",
    hub: "finance",
    title: "Loan Amortization Calculator India — EMI Schedule",
    description: "Calculate monthly EMI, then see the yearly principal, interest and outstanding balance for an Indian home, car or personal loan. Download the schedule as CSV.",
    keywords: ["loan amortization calculator India", "home loan amortization schedule", "yearly EMI schedule"],
    faqs: [
      {
        q: "What does the loan amortization schedule show?",
        a: "Enter the principal, annual rate and tenure. Each row shows the principal repaid, interest paid and remaining balance at the end of that year under a fixed-rate monthly EMI.",
      },
      {
        q: "Can I open the loan schedule in Excel?",
        a: "Yes. Use Download CSV report to open the EMI summary and yearly amortization schedule in Excel or Google Sheets.",
      },
    ],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "principal", label: "Loan Amount (₹)", type: "number", defaultValue: 1500000, min: 10000, step: 25000 },
      { id: "rate", label: "Interest Rate (% p.a.)", type: "number", defaultValue: 9.0, min: 1, max: 30, step: 0.25 },
      { id: "years", label: "Tenure (Years)", type: "number", defaultValue: 10, min: 1, max: 30, step: 1 },
    ],
    compute(v) {
      const p = num(v.principal);
      const r = num(v.rate);
      const years = Math.min(30, Math.max(1, Math.round(num(v.years))));
      const emi = calcEmi(p, r, years * 12);
      const rm = r / 12 / 100;
      let bal = p;
      const rows: Array<Array<string | number>> = [];
      let totalInt = 0;
      for (let y = 1; y <= years; y++) {
        let yrP = 0;
        let yrI = 0;
        for (let m = 0; m < 12; m++) {
          const interest = bal * rm;
          const prin = Math.min(bal, emi - interest);
          yrI += interest;
          yrP += prin;
          bal = Math.max(0, bal - prin);
        }
        totalInt += yrI;
        rows.push([`Year ${y}`, formatInr(yrP), formatInr(yrI), formatInr(bal)]);
      }
      return {
        metrics: [
          { label: "Monthly EMI", value: formatInr(emi), highlight: true },
          { label: "Total Interest Payable", value: formatInr(totalInt) },
          { label: "Total Payment", value: formatInr(p + totalInt) },
        ],
        schedule: { headers: ["Year", "Principal Paid", "Interest Paid", "Closing Balance"], rows },
      };
    },
  },
  {
    slug: "credit-card-interest",
    hub: "finance",
    title: "Credit Card Interest & Minimum Due Calculator",
    description: "Understand how long it takes to pay off revolving credit card debt when paying only the minimum due.",
    keywords: ["credit card interest calculator", "minimum due trap", "APR India"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "balance", label: "Outstanding Statement Balance (₹)", type: "number", defaultValue: 75000, min: 1000, step: 1000 },
      { id: "monthlyRate", label: "Monthly Finance Charge (%)", type: "number", defaultValue: 3.5, min: 0.5, max: 5, step: 0.25 },
      { id: "payment", label: "Fixed Monthly Payment (₹)", type: "number", defaultValue: 5000, min: 500, step: 500 },
    ],
    compute(v) {
      let bal = num(v.balance);
      const r = num(v.monthlyRate) / 100;
      const pay = num(v.payment);
      if (pay <= bal * r) {
        return { metrics: [], error: `Monthly payment must exceed monthly interest (${formatInr(bal * r)}) or the balance will never shrink.` };
      }
      let months = 0;
      let totalInt = 0;
      while (bal > 1 && months < 360) {
        const interest = bal * r;
        totalInt += interest;
        bal = Math.max(0, bal + interest - pay);
        months++;
      }
      return {
        metrics: [
          { label: "Months to Pay Off", value: `${months} months`, highlight: true },
          { label: "Total Interest Cost", value: formatInr(totalInt) },
          { label: "Effective Annual Rate", value: formatPct(num(v.monthlyRate) * 12, 1) },
        ],
      };
    },
  },
  {
    slug: "debt-repayment",
    hub: "finance",
    title: "Debt Payoff (Avalanche vs Snowball) Calculator",
    description: "Model paying off multiple loans or cards using extra monthly budget under high-APR first vs lowest-balance first.",
    keywords: ["debt repayment calculator", "debt avalanche", "debt snowball"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "bal1", label: "Debt 1 Balance (₹)", type: "number", defaultValue: 50000, min: 0, step: 1000 },
      { id: "rate1", label: "Debt 1 APR (%)", type: "number", defaultValue: 36, min: 0, max: 60, step: 1 },
      { id: "min1", label: "Debt 1 Min Payment (₹)", type: "number", defaultValue: 2500, min: 0, step: 500 },
      { id: "bal2", label: "Debt 2 Balance (₹)", type: "number", defaultValue: 200000, min: 0, step: 5000 },
      { id: "rate2", label: "Debt 2 APR (%)", type: "number", defaultValue: 13, min: 0, max: 40, step: 0.5 },
      { id: "min2", label: "Debt 2 Min Payment (₹)", type: "number", defaultValue: 6000, min: 0, step: 500 },
      { id: "extra", label: "Extra Monthly Budget (₹)", type: "number", defaultValue: 5000, min: 0, step: 500 },
    ],
    compute(v) {
      function sim(priority: "avalanche" | "snowball") {
        const debts = [
          { bal: num(v.bal1), r: num(v.rate1) / 12 / 100, min: num(v.min1) },
          { bal: num(v.bal2), r: num(v.rate2) / 12 / 100, min: num(v.min2) },
        ].filter((d) => d.bal > 0);
        let months = 0;
        let interest = 0;
        const totalMonthly = debts.reduce((s, d) => s + d.min, 0) + num(v.extra);
        while (debts.some((d) => d.bal > 0.5) && months < 360) {
          months++;
          for (const d of debts) {
            if (d.bal > 0) {
              const i = d.bal * d.r;
              interest += i;
              d.bal += i;
            }
          }
          let budget = totalMonthly;
          for (const d of debts) {
            const p = Math.min(d.bal, d.min, budget);
            d.bal -= p;
            budget -= p;
          }
          const ordered = debts
            .filter((d) => d.bal > 0)
            .sort((a, b) => (priority === "avalanche" ? b.r - a.r : a.bal - b.bal));
          for (const d of ordered) {
            const p = Math.min(d.bal, budget);
            d.bal -= p;
            budget -= p;
          }
        }
        return { months, interest };
      }
      const av = sim("avalanche");
      const sb = sim("snowball");
      return {
        metrics: [
          { label: "Avalanche Payoff (Highest Rate First)", value: `${av.months} mo · ${formatInr(av.interest)} int.`, highlight: true },
          { label: "Snowball Payoff (Smallest Balance First)", value: `${sb.months} mo · ${formatInr(sb.interest)} int.` },
          { label: "Interest Saved by Avalanche", value: formatInr(Math.max(0, sb.interest - av.interest)) },
        ],
      };
    },
  },
  {
    slug: "rent-vs-buy",
    hub: "finance",
    title: "Rent vs Buy Calculator India with Excel-Ready CSV",
    description: "Compare renting and buying a home year by year. Adjust your loan tenure, rent increases and ownership costs, then download the comparison as a CSV for Excel.",
    keywords: ["rent vs buy calculator India", "rent vs buy calculator excel", "buy home or rent"],
    ymylKind: "finance",
    lastUpdated: "2026-12-22",
    disclaimer: "This is an educational projection using the assumptions you enter. Actual loan rates, rent and investment returns can change.",
    formula: "Buyer equity = projected home value − remaining loan. Renter balance = invested upfront savings plus the monthly cost difference, compounded over time.",
    assumptions: [
      "The home loan uses a fixed rate and the tenure you enter. The year-end loan balance accounts for monthly payments.",
      "The renter starts with the down payment and purchase costs they avoid. Each month, the difference between the buyer’s housing costs and rent is added to or drawn from that balance before investment growth.",
      "Rent increases once a year. Monthly ownership costs stay fixed in this model. Enter estimated registration, stamp duty and other upfront expenses under purchase costs.",
      "The projection uses the home’s estimated value before selling fees and taxes. Investment returns and home appreciation are assumptions.",
    ],
    faqs: [
      { q: "Can I open the rent vs buy comparison in Excel?", a: "Yes. Download the CSV report and open it in Excel or Google Sheets. It includes your assumptions and numeric year-by-year balances for both scenarios." },
      { q: "What if the home loan ends before my comparison horizon?", a: "The remaining loan drops to zero at the end of the loan term. The buyer then pays only the monthly ownership costs entered for the remaining years." },
    ],
    fields: [
      { id: "price", label: "Property Price (₹)", type: "number", defaultValue: 8000000, min: 500000, step: 100000 },
      { id: "downPct", label: "Down Payment (%)", type: "number", defaultValue: 20, min: 10, max: 80, step: 5 },
      { id: "loanRate", label: "Home Loan Rate (%)", type: "number", defaultValue: 8.75, min: 0, max: 25, step: 0.25 },
      { id: "loanYears", label: "Home Loan Tenure (Years)", type: "number", defaultValue: 20, min: 1, max: 30, step: 1 },
      { id: "purchaseCosts", label: "One-Time Purchase Costs (₹)", type: "number", defaultValue: 0, min: 0, step: 10000, help: "Include estimated stamp duty, registration and other upfront fees." },
      { id: "ownershipCosts", label: "Monthly Ownership Costs (₹)", type: "number", defaultValue: 0, min: 0, step: 500, help: "Include maintenance and other recurring owner costs you want to compare." },
      { id: "appreciation", label: "Annual Property Appreciation (%)", type: "number", defaultValue: 6, min: -15, max: 15, step: 0.5 },
      { id: "monthlyRent", label: "Starting Monthly Rent (₹)", type: "number", defaultValue: 25000, min: 0, step: 1000 },
      { id: "rentHike", label: "Annual Rent Increase (%)", type: "number", defaultValue: 6, min: 0, max: 15, step: 0.5 },
      { id: "investReturn", label: "Alternative Investment Return (%)", type: "number", defaultValue: 11, min: -15, max: 25, step: 0.5 },
      { id: "horizon", label: "Comparison Horizon (Years)", type: "number", defaultValue: 15, min: 3, max: 30, step: 1 },
    ],
    compute(v) {
      const price = num(v.price);
      const downPct = num(v.downPct);
      const rate = num(v.loanRate);
      const loanYears = Math.round(num(v.loanYears, 20));
      const horizon = Math.round(num(v.horizon, 15));
      const purchaseCosts = num(v.purchaseCosts);
      const ownershipCosts = num(v.ownershipCosts);
      const appreciation = num(v.appreciation);
      const rentHike = num(v.rentHike);
      const investReturn = num(v.investReturn);
      let rent = num(v.monthlyRent);
      if (price <= 0 || downPct < 0 || downPct > 100 || rate < 0 || rate > 25 ||
        loanYears < 1 || loanYears > 30 || horizon < 3 || horizon > 30 ||
        purchaseCosts < 0 || ownershipCosts < 0 || rent < 0 ||
        appreciation < -15 || appreciation > 15 || rentHike < 0 || rentHike > 15 ||
        investReturn < -15 || investReturn > 25) {
        return { metrics: [], error: "Check the amounts, rates and year ranges before comparing." };
      }

      const down = price * downPct / 100;
      const loan = price - down;
      const loanMonths = loanYears * 12;
      const emi = calcEmi(loan, rate, loanMonths);
      const monthlyRate = rate / 1200;
      const monthlyReturn = investReturn / 1200;
      const rows: number[][] = [];
      let loanBalance = loan;
      let renterCorpus = down + purchaseCosts;
      let buyerEquity = down;

      for (let year = 1; year <= horizon; year++) {
        const annualRent = rent * 12;
        for (let month = 1; month <= 12; month++) {
          const loanMonth = (year - 1) * 12 + month;
          const loanPayment = Math.min(emi, loanBalance * (1 + monthlyRate));
          loanBalance = loanMonth >= loanMonths ? 0 : Math.max(0, loanBalance * (1 + monthlyRate) - loanPayment);
          renterCorpus = (renterCorpus + loanPayment + ownershipCosts - rent) * (1 + monthlyReturn);
        }
        buyerEquity = price * Math.pow(1 + appreciation / 100, year) - loanBalance;
        rows.push([year, annualRent, loanBalance, buyerEquity, renterCorpus].map((value) => Math.round(value)));
        rent *= 1 + rentHike / 100;
      }

      return {
        metrics: [
          { label: `Buyer Net Equity (${horizon}y)`, value: formatInr(buyerEquity), highlight: buyerEquity >= renterCorpus },
          { label: `Renter Investment Balance (${horizon}y)`, value: formatInr(renterCorpus), highlight: renterCorpus > buyerEquity },
          { label: `Monthly Loan EMI (${loanYears}y)`, value: formatInr(emi) },
        ],
        schedule: {
          headers: ["Year", "Annual Rent (INR)", "Loan Balance (INR)", "Buyer Equity (INR)", "Renter Balance (INR)"],
          rows,
        },
        note: "Open the CSV report in Excel or Google Sheets to compare the year-by-year figures.",
      };
    },
  },

  // --- TAX ---
  {
    slug: "reverse-gst",
    hub: "finance",
    title: "Reverse GST Calculator",
    description: "Remove GST from a tax-inclusive price to find the net taxable value and CGST / SGST / IGST components.",
    keywords: ["reverse GST calculator", "GST exclusive price", "extract GST"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    sources: TAX_SOURCES,
    formula: "Net Price = Inclusive Price ÷ (1 + GST% / 100)",
    fields: [
      { id: "inclusive", label: "GST-Inclusive Amount (₹)", type: "number", defaultValue: 11800, min: 0, step: 100 },
      {
        id: "rate",
        label: "GST Slab (%)",
        type: "select",
        defaultValue: "18",
        options: [
          { label: "5%", value: "5" },
          { label: "12%", value: "12" },
          { label: "18%", value: "18" },
          { label: "28%", value: "28" },
        ],
      },
    ],
    compute(v) {
      const inc = num(v.inclusive);
      const r = num(v.rate, 18);
      const net = inc / (1 + r / 100);
      const gst = inc - net;
      return {
        metrics: [
          { label: "Original Taxable Value", value: formatInr(net, 2), highlight: true },
          { label: `Total GST (${r}%)`, value: formatInr(gst, 2) },
          { label: `CGST + SGST (${r / 2}% each)`, value: formatInr(gst / 2, 2) },
        ],
      };
    },
  },
  {
    slug: "tds",
    hub: "finance",
    title: "TDS Calculator India",
    description: "Calculate Tax Deducted at Source (TDS) across common Income Tax sections with optional no-PAN 20% rule.",
    keywords: ["TDS calculator", "section 194J", "section 194C", "194I rent TDS"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    fields: [
      {
        id: "section",
        label: "TDS Section",
        type: "select",
        defaultValue: "10",
        options: [
          { label: "194J – Professional Fees (10%)", value: "10" },
          { label: "194C – Contractor Individual/HUF (1%)", value: "1" },
          { label: "194C – Contractor Company/Firm (2%)", value: "2" },
          { label: "194H – Commission / Brokerage (2%)", value: "2" },
          { label: "194I(b) – Land / Building Rent (10%)", value: "10" },
          { label: "194IA – Property Purchase ≥₹50L (1%)", value: "1" },
        ],
      },
      { id: "amount", label: "Gross Invoice / Payment (₹)", type: "number", defaultValue: 100000, min: 0, step: 1000 },
      { id: "noPan", label: "PAN not furnished (apply 20% under Sec 206AA)", type: "checkbox", defaultValue: false },
    ],
    compute(v) {
      const amt = num(v.amount);
      const rate = v.noPan ? Math.max(20, num(v.section)) : num(v.section);
      const tds = (amt * rate) / 100;
      return {
        metrics: [
          { label: `TDS to Deduct (${rate}%)`, value: formatInr(tds, 2), highlight: true },
          { label: "Net Payable Amount", value: formatInr(amt - tds, 2) },
        ],
      };
    },
  },
  {
    slug: "hra-exemption",
    hub: "finance",
    title: "HRA Exemption Calculator (Sec 10(13A))",
    description: "Calculate Old Tax Regime HRA tax exemption using the statutory least-of-three rule.",
    keywords: ["HRA calculator", "HRA exemption 10(13A)", "rent tax saving"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    formula: "Exempt HRA = min(Actual HRA, 50%/40% of Basic+DA, Rent Paid − 10% of Basic+DA)",
    fields: [
      { id: "basicDa", label: "Annual Basic + DA (₹)", type: "number", defaultValue: 600000, min: 0, step: 10000 },
      { id: "hraReceived", label: "Annual HRA Received (₹)", type: "number", defaultValue: 240000, min: 0, step: 5000 },
      { id: "rentPaid", label: "Annual Rent Paid (₹)", type: "number", defaultValue: 216000, min: 0, step: 5000 },
      { id: "metro", label: "Residing in Metro City (Delhi, Mumbai, Kolkata, Chennai)", type: "checkbox", defaultValue: true },
    ],
    compute(v) {
      const b = num(v.basicDa);
      const hra = num(v.hraReceived);
      const rent = num(v.rentPaid);
      const cond1 = hra;
      const cond2 = b * (v.metro ? 0.5 : 0.4);
      const cond3 = Math.max(0, rent - b * 0.1);
      const exempt = Math.min(cond1, cond2, cond3);
      return {
        metrics: [
          { label: "Exempt HRA (Annual)", value: formatInr(exempt), highlight: true },
          { label: "Taxable HRA (Annual)", value: formatInr(Math.max(0, hra - exempt)) },
        ],
        breakdown: [
          { label: "1. Actual HRA Received", value: formatInr(cond1) },
          { label: `2. ${v.metro ? "50%" : "40%"} of Basic + DA`, value: formatInr(cond2) },
          { label: "3. Rent Paid minus 10% Basic + DA", value: formatInr(cond3) },
        ],
      };
    },
  },
  {
    slug: "capital-gains",
    hub: "finance",
    title: "Capital Gains Tax Estimator",
    description: "Estimate STCG and LTCG on Indian listed equity, mutual funds or property with configurable exemption and rate rules.",
    keywords: ["capital gains calculator", "LTCG calculator India", "STCG equity"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    fields: [
      {
        id: "asset",
        label: "Asset Type",
        type: "select",
        defaultValue: "equity-ltcg",
        options: [
          { label: "Listed Equity / Equity MF (>12 mo LTCG – 12.5%)", value: "equity-ltcg" },
          { label: "Listed Equity / Equity MF (≤12 mo STCG – 20%)", value: "equity-stcg" },
          { label: "Real Estate / Unlisted LTCG (12.5% without indexation)", value: "property-ltcg" },
        ],
      },
      { id: "buy", label: "Purchase Cost (₹)", type: "number", defaultValue: 500000, min: 0, step: 10000 },
      { id: "sell", label: "Sale Value (₹)", type: "number", defaultValue: 900000, min: 0, step: 10000 },
      { id: "expenses", label: "Transfer / Brokerage Charges (₹)", type: "number", defaultValue: 2000, min: 0, step: 500 },
    ],
    compute(v, rules: FinanceRuleVersion = DEFAULT_FINANCE_RULES) {
      const gain = num(v.sell) - num(v.buy) - num(v.expenses);
      const type = String(v.asset);
      let exemption = 0;
      let rate = rules.equityLtcgRatePct;
      if (type === "equity-ltcg") {
        exemption = rules.equityLtcgExemption;
        rate = rules.equityLtcgRatePct;
      } else if (type === "equity-stcg") {
        rate = rules.equityStcgRatePct;
      }
      const taxable = Math.max(0, gain - exemption);
      const tax = (taxable * rate) / 100;
      const cess = tax * 0.04;
      return {
        metrics: [
          { label: "Net Capital Gain", value: formatInr(gain), highlight: true },
          { label: `Estimated Tax (${rate}% + 4% Cess)`, value: formatInr(tax + cess), highlight: true },
          { label: "Taxable Gain After Exemption", value: formatInr(taxable) },
        ],
        note: `Using ${rules.label} rates (verified ${rules.verifiedOn}).`,
      };
    },
  },
  {
    slug: "advance-tax",
    hub: "finance",
    title: "Advance Tax Installment Calculator",
    description: "Split your estimated annual net tax liability across India's 4 statutory advance tax due dates.",
    keywords: ["advance tax calculator", "advance tax due dates", "15% 45% 75% 100%"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    sources: TAX_SOURCES,
    fields: [
      { id: "totalTax", label: "Estimated Annual Income Tax (₹)", type: "number", defaultValue: 120000, min: 0, step: 5000 },
      { id: "tds", label: "TDS / TCS Already Deducted (₹)", type: "number", defaultValue: 20000, min: 0, step: 1000 },
    ],
    compute(v) {
      const net = Math.max(0, num(v.totalTax) - num(v.tds));
      const applicable = net >= 10000;
      const q1 = net * 0.15;
      const q2 = net * 0.30;
      const q3 = net * 0.30;
      const q4 = net * 0.25;
      return {
        metrics: [
          { label: "Net Advance Tax Payable", value: formatInr(net), highlight: true },
          { label: "Status (≥ ₹10,000 threshold)", value: applicable ? "Advance tax required" : "Below ₹10,000 threshold" },
        ],
        schedule: {
          headers: ["Due Date", "Cumulative %", "Installment Amount", "Cumulative Paid"],
          rows: [
            ["On or before 15 June", "15%", formatInr(q1), formatInr(q1)],
            ["On or before 15 September", "45%", formatInr(q2), formatInr(q1 + q2)],
            ["On or before 15 December", "75%", formatInr(q3), formatInr(q1 + q2 + q3)],
            ["On or before 15 March", "100%", formatInr(q4), formatInr(net)],
          ],
        },
      };
    },
  },
  {
    slug: "stamp-duty",
    hub: "finance",
    title: "Stamp Duty & Registration Estimator",
    description: "Estimate property stamp duty and registration charges using your state's applicable stamp duty percentage.",
    keywords: ["stamp duty calculator", "property registration charges India"],
    ymylKind: "tax",
    lastUpdated: UPDATED,
    disclaimer: FINANCE_DISCLAIMER,
    fields: [
      { id: "value", label: "Property Agreement / Circle Value (₹)", type: "number", defaultValue: 6000000, min: 10000, step: 50000 },
      { id: "stampPct", label: "State Stamp Duty Rate (%)", type: "number", defaultValue: 6, min: 0, max: 15, step: 0.5 },
      { id: "regPct", label: "Registration Fee Rate (%)", type: "number", defaultValue: 1, min: 0, max: 5, step: 0.25 },
      { id: "regCap", label: "Registration Fee Cap (₹, 0 for no cap)", type: "number", defaultValue: 30000, min: 0, step: 5000 },
    ],
    compute(v) {
      const val = num(v.value);
      const sd = (val * num(v.stampPct)) / 100;
      const rawReg = (val * num(v.regPct)) / 100;
      const cap = num(v.regCap);
      const reg = cap > 0 ? Math.min(rawReg, cap) : rawReg;
      return {
        metrics: [
          { label: "Total Stamp Duty + Registration", value: formatInr(sd + reg), highlight: true },
          { label: "Stamp Duty", value: formatInr(sd) },
          { label: "Registration Fee", value: formatInr(reg) },
        ],
      };
    },
  },
  {
    slug: "elss-tax-saving",
    hub: "finance",
    ymylKind: "finance",
    title: "ELSS Tax-Saving Mutual Fund Calculator (Section 80C)",
    description: "Estimate Section 80C tax savings (Old Regime) and projected 3-year lock-in / long-term corpus from ELSS mutual fund investments.",
    keywords: ["elss calculator", "section 80c tax saving calculator", "elss mutual fund return"],
    formula: "80C Tax Saved = min(Investment, ₹1,50,000) × Slab × 1.04 (4% Cess); Corpus = P × (1 + r)^t",
    lastUpdated: UPDATED,
    disclaimer: "Section 80C deduction applies under the Old Tax Regime only. ELSS returns are market-linked and carry a 3-year statutory lock-in.",
    fields: [
      { id: "investment", label: "Annual ELSS Investment (₹)", type: "number", defaultValue: 150000, min: 500, step: 5000 },
      {
        id: "slab",
        label: "Income Tax Slab (Old Regime)",
        type: "select",
        defaultValue: "30",
        options: [
          { label: "5% Slab", value: "5" },
          { label: "20% Slab", value: "20" },
          { label: "30% Slab", value: "30" },
        ],
      },
      { id: "years", label: "Holding Period (Years, min 3)", type: "number", defaultValue: 5, min: 3, max: 40, step: 1 },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: 12, min: 1, max: 30, step: 0.5 },
    ],
    compute(v) {
      const inv = num(v.investment, 150000);
      const slab = num(v.slab, 30) / 100;
      const years = Math.max(3, num(v.years, 5));
      const r = num(v.rate, 12) / 100;
      if (inv <= 0) return { metrics: [], error: "Enter a positive ELSS investment amount." };
      const eligible80C = Math.min(inv, 150000);
      const taxSaved = eligible80C * slab * 1.04;
      const corpus = inv * Math.pow(1 + r, years);
      return {
        metrics: [
          { label: "Tax Saved (u/s 80C + 4% Cess)", value: formatInr(taxSaved), highlight: true },
          { label: "Projected Value", value: formatInr(corpus), highlight: true },
          { label: "Effective Net Outflow", value: formatInr(Math.max(0, inv - taxSaved)) },
        ],
        breakdown: [
          { label: "80C Eligible Amount (Cap ₹1.5L)", value: formatInr(eligible80C) },
          { label: "Estimated Gain", value: formatInr(corpus - inv) },
          { label: "Statutory Lock-In", value: "3 Years per instalment" },
        ],
      };
    },
  },
  {
    slug: "kvp-nsc-calculator",
    hub: "finance",
    ymylKind: "finance",
    title: "Post Office KVP & NSC Maturity Calculator",
    description: "Calculate India Post Kisan Vikas Patra (KVP) doubling/maturity or National Savings Certificate (NSC 5-Year) maturity value and interest.",
    keywords: ["kvp calculator", "nsc calculator india post", "kisan vikas patra calculator", "post office savings calculator"],
    formula: "Annual Compounding: Maturity = P × (1 + r)^t",
    lastUpdated: UPDATED,
    disclaimer: "Interest rates are notified quarterly by the Ministry of Finance. Check current India Post rate before investing.",
    fields: [
      {
        id: "scheme",
        label: "Post Office Scheme",
        type: "select",
        defaultValue: "nsc",
        options: [
          { label: "NSC (5-Year National Savings Certificate)", value: "nsc" },
          { label: "KVP (Kisan Vikas Patra)", value: "kvp" },
        ],
      },
      { id: "principal", label: "Investment Amount (₹)", type: "number", defaultValue: 100000, min: 1000, step: 1000 },
      { id: "rate", label: "Annual Interest Rate (%)", type: "number", defaultValue: 7.7, min: 1, max: 15, step: 0.1 },
      { id: "years", label: "Tenure (Years, e.g. 5 for NSC / 9.58 for KVP)", type: "number", defaultValue: 5, min: 1, max: 20, step: 0.25 },
    ],
    compute(v) {
      const p = num(v.principal, 100000);
      const r = num(v.rate, 7.7) / 100;
      const t = Math.max(1, num(v.years, 5));
      if (p < 1000) return { metrics: [], error: "Minimum investment is ₹1,000." };
      const maturity = p * Math.pow(1 + r, t);
      const interest = maturity - p;
      const doubleYears = r > 0 ? Math.log(2) / Math.log(1 + r) : 0;
      return {
        metrics: [
          { label: "Maturity Value", value: formatInr(maturity), highlight: true },
          { label: "Total Interest Earned", value: formatInr(interest) },
          { label: "Approx. Doubling Time", value: `${doubleYears.toFixed(2)} years` },
        ],
        breakdown: [
          { label: "Scheme", value: String(v.scheme) === "kvp" ? "Kisan Vikas Patra (KVP)" : "National Savings Certificate (NSC)" },
          { label: "80C Tax Benefit", value: String(v.scheme) === "nsc" ? "Eligible (Old Regime)" : "Not eligible u/s 80C" },
        ],
      };
    },
  },
  {
    slug: "atal-pension-yojana",
    hub: "finance",
    ymylKind: "finance",
    title: "Atal Pension Yojana (APY) Contribution & Pension Calculator",
    description: "Estimate indicative monthly APY contribution based on entry age (18–40 years) and guaranteed pension slab (₹1,000 to ₹5,000/month) after age 60.",
    keywords: ["atal pension yojana calculator", "apy calculator", "apy monthly contribution chart"],
    lastUpdated: UPDATED,
    disclaimer: "Indicative contribution estimate aligned with standard PFRDA APY contribution slabs; verify exact auto-debit amount with your bank/post office.",
    fields: [
      { id: "age", label: "Entry Age (18 to 40 Years)", type: "number", defaultValue: 25, min: 18, max: 40, step: 1 },
      {
        id: "pension",
        label: "Desired Monthly Pension at Age 60",
        type: "select",
        defaultValue: "5000",
        options: [
          { label: "₹1,000 / month", value: "1000" },
          { label: "₹2,000 / month", value: "2000" },
          { label: "₹3,000 / month", value: "3000" },
          { label: "₹4,000 / month", value: "4000" },
          { label: "₹5,000 / month", value: "5000" },
        ],
      },
    ],
    compute(v) {
      const age = Math.round(num(v.age, 25));
      if (age < 18 || age > 40) return { metrics: [], error: "APY entry age must be between 18 and 40 years." };
      const pension = num(v.pension, 5000);
      const years = 60 - age;
      const targetCorpus = (pension / 1000) * 170000;
      const r = 0.08 / 12;
      const n = years * 12;
      const monthlyContribution = (targetCorpus * r) / (Math.pow(1 + r, n) - 1);
      const totalInvested = monthlyContribution * n;
      return {
        metrics: [
          { label: "Indicative Monthly Contribution", value: formatInr(Math.round(monthlyContribution)), highlight: true },
          { label: "Guaranteed Pension (Age 60+)", value: formatInr(pension) },
          { label: "Nominee Corpus (Indicative)", value: formatInr(targetCorpus) },
        ],
        breakdown: [
          { label: "Contribution Duration", value: `${years} years (${n} months)` },
          { label: "Estimated Total Contribution", value: formatInr(Math.round(totalInvested)) },
        ],
      };
    },
  },
  {
    slug: "pay-commission-salary",
    hub: "finance",
    ymylKind: "finance",
    title: "7th / 8th Pay Commission Salary & Fitment Calculator",
    description: "Calculate Central/State Govt gross monthly salary (Basic + DA + HRA by X/Y/Z city + TA) and project 8th Pay Commission revision using a custom fitment factor.",
    keywords: ["7th pay commission calculator", "8th pay commission salary calculator", "fitment factor calculator", "govt salary calculator india"],
    lastUpdated: UPDATED,
    disclaimer: "8th Pay Commission fitment factor is hypothetical/user-configured until notified by the Government of India.",
    fields: [
      { id: "basic", label: "Current 7th CPC Basic Pay (₹)", type: "number", defaultValue: 44900, min: 18000, step: 500 },
      { id: "daPct", label: "Dearness Allowance — DA (%)", type: "number", defaultValue: 53, min: 0, max: 150, step: 1 },
      {
        id: "cityTier",
        label: "City Classification (HRA)",
        type: "select",
        defaultValue: "27",
        options: [
          { label: "X Class Metro (27% / 30% HRA)", value: "30" },
          { label: "Y Class City (18% / 20% HRA)", value: "20" },
          { label: "Z Class Town (9% / 10% HRA)", value: "10" },
        ],
      },
      { id: "ta", label: "Transport Allowance — TA (₹)", type: "number", defaultValue: 3600, min: 0, step: 200 },
      { id: "fitment", label: "Projected 8th CPC Fitment Factor", type: "number", defaultValue: 1.92, min: 1, max: 4, step: 0.01 },
    ],
    compute(v) {
      const basic = num(v.basic, 44900);
      const daPct = num(v.daPct, 53);
      const hraPct = num(v.cityTier, 30);
      const ta = num(v.ta, 3600);
      const fitment = Math.max(1, num(v.fitment, 1.92));
      const da = basic * (daPct / 100);
      const hra = basic * (hraPct / 100);
      const taWithDa = ta * (1 + daPct / 100);
      const currentGross = basic + da + hra + taWithDa;
      const revisedBasic = Math.round(basic * fitment);
      const revisedHra = revisedBasic * (hraPct / 100);
      const revisedGross = revisedBasic + revisedHra + ta;
      return {
        metrics: [
          { label: "Current 7th CPC Gross Salary", value: formatInr(currentGross), highlight: true },
          { label: "Projected Revised Basic (8th CPC)", value: formatInr(revisedBasic), highlight: true },
          { label: "Projected Revised Gross (0% DA)", value: formatInr(revisedGross) },
        ],
        breakdown: [
          { label: "Current DA Amount", value: formatInr(da) },
          { label: "Current HRA Amount", value: formatInr(hra) },
          { label: "Current TA + DA on TA", value: formatInr(taWithDa) },
        ],
      };
    },
  },
  {
    slug: "cibil-loan-impact",
    hub: "finance",
    ymylKind: "finance",
    title: "Credit Score (CIBIL) & FOIR Loan Eligibility Estimator",
    description: "Check how your CIBIL score band and existing EMIs (FOIR) affect indicative home/personal loan eligibility and interest rate spread.",
    keywords: ["cibil score loan impact", "credit score emi calculator", "foir loan eligibility india"],
    lastUpdated: UPDATED,
    disclaimer: "Educational guidance only. Actual sanction, FOIR cap, and interest spread depend on lender underwriting.",
    fields: [
      { id: "monthlyIncome", label: "Net Monthly Income (₹)", type: "number", defaultValue: 85000, min: 10000, step: 5000 },
      { id: "existingEmi", label: "Existing Monthly EMIs (₹)", type: "number", defaultValue: 12000, min: 0, step: 1000 },
      {
        id: "cibilBand",
        label: "Credit Score (CIBIL) Band",
        type: "select",
        defaultValue: "750+",
        options: [
          { label: "750 – 900 (Excellent)", value: "750+" },
          { label: "700 – 749 (Good)", value: "700-749" },
          { label: "650 – 699 (Fair)", value: "650-699" },
          { label: "Below 650 (Needs Improvement)", value: "<650" },
        ],
      },
      { id: "years", label: "Loan Tenure (Years)", type: "number", defaultValue: 15, min: 1, max: 30, step: 1 },
    ],
    compute(v) {
      const income = num(v.monthlyIncome, 85000);
      const existing = num(v.existingEmi, 12000);
      const band = String(v.cibilBand);
      const years = Math.max(1, num(v.years, 15));
      const foirCap = band === "750+" ? 0.55 : band === "700-749" ? 0.5 : band === "650-699" ? 0.45 : 0.35;
      const rate = band === "750+" ? 8.5 : band === "700-749" ? 9.0 : band === "650-699" ? 9.75 : 11.25;
      const maxEmi = Math.max(0, income * foirCap - existing);
      const r = rate / 1200;
      const n = years * 12;
      const eligibleLoan = r > 0 ? maxEmi * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n))) : maxEmi * n;
      return {
        metrics: [
          { label: "Estimated Eligible Loan", value: formatInr(eligibleLoan), highlight: true },
          { label: "Max Affordable New EMI", value: formatInr(maxEmi) },
          { label: "Indicative Interest Rate", value: `${rate.toFixed(2)}% p.a.` },
        ],
        breakdown: [
          { label: "FOIR Limit Applied", value: `${Math.round(foirCap * 100)}% of net income` },
          { label: "Current EMI Ratio", value: `${((existing / Math.max(1, income)) * 100).toFixed(1)}%` },
        ],
      };
    },
  },
  ...financeExtraPack,
  ...specializedFinanceTools,
  ...matrixFinancePack,
  ...exp500Finance,
  ...topNotchFinanceTools,
  ...global500FinanceCalc,
];

export const allFinanceToolsMeta = [...financeTools, ...global500FinanceInteractive, ...global1000FinanceCalc, ...global3000MetaForHub("finance")];
export const financeToolsMap = new Map(financeTools.map((t) => [t.slug, t]));

export const existingFinanceLinks = [
  { title: "EMI Calculator", path: "/tools/emi-calculator", description: "Monthly loan EMI & interest" },
  { title: "SIP Calculator", path: "/tools/sip-calculator", description: "Mutual fund SIP growth" },
  { title: "FD Calculator", path: "/tools/fd-calculator", description: "Fixed deposit maturity" },
  { title: "RD Calculator", path: "/tools/rd-calculator", description: "Recurring deposit maturity" },
  { title: "PPF Calculator", path: "/tools/ppf-calculator", description: "Public Provident Fund 15y" },
  { title: "GST Calculator", path: "/tools/gst-calculator", description: "Add GST to base amount" },
  { title: "Salary Tax Calculator", path: "/tools/salary-tax-calculator", description: "Old vs New tax regime" },
  { title: "Take-Home Calculator", path: "/tools/take-home-calculator", description: "Quick monthly in-hand pay" },
  { title: "EPF Calculator", path: "/tools/epf-calculator", description: "Provident fund retirement" },
  { title: "Term Cover Calculator", path: "/tools/term-cover-calculator", description: "Life cover estimate" },
];
