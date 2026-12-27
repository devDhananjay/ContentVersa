import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "france-impot-revenu-single-calc",
    hub: "finance",
    title: "France Income Tax (Impôt sur le Revenu, 1 Part) Estimator",
    description: "Estimate French progressive income tax (barème progressif 0%/11%/30%/41%/45%) for a single filer (1 part).",
    keywords: ["france income tax calculator", "impot sur le revenu", "bareme france"],
    fields: [numField("netImposableEur", "Net Taxable Income (€)", 52000, { min: 0, max: 5e6 })],
    disclaimer: "Uses single-person (1 part) progressive brackets; excludes prélèvements sociaux and deductions.",
    compute(v) {
      const inc = Math.max(0, n(v.netImposableEur, 52000));
      let tax = 0;
      if (inc > 11497) tax += (Math.min(inc, 29315) - 11497) * 0.11;
      if (inc > 29315) tax += (Math.min(inc, 83823) - 29315) * 0.30;
      if (inc > 83823) tax += (Math.min(inc, 180294) - 83823) * 0.41;
      if (inc > 180294) tax += (inc - 180294) * 0.45;
      return {
        primary: { label: "Estimated Income Tax", value: `€${fmtNum(tax, 0)}` },
        metrics: [{ label: "Effective Tax Rate", value: fmtPct(inc > 0 ? (tax / inc) * 100 : 0, 2) }],
      };
    },
  }),
  calcDef({
    slug: "uae-corporate-tax-9pct-calc",
    hub: "finance",
    title: "UAE Corporate Tax (9% Above AED 375,000) Calculator",
    description: "Calculate UAE Federal Decree-Law No. 47 corporate tax (0% up to AED 375,000, 9% above).",
    keywords: ["uae corporate tax calculator", "dubai 9 percent tax", "fta uae"],
    fields: [numField("profitAed", "Annual Taxable Net Profit (AED)", 850000, { min: 0, max: 1e10 })],
    compute(v) {
      const p = Math.max(0, n(v.profitAed, 850000));
      const taxable = Math.max(0, p - 375000);
      const tax = taxable * 0.09;
      return {
        primary: { label: "UAE Corporate Tax Payable", value: `AED ${fmtNum(tax, 0)}` },
        metrics: [
          { label: "Taxable Portion (>375k)", value: `AED ${fmtNum(taxable, 0)}` },
          { label: "Effective Rate", value: fmtPct(p > 0 ? (tax / p) * 100 : 0, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "zakat-2-5-percent-wealth-calc",
    hub: "finance",
    title: "Zakat (2.5%) Wealth & Savings Calculator",
    description: "Calculate annual 2.5% Zakat due on net Zakatable assets (cash, gold, investments, receivables minus short-term debts).",
    keywords: ["zakat calculator", "2.5 percent zakat", "nisab wealth"],
    fields: [
      numField("cashInv", "Cash, Bank & Investments", 45000, { min: 0, max: 1e10 }),
      numField("goldSilver", "Gold / Silver / Business Inventory", 8000, { min: 0, max: 1e10 }),
      numField("debts", "Short-Term Liabilities Due", 3000, { min: 0, max: 1e10 }),
      numField("nisab", "Current Nisab Threshold", 5500, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const net = Math.max(0, n(v.cashInv, 45000) + n(v.goldSilver, 8000) - n(v.debts, 3000));
      const nisab = Math.max(0, n(v.nisab, 5500));
      const zakat = net >= nisab ? net * 0.025 : 0;
      return {
        primary: { label: "Zakat Payable (2.5%)", value: fmtNum(zakat, 2) },
        metrics: [
          { label: "Net Zakatable Wealth", value: fmtNum(net, 2) },
          { label: "Nisab Status", value: net >= nisab ? "Above Nisab (Obligatory)" : "Below Nisab (0 due)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "refinance-closing-cost-breakeven-calc",
    hub: "finance",
    title: "Mortgage Refinance Break-Even & Lifetime Savings Calc",
    description: "Calculate how many months it takes for lower refinance payments to recoup closing costs.",
    keywords: ["mortgage refinance breakeven", "refi savings calculator", "closing costs"],
    fields: [
      numField("balance", "Remaining Loan Balance ($)", 300000, { min: 10000, max: 1e8 }),
      numField("oldRate", "Current Interest Rate (%)", 7.25, { min: 1, max: 20, step: 0.125 }),
      numField("newRate", "New Refinance Rate (%)", 6.0, { min: 0.5, max: 20, step: 0.125 }),
      numField("closingCosts", "Refinance Closing Costs ($)", 4800, { min: 0, max: 50000 }),
    ],
    compute(v) {
      const L = Math.max(10000, n(v.balance, 300000));
      const pmt = (rPct: number) => {
        const r = Math.max(0.001, rPct) / 100 / 12;
        return (L * r * Math.pow(1 + r, 360)) / (Math.pow(1 + r, 360) - 1);
      };
      const saveMo = Math.max(0, pmt(n(v.oldRate, 7.25)) - pmt(n(v.newRate, 6.0)));
      const cc = Math.max(0, n(v.closingCosts, 4800));
      const be = saveMo > 0 ? cc / saveMo : 0;
      return {
        primary: { label: "Monthly Payment Savings", value: fmtUsd(saveMo, 2) },
        metrics: [{ label: "Break-Even Period", value: saveMo > 0 ? `${fmtNum(be, 1)} months` : "No monthly savings" }],
      };
    },
  }),
  calcDef({
    slug: "covered-call-yield-breakeven-calc",
    hub: "finance",
    title: "Covered Call Option Annualized Return & Break-Even Calc",
    description: "Calculate static return, called-away return, annualized yield, and downside break-even for a covered call.",
    keywords: ["covered call calculator", "options income", "wheel strategy"],
    fields: [
      numField("stockPrice", "Stock Purchase Price ($)", 100, { min: 0.5, max: 100000 }),
      numField("strike", "Call Strike Price ($)", 105, { min: 0.5, max: 100000 }),
      numField("premium", "Option Premium Received ($/share)", 2.5, { min: 0.01, max: 50000, step: 0.1 }),
      numField("dte", "Days to Expiration (DTE)", 30, { min: 1, max: 730 }),
    ],
    compute(v) {
      const s = Math.max(0.5, n(v.stockPrice, 100));
      const k = Math.max(0.5, n(v.strike, 105));
      const prem = Math.max(0.01, n(v.premium, 2.5));
      const dte = Math.max(1, n(v.dte, 30));
      const netCost = Math.max(0.01, s - prem);
      const staticRet = (prem / netCost) * 100;
      const calledRet = ((k - s + prem) / netCost) * 100;
      const annStatic = staticRet * (365 / dte);
      return {
        primary: { label: "Annualized Static Yield", value: fmtPct(annStatic, 1) },
        metrics: [
          { label: "Downside Break-Even", value: fmtUsd(netCost, 2) },
          { label: "Max Return if Called", value: fmtPct(calledRet, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "forex-pip-value-position-risk-calc",
    hub: "finance",
    title: "Forex Pip Value & Risk Position Size Calculator",
    description: "Calculate optimal Forex lot size (Standard/Mini/Micro) from account equity, risk %, and stop-loss pips.",
    keywords: ["forex lot size calculator", "pip value", "fx risk management"],
    fields: [
      numField("balance", "Account Balance ($)", 10000, { min: 50, max: 1e9 }),
      numField("riskPct", "Risk per Trade (%)", 1.0, { min: 0.1, max: 20, step: 0.25 }),
      numField("stopPips", "Stop Loss (Pips, USD-quoted)", 25, { min: 1, max: 2000 }),
    ],
    compute(v) {
      const riskUsd = Math.max(50, n(v.balance, 10000)) * (Math.max(0.1, n(v.riskPct, 1.0)) / 100);
      const pips = Math.max(1, n(v.stopPips, 25));
      const stdLots = riskUsd / (pips * 10); // $10/pip per standard lot on XXX/USD
      return {
        primary: { label: "Recommended Position Size", value: `${fmtNum(stdLots, 2)} Standard Lots` },
        metrics: [
          { label: "Max Dollar Risk", value: fmtUsd(riskUsd, 2) },
          { label: "Units", value: `${fmtNum(stdLots * 100000, 0)} units` },
        ],
      };
    },
  }),
  calcDef({
    slug: "portfolio-rebalancing-drift-calc",
    hub: "finance",
    title: "Portfolio 2-Asset Rebalancing Buy/Sell Drift Calculator",
    description: "Compute exact dollar buy/sell trades needed to restore your target Stocks vs Bonds allocation.",
    keywords: ["portfolio rebalancing calculator", "asset allocation drift", "rebalance"],
    fields: [
      numField("stocksVal", "Current Equities Value ($)", 78000, { min: 0, max: 1e11 }),
      numField("bondsVal", "Current Bonds/Cash Value ($)", 22000, { min: 0, max: 1e11 }),
      numField("targetStockPct", "Target Equities Allocation (%)", 70, { min: 0, max: 100 }),
    ],
    compute(v) {
      const eq = Math.max(0, n(v.stocksVal, 78000));
      const bd = Math.max(0, n(v.bondsVal, 22000));
      const tot = Math.max(1, eq + bd);
      const tgt = (Math.min(100, Math.max(0, n(v.targetStockPct, 70))) / 100) * tot;
      const diff = tgt - eq;
      return {
        primary: { label: "Equities Trade Needed", value: diff >= 0 ? `Buy ${fmtUsd(diff, 0)}` : `Sell ${fmtUsd(-diff, 0)}` },
        metrics: [{ label: "Current Equities %", value: fmtPct((eq / tot) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "bond-clean-price-pv-calc",
    hub: "finance",
    title: "Fixed-Rate Bond Present Value (Price) Calculator",
    description: "Price an annual-coupon bond from par value, coupon rate, required market YTM, and years to maturity.",
    keywords: ["bond price calculator", "present value bond", "fixed income pricing"],
    fields: [
      numField("par", "Par / Face Value ($)", 1000, { min: 100, max: 1e8 }),
      numField("couponPct", "Annual Coupon Rate (%)", 5.0, { min: 0, max: 25, step: 0.25 }),
      numField("ytmPct", "Market Yield (YTM %)", 6.0, { min: 0.1, max: 25, step: 0.25 }),
      numField("years", "Years to Maturity", 10, { min: 1, max: 50 }),
    ],
    compute(v) {
      const f = Math.max(100, n(v.par, 1000));
      const c = f * (Math.max(0, n(v.couponPct, 5)) / 100);
      const r = Math.max(0.001, n(v.ytmPct, 6) / 100);
      const yrs = Math.min(50, Math.max(1, Math.round(n(v.years, 10))));
      const pvCoupons = c * ((1 - Math.pow(1 + r, -yrs)) / r);
      const pvPar = f / Math.pow(1 + r, yrs);
      const price = pvCoupons + pvPar;
      return {
        primary: { label: "Fair Bond Price", value: fmtUsd(price, 2) },
        metrics: [{ label: "Price Status", value: price > f ? "Trading at Premium" : price < f ? "Trading at Discount" : "At Par" }],
      };
    },
  }),
  calcDef({
    slug: "zero-coupon-bond-price-yield-calc",
    hub: "finance",
    title: "Zero-Coupon Bond Price & Implied Yield Calculator",
    description: "Calculate fair discounted price of a zero-coupon bond (STRIPS) from par value, yield, and years.",
    keywords: ["zero coupon bond calculator", "treasury strips", "discount bond"],
    fields: [
      numField("par", "Maturity Par Value ($)", 10000, { min: 100, max: 1e8 }),
      numField("ytmPct", "Annual Yield (%)", 5.25, { min: 0.1, max: 25, step: 0.25 }),
      numField("years", "Years to Maturity", 10, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const f = Math.max(100, n(v.par, 10000));
      const r = Math.max(0.001, n(v.ytmPct, 5.25) / 100);
      const y = Math.max(0.5, n(v.years, 10));
      const p = f / Math.pow(1 + r, y);
      return {
        primary: { label: "Zero-Coupon Bond Price", value: fmtUsd(p, 2) },
        metrics: [{ label: "Total Implied Interest", value: fmtUsd(f - p, 2) }],
      };
    },
  }),
];
