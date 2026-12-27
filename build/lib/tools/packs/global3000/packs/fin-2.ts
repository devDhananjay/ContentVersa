import { calcDef, numField, selField, n, s, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import { normalCdf } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "fire-financial-independence-number-calc",
    hub: "finance",
    title: "FIRE Number & Years to Financial Independence Calculator",
    description: "Calculate your Lean/Regular/Fat FIRE target portfolio and years remaining based on savings rate.",
    keywords: ["fire calculator", "financial independence retire early", "4 percent rule"],
    fields: [
      numField("annualSpend", "Target Annual Retirement Spend ($)", 48000, { min: 1000, max: 1e7 }),
      numField("swrPct", "Safe Withdrawal Rate (%)", 4, { min: 2, max: 8, step: 0.25 }),
      numField("currentNet", "Current Invested Assets ($)", 80000, { min: 0, max: 1e9 }),
      numField("annualSave", "Annual Savings ($)", 28000, { min: 0, max: 1e7 }),
      numField("realReturnPct", "Real Return After Inflation (%)", 5.5, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const target = Math.max(1000, n(v.annualSpend, 48000)) / (Math.max(1, n(v.swrPct, 4)) / 100);
      const r = Math.max(0.001, n(v.realReturnPct, 5.5) / 100);
      let bal = Math.max(0, n(v.currentNet, 80000));
      const save = Math.max(0, n(v.annualSave, 28000));
      let yrs = 0;
      while (bal < target && yrs < 80) {
        bal = bal * (1 + r) + save;
        yrs++;
      }
      return {
        primary: { label: "Your FIRE Target Number", value: fmtUsd(target, 0) },
        metrics: [
          { label: "Estimated Years to FIRE", value: bal >= target ? `${yrs} years` : "80+ years" },
          { label: "Coast FIRE (20 yrs @ real return)", value: fmtUsd(target / (1 + r) ** 20, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "black-scholes-option-fair-value-calc",
    hub: "finance",
    title: "Black-Scholes European Option Price & Delta Calculator",
    description: "Calculate theoretical European Call and Put option prices and Delta using the Black-Scholes model.",
    keywords: ["black scholes calculator", "option pricing model", "call put delta"],
    fields: [
      numField("spot", "Stock Spot Price (S)", 100, { min: 0.01, max: 1e6 }),
      numField("strike", "Strike Price (K)", 105, { min: 0.01, max: 1e6 }),
      numField("days", "Days to Expiration", 45, { min: 1, max: 3650 }),
      numField("volPct", "Implied Volatility (%)", 28, { min: 1, max: 300 }),
      numField("rfPct", "Risk-Free Rate (%)", 4.5, { min: 0, max: 30, step: 0.1 }),
    ],
    compute(v) {
      const S = Math.max(0.01, n(v.spot, 100));
      const K = Math.max(0.01, n(v.strike, 105));
      const T = Math.max(1 / 365, n(v.days, 45) / 365);
      const sigma = Math.max(0.01, n(v.volPct, 28) / 100);
      const r = Math.max(0, n(v.rfPct, 4.5) / 100);
      const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
      const d2 = d1 - sigma * Math.sqrt(T);
      const call = S * normalCdf(d1) - K * Math.exp(-r * T) * normalCdf(d2);
      const put = K * Math.exp(-r * T) * normalCdf(-d2) - S * normalCdf(-d1);
      return {
        primary: { label: "Call Option Fair Value", value: fmtUsd(call, 2) },
        metrics: [
          { label: "Put Option Fair Value", value: fmtUsd(put, 2) },
          { label: "Call Delta (Δ)", value: fmtNum(normalCdf(d1), 4) },
          { label: "Put Delta (Δ)", value: fmtNum(normalCdf(d1) - 1, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "kelly-criterion-position-sizing-calc",
    hub: "finance",
    title: "Kelly Criterion Optimal Position Size Calculator",
    description: "Calculate full and half-Kelly optimal portfolio allocation fraction from win probability and payoff ratio.",
    keywords: ["kelly criterion calculator", "optimal bet size", "position sizing"],
    fields: [
      numField("winPct", "Win Probability (%)", 55, { min: 1, max: 99 }),
      numField("winLossRatio", "Avg Win / Avg Loss Ratio", 1.5, { min: 0.1, max: 50, step: 0.1 }),
      numField("bankroll", "Portfolio / Bankroll ($)", 50000, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const p = Math.min(0.99, Math.max(0.01, n(v.winPct, 55) / 100));
      const bRatio = Math.max(0.01, n(v.winLossRatio, 1.5));
      const kelly = Math.max(0, p - (1 - p) / bRatio);
      const bank = Math.max(0, n(v.bankroll, 50000));
      return {
        primary: { label: "Full Kelly Allocation", value: fmtPct(kelly * 100, 2) },
        metrics: [
          { label: "Half-Kelly (Safer)", value: `${fmtPct(kelly * 50, 2)} (${fmtUsd(bank * kelly * 0.5, 0)})` },
          { label: "Full Kelly Dollar Size", value: fmtUsd(bank * kelly, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "bond-ytm-duration-calc",
    hub: "finance",
    title: "Bond Yield to Maturity (YTM) & Duration Estimator",
    description: "Approximate bond Yield to Maturity, Current Yield, and price sensitivity to a 1% rate change.",
    keywords: ["bond ytm calculator", "yield to maturity", "bond duration"],
    fields: [
      numField("face", "Face / Par Value ($)", 1000, { min: 10, max: 1e7 }),
      numField("price", "Current Market Price ($)", 940, { min: 1, max: 1e7 }),
      numField("couponPct", "Annual Coupon Rate (%)", 4.5, { min: 0, max: 30, step: 0.1 }),
      numField("years", "Years to Maturity", 8, { min: 0.5, max: 100, step: 0.5 }),
    ],
    compute(v) {
      const F = Math.max(10, n(v.face, 1000));
      const P = Math.max(1, n(v.price, 940));
      const C = F * (Math.max(0, n(v.couponPct, 4.5)) / 100);
      const N = Math.max(0.5, n(v.years, 8));
      const ytm = ((C + (F - P) / N) / ((F + P) / 2)) * 100;
      const curYield = (C / P) * 100;
      return {
        primary: { label: "Approx. Yield to Maturity (YTM)", value: fmtPct(ytm, 2) },
        metrics: [
          { label: "Current Yield", value: fmtPct(curYield, 2) },
          { label: "Annual Coupon", value: fmtUsd(C, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "capm-expected-stock-return-calc",
    hub: "finance",
    title: "CAPM Expected Equity Return Calculator",
    description: "Calculate expected stock return using the Capital Asset Pricing Model: Rf + β × (Rm − Rf).",
    keywords: ["capm calculator", "expected return beta", "equity cost of capital"],
    fields: [
      numField("rfPct", "Risk-Free Rate (%)", 4.2, { min: 0, max: 30, step: 0.1 }),
      numField("beta", "Stock Beta (β)", 1.25, { min: -3, max: 5, step: 0.05 }),
      numField("rmPct", "Expected Market Return (%)", 10.0, { min: -20, max: 50, step: 0.1 }),
    ],
    compute(v) {
      const rf = n(v.rfPct, 4.2);
      const erp = n(v.rmPct, 10) - rf;
      const ke = rf + n(v.beta, 1.25) * erp;
      return {
        primary: { label: "CAPM Expected Return", value: fmtPct(ke, 2) },
        metrics: [{ label: "Equity Risk Premium (Rm − Rf)", value: fmtPct(erp, 2) }],
      };
    },
  }),
  calcDef({
    slug: "sharpe-sortino-ratio-calc",
    hub: "finance",
    title: "Portfolio Sharpe & Risk-Adjusted Return Calculator",
    description: "Calculate portfolio Sharpe Ratio and excess return over the risk-free benchmark.",
    keywords: ["sharpe ratio calculator", "risk adjusted return", "portfolio volatility"],
    fields: [
      numField("portReturnPct", "Portfolio Return (%)", 14.5, { min: -100, max: 500, step: 0.1 }),
      numField("rfPct", "Risk-Free Rate (%)", 4.2, { min: 0, max: 30, step: 0.1 }),
      numField("stdDevPct", "Portfolio Volatility / StdDev (%)", 12.0, { min: 0.1, max: 200, step: 0.1 }),
    ],
    compute(v) {
      const excess = n(v.portReturnPct, 14.5) - n(v.rfPct, 4.2);
      const sharpe = excess / Math.max(0.1, n(v.stdDevPct, 12));
      return {
        primary: { label: "Sharpe Ratio", value: fmtNum(sharpe, 3) },
        metrics: [
          { label: "Excess Return", value: fmtPct(excess, 2) },
          { label: "Quality Tier", value: sharpe >= 2 ? "Excellent" : sharpe >= 1 ? "Good" : "Sub-optimal" },
        ],
      };
    },
  }),
  calcDef({
    slug: "real-estate-dscr-cap-rate-calc",
    hub: "finance",
    title: "Real Estate Cap Rate, NOI & DSCR Calculator",
    description: "Evaluate rental property Net Operating Income (NOI), Capitalization Rate, and Debt Service Coverage Ratio.",
    keywords: ["dscr calculator", "cap rate calculator", "rental property noi"],
    fields: [
      numField("price", "Property Price ($)", 450000, { min: 1000, max: 1e9 }),
      numField("annualRent", "Gross Annual Rent ($)", 42000, { min: 0, max: 1e8 }),
      numField("annualOpex", "Annual Operating Expenses ($)", 12600, { min: 0, max: 1e8 }),
      numField("annualDebt", "Annual Mortgage Debt Service ($)", 24000, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const price = Math.max(1000, n(v.price, 450000));
      const noi = Math.max(0, n(v.annualRent, 42000) - n(v.annualOpex, 12600));
      const capRate = (noi / price) * 100;
      const debt = Math.max(1, n(v.annualDebt, 24000));
      const dscr = noi / debt;
      return {
        primary: { label: "Cap Rate", value: fmtPct(capRate, 2) },
        metrics: [
          { label: "DSCR (Debt Coverage)", value: `${fmtNum(dscr, 2)}×` },
          { label: "Annual NOI", value: fmtUsd(noi, 0) },
          { label: "Annual Cash Flow", value: fmtUsd(noi - debt, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "amm-impermanent-loss-calc",
    hub: "finance",
    title: "DeFi Liquidity Pool Impermanent Loss Calculator",
    description: "Calculate impermanent loss percentage for a 50/50 constant-product (x*y=k) AMM pool after a price move.",
    keywords: ["impermanent loss calculator", "defi amm lp", "uniswap il"],
    fields: [
      numField("priceChangePct", "Token Price Change (%)", 100, { min: -99, max: 10000 }),
      numField("depositUsd", "Initial LP Deposit ($)", 10000, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const k = Math.max(0.01, 1 + n(v.priceChangePct, 100) / 100);
      const ilRatio = (2 * Math.sqrt(k)) / (1 + k) - 1;
      const dep = Math.max(0, n(v.depositUsd, 10000));
      const holdVal = dep * ((1 + k) / 2);
      const lpVal = holdVal * (1 + ilRatio);
      return {
        primary: { label: "Impermanent Loss", value: fmtPct(ilRatio * 100, 2) },
        metrics: [
          { label: "If Held 50/50", value: fmtUsd(holdVal, 2) },
          { label: "In LP Pool", value: fmtUsd(lpVal, 2) },
          { label: "Dollar Difference", value: fmtUsd(lpVal - holdVal, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "fisher-real-interest-rate-calc",
    hub: "finance",
    title: "Fisher Equation Real Interest Rate Calculator",
    description: "Compute exact inflation-adjusted real return using the Fisher equation (1 + r) = (1 + i) / (1 + π).",
    keywords: ["fisher equation calculator", "real interest rate", "inflation adjusted return"],
    fields: [
      numField("nominalPct", "Nominal Return (%)", 9.5, { min: -50, max: 200, step: 0.1 }),
      numField("inflationPct", "Inflation Rate (%)", 4.2, { min: -10, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const i = n(v.nominalPct, 9.5) / 100;
      const pi = Math.max(-0.99, n(v.inflationPct, 4.2) / 100);
      const real = ((1 + i) / (1 + pi) - 1) * 100;
      return {
        primary: { label: "Exact Real Return", value: fmtPct(real, 2) },
        metrics: [{ label: "Simple Approximation (i - π)", value: fmtPct((i - pi) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "graham-number-intrinsic-value-calc",
    hub: "finance",
    title: "Benjamin Graham Number Intrinsic Value Calculator",
    description: "Compute the classic Benjamin Graham defensive stock fair value √(22.5 × EPS × BVPS).",
    keywords: ["graham number calculator", "intrinsic value stock", "value investing"],
    fields: [
      numField("eps", "Earnings Per Share (EPS $)", 6.5, { min: 0, max: 100000, step: 0.01 }),
      numField("bvps", "Book Value Per Share (BVPS $)", 28, { min: 0, max: 100000, step: 0.01 }),
      numField("price", "Current Share Price ($)", 55, { min: 0, max: 100000, step: 0.01 }),
    ],
    compute(v) {
      const g = Math.sqrt(22.5 * Math.max(0, n(v.eps, 6.5)) * Math.max(0, n(v.bvps, 28)));
      const p = Math.max(0.01, n(v.price, 55));
      const mos = g > 0 ? ((g - p) / g) * 100 : 0;
      return {
        primary: { label: "Graham Fair Value", value: fmtUsd(g, 2) },
        metrics: [
          { label: "Margin of Safety vs Price", value: fmtPct(mos, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "debt-extra-payment-interest-saved-calc",
    hub: "finance",
    title: "Extra Monthly Debt Payment Interest Savings Calculator",
    description: "Compare standard debt payoff vs adding a fixed extra monthly payment to see months and interest saved.",
    keywords: ["extra debt payment calculator", "interest saved payoff", "debt acceleration"],
    fields: [
      numField("balance", "Debt Balance ($)", 12000, { min: 0, max: 1e8 }),
      numField("aprPct", "Annual APR (%)", 16.5, { min: 0, max: 99, step: 0.1 }),
      numField("basePay", "Base Monthly Payment ($)", 350, { min: 1, max: 1e6 }),
      numField("extraPay", "Extra Monthly Payment ($)", 150, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const bal = Math.max(0, n(v.balance, 12000));
      const r = Math.max(0, n(v.aprPct, 16.5)) / 100 / 12;
      const sim = (pmt: number) => {
        let b = bal, m = 0, interest = 0;
        while (b > 0.01 && m < 600) {
          const i = b * r;
          if (pmt <= i) return { m: 600, interest: i * 600 };
          interest += i;
          b = Math.max(0, b + i - pmt);
          m++;
        }
        return { m, interest };
      };
      const base = sim(Math.max(1, n(v.basePay, 350)));
      const fast = sim(Math.max(1, n(v.basePay, 350) + Math.max(0, n(v.extraPay, 150))));
      return {
        primary: { label: "Interest Saved", value: fmtUsd(Math.max(0, base.interest - fast.interest), 0) },
        metrics: [
          { label: "Months Shaved Off", value: `${Math.max(0, base.m - fast.m)} months` },
          { label: "Accelerated Payoff Time", value: `${fast.m} months` },
        ],
      };
    },
  }),
  calcDef({
    slug: "gordon-growth-dividend-dcf-calc",
    hub: "finance",
    title: "Gordon Growth Model Dividend Stock Fair Value Calculator",
    description: "Value dividend-paying stocks using P₀ = D₁ / (r − g) from next-year dividend, discount rate, and growth.",
    keywords: ["gordon growth model", "dividend discount model", "ddm fair value"],
    fields: [
      numField("d1", "Expected Next-Year Dividend D₁ ($)", 3.2, { min: 0, max: 10000, step: 0.05 }),
      numField("rPct", "Required Return r (%)", 9.5, { min: 0.5, max: 50, step: 0.1 }),
      numField("gPct", "Perpetual Dividend Growth g (%)", 4.0, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const d1 = Math.max(0, n(v.d1, 3.2));
      const r = Math.max(0.5, n(v.rPct, 9.5)) / 100;
      const g = Math.min(r - 0.002, Math.max(0, n(v.gPct, 4) / 100));
      const val = d1 / (r - g);
      return {
        primary: { label: "Intrinsic Fair Value (P₀)", value: fmtUsd(val, 2) },
        metrics: [{ label: "Implied Dividend Yield", value: fmtPct(val > 0 ? (d1 / val) * 100 : 0, 2) }],
      };
    },
  }),
];
