import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import { normalCdf } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "black-scholes-option-pricing-calc",
    hub: "finance",
    title: "Black-Scholes European Call & Put Option Calculator",
    description: "Compute theoretical European Call & Put option prices and Delta using the Black-Scholes-Merton model.",
    keywords: ["black scholes calculator", "options pricing", "call put delta"],
    fields: [
      numField("spot", "Spot Stock Price S ($)", 100, { min: 0.01, max: 1e6 }),
      numField("strike", "Strike Price K ($)", 105, { min: 0.01, max: 1e6 }),
      numField("days", "Days to Expiration", 45, { min: 1, max: 3650 }),
      numField("volPct", "Implied Volatility σ (%)", 28, { min: 1, max: 300 }),
      numField("rfPct", "Risk-Free Rate r (%)", 4.5, { min: 0, max: 25, step: 0.25 }),
    ],
    compute(v) {
      const S = Math.max(0.01, n(v.spot, 100));
      const K = Math.max(0.01, n(v.strike, 105));
      const T = Math.max(1, n(v.days, 45)) / 365;
      const sig = Math.max(0.01, n(v.volPct, 28) / 100);
      const r = Math.max(0, n(v.rfPct, 4.5) / 100);
      const d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * T) / (sig * Math.sqrt(T));
      const d2 = d1 - sig * Math.sqrt(T);
      const call = S * normalCdf(d1) - K * Math.exp(-r * T) * normalCdf(d2);
      const put = K * Math.exp(-r * T) * normalCdf(-d2) - S * normalCdf(-d1);
      return {
        primary: { label: "Call Option Price", value: fmtUsd(call, 2) },
        metrics: [
          { label: "Put Option Price", value: fmtUsd(put, 2) },
          { label: "Call Delta (Δ)", value: fmtNum(normalCdf(d1), 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "amm-impermanent-loss-defi-calc",
    hub: "finance",
    title: "DeFi 50/50 Liquidity Pool Impermanent Loss Calculator",
    description: "Calculate exact Impermanent Loss % in a constant-product (x·y=k) 50/50 AMM pool given token price change.",
    keywords: ["impermanent loss calculator", "defi lp", "uniswap amm"],
    fields: [numField("priceRatioPct", "Token A Price Change (% vs Token B)", 100, { min: -95, max: 5000 })],
    compute(v) {
      const chg = Math.max(-95, n(v.priceRatioPct, 100)) / 100;
      const k = 1 + chg;
      const il = ((2 * Math.sqrt(k)) / (1 + k) - 1) * 100;
      return {
        primary: { label: "Impermanent Loss", value: fmtPct(il, 2) },
        metrics: [{ label: "Price Ratio Multiplier", value: `${fmtNum(k, 2)}×` }],
      };
    },
  }),
  calcDef({
    slug: "fire-4-percent-rule-retirement-calc",
    hub: "finance",
    title: "FIRE 4% Rule Nest Egg & Safe Withdrawal Calculator",
    description: "Calculate your Financial Independence (FIRE) target portfolio from annual living expenses and withdrawal rate.",
    keywords: ["fire calculator", "4 percent rule", "financial independence retire early"],
    fields: [
      numField("annualExp", "Target Annual Retirement Spending ($)", 60000, { min: 1000, max: 1e8 }),
      numField("swrPct", "Safe Withdrawal Rate (%)", 4.0, { min: 2, max: 8, step: 0.25 }),
    ],
    compute(v) {
      const exp = Math.max(1000, n(v.annualExp, 60000));
      const swr = Math.max(2, n(v.swrPct, 4)) / 100;
      const target = exp / swr;
      return {
        primary: { label: "FIRE Target Portfolio", value: fmtUsd(target, 0) },
        metrics: [{ label: "Monthly Safe Withdrawal", value: fmtUsd(exp / 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "coast-fire-target-calculator",
    hub: "finance",
    title: "Coast FIRE Portfolio Number Calculator",
    description: "Find how much you need invested today so compound growth reaches your FIRE number by retirement without extra savings.",
    keywords: ["coast fire calculator", "early retirement", "compound growth"],
    fields: [
      numField("fireTarget", "Target FIRE Number at Retirement ($)", 1500000, { min: 10000, max: 1e9 }),
      numField("years", "Years Until Retirement", 25, { min: 1, max: 60 }),
      numField("realReturnPct", "Expected Real Return (After Inflation %)", 6.5, { min: 1, max: 15, step: 0.25 }),
    ],
    compute(v) {
      const tgt = Math.max(10000, n(v.fireTarget, 1500000));
      const yrs = Math.max(1, n(v.years, 25));
      const r = Math.max(0.01, n(v.realReturnPct, 6.5) / 100);
      const coast = tgt / Math.pow(1 + r, yrs);
      return {
        primary: { label: "Coast FIRE Number Today", value: fmtUsd(coast, 0) },
        metrics: [{ label: "Required Growth Multiplier", value: `${fmtNum(tgt / coast, 2)}×` }],
      };
    },
  }),
  calcDef({
    slug: "biweekly-mortgage-payoff-savings-calc",
    hub: "finance",
    title: "Biweekly vs Monthly Mortgage Payoff & Interest Saved",
    description: "See how making half-payments every 2 weeks (13 monthly payments/year) cuts mortgage years and interest.",
    keywords: ["biweekly mortgage calculator", "early mortgage payoff", "interest saved"],
    fields: [
      numField("loan", "Mortgage Balance ($)", 350000, { min: 1000, max: 1e8 }),
      numField("ratePct", "Annual Interest Rate (%)", 6.5, { min: 0.5, max: 20, step: 0.125 }),
      numField("years", "Remaining Term (Years)", 30, { min: 5, max: 40 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.loan, 350000));
      const rMo = Math.max(0.0001, n(v.ratePct, 6.5) / 100 / 12);
      const nMo = Math.max(12, Math.round(n(v.years, 30) * 12));
      const pmt = (P * rMo * Math.pow(1 + rMo, nMo)) / (Math.pow(1 + rMo, nMo) - 1);
      const stdInterest = pmt * nMo - P;
      const biweeklyEquivMo = pmt * (13 / 12);
      let bal = P, m = 0, bwInt = 0;
      while (bal > 0 && m < nMo) {
        const interest = bal * rMo;
        bwInt += interest;
        bal = bal + interest - biweeklyEquivMo;
        m++;
      }
      return {
        primary: { label: "Interest Saved (Biweekly)", value: fmtUsd(Math.max(0, stdInterest - bwInt), 0) },
        metrics: [
          { label: "Time Saved", value: `${fmtNum((nMo - m) / 12, 1)} years` },
          { label: "Standard Monthly P&I", value: fmtUsd(pmt, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "mortgage-points-buydown-breakeven-calc",
    hub: "finance",
    title: "Mortgage Discount Points Break-Even Months Calculator",
    description: "Calculate how many months it takes for lower monthly mortgage payments to pay back upfront discount points.",
    keywords: ["mortgage points calculator", "rate buydown breakeven", "refinance points"],
    fields: [
      numField("loan", "Loan Amount ($)", 400000, { min: 10000, max: 1e8 }),
      numField("points", "Points Purchased (1 pt = 1% of loan)", 1.5, { min: 0.25, max: 5, step: 0.25 }),
      numField("rateBase", "Base Rate Without Points (%)", 6.75, { min: 1, max: 18, step: 0.125 }),
      numField("rateBought", "Lower Rate With Points (%)", 6.25, { min: 0.5, max: 18, step: 0.125 }),
    ],
    compute(v) {
      const L = Math.max(10000, n(v.loan, 400000));
      const cost = L * (Math.max(0.25, n(v.points, 1.5)) / 100);
      const pmt = (rPct: number) => {
        const r = Math.max(0.001, rPct) / 100 / 12;
        return (L * r * Math.pow(1 + r, 360)) / (Math.pow(1 + r, 360) - 1);
      };
      const saveMo = Math.max(1, pmt(n(v.rateBase, 6.75)) - pmt(n(v.rateBought, 6.25)));
      const beMonths = cost / saveMo;
      return {
        primary: { label: "Break-Even Period", value: `${fmtNum(beMonths, 1)} months` },
        metrics: [
          { label: "Upfront Points Cost", value: fmtUsd(cost, 0) },
          { label: "Monthly Payment Savings", value: fmtUsd(saveMo, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "fisher-real-return-inflation-calc",
    hub: "finance",
    title: "Real Investment Return (Fisher Equation) Calculator",
    description: "Compute true inflation-adjusted real rate of return using (1 + nominal) / (1 + inflation) − 1.",
    keywords: ["fisher equation calculator", "real rate of return", "inflation adjusted"],
    fields: [
      numField("nomPct", "Nominal Annual Return (%)", 10, { min: -50, max: 200, step: 0.25 }),
      numField("infPct", "Annual Inflation Rate (%)", 3.2, { min: -10, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const nom = n(v.nomPct, 10) / 100;
      const inf = n(v.infPct, 3.2) / 100;
      const real = ((1 + nom) / (1 + inf) - 1) * 100;
      return {
        primary: { label: "Real Annual Return", value: fmtPct(real, 2) },
        metrics: [{ label: "Purchasing Power Drag", value: fmtPct(n(v.nomPct, 10) - real, 2) }],
      };
    },
  }),
  calcDef({
    slug: "tbill-discount-yield-bey-calc",
    hub: "finance",
    title: "US Treasury Bill (T-Bill) Discount & Bond Equivalent Yield",
    description: "Calculate T-Bill purchase price, dollar return, and annualized Bond Equivalent Yield (BEY).",
    keywords: ["tbill yield calculator", "treasury bill bey", "discount yield"],
    fields: [
      numField("face", "Par / Face Value ($)", 10000, { min: 100, max: 1e8 }),
      numField("price", "Purchase Price ($)", 9875, { min: 10, max: 1e8 }),
      numField("days", "Days to Maturity", 91, { min: 1, max: 365 }),
    ],
    compute(v) {
      const f = Math.max(100, n(v.face, 10000));
      const p = Math.max(10, n(v.price, 9875));
      const d = Math.max(1, n(v.days, 91));
      const bey = ((f - p) / p) * (365 / d) * 100;
      const discY = ((f - p) / f) * (360 / d) * 100;
      return {
        primary: { label: "Bond Equivalent Yield (BEY)", value: fmtPct(bey, 2) },
        metrics: [
          { label: "Bank Discount Yield", value: fmtPct(discY, 2) },
          { label: "Dollar Profit at Maturity", value: fmtUsd(f - p, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "covered-interest-rate-parity-fx-calc",
    hub: "finance",
    title: "FX Forward Exchange Rate (Interest Rate Parity) Calc",
    description: "Estimate fair forward FX rate from spot exchange rate and domestic vs foreign risk-free interest rates.",
    keywords: ["interest rate parity", "forward exchange rate", "fx hedging"],
    fields: [
      numField("spot", "Spot FX Rate (Quote/Base)", 1.085, { min: 0.0001, max: 1e6, step: 0.001 }),
      numField("rQuote", "Quote Currency Rate (%)", 4.5, { min: -5, max: 50, step: 0.1 }),
      numField("rBase", "Base Currency Rate (%)", 3.0, { min: -5, max: 50, step: 0.1 }),
      numField("days", "Forward Tenor (Days)", 180, { min: 1, max: 1825 }),
    ],
    compute(v) {
      const s = Math.max(0.0001, n(v.spot, 1.085));
      const rq = n(v.rQuote, 4.5) / 100;
      const rb = n(v.rBase, 3.0) / 100;
      const t = Math.max(1, n(v.days, 180)) / 365;
      const fwd = s * ((1 + rq * t) / (1 + rb * t));
      return {
        primary: { label: "Fair Forward FX Rate", value: fmtNum(fwd, 5) },
        metrics: [{ label: "Forward Points", value: fmtNum((fwd - s) * 10000, 1) }],
      };
    },
  }),
  calcDef({
    slug: "credit-card-balance-transfer-savings-calc",
    hub: "finance",
    title: "Credit Card 0% Balance Transfer Savings Calculator",
    description: "Compare staying on a high-APR card vs paying a 3%–5% balance transfer fee onto a 0% promo APR card.",
    keywords: ["balance transfer calculator", "0 apr savings", "credit card payoff"],
    fields: [
      numField("balance", "Card Balance ($)", 8000, { min: 100, max: 500000 }),
      numField("currApr", "Current Card APR (%)", 24.9, { min: 1, max: 45, step: 0.1 }),
      numField("promoMonths", "0% Promo Period (Months)", 15, { min: 3, max: 36 }),
      numField("btFeePct", "Balance Transfer Fee (%)", 3, { min: 0, max: 10, step: 0.5 }),
    ],
    compute(v) {
      const bal = Math.max(100, n(v.balance, 8000));
      const apr = Math.max(1, n(v.currApr, 24.9)) / 100;
      const mos = Math.max(3, Math.round(n(v.promoMonths, 15)));
      const fee = bal * (Math.max(0, n(v.btFeePct, 3)) / 100);
      const oldInterest = bal * (apr / 12) * (mos / 2); // linear paydown approx
      const netSave = oldInterest - fee;
      return {
        primary: { label: "Estimated Net Savings", value: fmtUsd(netSave, 0) },
        metrics: [
          { label: "Transfer Fee Cost", value: fmtUsd(fee, 0) },
          { label: "Required Monthly Payoff", value: fmtUsd((bal + fee) / mos, 0) },
        ],
      };
    },
  }),
];
