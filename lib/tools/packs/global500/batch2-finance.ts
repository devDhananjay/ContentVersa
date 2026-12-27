import type { CalcToolDef } from "../../verse-types";
import { boolField, calcDef, fmtNum, fmtUsd, n, numField, s, selField } from "./helpers";

export const global500Batch2Finance: CalcToolDef[] = [
  // 1. Bare-Bones Survival Budget
  calcDef({
    slug: "job-loss-survival-budget",
    hub: "finance",
    title: "Bare-Bones Survival Budget & Cash Runway Trim Planner",
    description: "Compare normal monthly spending vs bare-bones essential expenses to see how many extra months of runway cuts buy.",
    keywords: ["bare bones budget calculator", "survival budget runway"],
    fields: [
      numField("cash", "Liquid Savings", 400000, { min: 0, step: 10000 }),
      numField("normalSpend", "Normal Monthly Spend", 65000, { min: 1000, step: 1000 }),
      numField("essentialSpend", "Bare-Bones Essential Spend", 38000, { min: 1000, step: 1000 }),
    ],
    compute(v) {
      const normalMos = n(v.cash) / Math.max(1, n(v.normalSpend));
      const bareMos = n(v.cash) / Math.max(1, n(v.essentialSpend));
      return {
        metrics: [
          { label: "Bare-Bones Runway", value: `${fmtNum(bareMos, 1)} mos`, highlight: true },
          { label: "Normal Spend Runway", value: `${fmtNum(normalMos, 1)} mos` },
          { label: "Extra Runway Gained", value: `+${fmtNum(Math.max(0, bareMos - normalMos), 1)} mos` },
        ],
      };
    },
  }),
  // 2. Payday Loan True APR
  calcDef({
    slug: "payday-loan-true-apr-trap",
    hub: "finance",
    title: "Payday & Short-Term Loan True Annualized APR Calculator",
    description: "Expose the true annualized APR of short-term 14-day or 30-day loans with flat fees.",
    keywords: ["payday loan apr calculator", "short term loan true apr"],
    fields: [
      numField("principal", "Borrowed Amount", 10000, { min: 100, step: 500 }),
      numField("fee", "Flat Fee / Interest Charged", 1500, { min: 0, step: 50 }),
      numField("days", "Loan Term (Days)", 14, { min: 1, max: 365 }),
    ],
    compute(v) {
      const ratePeriod = n(v.fee) / Math.max(1, n(v.principal));
      const apr = ratePeriod * (365 / Math.max(1, n(v.days))) * 100;
      return {
        metrics: [
          { label: "True Annualized APR", value: `${fmtNum(apr, 1)}%`, highlight: true },
          { label: "Total Repayment", value: fmtNum(n(v.principal) + n(v.fee), 0) },
          { label: "Period Fee %", value: `${fmtNum(ratePeriod * 100, 2)}%` },
        ],
      };
    },
  }),
  // 3. Personal Net Worth
  calcDef({
    slug: "net-worth-assets-liabilities",
    hub: "finance",
    title: "Personal Net Worth & Liquid Assets Calculator",
    description: "Sum cash, investments, property, and retirement accounts minus loans to compute net worth and debt ratio.",
    keywords: ["net worth calculator", "assets minus liabilities"],
    fields: [
      numField("cash", "Cash & Bank Balances", 250000, { min: 0, step: 10000 }),
      numField("investments", "Stocks, Mutual Funds & Retirement", 1450000, { min: 0, step: 25000 }),
      numField("property", "Real Estate / Gold / Vehicles", 3500000, { min: 0, step: 50000 }),
      numField("debts", "Total Loans & Credit Card Debt", 1800000, { min: 0, step: 25000 }),
    ],
    compute(v) {
      const assets = n(v.cash) + n(v.investments) + n(v.property);
      const net = assets - n(v.debts);
      const liquid = n(v.cash) + n(v.investments) - n(v.debts);
      const debtRatio = assets > 0 ? (n(v.debts) / assets) * 100 : 0;
      return {
        metrics: [
          { label: "Total Net Worth", value: fmtNum(net, 0), highlight: true },
          { label: "Total Assets", value: fmtNum(assets, 0) },
          { label: "Liquid Net Worth", value: fmtNum(liquid, 0) },
          { label: "Debt-to-Asset Ratio", value: `${fmtNum(debtRatio, 1)}%` },
        ],
      };
    },
  }),
  // 4. Sinking Fund Goal Planner
  calcDef({
    slug: "sinking-fund-goal-planner",
    hub: "finance",
    title: "Sinking Fund Monthly Savings Planner",
    description: "Calculate exact monthly or weekly savings needed for upcoming planned expenses like travel, car, or festival.",
    keywords: ["sinking fund calculator", "target date savings planner"],
    fields: [
      numField("target", "Target Expense Amount", 120000, { min: 100, step: 1000 }),
      numField("saved", "Already Saved", 20000, { min: 0, step: 1000 }),
      numField("months", "Months Until Expense", 10, { min: 1, max: 120 }),
    ],
    compute(v) {
      const rem = Math.max(0, n(v.target) - n(v.saved));
      const mos = Math.max(1, n(v.months));
      const perMonth = rem / mos;
      return {
        metrics: [
          { label: "Monthly Sinking Fund", value: fmtNum(perMonth, 0), highlight: true },
          { label: "Weekly Equivalent", value: fmtNum(perMonth / 4.33, 0) },
          { label: "Remaining to Save", value: fmtNum(rem, 0) },
        ],
      };
    },
  }),
  // 5. Stock Average Buy Price
  calcDef({
    slug: "stock-average-price-calculator",
    hub: "finance",
    title: "Stock Average Buy Price & Break-Even Calculator",
    description: "Calculate new weighted average share price after buying additional shares at a lower or higher price.",
    keywords: ["stock average calculator", "share averaging down"],
    fields: [
      numField("qty1", "Existing Shares Held", 100, { min: 1 }),
      numField("price1", "Existing Avg Buy Price", 450, { min: 0.01, step: 1 }),
      numField("qty2", "New Shares Buying", 100, { min: 0 }),
      numField("price2", "New Buy Price", 320, { min: 0.01, step: 1 }),
    ],
    compute(v) {
      const totalQty = n(v.qty1) + n(v.qty2);
      const totalCost = n(v.qty1) * n(v.price1) + n(v.qty2) * n(v.price2);
      const avg = totalCost / Math.max(1, totalQty);
      return {
        metrics: [
          { label: "New Average Price", value: fmtNum(avg, 2), highlight: true },
          { label: "Total Shares", value: fmtNum(totalQty, 0) },
          { label: "Total Capital Invested", value: fmtNum(totalCost, 2) },
        ],
      };
    },
  }),
  // 6. Dividend Yield & DRIP Estimator
  calcDef({
    slug: "dividend-yield-drip-estimator",
    hub: "finance",
    title: "Dividend Yield, Annual Income & DRIP Growth Estimator",
    description: "Calculate annual dividend cashflow, yield on cost, and compounded shares with dividend reinvestment.",
    keywords: ["dividend yield calculator", "drip compounding"],
    fields: [
      numField("portfolio", "Portfolio Value", 500000, { min: 1000, step: 10000 }),
      numField("yieldPct", "Dividend Yield (% p.a.)", 3.2, { min: 0, max: 20, step: 0.2 }),
      numField("growthPct", "Annual Price + Div Growth (%)", 7, { min: 0, max: 25, step: 0.5 }),
      numField("years", "Holding Period (Years)", 10, { min: 1, max: 40 }),
    ],
    compute(v) {
      const annualDiv = n(v.portfolio) * (n(v.yieldPct) / 100);
      const totalRate = (n(v.yieldPct) + n(v.growthPct)) / 100;
      const futureVal = n(v.portfolio) * Math.pow(1 + totalRate, n(v.years));
      const futureDiv = futureVal * (n(v.yieldPct) / 100);
      return {
        metrics: [
          { label: "Year-1 Annual Dividend", value: fmtNum(annualDiv, 0), highlight: true },
          { label: "Monthly Avg Cashflow", value: fmtNum(annualDiv / 12, 0) },
          { label: `Projected Value (${n(v.years)}y)`, value: fmtNum(futureVal, 0) },
          { label: `Projected Annual Div (${n(v.years)}y)`, value: fmtNum(futureDiv, 0) },
        ],
      };
    },
  }),
  // 7. Lease vs Buy Car Comparison
  calcDef({
    slug: "lease-vs-buy-car-comparison",
    hub: "finance",
    title: "Lease vs Buy Car Total Cost Comparison",
    description: "Compare net out-of-pocket cost of leasing vs financing a car after down payment, resale value, and interest.",
    keywords: ["lease vs buy car calculator", "auto lease comparison"],
    fields: [
      numField("carPrice", "Car On-Road Price", 1200000, { min: 50000, step: 25000 }),
      numField("leaseMonthly", "Monthly Lease Payment", 24000, { min: 1000, step: 500 }),
      numField("loanMonthly", "Monthly Loan EMI", 28500, { min: 1000, step: 500 }),
      numField("months", "Comparison Period (Months)", 36, { min: 12, max: 84, step: 12 }),
      numField("resalePct", "Resale Value After Period (%)", 55, { min: 10, max: 85, step: 5 }),
    ],
    compute(v) {
      const leaseCost = n(v.leaseMonthly) * n(v.months);
      const buyOutflow = n(v.loanMonthly) * n(v.months);
      const equity = n(v.carPrice) * (n(v.resalePct) / 100);
      const netBuyCost = buyOutflow - equity;
      return {
        metrics: [
          { label: "Net Lease Cost", value: fmtNum(leaseCost, 0), highlight: true },
          { label: "Net Buy Cost (After Resale)", value: fmtNum(netBuyCost, 0) },
          { label: "Cheaper Option", value: netBuyCost < leaseCost ? `Buying saves ${fmtNum(leaseCost - netBuyCost, 0)}` : `Leasing saves ${fmtNum(netBuyCost - leaseCost, 0)}` },
        ],
      };
    },
  }),
  // 8. Bond YTM Estimator
  calcDef({
    slug: "bond-yield-to-maturity-ytm",
    hub: "finance",
    title: "Bond Yield to Maturity (YTM) & Current Yield Estimator",
    description: "Estimate approximate Yield to Maturity (YTM) and current yield for coupon bonds trading at discount or premium.",
    keywords: ["bond ytm calculator", "yield to maturity estimator"],
    fields: [
      numField("face", "Face / Par Value", 1000, { min: 100, step: 100 }),
      numField("price", "Current Market Price", 940, { min: 10, step: 10 }),
      numField("couponPct", "Annual Coupon Rate (%)", 7.5, { min: 0, max: 25, step: 0.25 }),
      numField("years", "Years to Maturity", 5, { min: 1, max: 40 }),
    ],
    compute(v) {
      const c = n(v.face) * (n(v.couponPct) / 100);
      const ytm = ((c + (n(v.face) - n(v.price)) / Math.max(1, n(v.years))) / ((n(v.face) + n(v.price)) / 2)) * 100;
      const curYield = (c / Math.max(1, n(v.price))) * 100;
      return {
        metrics: [
          { label: "Approx. YTM (% p.a.)", value: `${fmtNum(ytm, 2)}%`, highlight: true },
          { label: "Current Yield", value: `${fmtNum(curYield, 2)}%` },
          { label: "Annual Coupon Cash", value: fmtNum(c, 2) },
        ],
      };
    },
  }),
  // 9. Sequence of Returns Buffer
  calcDef({
    slug: "sequence-of-returns-buffer",
    hub: "finance",
    title: "Retirement Sequence-of-Returns Crash Buffer Calculator",
    description: "See how a 20%–40% market drop in Year 1 of retirement impacts portfolio longevity vs holding a cash bucket.",
    keywords: ["sequence of returns risk calculator", "retirement cash bucket"],
    fields: [
      numField("corpus", "Starting Retirement Corpus", 10000000, { min: 100000, step: 100000 }),
      numField("annualDraw", "Annual Withdrawal", 450000, { min: 10000, step: 10000 }),
      numField("yr1DropPct", "Year-1 Market Crash (%)", 30, { min: 0, max: 60, step: 5 }),
      numField("returnPct", "Avg Recovery Return (%)", 9, { min: 2, max: 15, step: 0.5 }),
    ],
    compute(v) {
      const postCrash = n(v.corpus) * (1 - n(v.yr1DropPct) / 100) - n(v.annualDraw);
      const safeDrawAfterCrash = postCrash * 0.04;
      return {
        metrics: [
          { label: "Corpus After Year-1 Crash", value: fmtNum(Math.max(0, postCrash), 0), highlight: true },
          { label: "2-Year Cash Bucket Needed", value: fmtNum(n(v.annualDraw) * 2, 0) },
          { label: "Adjusted 4% Safe Draw", value: fmtNum(Math.max(0, safeDrawAfterCrash), 0) },
        ],
      };
    },
  }),
  // 10. Credit Utilization Score Impact
  calcDef({
    slug: "credit-utilization-score-impact",
    hub: "finance",
    title: "Credit Card Utilization Ratio & Paydown Target Calculator",
    description: "Check current credit utilization percentage across cards and exact payment needed to stay under 30% or 10%.",
    keywords: ["credit utilization calculator", "30 percent credit limit"],
    fields: [
      numField("balance", "Total Current Card Balance", 48000, { min: 0, step: 1000 }),
      numField("limit", "Total Credit Limit", 100000, { min: 1000, step: 5000 }),
    ],
    compute(v) {
      const limit = Math.max(1, n(v.limit));
      const util = (n(v.balance) / limit) * 100;
      const pay30 = Math.max(0, n(v.balance) - limit * 0.3);
      const pay10 = Math.max(0, n(v.balance) - limit * 0.1);
      return {
        metrics: [
          { label: "Current Utilization", value: `${fmtNum(util, 1)}%`, highlight: true },
          { label: "Pay to Reach 30%", value: fmtNum(pay30, 0) },
          { label: "Pay to Reach Ideal 10%", value: fmtNum(pay10, 0) },
        ],
      };
    },
  }),
  // 11. Balance Transfer Fee Savings
  calcDef({
    slug: "balance-transfer-fee-savings",
    hub: "finance",
    title: "Credit Card Balance Transfer Savings Calculator",
    description: "Evaluate whether a 0% promo APR balance transfer saves money after accounting for the 3–5% transfer fee.",
    keywords: ["balance transfer calculator", "0 apr transfer savings"],
    fields: [
      numField("debt", "Card Balance to Transfer", 100000, { min: 1000, step: 5000 }),
      numField("curApr", "Current Card APR (%)", 36, { min: 5, max: 50 }),
      numField("transferFeePct", "Balance Transfer Fee (%)", 3, { min: 0, max: 10, step: 0.5 }),
      numField("promoMonths", "0% Promo Period (Months)", 12, { min: 3, max: 24 }),
    ],
    compute(v) {
      const fee = n(v.debt) * (n(v.transferFeePct) / 100);
      const curInterest = n(v.debt) * (n(v.curApr) / 100) * (n(v.promoMonths) / 12) * 0.55;
      const netSavings = curInterest - fee;
      return {
        metrics: [
          { label: "Est. Net Savings", value: fmtNum(netSavings, 0), highlight: true },
          { label: "Upfront Transfer Fee", value: fmtNum(fee, 0) },
          { label: "Monthly Payment to Clear in Promo", value: fmtNum((n(v.debt) + fee) / Math.max(1, n(v.promoMonths)), 0) },
        ],
      };
    },
  }),
  // 12. Savings Rate to FIRE Years
  calcDef({
    slug: "savings-rate-fire-years",
    hub: "finance",
    title: "Savings Rate to Financial Independence Years Calculator",
    description: "See how your monthly savings rate (% of take-home pay) directly determines years to financial independence.",
    keywords: ["savings rate fire calculator", "years to retire by savings rate"],
    fields: [
      numField("income", "Monthly Take-Home Income", 100000, { min: 1000, step: 5000 }),
      numField("saved", "Monthly Amount Saved/Invested", 35000, { min: 0, step: 2500 }),
      numField("realReturn", "Real Return Above Inflation (%)", 5, { min: 1, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const sr = Math.min(0.95, Math.max(0.01, n(v.saved) / Math.max(1, n(v.income))));
      const annualSpend = (n(v.income) - n(v.saved)) * 12;
      const target = annualSpend * 25;
      const r = n(v.realReturn, 5) / 100;
      const annualSave = n(v.saved) * 12;
      const years = annualSave > 0 ? Math.log((target * r) / annualSave + 1) / Math.log(1 + r) : 99;
      return {
        metrics: [
          { label: "Years to FIRE (25× Spend)", value: `${fmtNum(years, 1)} yrs`, highlight: true },
          { label: "Your Savings Rate", value: `${fmtNum(sr * 100, 1)}%` },
          { label: "Target FIRE Corpus", value: fmtNum(target, 0) },
        ],
      };
    },
  }),
  // 13. FD / CD Laddering Planner
  calcDef({
    slug: "cd-fd-laddering-planner",
    hub: "finance",
    title: "Fixed Deposit / CD Laddering Maturity Planner",
    description: "Split a lumpsum into staggered 1–5 year deposit rungs to balance liquidity and higher long-term interest.",
    keywords: ["fd ladder calculator", "cd laddering planner"],
    fields: [
      numField("total", "Total Deposit Amount", 500000, { min: 10000, step: 10000 }),
      numField("rungs", "Number of Annual Rungs (2–5)", 5, { min: 2, max: 5 }),
      numField("avgRate", "Average Annual Interest (%)", 7.25, { min: 1, max: 15, step: 0.25 }),
    ],
    compute(v) {
      const rungs = Math.min(5, Math.max(2, Math.round(n(v.rungs, 5))));
      const perRung = n(v.total) / rungs;
      const rows: Array<Array<string | number>> = [];
      for (let y = 1; y <= rungs; y++) {
        const mat = perRung * Math.pow(1 + n(v.avgRate) / 100, y);
        rows.push([`Rung ${y} (${y} yr)`, fmtNum(perRung, 0), fmtNum(mat, 0)]);
      }
      return {
        metrics: [
          { label: "Amount Per Rung", value: fmtNum(perRung, 0), highlight: true },
          { label: "Annual Liquidity Unlocked", value: `${fmtNum(perRung, 0)} / yr` },
        ],
        schedule: { headers: ["Rung", "Principal", "Maturity Value"], rows },
      };
    },
  }),
  // 14. Forex Position Size Calculator
  calcDef({
    slug: "forex-pip-position-size",
    hub: "finance",
    title: "Forex Position Size & Risk-Per-Trade Calculator",
    description: "Calculate safe lot size and units from account balance, risk percentage, and stop-loss pips.",
    keywords: ["forex position size calculator", "lot size risk calculator"],
    fields: [
      numField("balance", "Account Balance ($)", 10000, { min: 100, step: 500 }),
      numField("riskPct", "Risk Per Trade (%)", 1, { min: 0.1, max: 10, step: 0.25 }),
      numField("stopPips", "Stop Loss (Pips)", 25, { min: 1, max: 500 }),
      numField("pipValStd", "Pip Value / Standard Lot ($)", 10, { min: 1, max: 20 }),
    ],
    compute(v) {
      const riskUsd = n(v.balance) * (n(v.riskPct) / 100);
      const stdLots = riskUsd / (Math.max(1, n(v.stopPips)) * Math.max(0.1, n(v.pipValStd, 10)));
      return {
        metrics: [
          { label: "Position Size (Std Lots)", value: fmtNum(stdLots, 2), highlight: true },
          { label: "Units", value: fmtNum(stdLots * 100000, 0) },
          { label: "Max Dollar Risk", value: fmtUsd(riskUsd) },
        ],
      };
    },
  }),
  // 15. DCA Average Entry Calculator
  calcDef({
    slug: "crypto-dca-portfolio-tracker",
    hub: "finance",
    title: "Dollar-Cost Averaging (DCA) Average Entry & Target Calculator",
    description: "Compute average cost basis across periodic investments and required exit price for target ROI.",
    keywords: ["dca calculator", "dollar cost averaging basis"],
    fields: [
      numField("amt1", "Buy 1 Amount ($)", 500, { min: 1 }),
      numField("px1", "Buy 1 Asset Price ($)", 100, { min: 0.01 }),
      numField("amt2", "Buy 2 Amount ($)", 500, { min: 0 }),
      numField("px2", "Buy 2 Asset Price ($)", 75, { min: 0.01 }),
      numField("targetGainPct", "Target Profit (%)", 30, { min: 1, max: 500 }),
    ],
    compute(v) {
      const units = n(v.amt1) / Math.max(0.0001, n(v.px1)) + n(v.amt2) / Math.max(0.0001, n(v.px2));
      const totalCost = n(v.amt1) + n(v.amt2);
      const avgEntry = totalCost / Math.max(0.0001, units);
      const targetExit = avgEntry * (1 + n(v.targetGainPct) / 100);
      return {
        metrics: [
          { label: "Average Entry Price", value: fmtUsd(avgEntry), highlight: true },
          { label: "Total Units Accumulated", value: fmtNum(units, 4) },
          { label: "Target Exit Price", value: fmtUsd(targetExit) },
        ],
      };
    },
  }),
  // 16. APR vs APY Converter
  calcDef({
    slug: "apr-vs-apy-effective-rate",
    hub: "finance",
    title: "APR to APY Effective Annual Yield Converter",
    description: "Convert nominal APR to effective APY across daily, monthly, quarterly, and continuous compounding.",
    keywords: ["apr to apy calculator", "effective annual rate"],
    fields: [
      numField("apr", "Nominal APR (%)", 6.5, { min: 0, max: 100, step: 0.25 }),
      selField("freq", "Compounding Frequency", "12", [
        { label: "Monthly (12)", value: "12" },
        { label: "Quarterly (4)", value: "4" },
        { label: "Daily (365)", value: "365" },
        { label: "Semi-Annual (2)", value: "2" },
      ]),
    ],
    compute(v) {
      const r = n(v.apr) / 100;
      const m = Number(v.freq ?? 12);
      const apy = (Math.pow(1 + r / m, m) - 1) * 100;
      return {
        metrics: [
          { label: "Effective APY", value: `${fmtNum(apy, 3)}%`, highlight: true },
          { label: "Compounding Gain", value: `+${fmtNum(apy - n(v.apr), 3)}%` },
        ],
      };
    },
  }),
  // 17. Bi-Weekly Mortgage Payoff Savings
  calcDef({
    slug: "biweekly-mortgage-payoff-savings",
    hub: "finance",
    title: "Bi-Weekly vs Monthly Loan Payment Savings Calculator",
    description: "See how making bi-weekly half-payments (13 full payments/year) cuts loan tenure and total interest.",
    keywords: ["biweekly mortgage calculator", "accelerated loan payoff"],
    fields: [
      numField("principal", "Loan Amount", 3000000, { min: 10000, step: 50000 }),
      numField("rate", "Annual Interest (%)", 8.5, { min: 1, max: 25, step: 0.25 }),
      numField("years", "Original Tenure (Years)", 20, { min: 1, max: 40 }),
    ],
    compute(v) {
      const p = n(v.principal);
      const r = n(v.rate) / 1200;
      const months = n(v.years) * 12;
      const emi = (p * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
      const stdInterest = emi * months - p;
      // Approximate 13 payments/year by adding emi/12 each month
      let bal = p;
      let m = 0;
      let accInt = 0;
      const extra = emi / 12;
      while (bal > 0 && m < months + 12) {
        const interest = bal * r;
        accInt += interest;
        bal = bal + interest - (emi + extra);
        m++;
      }
      return {
        metrics: [
          { label: "Years Saved", value: `${fmtNum((months - m) / 12, 1)} yrs`, highlight: true },
          { label: "Interest Saved", value: fmtNum(Math.max(0, stdInterest - accInt), 0) },
          { label: "New Payoff Time", value: `${fmtNum(m / 12, 1)} yrs` },
        ],
      };
    },
  }),
  // 18. Student Loan Repayment Planner
  calcDef({
    slug: "student-loan-repayment-planner",
    hub: "finance",
    title: "Student Loan Standard vs Accelerated Payoff Planner",
    description: "Compare standard 10-year student loan repayment against extra monthly principal payments.",
    keywords: ["student loan payoff calculator", "education loan extra payment"],
    fields: [
      numField("balance", "Loan Balance", 800000, { min: 1000, step: 10000 }),
      numField("rate", "Interest Rate (% p.a.)", 9.5, { min: 1, max: 20, step: 0.25 }),
      numField("monthlyPay", "Planned Monthly Payment", 15000, { min: 500, step: 500 }),
    ],
    compute(v) {
      let bal = n(v.balance);
      const r = n(v.rate) / 1200;
      const pay = n(v.monthlyPay);
      if (pay <= bal * r) {
        return { metrics: [], error: "Monthly payment must exceed first month's interest to pay down principal." };
      }
      let mos = 0;
      let totalInt = 0;
      while (bal > 0 && mos < 600) {
        const intr = bal * r;
        totalInt += intr;
        bal = bal + intr - pay;
        mos++;
      }
      return {
        metrics: [
          { label: "Debt-Free In", value: `${Math.floor(mos / 12)}y ${mos % 12}m`, highlight: true },
          { label: "Total Interest Paid", value: fmtNum(totalInt, 0) },
          { label: "Total Repaid", value: fmtNum(n(v.balance) + totalInt, 0) },
        ],
      };
    },
  }),
  // 19. Side Hustle Net Tax Reserve
  calcDef({
    slug: "side-hustle-net-tax-reserve",
    hub: "finance",
    title: "Side Hustle Net Profit & Quarterly Tax Reserve Estimator",
    description: "Calculate true take-home from side-gig revenue after expenses, platform fees, and self-employment tax set-aside.",
    keywords: ["side hustle tax calculator", "gig income net profit"],
    fields: [
      numField("gross", "Monthly Gross Side-Hustle Revenue", 50000, { min: 0, step: 1000 }),
      numField("platformFeePct", "Platform / Payment Fee (%)", 5, { min: 0, max: 40, step: 1 }),
      numField("expenses", "Software / Gear / Ad Expenses", 6000, { min: 0, step: 500 }),
      numField("taxReservePct", "Tax Set-Aside Rate (%)", 20, { min: 0, max: 45, step: 2 }),
    ],
    compute(v) {
      const netBeforeTax = Math.max(0, n(v.gross) * (1 - n(v.platformFeePct) / 100) - n(v.expenses));
      const taxReserve = netBeforeTax * (n(v.taxReservePct) / 100);
      const takeHome = netBeforeTax - taxReserve;
      return {
        metrics: [
          { label: "Safe Monthly Take-Home", value: fmtNum(takeHome, 0), highlight: true },
          { label: "Monthly Tax Set-Aside", value: fmtNum(taxReserve, 0) },
          { label: "Quarterly Tax Reserve", value: fmtNum(taxReserve * 3, 0) },
        ],
      };
    },
  }),
  // 20. Cost of Delaying Investing
  calcDef({
    slug: "cost-of-waiting-investment-delay",
    hub: "finance",
    title: "Cost of Delaying Investing Calculator",
    description: "Quantify the exact wealth lost by delaying a monthly SIP/investment by 1, 3, 5, or 10 years.",
    keywords: ["cost of delay calculator", "waiting to invest cost"],
    fields: [
      numField("monthlySip", "Monthly Investment", 15000, { min: 500, step: 1000 }),
      numField("rate", "Expected Return (% p.a.)", 12, { min: 1, max: 25, step: 0.5 }),
      numField("totalYears", "Total Horizon (Years)", 20, { min: 5, max: 40 }),
      numField("delayYears", "Delay Start By (Years)", 5, { min: 1, max: 20 }),
    ],
    compute(v) {
      const sip = n(v.monthlySip);
      const r = n(v.rate) / 1200;
      const fv = (yrs: number) => {
        const m = Math.max(1, yrs * 12);
        return sip * ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
      };
      const nowFv = fv(n(v.totalYears));
      const delayedFv = fv(Math.max(1, n(v.totalYears) - n(v.delayYears)));
      return {
        metrics: [
          { label: "Cost of Delaying", value: fmtNum(nowFv - delayedFv, 0), highlight: true },
          { label: "Start Today Corpus", value: fmtNum(nowFv, 0) },
          { label: "Delayed Start Corpus", value: fmtNum(delayedFv, 0) },
        ],
      };
    },
  }),
  // 21. Latte Factor Daily Spend Opportunity Cost
  calcDef({
    slug: "latte-factor-daily-spend-wealth",
    hub: "finance",
    title: "Daily Small Spend Opportunity Cost (Latte Factor) Calculator",
    description: "See what redirecting a daily coffee, snack, or impulse spend into an index fund grows to over 5–30 years.",
    keywords: ["latte factor calculator", "daily spend opportunity cost"],
    fields: [
      numField("dailySpend", "Daily Discretionary Spend", 200, { min: 10, step: 25 }),
      numField("years", "Years Redirected", 15, { min: 1, max: 40 }),
      numField("rate", "Expected Annual Return (%)", 11, { min: 1, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const monthly = n(v.dailySpend) * 30;
      const r = n(v.rate) / 1200;
      const m = n(v.years) * 12;
      const fv = monthly * ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
      return {
        metrics: [
          { label: `Future Value in ${n(v.years)} Yrs`, value: fmtNum(fv, 0), highlight: true },
          { label: "Monthly Redirected", value: fmtNum(monthly, 0) },
          { label: "Principal Saved", value: fmtNum(monthly * m, 0) },
        ],
      };
    },
  }),
  // 22. 50/30/20 Budget Rule Allocator
  calcDef({
    slug: "50-30-20-budget-rule-allocator",
    hub: "finance",
    title: "50/30/20 Budget Rule & Custom Income Allocator",
    description: "Split monthly after-tax income into Needs, Wants, and Savings/Debt targets with customizable ratios.",
    keywords: ["50 30 20 budget calculator", "income allocation planner"],
    fields: [
      numField("income", "Monthly After-Tax Income", 80000, { min: 1000, step: 2500 }),
      numField("needsPct", "Needs (%)", 50, { min: 0, max: 100 }),
      numField("wantsPct", "Wants (%)", 30, { min: 0, max: 100 }),
      numField("savePct", "Savings & Investing (%)", 20, { min: 0, max: 100 }),
    ],
    compute(v) {
      const inc = n(v.income);
      const sumPct = n(v.needsPct) + n(v.wantsPct) + n(v.savePct);
      if (Math.abs(sumPct - 100) > 0.5) {
        return { metrics: [], error: `Percentages currently sum to ${sumPct}%. Adjust them to total 100%.` };
      }
      return {
        metrics: [
          { label: "Needs Budget", value: fmtNum(inc * (n(v.needsPct) / 100), 0), highlight: true },
          { label: "Wants Budget", value: fmtNum(inc * (n(v.wantsPct) / 100), 0) },
          { label: "Monthly Savings/Invest", value: fmtNum(inc * (n(v.savePct) / 100), 0) },
          { label: "Annual Savings Built", value: fmtNum(inc * (n(v.savePct) / 100) * 12, 0) },
        ],
      };
    },
  }),
  // 23. Hourly Wage to Annual Salary
  calcDef({
    slug: "hourly-pay-vs-salary-equivalent",
    hub: "finance",
    title: "Hourly Wage to Annual Salary & PTO Adjusted Converter",
    description: "Convert hourly rates to annual/monthly salary accounting for unpaid holidays, PTO, and weekly hours.",
    keywords: ["hourly to annual salary calculator", "wage to salary converter"],
    fields: [
      numField("hourly", "Hourly Rate", 45, { min: 1, step: 1 }),
      numField("hoursWeek", "Hours / Week", 40, { min: 1, max: 80 }),
      numField("unpaidWeeks", "Unpaid Vacation / Holidays (Weeks/Yr)", 3, { min: 0, max: 20 }),
    ],
    compute(v) {
      const workWeeks = Math.max(1, 52 - n(v.unpaidWeeks));
      const annual = n(v.hourly) * n(v.hoursWeek) * workWeeks;
      return {
        metrics: [
          { label: "Annual Gross Equivalent", value: fmtNum(annual, 0), highlight: true },
          { label: "Monthly Equivalent", value: fmtNum(annual / 12, 0) },
          { label: "Billable Hours / Year", value: fmtNum(n(v.hoursWeek) * workWeeks, 0) },
        ],
      };
    },
  }),
  // 24. Rental Property Cap Rate & Cash-on-Cash
  calcDef({
    slug: "real-estate-cap-rate-cashflow",
    hub: "finance",
    title: "Rental Property Cap Rate, Cash-on-Cash & Yield Calculator",
    description: "Evaluate rental property NOI, cap rate, gross rental yield, and cash-on-cash return after expenses.",
    keywords: ["rental cap rate calculator", "cash on cash return"],
    fields: [
      numField("price", "Property Purchase Price", 6000000, { min: 100000, step: 100000 }),
      numField("monthlyRent", "Monthly Gross Rent", 24000, { min: 500, step: 1000 }),
      numField("annualExp", "Annual Tax, Insurance & Maint", 48000, { min: 0, step: 5000 }),
      numField("cashInvested", "Total Cash Invested (Down + Closing)", 1500000, { min: 50000, step: 50000 }),
    ],
    compute(v) {
      const grossAnnual = n(v.monthlyRent) * 12;
      const noi = grossAnnual - n(v.annualExp);
      const capRate = (noi / Math.max(1, n(v.price))) * 100;
      const grossYield = (grossAnnual / Math.max(1, n(v.price))) * 100;
      const coc = (noi / Math.max(1, n(v.cashInvested))) * 100;
      return {
        metrics: [
          { label: "Net Cap Rate", value: `${fmtNum(capRate, 2)}%`, highlight: true },
          { label: "Net Operating Income (NOI)", value: fmtNum(noi, 0) },
          { label: "Gross Rental Yield", value: `${fmtNum(grossYield, 2)}%` },
          { label: "Unlevered Cash Yield", value: `${fmtNum(coc, 2)}%` },
        ],
      };
    },
  }),
  // 25. Mortgage Refinance Break-Even
  calcDef({
    slug: "mortgage-points-breakeven",
    hub: "finance",
    title: "Mortgage Discount Points & Refinance Break-Even Calculator",
    description: "Calculate months required for lower EMI/interest rate to recover upfront loan processing or discount points.",
    keywords: ["refinance break even calculator", "mortgage points payback"],
    fields: [
      numField("upfrontCost", "Closing / Refinance / Points Cost", 45000, { min: 0, step: 1000 }),
      numField("monthlySavings", "Monthly EMI Reduction", 2200, { min: 1, step: 100 }),
    ],
    compute(v) {
      const mos = n(v.upfrontCost) / Math.max(1, n(v.monthlySavings));
      return {
        metrics: [
          { label: "Break-Even Time", value: `${fmtNum(mos, 1)} months`, highlight: true },
          { label: "Break-Even Years", value: `${fmtNum(mos / 12, 2)} years` },
          { label: "5-Year Net Gain", value: fmtNum(n(v.monthlySavings) * 60 - n(v.upfrontCost), 0) },
        ],
      };
    },
  }),
  // 26. International Card Forex Markup
  calcDef({
    slug: "currency-markup-card-fee",
    hub: "finance",
    title: "International Card Forex Markup vs Zero-Fee Card Calculator",
    description: "Calculate hidden 2%–3.5% bank forex markup + GST on overseas card spend vs zero-forex travel cards.",
    keywords: ["forex markup calculator", "credit card foreign transaction fee"],
    fields: [
      numField("spendInr", "Overseas Spend (Base INR Equivalent)", 150000, { min: 100, step: 5000 }),
      numField("markupPct", "Bank Forex Markup (%)", 3.5, { min: 0, max: 6, step: 0.25 }),
      numField("gstOnFeePct", "GST on Forex Fee (%)", 18, { min: 0, max: 28 }),
    ],
    compute(v) {
      const fee = n(v.spendInr) * (n(v.markupPct) / 100);
      const gst = fee * (n(v.gstOnFeePct) / 100);
      const totalExtra = fee + gst;
      return {
        metrics: [
          { label: "Extra Forex Fee + Tax", value: fmtNum(totalExtra, 0), highlight: true },
          { label: "Effective Markup %", value: `${fmtNum((totalExtra / Math.max(1, n(v.spendInr))) * 100, 2)}%` },
          { label: "Total Billed on Card", value: fmtNum(n(v.spendInr) + totalExtra, 0) },
        ],
      };
    },
  }),
  // 27. Child Education Inflation Corpus
  calcDef({
    slug: "child-education-inflation-corpus",
    hub: "finance",
    title: "Child Higher Education Inflation & Monthly SIP Planner",
    description: "Project future college tuition at 8%–10% education inflation and compute monthly savings needed starting today.",
    keywords: ["child education corpus calculator", "college savings inflation"],
    fields: [
      numField("todayCost", "Degree Cost Today", 1500000, { min: 50000, step: 50000 }),
      numField("yearsLeft", "Years Until College", 12, { min: 1, max: 25 }),
      numField("eduInflation", "Education Inflation (% p.a.)", 9, { min: 2, max: 18, step: 0.5 }),
      numField("returnPct", "Investment Return (% p.a.)", 12, { min: 4, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const futureCost = n(v.todayCost) * Math.pow(1 + n(v.eduInflation) / 100, n(v.yearsLeft));
      const r = n(v.returnPct) / 1200;
      const m = n(v.yearsLeft) * 12;
      const sip = futureCost / (((Math.pow(1 + r, m) - 1) / r) * (1 + r));
      return {
        metrics: [
          { label: "Required Monthly SIP", value: fmtNum(sip, 0), highlight: true },
          { label: "Inflated Future Cost", value: fmtNum(futureCost, 0) },
          { label: "Total SIP Invested", value: fmtNum(sip * m, 0) },
        ],
      };
    },
  }),
  // 28. Paycheck Raise Impact
  calcDef({
    slug: "paycheck-raise-impact-calculator",
    hub: "finance",
    title: "Raise & Promotion Take-Home Impact Calculator",
    description: "Calculate actual monthly and annual cash increase after marginal tax bracket and retirement deductions.",
    keywords: ["pay raise impact calculator", "post tax salary raise"],
    fields: [
      numField("oldSalary", "Current Annual Gross", 1200000, { min: 50000, step: 25000 }),
      numField("raisePct", "Raise Percentage (%)", 15, { min: 1, max: 200, step: 1 }),
      numField("marginalTaxPct", "Marginal Tax + Cess (%)", 31.2, { min: 0, max: 50, step: 1 }),
    ],
    compute(v) {
      const grossBump = n(v.oldSalary) * (n(v.raisePct) / 100);
      const netBump = grossBump * (1 - n(v.marginalTaxPct) / 100);
      return {
        metrics: [
          { label: "Net Monthly Paycheck Bump", value: fmtNum(netBump / 12, 0), highlight: true },
          { label: "Annual Gross Increase", value: fmtNum(grossBump, 0) },
          { label: "Annual Net Increase", value: fmtNum(netBump, 0) },
        ],
      };
    },
  }),
  // 29. Portfolio Rebalance Calculator
  calcDef({
    slug: "portfolio-rebalance-calculator",
    hub: "finance",
    title: "Portfolio Asset Allocation & Rebalance Trade Calculator",
    description: "Compute exact buy/sell amounts across Equity, Debt, and Gold to restore target portfolio weights.",
    keywords: ["portfolio rebalance calculator", "asset allocation drift"],
    fields: [
      numField("eqNow", "Current Equity Value", 720000, { min: 0, step: 10000 }),
      numField("debtNow", "Current Debt/FD Value", 200000, { min: 0, step: 10000 }),
      numField("goldNow", "Current Gold Value", 80000, { min: 0, step: 10000 }),
      numField("eqTarget", "Target Equity (%)", 60, { min: 0, max: 100 }),
      numField("debtTarget", "Target Debt (%)", 30, { min: 0, max: 100 }),
      numField("goldTarget", "Target Gold (%)", 10, { min: 0, max: 100 }),
    ],
    compute(v) {
      const total = n(v.eqNow) + n(v.debtNow) + n(v.goldNow);
      const sumT = n(v.eqTarget) + n(v.debtTarget) + n(v.goldTarget);
      if (Math.abs(sumT - 100) > 0.5) {
        return { metrics: [], error: `Target weights sum to ${sumT}%. Adjust to 100%.` };
      }
      const eqDiff = total * (n(v.eqTarget) / 100) - n(v.eqNow);
      const debtDiff = total * (n(v.debtTarget) / 100) - n(v.debtNow);
      const goldDiff = total * (n(v.goldTarget) / 100) - n(v.goldNow);
      const act = (x: number) => `${x >= 0 ? "Buy +" : "Sell "}${fmtNum(Math.abs(x), 0)}`;
      return {
        metrics: [
          { label: "Equity Action", value: act(eqDiff), highlight: true },
          { label: "Debt Action", value: act(debtDiff) },
          { label: "Gold Action", value: act(goldDiff) },
        ],
      };
    },
  }),
  // 30. Cash vs No-Cost EMI
  calcDef({
    slug: "sinking-vs-emi-cash-purchase",
    hub: "finance",
    title: "Save-and-Buy Cash vs No-Cost EMI True Cost Analyzer",
    description: "Compare paying upfront vs 'no-cost' EMI including processing fee, GST on interest, and lost instant discount.",
    keywords: ["no cost emi true cost", "cash vs emi comparison"],
    fields: [
      numField("price", "Product Price", 60000, { min: 1000, step: 1000 }),
      numField("cashDiscount", "Instant Cash / Full-Swipe Discount", 3000, { min: 0, step: 500 }),
      numField("procFee", "EMI Processing Fee + GST", 499, { min: 0, step: 50 }),
      numField("emiInterestGst", "18% GST on Embedded EMI Interest", 720, { min: 0, step: 50 }),
    ],
    compute(v) {
      const cashNet = n(v.price) - n(v.cashDiscount);
      const emiNet = n(v.price) + n(v.procFee) + n(v.emiInterestGst);
      const diff = emiNet - cashNet;
      return {
        metrics: [
          { label: "True Cost of 'No-Cost' EMI", value: fmtNum(emiNet, 0), highlight: true },
          { label: "Upfront Cash Net Price", value: fmtNum(cashNet, 0) },
          { label: "Extra Paid via EMI", value: fmtNum(diff, 0) },
        ],
      };
    },
  }),
  // Finance-hub Shopping & Family items (5)
  calcDef({
    slug: "credit-card-reward-points-value",
    hub: "finance",
    title: "Credit Card Reward Points & Cashback Rate Calculator",
    description: "Convert credit card points into real rupee/dollar value and calculate effective reward return rate (%).",
    keywords: ["reward points value calculator", "credit card cashback rate"],
    fields: [
      numField("spend", "Total Card Spend", 50000, { min: 100, step: 1000 }),
      numField("points", "Reward Points Earned", 2500, { min: 0, step: 100 }),
      numField("pointValue", "Value Per Point (e.g. 0.25 or 0.50)", 0.5, { min: 0.01, step: 0.05 }),
    ],
    compute(v) {
      const cashVal = n(v.points) * n(v.pointValue);
      const ratePct = (cashVal / Math.max(1, n(v.spend))) * 100;
      return {
        metrics: [
          { label: "Effective Reward Rate", value: `${fmtNum(ratePct, 2)}%`, highlight: true },
          { label: "Total Cash Value", value: fmtNum(cashVal, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "sales-tax-vat-reverse-checkout",
    hub: "finance",
    title: "Pre-Tax Price & Sales Tax / VAT Checkout Calculator",
    description: "Add or extract state sales tax / VAT from retail prices for US, UK, EU, Canada, and Australia.",
    keywords: ["sales tax checkout calculator", "reverse vat calculator"],
    fields: [
      numField("amount", "Price Amount", 120, { min: 0.01, step: 5 }),
      numField("taxPct", "Sales Tax / VAT Rate (%)", 20, { min: 0, max: 35, step: 0.5 }),
      selField("mode", "Calculation Mode", "add", [
        { label: "Add Tax to Pre-Tax Price", value: "add" },
        { label: "Extract Tax from Tax-Inclusive Price", value: "extract" },
      ]),
    ],
    compute(v) {
      const amt = n(v.amount);
      const rate = n(v.taxPct) / 100;
      const isAdd = s(v.mode) === "add";
      const net = isAdd ? amt : amt / (1 + rate);
      const tax = isAdd ? amt * rate : amt - net;
      const gross = isAdd ? amt + tax : amt;
      return {
        metrics: [
          { label: isAdd ? "Total With Tax" : "Pre-Tax Net Price", value: fmtNum(isAdd ? gross : net, 2), highlight: true },
          { label: "Tax / VAT Amount", value: fmtNum(tax, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "family-monthly-budget-splitter",
    hub: "finance",
    title: "Proportional Couple & Family Expense Splitter",
    description: "Split shared household expenses fairly in proportion to each partner's income instead of a flat 50/50.",
    keywords: ["proportional bill split calculator", "income based expense split"],
    fields: [
      numField("incomeA", "Partner A Monthly Income", 90000, { min: 0, step: 2500 }),
      numField("incomeB", "Partner B Monthly Income", 60000, { min: 0, step: 2500 }),
      numField("sharedBills", "Total Shared Monthly Bills", 50000, { min: 0, step: 1000 }),
    ],
    compute(v) {
      const totInc = Math.max(1, n(v.incomeA) + n(v.incomeB));
      const shareA = n(v.sharedBills) * (n(v.incomeA) / totInc);
      const shareB = n(v.sharedBills) - shareA;
      return {
        metrics: [
          { label: `Partner A (${fmtNum((n(v.incomeA) / totInc) * 100, 1)}%)`, value: fmtNum(shareA, 0), highlight: true },
          { label: `Partner B (${fmtNum((n(v.incomeB) / totInc) * 100, 1)}%)`, value: fmtNum(shareB, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "childcare-vs-second-income-check",
    hub: "finance",
    title: "Childcare Cost vs Second Income Net Benefit Calculator",
    description: "Evaluate net financial gain after daycare/nanny fees, commute, and marginal tax on a second household income.",
    keywords: ["childcare vs working calculator", "daycare cost net income"],
    fields: [
      numField("secondGross", "Second Monthly Gross Income", 65000, { min: 0, step: 2500 }),
      numField("taxPct", "Marginal Tax Rate (%)", 20, { min: 0, max: 50 }),
      numField("daycare", "Monthly Daycare / Nanny Cost", 18000, { min: 0, step: 1000 }),
      numField("workCosts", "Commute + Work Meals / Month", 6000, { min: 0, step: 500 }),
    ],
    compute(v) {
      const afterTax = n(v.secondGross) * (1 - n(v.taxPct) / 100);
      const netGain = afterTax - n(v.daycare) - n(v.workCosts);
      return {
        metrics: [
          { label: "Net Monthly Household Gain", value: fmtNum(netGain, 0), highlight: true },
          { label: "Annual Net Gain", value: fmtNum(netGain * 12, 0) },
          { label: "Childcare % of After-Tax Pay", value: `${fmtNum((n(v.daycare) / Math.max(1, afterTax)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "elder-care-monthly-budget",
    hub: "finance",
    title: "Senior & Parent Care Monthly Budget Planner",
    description: "Plan recurring medical, caregiver, insurance, and living expenses for aging parents with sibling split.",
    keywords: ["elder care budget calculator", "parent care monthly cost"],
    fields: [
      numField("medical", "Medicines & Checkups / Month", 8500, { min: 0, step: 500 }),
      numField("caregiver", "Caregiver / Nursing / Help", 15000, { min: 0, step: 1000 }),
      numField("living", "Groceries, Utilities & Buffer", 12000, { min: 0, step: 1000 }),
      numField("siblings", "Contributing Siblings", 2, { min: 1, max: 10 }),
    ],
    compute(v) {
      const total = n(v.medical) + n(v.caregiver) + n(v.living);
      return {
        metrics: [
          { label: "Total Monthly Care Cost", value: fmtNum(total, 0), highlight: true },
          { label: "Share Per Sibling", value: fmtNum(total / Math.max(1, n(v.siblings)), 0) },
          { label: "Annual Care Budget", value: fmtNum(total * 12, 0) },
        ],
      };
    },
  }),
];

export const global500Batch2Lifestyle: CalcToolDef[] = [
  // Shopping & Savings (13) + Family (2)
  calcDef({
    slug: "unit-price-grocery-comparator",
    hub: "lifestyle",
    title: "Unit Price Comparator (Per 100g / Liter / Piece Value Finder)",
    description: "Compare two pack sizes with different weights/volumes and prices to instantly see which gives better value.",
    keywords: ["unit price comparator", "price per 100g calculator"],
    fields: [
      numField("priceA", "Pack A Price", 180, { min: 0.01, step: 5 }),
      numField("qtyA", "Pack A Weight/Volume (g or ml)", 500, { min: 1, step: 50 }),
      numField("priceB", "Pack B Price", 320, { min: 0.01, step: 5 }),
      numField("qtyB", "Pack B Weight/Volume (g or ml)", 1000, { min: 1, step: 50 }),
    ],
    compute(v) {
      const unitA = (n(v.priceA) / Math.max(1, n(v.qtyA))) * 100;
      const unitB = (n(v.priceB) / Math.max(1, n(v.qtyB))) * 100;
      const winner = unitA < unitB ? `Pack A is cheaper by ${fmtNum(((unitB - unitA) / unitB) * 100, 1)}%` : `Pack B is cheaper by ${fmtNum(((unitA - unitB) / unitA) * 100, 1)}%`;
      return {
        metrics: [
          { label: "Better Value", value: winner, highlight: true },
          { label: "Pack A / 100 units", value: fmtNum(unitA, 2) },
          { label: "Pack B / 100 units", value: fmtNum(unitB, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "stacked-discount-coupon-calc",
    hub: "lifestyle",
    title: "Stacked Discounts, Coupon + Bank Cashback Calculator",
    description: "Calculate final checkout price when applying sequential percentage discounts, flat coupons, and card cashback.",
    keywords: ["stacked discount calculator", "double discount calculator"],
    fields: [
      numField("mrp", "Original Price (MRP)", 5000, { min: 1, step: 100 }),
      numField("disc1", "Store Discount (%)", 20, { min: 0, max: 95 }),
      numField("couponFlat", "Flat Coupon Code Off", 300, { min: 0, step: 50 }),
      numField("bankPct", "Extra Bank / Card Off (%)", 10, { min: 0, max: 50 }),
    ],
    compute(v) {
      const after1 = n(v.mrp) * (1 - n(v.disc1) / 100);
      const after2 = Math.max(0, after1 - n(v.couponFlat));
      const finalPx = after2 * (1 - n(v.bankPct) / 100);
      const totalSaved = n(v.mrp) - finalPx;
      return {
        metrics: [
          { label: "Final Net Price", value: fmtNum(finalPx, 2), highlight: true },
          { label: "Total Saved", value: fmtNum(totalSaved, 2) },
          { label: "Effective Combined Discount", value: `${fmtNum((totalSaved / Math.max(1, n(v.mrp))) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "shrinkflation-price-hike-checker",
    hub: "lifestyle",
    title: "Shrinkflation True Price Increase Calculator",
    description: "Measure hidden effective price inflation when a product's package weight shrinks while price stays similar.",
    keywords: ["shrinkflation calculator", "pack size reduction price hike"],
    fields: [
      numField("oldPrice", "Old Price", 100, { min: 0.01 }),
      numField("oldWeight", "Old Weight (g / ml)", 200, { min: 1 }),
      numField("newPrice", "New Price", 100, { min: 0.01 }),
      numField("newWeight", "New Weight (g / ml)", 160, { min: 1 }),
    ],
    compute(v) {
      const oldUnit = n(v.oldPrice) / Math.max(1, n(v.oldWeight));
      const newUnit = n(v.newPrice) / Math.max(1, n(v.newWeight));
      const hiddenHike = ((newUnit - oldUnit) / oldUnit) * 100;
      return {
        metrics: [
          { label: "True Effective Price Hike", value: `${hiddenHike >= 0 ? "+" : ""}${fmtNum(hiddenHike, 1)}%`, highlight: true },
          { label: "Pack Size Change", value: `${fmtNum(((n(v.newWeight) - n(v.oldWeight)) / n(v.oldWeight)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "buy-in-bulk-spoilage-breakeven",
    hub: "lifestyle",
    title: "Bulk Purchase Savings vs Spoilage Break-Even Calculator",
    description: "Check if buying a bulk pack actually saves money after factoring in potential spoilage or unused waste.",
    keywords: ["bulk buying break even", "wholesale vs retail savings"],
    fields: [
      numField("smallPrice", "Small Pack Price", 120, { min: 1 }),
      numField("smallQty", "Small Pack Units", 1, { min: 1 }),
      numField("bulkPrice", "Bulk Pack Price", 400, { min: 1 }),
      numField("bulkQty", "Bulk Pack Units", 4, { min: 1 }),
      numField("wastePct", "Expected Spoilage / Waste (%)", 15, { min: 0, max: 90 }),
    ],
    compute(v) {
      const smallUnit = n(v.smallPrice) / Math.max(1, n(v.smallQty));
      const usableBulk = n(v.bulkQty) * (1 - n(v.wastePct) / 100);
      const bulkEffUnit = n(v.bulkPrice) / Math.max(0.01, usableBulk);
      return {
        metrics: [
          { label: "Effective Bulk Unit Cost", value: fmtNum(bulkEffUnit, 2), highlight: true },
          { label: "Small Pack Unit Cost", value: fmtNum(smallUnit, 2) },
          { label: "Verdict", value: bulkEffUnit < smallUnit ? "Bulk Saves Money" : "Stick to Small Pack" },
        ],
      };
    },
  }),
  calcDef({
    slug: "cost-per-wear-value-calculator",
    hub: "lifestyle",
    title: "Cost Per Wear & Purchase Longevity Calculator",
    description: "Evaluate clothing, shoes, or gadget purchases by calculating cost per use over expected lifespan.",
    keywords: ["cost per wear calculator", "cost per use value"],
    fields: [
      numField("price", "Item Purchase Price", 4500, { min: 1, step: 100 }),
      numField("usesPerMonth", "Expected Uses / Month", 6, { min: 1, max: 31 }),
      numField("monthsOwned", "Expected Lifespan (Months)", 24, { min: 1, max: 120 }),
    ],
    compute(v) {
      const totalUses = n(v.usesPerMonth) * n(v.monthsOwned);
      const cpw = n(v.price) / Math.max(1, totalUses);
      return {
        metrics: [
          { label: "Cost Per Wear / Use", value: fmtNum(cpw, 2), highlight: true },
          { label: "Total Lifetime Uses", value: fmtNum(totalUses, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "membership-warehouse-roi",
    hub: "lifestyle",
    title: "Paid Membership (Prime / Costco / Club) Break-Even Calculator",
    description: "Calculate whether annual shopping/delivery membership fees pay for themselves based on your order frequency.",
    keywords: ["membership roi calculator", "prime membership worth it"],
    fields: [
      numField("annualFee", "Annual Membership Fee", 1499, { min: 1, step: 100 }),
      numField("ordersPerYear", "Orders / Trips Per Year", 24, { min: 1 }),
      numField("savingsPerOrder", "Avg Shipping / Discount Saved / Order", 80, { min: 0, step: 10 }),
      numField("extraPerks", "Streaming / Perks Value / Year", 400, { min: 0, step: 100 }),
    ],
    compute(v) {
      const totalBenefit = n(v.ordersPerYear) * n(v.savingsPerOrder) + n(v.extraPerks);
      const net = totalBenefit - n(v.annualFee);
      return {
        metrics: [
          { label: "Net Annual Value", value: `${net >= 0 ? "+" : ""}${fmtNum(net, 0)}`, highlight: true },
          { label: "Break-Even Orders Needed", value: String(Math.ceil(Math.max(0, n(v.annualFee) - n(v.extraPerks)) / Math.max(1, n(v.savingsPerOrder)))) },
        ],
      };
    },
  }),
  calcDef({
    slug: "impulse-buy-work-hours-converter",
    hub: "lifestyle",
    title: "Purchase Price to Work-Hours Cost Converter",
    description: "Convert any item's price tag into the exact hours and days of your life spent working to afford it.",
    keywords: ["price in work hours", "mindful spending calculator"],
    fields: [
      numField("itemPrice", "Item Price", 12000, { min: 1, step: 250 }),
      numField("monthlyTakeHome", "Your Monthly Take-Home Pay", 60000, { min: 1000, step: 2500 }),
      numField("workHrsMonth", "Work Hours / Month", 176, { min: 20, max: 320 }),
    ],
    compute(v) {
      const hourly = n(v.monthlyTakeHome) / Math.max(1, n(v.workHrsMonth));
      const hrs = n(v.itemPrice) / Math.max(0.01, hourly);
      return {
        metrics: [
          { label: "Work Hours Required", value: `${fmtNum(hrs, 1)} hrs`, highlight: true },
          { label: "Workdays (8h/day)", value: `${fmtNum(hrs / 8, 1)} days` },
          { label: "Your Net Hourly Rate", value: fmtNum(hourly, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "bogo-half-off-discount-percent",
    hub: "lifestyle",
    title: "BOGO, Buy-2-Get-1 & Combo Offer True Discount Calculator",
    description: "Find the true effective percentage discount on Buy-1-Get-1, Buy-2-Get-1, or Buy-3-for-$X retail promotions.",
    keywords: ["bogo discount calculator", "buy 2 get 1 percentage off"],
    fields: [
      numField("buyQty", "Items Paid For (e.g. 2)", 2, { min: 1, max: 20 }),
      numField("freeQty", "Free Items Received (e.g. 1)", 1, { min: 0, max: 20 }),
      numField("unitPrice", "Single Item MRP", 500, { min: 1, step: 50 }),
    ],
    compute(v) {
      const totalItems = n(v.buyQty) + n(v.freeQty);
      const paid = n(v.buyQty) * n(v.unitPrice);
      const effPct = (n(v.freeQty) / Math.max(1, totalItems)) * 100;
      return {
        metrics: [
          { label: "True Effective Discount", value: `${fmtNum(effPct, 1)}%`, highlight: true },
          { label: "Effective Price / Item", value: fmtNum(paid / Math.max(1, totalItems), 2) },
          { label: "Total Checkout Bill", value: fmtNum(paid, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "appliance-star-rating-payback",
    hub: "lifestyle",
    title: "5-Star vs 3-Star Energy Appliance Payback Calculator",
    description: "Calculate how many months/years it takes for a higher-priced energy-efficient appliance to pay back its premium.",
    keywords: ["energy star payback calculator", "5 star vs 3 star ac savings"],
    fields: [
      numField("priceDiff", "Extra Cost for 5-Star Model", 7500, { min: 0, step: 500 }),
      numField("kwhSavedYr", "Annual kWh Saved (from Energy Label)", 260, { min: 1, step: 20 }),
      numField("rate", "Electricity Tariff / kWh", 8, { min: 1, step: 0.5 }),
    ],
    compute(v) {
      const annualSave = n(v.kwhSavedYr) * n(v.rate);
      const yrs = n(v.priceDiff) / Math.max(1, annualSave);
      return {
        metrics: [
          { label: "Payback Period", value: `${fmtNum(yrs, 2)} years`, highlight: true },
          { label: "Annual Bill Savings", value: fmtNum(annualSave, 0) },
          { label: "10-Year Net Savings", value: fmtNum(annualSave * 10 - n(v.priceDiff), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "gift-budget-per-person-planner",
    hub: "lifestyle",
    title: "Holiday & Wedding Gift Budget Allocator",
    description: "Plan total holiday or occasion gifting budget across family, friends, and colleagues without overspending.",
    keywords: ["gift budget planner", "holiday shopping budget"],
    fields: [
      numField("closeFamily", "Close Family Gifts (Count)", 4, { min: 0 }),
      numField("familyAvg", "Avg Spend / Family Gift", 1500, { min: 0, step: 100 }),
      numField("friends", "Friends / Colleagues (Count)", 8, { min: 0 }),
      numField("friendAvg", "Avg Spend / Friend Gift", 500, { min: 0, step: 50 }),
    ],
    compute(v) {
      const total = n(v.closeFamily) * n(v.familyAvg) + n(v.friends) * n(v.friendAvg);
      const count = n(v.closeFamily) + n(v.friends);
      return {
        metrics: [
          { label: "Total Gift Budget", value: fmtNum(total, 0), highlight: true },
          { label: "Total Recipients", value: String(count) },
          { label: "Avg Per Gift", value: fmtNum(total / Math.max(1, count), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "used-vs-new-depreciation-check",
    hub: "lifestyle",
    title: "New vs Used Item Depreciation & Value Checker",
    description: "Compare buying new vs second-hand gadgets, bikes, or furniture after expected resale value and warranty risk.",
    keywords: ["new vs used value calculator", "resale depreciation check"],
    fields: [
      numField("newPrice", "Brand New Price", 80000, { min: 100, step: 1000 }),
      numField("usedPrice", "Used / Refurbished Price", 52000, { min: 100, step: 1000 }),
      numField("repairRisk", "Expected Repair / Battery Risk", 5000, { min: 0, step: 500 }),
    ],
    compute(v) {
      const netSavings = n(v.newPrice) - (n(v.usedPrice) + n(v.repairRisk));
      const pct = (netSavings / Math.max(1, n(v.newPrice))) * 100;
      return {
        metrics: [
          { label: "Risk-Adjusted Savings", value: fmtNum(netSavings, 0), highlight: true },
          { label: "Savings % vs New", value: `${fmtNum(pct, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "loyalty-cashback-break-even",
    hub: "lifestyle",
    title: "Minimum Order Free-Shipping vs Extra Item Checker",
    description: "Decide whether paying shipping fee or adding an item to unlock free shipping is financially smarter.",
    keywords: ["free shipping threshold calculator", "shipping fee vs add item"],
    fields: [
      numField("cart", "Current Cart Total", 380, { min: 1, step: 20 }),
      numField("threshold", "Free Shipping Minimum", 499, { min: 1, step: 50 }),
      numField("shipFee", "Shipping Fee", 60, { min: 0, step: 10 }),
    ],
    compute(v) {
      const gap = Math.max(0, n(v.threshold) - n(v.cart));
      return {
        metrics: [
          { label: "Amount Needed for Free Shipping", value: fmtNum(gap, 0), highlight: true },
          { label: "Recommendation", value: gap === 0 ? "Free shipping unlocked!" : gap <= n(v.shipFee) ? "Add a needed item (cheaper than fee)" : "Just pay shipping (adding costs more)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "coffee-home-vs-cafe-savings",
    hub: "lifestyle",
    title: "Home Brew vs Cafe Annual Savings Calculator",
    description: "Calculate payback period of an espresso machine or coffee maker vs buying daily cafe drinks.",
    keywords: ["home coffee savings calculator", "espresso machine payback"],
    fields: [
      numField("cafePrice", "Cafe Drink Price", 220, { min: 10, step: 10 }),
      numField("homeCost", "Home Brew Cost / Cup (Beans+Milk)", 35, { min: 5, step: 5 }),
      numField("cupsWeek", "Cups Per Week", 5, { min: 1, max: 30 }),
      numField("machineCost", "Coffee Machine / Grinder Cost", 18000, { min: 0, step: 500 }),
    ],
    compute(v) {
      const weeklySave = (n(v.cafePrice) - n(v.homeCost)) * n(v.cupsWeek);
      const weeksPayback = n(v.machineCost) / Math.max(1, weeklySave);
      return {
        metrics: [
          { label: "Annual Savings", value: fmtNum(weeklySave * 52, 0), highlight: true },
          { label: "Machine Payback Time", value: `${fmtNum(weeksPayback / 4.33, 1)} months` },
        ],
      };
    },
  }),
  // Family items in lifestyle (2)
  calcDef({
    slug: "pocket-money-allowance-planner",
    hub: "lifestyle",
    title: "Kids Allowance & Save-Spend-Give Jar Planner",
    description: "Structure weekly or monthly kids' pocket money into Spend, Save, and Share buckets with annual projections.",
    keywords: ["kids allowance planner", "pocket money jar calculator"],
    fields: [
      numField("weekly", "Weekly Allowance", 200, { min: 10, step: 25 }),
      numField("spendPct", "Spend Jar (%)", 50, { min: 0, max: 100 }),
      numField("savePct", "Save Jar (%)", 40, { min: 0, max: 100 }),
      numField("givePct", "Share / Charity Jar (%)", 10, { min: 0, max: 100 }),
    ],
    compute(v) {
      const w = n(v.weekly);
      const saveYr = w * (n(v.savePct) / 100) * 52;
      return {
        metrics: [
          { label: "Weekly Spend Jar", value: fmtNum(w * (n(v.spendPct) / 100), 0), highlight: true },
          { label: "Weekly Save Jar", value: fmtNum(w * (n(v.savePct) / 100), 0) },
          { label: "1-Year Savings Built", value: fmtNum(saveYr, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "family-vacation-savings-tracker",
    hub: "lifestyle",
    title: "Family Trip Budget & Per-Person Savings Planner",
    description: "Estimate total family vacation cost across flights, stay, food, and activities with monthly savings target.",
    keywords: ["family vacation budget calculator", "holiday trip cost planner"],
    fields: [
      numField("travelers", "Family Members", 4, { min: 1, max: 20 }),
      numField("flights", "Total Flights / Rail Tickets", 40000, { min: 0, step: 2000 }),
      numField("nights", "Hotel Nights", 5, { min: 1, max: 30 }),
      numField("hotelNight", "Hotel Cost / Night", 6500, { min: 0, step: 500 }),
      numField("dailyFoodAct", "Food & Sightseeing / Day", 4500, { min: 0, step: 500 }),
      numField("monthsToSave", "Months Until Trip", 6, { min: 1, max: 36 }),
    ],
    compute(v) {
      const total = n(v.flights) + n(v.nights) * n(v.hotelNight) + (n(v.nights) + 1) * n(v.dailyFoodAct);
      return {
        metrics: [
          { label: "Total Trip Budget", value: fmtNum(total, 0), highlight: true },
          { label: "Cost Per Person", value: fmtNum(total / Math.max(1, n(v.travelers)), 0) },
          { label: "Save Per Month", value: fmtNum(total / Math.max(1, n(v.monthsToSave)), 0) },
        ],
      };
    },
  }),
];
