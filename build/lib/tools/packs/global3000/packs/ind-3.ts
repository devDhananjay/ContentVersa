import { calcDef, numField, n, fmtNum, fmtInr, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "india-new-tax-regime-fy2526-calc",
    hub: "india",
    title: "India Income Tax Calculator (New Regime FY 2025-26 / AY 2026-27)",
    description: "Calculate Indian income tax under Budget 2025 New Regime slabs with ₹75,000 standard deduction and ₹12L 87A rebate.",
    keywords: ["new tax regime calculator 2025 26", "budget 2025 income tax", "india tax slabs"],
    fields: [numField("salaryInr", "Annual Gross Salary Income (₹)", 1400000, { min: 0, max: 1e9 })],
    disclaimer: "Includes ₹75,000 standard deduction, Sec 87A rebate up to ₹12,00,000 taxable income (with marginal relief), and 4% Health & Education Cess.",
    compute(v) {
      const gross = Math.max(0, n(v.salaryInr, 1400000));
      const taxable = Math.max(0, gross - 75000);
      let tax = 0;
      if (taxable > 400000) tax += Math.min(taxable - 400000, 400000) * 0.05;
      if (taxable > 800000) tax += Math.min(taxable - 800000, 400000) * 0.1;
      if (taxable > 1200000) tax += Math.min(taxable - 1200000, 400000) * 0.15;
      if (taxable > 1600000) tax += Math.min(taxable - 1600000, 400000) * 0.2;
      if (taxable > 2000000) tax += Math.min(taxable - 2000000, 400000) * 0.25;
      if (taxable > 2400000) tax += (taxable - 2400000) * 0.3;
      if (taxable <= 1200000) tax = 0;
      else if (tax > taxable - 1200000) tax = taxable - 1200000; // marginal relief
      const totalTax = tax * 1.04;
      return {
        primary: { label: "Total Tax Payable (incl. 4% Cess)", value: fmtInr(totalTax) },
        metrics: [
          { label: "Taxable Income", value: fmtInr(taxable) },
          { label: "Effective Tax Rate", value: fmtPct(gross > 0 ? (totalTax / gross) * 100 : 0, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-ctc-to-inhand-salary-calc",
    hub: "india",
    title: "India CTC to Monthly In-Hand Salary Estimator",
    description: "Estimate monthly in-hand take-home salary from annual CTC after Employee/Employer EPF, Professional Tax, and TDS.",
    keywords: ["ctc to in hand salary calculator", "india take home pay", "epf tds salary"],
    fields: [
      numField("ctcInr", "Annual CTC (₹)", 1500000, { min: 100000, max: 1e9 }),
      numField("basicPct", "Basic Salary (% of CTC)", 40, { min: 25, max: 60 }),
      numField("epfRate", "EPF Rate (% of Basic, usually 12%)", 12, { min: 0, max: 12 }),
    ],
    compute(v) {
      const ctc = Math.max(100000, n(v.ctcInr, 1500000));
      const basic = ctc * (n(v.basicPct, 40) / 100);
      const empPf = basic * (n(v.epfRate, 12) / 100);
      const gross = ctc - empPf; // Employer PF excluded from gross
      const taxable = Math.max(0, gross - 75000);
      let tax = 0;
      if (taxable > 1200000) {
        if (taxable > 400000) tax += Math.min(taxable - 400000, 400000) * 0.05;
        if (taxable > 800000) tax += Math.min(taxable - 800000, 400000) * 0.1;
        if (taxable > 1200000) tax += Math.min(taxable - 1200000, 400000) * 0.15;
        if (taxable > 1600000) tax += Math.min(taxable - 1600000, 400000) * 0.2;
        if (taxable > 2000000) tax += Math.min(taxable - 2000000, 400000) * 0.25;
        if (taxable > 2400000) tax += (taxable - 2400000) * 0.3;
        tax = Math.min(tax, taxable - 1200000) * 1.04;
      }
      const annualInHand = gross - empPf - 2400 - tax;
      return {
        primary: { label: "Estimated Monthly In-Hand", value: fmtInr(annualInHand / 12) },
        metrics: [
          { label: "Annual TDS (New Regime)", value: fmtInr(tax) },
          { label: "Total Annual EPF (EE+ER)", value: fmtInr(empPf * 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-sukanya-samriddhi-yojana-ssy-calc",
    hub: "india",
    title: "Sukanya Samriddhi Yojana (SSY) 21-Year Maturity Calculator",
    description: "Calculate SSY maturity corpus (15 years deposits + 6 years compounding at 8.2% p.a.) for your daughter's future.",
    keywords: ["ssy calculator", "sukanya samriddhi yojana", "girl child savings india"],
    fields: [
      numField("annualDep", "Annual Deposit (₹250 to ₹1,50,000)", 150000, { min: 250, max: 150000 }),
      numField("ratePct", "SSY Interest Rate (% p.a., current 8.2%)", 8.2, { min: 5, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const dep = Math.min(150000, Math.max(250, n(v.annualDep, 150000)));
      const r = Math.max(0.05, n(v.ratePct, 8.2) / 100);
      let bal = 0;
      for (let y = 1; y <= 21; y++) {
        if (y <= 15) bal += dep;
        bal *= 1 + r;
      }
      const invested = dep * 15;
      return {
        primary: { label: "21-Year Maturity Value", value: fmtInr(bal) },
        metrics: [
          { label: "Total Deposited (15 yrs)", value: fmtInr(invested) },
          { label: "Tax-Free Interest Earned", value: fmtInr(bal - invested) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-scss-quarterly-interest-calc",
    hub: "india",
    title: "Senior Citizen Savings Scheme (SCSS) Quarterly Payout Calc",
    description: "Calculate quarterly interest payout and 5-year total interest earned on Senior Citizen Savings Scheme (8.2% p.a.).",
    keywords: ["scss calculator", "senior citizen savings scheme", "india post office"],
    fields: [
      numField("deposit", "Lump Sum Deposit (₹1,000 to ₹30,00,000)", 1500000, { min: 1000, max: 3000000 }),
      numField("ratePct", "SCSS Interest Rate (% p.a.)", 8.2, { min: 5, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.min(3000000, Math.max(1000, n(v.deposit, 1500000)));
      const r = Math.max(0.05, n(v.ratePct, 8.2) / 100);
      const qtr = (p * r) / 4;
      return {
        primary: { label: "Quarterly Interest Payout", value: fmtInr(qtr) },
        metrics: [{ label: "5-Year Total Interest", value: fmtInr(qtr * 20) }],
      };
    },
  }),
  calcDef({
    slug: "india-gold-jewellery-gst-bill-calc",
    hub: "india",
    title: "India Gold Jewellery Final Bill (Making Charges + 3% GST) Calc",
    description: "Calculate exact gold jewellery invoice total including weight, 24K/22K rate, making charges %, and 3% GST.",
    keywords: ["gold jewellery bill calculator", "gold making charges gst", "22k gold price"],
    fields: [
      numField("grams", "Gold Weight (grams)", 20, { min: 0.1, max: 10000, step: 0.5 }),
      numField("ratePerGram", "Gold Rate per Gram (₹)", 7200, { min: 500, max: 50000 }),
      numField("makingPct", "Making Charges (%)", 12, { min: 0, max: 40, step: 0.5 }),
    ],
    compute(v) {
      const goldVal = Math.max(0.1, n(v.grams, 20)) * Math.max(500, n(v.ratePerGram, 7200));
      const making = goldVal * (Math.max(0, n(v.makingPct, 12)) / 100);
      const sub = goldVal + making;
      const gst = sub * 0.03;
      return {
        primary: { label: "Final Payable Bill (incl. 3% GST)", value: fmtInr(sub + gst) },
        metrics: [
          { label: "Making Charges", value: fmtInr(making) },
          { label: "3% GST", value: fmtInr(gst) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-lakh-crore-to-million-billion-calc",
    hub: "india",
    title: "Indian Lakh / Crore to International Million / Billion Converter",
    description: "Convert Indian Rupees or numbers in Lakhs/Crores into International Millions and Billions.",
    keywords: ["crore to million converter", "lakh to million", "indian numbering system"],
    fields: [numField("crores", "Value in Crores (1 Cr = 1,00,00,000)", 5, { min: 0, max: 1e9, step: 0.1 })],
    compute(v) {
      const cr = Math.max(0, n(v.crores, 5));
      const lakhs = cr * 100;
      const millions = cr * 10;
      const billions = cr / 100;
      return {
        primary: { label: "International Millions", value: `${fmtNum(millions, 2)} Million` },
        metrics: [
          { label: "Lakhs", value: `${fmtNum(lakhs, 2)} Lakhs` },
          { label: "Billions", value: `${fmtNum(billions, 4)} Billion` },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-exam-negative-marking-score-calc",
    hub: "india",
    title: "UPSC / JEE / SSC Negative Marking Score Calculator",
    description: "Calculate net exam score and accuracy from correct, wrong, and unattempted questions with custom negative marking.",
    keywords: ["negative marking calculator", "upsc jee score", "exam marks"],
    fields: [
      numField("correct", "Correct Answers", 65, { min: 0, max: 500 }),
      numField("wrong", "Wrong Answers", 18, { min: 0, max: 500 }),
      numField("posMarks", "Marks per Correct (+)", 2, { min: 0.25, max: 20, step: 0.25 }),
      numField("negMarks", "Penalty per Wrong (−)", 0.66, { min: 0, max: 10, step: 0.01 }),
    ],
    compute(v) {
      const c = Math.max(0, n(v.correct, 65));
      const w = Math.max(0, n(v.wrong, 18));
      const score = c * Math.max(0.25, n(v.posMarks, 2)) - w * Math.max(0, n(v.negMarks, 0.66));
      const acc = c + w > 0 ? (c / (c + w)) * 100 : 0;
      return {
        primary: { label: "Net Exam Score", value: fmtNum(score, 2) },
        metrics: [{ label: "Attempt Accuracy", value: fmtPct(acc, 1) }],
      };
    },
  }),
  calcDef({
    slug: "india-fd-quarterly-tds-maturity-calc",
    hub: "india",
    title: "Indian Bank FD Quarterly Compounding & Net Maturity Calc",
    description: "Calculate Fixed Deposit maturity value with quarterly compounding (standard Indian bank rule) and effective annual yield.",
    keywords: ["indian fd calculator", "quarterly compounding fd", "fixed deposit maturity"],
    fields: [
      numField("principal", "FD Principal (₹)", 500000, { min: 1000, max: 1e9 }),
      numField("ratePct", "Annual Interest Rate (%)", 7.25, { min: 1, max: 15, step: 0.05 }),
      numField("years", "Tenure (Years)", 5, { min: 0.25, max: 20, step: 0.25 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.principal, 500000));
      const r = Math.max(0.01, n(v.ratePct, 7.25) / 100);
      const t = Math.max(0.25, n(v.years, 5));
      const mat = p * Math.pow(1 + r / 4, 4 * t);
      const effYield = (Math.pow(1 + r / 4, 4) - 1) * 100;
      return {
        primary: { label: "FD Maturity Value", value: fmtInr(mat) },
        metrics: [
          { label: "Total Interest Earned", value: fmtInr(mat - p) },
          { label: "Effective Annual Yield", value: fmtPct(effYield, 2) },
        ],
      };
    },
  }),
];
