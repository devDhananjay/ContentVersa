import { calcDef, numField, selField, chkField, n, s, b, fmtNum, fmtUsd } from "../../global1000/helpers";
import { bracketTaxTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  bracketTaxTool({
    slug: "us-federal-income-tax-single-calc",
    hub: "finance",
    title: "US Federal Income Tax Calculator (Single Filer)",
    description: "Estimate US federal income tax, FICA payroll tax, effective rate, and monthly take-home pay for single filers.",
    keywords: ["us federal tax calculator", "single filer income tax", "us paycheck estimator"],
    currencySymbol: "$",
    defaultIncome: 95000,
    standardDeduction: 15000,
    brackets: [
      { upTo: 11925, rate: 0.1 },
      { upTo: 48475, rate: 0.12 },
      { upTo: 103350, rate: 0.22 },
      { upTo: 197300, rate: 0.24 },
      { upTo: 250525, rate: 0.32 },
      { upTo: 626350, rate: 0.35 },
      { upTo: Infinity, rate: 0.37 },
    ],
    socialRate: 0.0765,
    socialCap: 176100,
    jurisdiction: "United States (IRS Federal)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "us-federal-income-tax-mfj-calc",
    hub: "finance",
    title: "US Federal Income Tax Calculator (Married Filing Jointly)",
    description: "Estimate US federal income tax and effective rate for married couples filing jointly.",
    keywords: ["us married filing jointly tax", "mfj tax calculator", "irs joint brackets"],
    currencySymbol: "$",
    defaultIncome: 165000,
    standardDeduction: 30000,
    brackets: [
      { upTo: 23850, rate: 0.1 },
      { upTo: 96950, rate: 0.12 },
      { upTo: 206700, rate: 0.22 },
      { upTo: 394600, rate: 0.24 },
      { upTo: 501050, rate: 0.32 },
      { upTo: 751600, rate: 0.35 },
      { upTo: Infinity, rate: 0.37 },
    ],
    jurisdiction: "United States (IRS Federal)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "uk-paye-income-tax-ni-calc",
    hub: "finance",
    title: "UK PAYE Income Tax & National Insurance Calculator",
    description: "Estimate UK PAYE income tax, Class 1 National Insurance, and net monthly take-home pay.",
    keywords: ["uk income tax calculator", "paye national insurance", "uk take home pay"],
    currencySymbol: "£",
    defaultIncome: 55000,
    standardDeduction: 12570,
    brackets: [
      { upTo: 37700, rate: 0.2 },
      { upTo: 112570, rate: 0.4 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.08,
    socialCap: 50270,
    jurisdiction: "United Kingdom (HMRC)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "canada-federal-income-tax-calc",
    hub: "finance",
    title: "Canada Federal Income Tax & CPP/EI Calculator",
    description: "Estimate Canadian federal income tax, CPP/EI payroll deductions, and net annual take-home.",
    keywords: ["canada federal tax calculator", "cra income tax", "canada take home pay"],
    currencySymbol: "CA$",
    defaultIncome: 85000,
    standardDeduction: 16129,
    brackets: [
      { upTo: 57375, rate: 0.15 },
      { upTo: 114750, rate: 0.205 },
      { upTo: 177882, rate: 0.26 },
      { upTo: 253414, rate: 0.29 },
      { upTo: Infinity, rate: 0.33 },
    ],
    socialRate: 0.0595,
    socialCap: 71300,
    jurisdiction: "Canada (CRA Federal)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "australia-payg-income-tax-calc",
    hub: "finance",
    title: "Australia PAYG Income Tax & Medicare Levy Calculator",
    description: "Estimate Australian resident Stage 3 income tax, 2% Medicare levy, and net take-home pay.",
    keywords: ["australia income tax calculator", "ato stage 3 tax", "medicare levy calculator"],
    currencySymbol: "A$",
    defaultIncome: 110000,
    standardDeduction: 18200,
    brackets: [
      { upTo: 26800, rate: 0.16 },
      { upTo: 116800, rate: 0.3 },
      { upTo: 171800, rate: 0.37 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.02,
    jurisdiction: "Australia (ATO)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "singapore-resident-income-tax-calc",
    hub: "finance",
    title: "Singapore Resident Income Tax & CPF Estimator",
    description: "Estimate Singapore IRAS progressive resident income tax and employee CPF contribution.",
    keywords: ["singapore income tax calculator", "iras tax brackets", "sg cpf calculator"],
    currencySymbol: "S$",
    defaultIncome: 96000,
    standardDeduction: 1000,
    brackets: [
      { upTo: 20000, rate: 0 },
      { upTo: 30000, rate: 0.02 },
      { upTo: 40000, rate: 0.035 },
      { upTo: 80000, rate: 0.07 },
      { upTo: 120000, rate: 0.115 },
      { upTo: 160000, rate: 0.15 },
      { upTo: 200000, rate: 0.18 },
      { upTo: 240000, rate: 0.19 },
      { upTo: Infinity, rate: 0.22 },
    ],
    socialRate: 0.2,
    socialCap: 88800,
    jurisdiction: "Singapore (IRAS)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "germany-income-tax-estimator",
    hub: "finance",
    title: "Germany Income Tax & Social Security Estimator",
    description: "Estimate German progressive Einkommensteuer and employee social insurance contributions.",
    keywords: ["germany income tax calculator", "einkommensteuer", "brutto netto rechner"],
    currencySymbol: "€",
    defaultIncome: 68000,
    standardDeduction: 12096,
    brackets: [
      { upTo: 17005, rate: 0.14 },
      { upTo: 66760, rate: 0.3 },
      { upTo: 277825, rate: 0.42 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.2,
    socialCap: 96600,
    jurisdiction: "Germany",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "france-income-tax-estimator",
    hub: "finance",
    title: "France Income Tax & Cotisations Estimator",
    description: "Estimate French progressive barème income tax and employee social contributions.",
    keywords: ["france income tax calculator", "impot sur le revenu", "salaire brut net"],
    currencySymbol: "€",
    defaultIncome: 52000,
    standardDeduction: 5200,
    brackets: [
      { upTo: 11497, rate: 0 },
      { upTo: 29315, rate: 0.11 },
      { upTo: 83823, rate: 0.3 },
      { upTo: 180294, rate: 0.41 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.22,
    jurisdiction: "France",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "japan-national-income-tax-calc",
    hub: "finance",
    title: "Japan Income Tax & Social Insurance Estimator",
    description: "Estimate Japanese national income tax, 10% resident tax approximation, and shakai hoken.",
    keywords: ["japan income tax calculator", "japan take home pay", "shakai hoken"],
    currencySymbol: "¥",
    defaultIncome: 6500000,
    standardDeduction: 1740000,
    brackets: [
      { upTo: 1950000, rate: 0.05 },
      { upTo: 3300000, rate: 0.1 },
      { upTo: 6950000, rate: 0.2 },
      { upTo: 9000000, rate: 0.23 },
      { upTo: 18000000, rate: 0.33 },
      { upTo: Infinity, rate: 0.4 },
    ],
    socialRate: 0.145,
    jurisdiction: "Japan",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "south-africa-sars-paye-calc",
    hub: "finance",
    title: "South Africa SARS PAYE & UIF Tax Calculator",
    description: "Estimate South African SARS progressive income tax and 1% UIF payroll deduction.",
    keywords: ["sars tax calculator", "south africa paye", "uif calculator"],
    currencySymbol: "R",
    defaultIncome: 480000,
    standardDeduction: 95750,
    brackets: [
      { upTo: 237100, rate: 0.18 },
      { upTo: 370500, rate: 0.26 },
      { upTo: 512800, rate: 0.31 },
      { upTo: 673000, rate: 0.36 },
      { upTo: 857900, rate: 0.39 },
      { upTo: Infinity, rate: 0.41 },
    ],
    socialRate: 0.01,
    socialCap: 212544,
    jurisdiction: "South Africa (SARS)",
    effectiveYear: "2025/2026",
  }),
  bracketTaxTool({
    slug: "brazil-irpf-inss-payroll-calc",
    hub: "finance",
    title: "Brazil IRPF Income Tax & INSS Payroll Calculator",
    description: "Estimate Brazilian monthly/annual IRPF income tax and INSS social security contribution.",
    keywords: ["brazil irpf calculator", "inss payroll", "salario liquido brasil"],
    currencySymbol: "R$",
    defaultIncome: 96000,
    standardDeduction: 6336,
    brackets: [
      { upTo: 27110, rate: 0 },
      { upTo: 33919, rate: 0.075 },
      { upTo: 45012, rate: 0.15 },
      { upTo: 55976, rate: 0.225 },
      { upTo: Infinity, rate: 0.275 },
    ],
    socialRate: 0.11,
    socialCap: 97890,
    jurisdiction: "Brazil (Receita Federal)",
    effectiveYear: "2025/2026",
  }),
  calcDef({
    slug: "us-401k-employer-match-calc",
    hub: "finance",
    title: "US 401(k) Employer Match & Retirement Growth Calculator",
    description: "Project 401(k) retirement balance with employee contributions, employer matching, and annual compounding.",
    keywords: ["401k match calculator", "us retirement 401k", "employer match growth"],
    fields: [
      numField("salary", "Annual Salary ($)", 90000, { min: 0, max: 1e7 }),
      numField("empPct", "Your Contribution (%)", 8, { min: 0, max: 100 }),
      numField("matchPct", "Employer Match (%)", 4, { min: 0, max: 100 }),
      numField("years", "Years to Retirement", 25, { min: 1, max: 60 }),
      numField("returnPct", "Expected Annual Return (%)", 7, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const sal = Math.max(0, n(v.salary, 90000));
      const ann = sal * ((Math.max(0, n(v.empPct, 8)) + Math.max(0, n(v.matchPct, 4))) / 100);
      const r = Math.max(0, n(v.returnPct, 7)) / 100 / 12;
      const m = Math.max(1, Math.round(n(v.years, 25) * 12));
      const pmt = ann / 12;
      const fv = r > 0 ? pmt * (((1 + r) ** m - 1) / r) : pmt * m;
      const totalEmp = (sal * (Math.max(0, n(v.matchPct, 4)) / 100)) * Math.max(1, n(v.years, 25));
      return {
        primary: { label: "Projected 401(k) Balance", value: fmtUsd(fv, 0) },
        metrics: [
          { label: "Annual Total Contribution", value: fmtUsd(ann, 0) },
          { label: "Free Employer Match Contributed", value: fmtUsd(totalEmp, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "us-roth-vs-traditional-ira-calc",
    hub: "finance",
    title: "Roth IRA vs Traditional IRA After-Tax Calculator",
    description: "Compare future after-tax retirement value of Roth IRA vs Traditional IRA based on current and retirement tax rates.",
    keywords: ["roth vs traditional ira", "ira tax calculator", "retirement tax comparison"],
    fields: [
      numField("contrib", "Annual Pre-Tax Equivalent ($)", 7000, { min: 0, max: 100000 }),
      numField("years", "Years Invested", 25, { min: 1, max: 60 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 20, step: 0.1 }),
      numField("nowTax", "Current Marginal Tax (%)", 22, { min: 0, max: 60 }),
      numField("retTax", "Retirement Tax Rate (%)", 18, { min: 0, max: 60 }),
    ],
    compute(v) {
      const c = Math.max(0, n(v.contrib, 7000));
      const yrs = Math.max(1, n(v.years, 25));
      const r = Math.max(0, n(v.returnPct, 7)) / 100;
      const factor = r > 0 ? ((1 + r) ** yrs - 1) / r : yrs;
      const tradGross = c * factor;
      const tradNet = tradGross * (1 - Math.min(80, Math.max(0, n(v.retTax, 18))) / 100);
      const rothNet = c * (1 - Math.min(80, Math.max(0, n(v.nowTax, 22))) / 100) * factor;
      return {
        primary: { label: rothNet >= tradNet ? "Roth IRA Wins By" : "Traditional IRA Wins By", value: fmtUsd(Math.abs(rothNet - tradNet), 0) },
        metrics: [
          { label: "Roth After-Tax Value", value: fmtUsd(rothNet, 0) },
          { label: "Traditional After-Tax Value", value: fmtUsd(tradNet, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "us-self-employment-seca-tax-calc",
    hub: "finance",
    title: "US Self-Employment (1099 / SECA) Tax Calculator",
    description: "Calculate US 15.3% SECA Social Security & Medicare tax on 92.35% of net 1099 self-employment earnings.",
    keywords: ["1099 self employment tax", "seca tax calculator", "freelance tax usa"],
    fields: [
      numField("netProfit", "Net Schedule C Profit ($)", 85000, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const profit = Math.max(0, n(v.netProfit, 85000));
      const taxableSe = profit * 0.9235;
      const ss = Math.min(taxableSe, 176100) * 0.124;
      const med = taxableSe * 0.029;
      const total = ss + med;
      return {
        primary: { label: "Total Self-Employment Tax", value: fmtUsd(total, 0) },
        metrics: [
          { label: "Half-SE Tax Deduction", value: fmtUsd(total / 2, 0) },
          { label: "Social Security (12.4%)", value: fmtUsd(ss, 0) },
          { label: "Medicare (2.9%)", value: fmtUsd(med, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "us-mortgage-points-breakeven-calc",
    hub: "finance",
    title: "Mortgage Discount Points Break-Even Calculator",
    description: "Calculate how many months it takes to recover upfront mortgage points via lower monthly payments.",
    keywords: ["mortgage points breakeven", "discount points calculator", "buy down rate"],
    fields: [
      numField("loan", "Loan Amount ($)", 400000, { min: 1000, max: 1e8 }),
      numField("baseRate", "Base Rate (%)", 6.75, { min: 0.1, max: 20, step: 0.05 }),
      numField("newRate", "Bought-Down Rate (%)", 6.25, { min: 0.1, max: 20, step: 0.05 }),
      numField("points", "Points Paid (% of loan)", 1.5, { min: 0, max: 10, step: 0.25 }),
      numField("years", "Loan Term (years)", 30, { min: 5, max: 40 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.loan, 400000));
      const m = Math.max(12, Math.round(n(v.years, 30) * 12));
      const pmt = (ratePct: number) => {
        const r = Math.max(0.0001, ratePct) / 100 / 12;
        return (p * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const basePmt = pmt(n(v.baseRate, 6.75));
      const newPmt = pmt(n(v.newRate, 6.25));
      const monthlySave = Math.max(0, basePmt - newPmt);
      const cost = p * (Math.max(0, n(v.points, 1.5)) / 100);
      const months = monthlySave > 0 ? cost / monthlySave : 0;
      return {
        primary: { label: "Break-Even Period", value: monthlySave > 0 ? `${fmtNum(months, 1)} months` : "Never (no savings)" },
        metrics: [
          { label: "Upfront Points Cost", value: fmtUsd(cost, 0) },
          { label: "Monthly Payment Savings", value: fmtUsd(monthlySave, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "uk-stamp-duty-sdlt-calc",
    hub: "finance",
    title: "UK Stamp Duty Land Tax (SDLT) Calculator",
    description: "Estimate residential Stamp Duty Land Tax in England & Northern Ireland for homebuyers and additional properties.",
    keywords: ["uk stamp duty calculator", "sdlt calculator", "england property tax"],
    fields: [
      numField("price", "Property Price (£)", 425000, { min: 0, max: 1e8 }),
      chkField("firstTime", "First-Time Buyer", false),
      chkField("additional", "Additional Property (+5% surcharge)", false),
    ],
    compute(v) {
      const price = Math.max(0, n(v.price, 425000));
      const ftb = b(v.firstTime, false) && !b(v.additional, false) && price <= 500000;
      const bands = ftb
        ? [[300000, 0], [500000, 0.05]]
        : [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]];
      let tax = 0, prev = 0;
      for (const [cap, rate] of bands) {
        if (price <= prev) break;
        tax += (Math.min(price, cap) - prev) * rate;
        prev = cap;
      }
      if (b(v.additional, false)) tax += price * 0.05;
      return {
        primary: { label: "Estimated Stamp Duty", value: `£${fmtNum(tax, 0)}` },
        metrics: [
          { label: "Effective SDLT Rate", value: `${fmtNum(price > 0 ? (tax / price) * 100 : 0, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "uae-mohre-gratuity-calc",
    hub: "finance",
    title: "UAE End-of-Service Gratuity Calculator (MOHRE)",
    description: "Estimate UAE private-sector end-of-service gratuity (21 days/yr first 5 years, 30 days/yr after) capped at 2 years' wage.",
    keywords: ["uae gratuity calculator", "mohre end of service", "dubai gratuity"],
    fields: [
      numField("basicMonthly", "Monthly Basic Salary (AED)", 12000, { min: 0, max: 1e7 }),
      numField("years", "Years of Service", 6.5, { min: 0, max: 60, step: 0.25 }),
    ],
    compute(v) {
      const basic = Math.max(0, n(v.basicMonthly, 12000));
      const yrs = Math.max(0, n(v.years, 6.5));
      if (yrs < 1) return { primary: { label: "Estimated Gratuity", value: "AED 0 (< 1 year)" }, metrics: [] };
      const daily = basic / 30;
      const first5 = Math.min(5, yrs) * 21 * daily;
      const after5 = Math.max(0, yrs - 5) * 30 * daily;
      const capped = Math.min(basic * 24, first5 + after5);
      return {
        primary: { label: "Estimated Gratuity", value: `AED ${fmtNum(capped, 0)}` },
        metrics: [
          { label: "Daily Basic Wage", value: `AED ${fmtNum(daily, 2)}` },
          { label: "2-Year Cap", value: `AED ${fmtNum(basic * 24, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "canada-rrsp-tax-refund-calc",
    hub: "finance",
    title: "Canada RRSP Tax Refund & Growth Calculator",
    description: "Calculate immediate tax savings from a Canadian RRSP contribution and projected tax-deferred growth.",
    keywords: ["rrsp tax refund calculator", "canada rrsp", "retirement savings canada"],
    fields: [
      numField("contrib", "RRSP Contribution (CA$)", 12000, { min: 0, max: 1e6 }),
      numField("marginalPct", "Combined Marginal Tax Rate (%)", 35, { min: 0, max: 60 }),
      numField("years", "Years Invested", 20, { min: 1, max: 50 }),
      numField("returnPct", "Annual Return (%)", 6.5, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const c = Math.max(0, n(v.contrib, 12000));
      const refund = c * (Math.min(65, Math.max(0, n(v.marginalPct, 35))) / 100);
      const fv = c * (1 + Math.max(0, n(v.returnPct, 6.5)) / 100) ** Math.max(1, n(v.years, 20));
      return {
        primary: { label: "Estimated Tax Refund", value: `CA$${fmtNum(refund, 0)}` },
        metrics: [
          { label: "Net Out-of-Pocket Cost", value: `CA$${fmtNum(c - refund, 0)}` },
          { label: "Projected Future Value", value: `CA$${fmtNum(fv, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "australia-superannuation-projection-calc",
    hub: "finance",
    title: "Australia Superannuation Growth Calculator",
    description: "Project Australian Superannuation balance from salary, 11.5%/12% SG rate, and salary sacrifice.",
    keywords: ["australia super calculator", "superannuation projection", "sg rate"],
    fields: [
      numField("salary", "Annual Salary (A$)", 95000, { min: 0, max: 1e7 }),
      numField("sgPct", "Employer SG Rate (%)", 12, { min: 0, max: 30, step: 0.5 }),
      numField("extraAnnual", "Annual Voluntary/Salary Sacrifice (A$)", 3000, { min: 0, max: 200000 }),
      numField("currentBal", "Current Super Balance (A$)", 60000, { min: 0, max: 1e8 }),
      numField("years", "Years to Retirement", 25, { min: 1, max: 50 }),
      numField("returnPct", "Net Return After Fees/Tax (%)", 6.5, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const r = Math.max(0, n(v.returnPct, 6.5)) / 100;
      const yrs = Math.max(1, n(v.years, 25));
      const annContrib = (Math.max(0, n(v.salary)) * (Math.max(0, n(v.sgPct, 12)) / 100) + Math.max(0, n(v.extraAnnual))) * 0.85; // 15% super contrib tax
      const cur = Math.max(0, n(v.currentBal));
      const fv = cur * (1 + r) ** yrs + annContrib * (r > 0 ? ((1 + r) ** yrs - 1) / r : yrs);
      return {
        primary: { label: "Projected Super Balance", value: `A$${fmtNum(fv, 0)}` },
        metrics: [
          { label: "Net Annual Contrib (after 15% tax)", value: `A$${fmtNum(annContrib, 0)}` },
        ],
      };
    },
  }),
];
