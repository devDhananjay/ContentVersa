import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function ratioFin(
  slug: string,
  title: string,
  description: string,
  keywords: string[],
  aLabel: string,
  aDef: number,
  bLabel: string,
  bDef: number,
  outLabel: string,
  isPct: boolean,
  unitSuffix: string,
  fn: (a: number, b: number) => number
): CalcToolDef {
  return calcDef({
    slug,
    hub: "finance",
    title,
    description,
    keywords,
    fields: [
      numField("a", aLabel, aDef, { min: -1e10, max: 1e11, step: 0.01 }),
      numField("b", bLabel, bDef, { min: 0.01, max: 1e11, step: 0.01 }),
    ],
    compute(v) {
      const val = fn(n(v.a, aDef), Math.max(0.01, n(v.b, bDef)));
      const safe = Number.isFinite(val) ? val : 0;
      return {
        primary: {
          label: outLabel,
          value: isPct ? fmtPct(safe, 2) : `${fmtNum(safe, 2)}${unitSuffix}`,
        },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  ratioFin("corporate-current-ratio-liquidity-calc", "Current Ratio (Working Capital Liquidity) Calculator", "Measure short-term solvency by dividing Current Assets by Current Liabilities.", ["current ratio calculator", "liquidity ratio", "working capital"], "Current Assets ($)", 450000, "Current Liabilities ($)", 250000, "Current Ratio", false, "×", (a, b) => a / b),
  ratioFin("corporate-cash-ratio-strict-calc", "Cash Ratio (Strict Liquidity) Calculator", "Measure immediate liquidity using Cash + Marketable Securities divided by Current Liabilities.", ["cash ratio calculator", "strict liquidity", "balance sheet"], "Cash & Equivalents ($)", 140000, "Current Liabilities ($)", 250000, "Cash Ratio", false, "×", (a, b) => a / b),
  ratioFin("corporate-debt-to-equity-ratio-calc", "Debt-to-Equity (D/E) Leverage Ratio Calculator", "Evaluate corporate financial leverage by comparing Total Debt to Shareholders' Equity.", ["debt to equity calculator", "leverage ratio", "balance sheet"], "Total Debt ($)", 320000, "Shareholders' Equity ($)", 640000, "Debt-to-Equity Ratio", false, "×", (a, b) => a / b),
  ratioFin("corporate-interest-coverage-ratio-calc", "Interest Coverage Ratio (EBIT / Interest) Calculator", "Measure how easily operating profit covers annual interest expense.", ["interest coverage ratio", "ebit interest", "credit solvency"], "Operating Income / EBIT ($)", 180000, "Annual Interest Expense ($)", 30000, "Interest Coverage", false, "×", (a, b) => a / b),
  ratioFin("corporate-asset-turnover-ratio-calc", "Total Asset Turnover Ratio Calculator", "Measure how efficiently total assets generate annual net revenue.", ["asset turnover ratio", "revenue over assets", "efficiency ratio"], "Annual Revenue ($)", 1800000, "Average Total Assets ($)", 1200000, "Asset Turnover", false, "×", (a, b) => a / b),
  ratioFin("corporate-inventory-turnover-ratio-calc", "Inventory Turnover Ratio Calculator", "Calculate how many times inventory is sold and replaced over a year (COGS ÷ Avg Inventory).", ["inventory turnover ratio", "cogs inventory", "retail efficiency"], "Annual COGS ($)", 900000, "Average Inventory ($)", 150000, "Inventory Turnover", false, "×/yr", (a, b) => a / b),
  ratioFin("corporate-return-on-assets-roa-calc", "Return on Assets (ROA %) Calculator", "Measure net income profitability relative to total company assets.", ["roa calculator", "return on assets", "profitability ratio"], "Annual Net Income ($)", 144000, "Average Total Assets ($)", 1200000, "Return on Assets (ROA)", true, "", (a, b) => (a / b) * 100),
  ratioFin("corporate-return-on-equity-roe-calc", "Return on Equity (ROE %) Calculator", "Measure net income return generated on shareholders' equity.", ["roe calculator", "return on equity", "equity profitability"], "Annual Net Income ($)", 144000, "Shareholders' Equity ($)", 640000, "Return on Equity (ROE)", true, "", (a, b) => (a / b) * 100),
  ratioFin("corporate-sustainable-growth-rate-calc", "Sustainable Growth Rate (SGR = ROE × Retention) Calculator", "Calculate maximum internal growth rate without issuing new equity or increasing leverage.", ["sustainable growth rate", "sgr finance", "roe retention"], "ROE (%) × Retention Ratio (0–1)", 12.6, "Adjustment Factor (1)", 1, "Sustainable Growth Rate", true, "", (a, b) => a * b),
  ratioFin("corporate-dividend-payout-ratio-calc", "Dividend Payout Ratio (% of Net Income) Calculator", "Calculate percentage of net earnings paid out to shareholders as dividends.", ["dividend payout ratio", "dividends over earnings", "stock safety"], "Total Dividends Paid ($)", 48000, "Net Income ($)", 160000, "Dividend Payout Ratio", true, "", (a, b) => (a / b) * 100),
  ratioFin("valuation-price-to-sales-ps-calc", "Price-to-Sales (P/S) Ratio Calculator", "Calculate equity Market Cap divided by Trailing 12-Month Revenue.", ["price to sales calculator", "ps ratio", "growth stock valuation"], "Market Cap ($M)", 1200, "Annual Revenue ($M)", 300, "Price / Sales (P/S)", false, "×", (a, b) => a / b),
  ratioFin("valuation-price-to-book-pb-calc", "Price-to-Book (P/B) Ratio Calculator", "Compare share price or market cap to tangible book value of equity.", ["price to book calculator", "pb ratio", "bank valuation"], "Share Price ($)", 48, "Book Value / Share ($)", 30, "Price / Book (P/B)", false, "×", (a, b) => a / b),
  ratioFin("valuation-earnings-yield-ep-calc", "Stock Earnings Yield (EPS / Price) Calculator", "Compute earnings yield (inverse of P/E) to compare equity return against bond yields.", ["earnings yield calculator", "inverse pe ratio", "equity yield"], "Trailing / Forward EPS ($)", 6.4, "Share Price ($)", 128, "Earnings Yield (E/P)", true, "", (a, b) => (a / b) * 100),
  ratioFin("valuation-ev-to-sales-multiple-calc", "EV / Sales Valuation Multiple Calculator", "Calculate Enterprise Value to Revenue multiple for SaaS and high-growth companies.", ["ev to sales calculator", "enterprise value revenue", "saas multiple"], "Enterprise Value ($M)", 1500, "Annual Revenue ($M)", 250, "EV / Sales", false, "×", (a, b) => a / b),
  ratioFin("real-estate-gross-rent-multiplier-calc", "Real Estate Gross Rent Multiplier (GRM) Calculator", "Evaluate rental property price relative to gross annual rental income.", ["grm calculator", "gross rent multiplier", "rental screening"], "Property Price ($)", 360000, "Gross Annual Rent ($)", 36000, "Gross Rent Multiplier", false, "×", (a, b) => a / b),
  ratioFin("real-estate-price-to-rent-ratio-calc", "Home Price-to-Rent Ratio (Buy vs Rent Screener)", "Calculate Price-to-Rent ratio (≤15 favors buying, ≥21 favors renting).", ["price to rent ratio", "buy vs rent screener", "housing valuation"], "Home Price ($)", 450000, "Annual Equivalent Rent ($)", 28800, "Price-to-Rent Ratio", false, "×", (a, b) => a / b),
  ratioFin("real-estate-ltv-loan-to-value-calc", "Mortgage Loan-to-Value (LTV %) Ratio Calculator", "Calculate mortgage LTV percentage to check PMI requirements (< 80% LTV).", ["ltv calculator", "loan to value ratio", "pmi threshold"], "Loan Balance ($)", 312000, "Appraised Home Value ($)", 400000, "Loan-to-Value (LTV)", true, "", (a, b) => (a / b) * 100),
  ratioFin("banking-ear-effective-annual-rate-calc", "Effective Annual Rate (EAR) from Monthly APR Calculator", "Convert nominal monthly-compounded APR (%) into true Effective Annual Rate (EAR %).", ["ear calculator", "effective annual rate", "apr to apy"], "Nominal APR (%)", 12, "Compounding Periods / Yr", 12, "Effective Annual Rate (EAR)", true, "", (apr, m) => ((1 + Math.max(0, apr) / 100 / Math.max(1, m)) ** Math.max(1, m) - 1) * 100),
  ratioFin("banking-continuous-compounding-fv-calc", "Continuous Compounding (P · e^(rt)) Future Value Calculator", "Calculate future value under continuous compounding Pe^(rt) for theoretical finance.", ["continuous compounding", "pe rt calculator", "euler finance"], "Principal P ($)", 10000, "Rate × Years (r·t, e.g. 0.08×10=0.8)", 0.8, "Future Value", false, " USD", (p, rt) => Math.max(0, p) * Math.exp(rt)),
  ratioFin("portfolio-calmar-ratio-drawdown-calc", "Portfolio Calmar Ratio (CAGR / Max Drawdown) Calculator", "Measure hedge fund or trading strategy return relative to worst peak-to-trough drawdown.", ["calmar ratio calculator", "max drawdown ratio", "trading risk"], "Annualized CAGR (%)", 18, "Max Drawdown (%)", 12, "Calmar Ratio", false, "", (cagr, dd) => cagr / Math.max(0.1, Math.abs(dd))),
  ratioFin("portfolio-information-ratio-calc", "Active Portfolio Information Ratio (Alpha / Tracking Error) Calculator", "Measure active fund manager skill per unit of benchmark tracking error.", ["information ratio calculator", "tracking error alpha", "active management"], "Active Excess Return (%)", 2.4, "Tracking Error (%)", 3.0, "Information Ratio", false, "", (ex, te) => ex / Math.max(0.05, Math.abs(te))),
  ratioFin("retirement-rmd-irs-withdrawal-calc", "IRA / 401(k) Required Minimum Distribution (RMD) Calculator", "Estimate annual RMD withdrawal by dividing prior year-end balance by IRS life expectancy factor.", ["rmd calculator", "required minimum distribution", "ira withdrawal"], "Prior Year-End Balance ($)", 450000, "IRS Distribution Period (Age 73=26.5)", 26.5, "Estimated Annual RMD", false, " USD", (bal, div) => Math.max(0, bal) / Math.max(1, div)),
];
