import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import { normalCdf } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ppc-max-cpc-target-cpa-calc",
    hub: "seo",
    title: "PPC Max CPC Bid Calculator (from Target CPA & CVR)",
    description: "Calculate maximum profitable Cost-Per-Click (CPC) bid from your target Cost-Per-Acquisition and landing page CVR.",
    keywords: ["max cpc calculator", "target cpa bid", "google ads ppc"],
    fields: [
      numField("targetCpa", "Target CPA ($)", 45, { min: 0.1, max: 100000 }),
      numField("cvrPct", "Landing Page Conversion Rate (%)", 3.5, { min: 0.05, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const cpa = Math.max(0.1, n(v.targetCpa, 45));
      const cvr = Math.max(0.05, n(v.cvrPct, 3.5)) / 100;
      const maxCpc = cpa * cvr;
      return {
        primary: { label: "Max Profitable CPC Bid", value: fmtUsd(maxCpc, 2) },
        metrics: [{ label: "Clicks per Conversion", value: fmtNum(1 / cvr, 1) }],
      };
    },
  }),
  calcDef({
    slug: "ab-test-conversion-significance-calc",
    hub: "seo",
    title: "A/B Test Conversion Rate Significance (Z-Test) Calc",
    description: "Check whether Variant B's conversion lift over Control A is statistically significant (95% confidence).",
    keywords: ["ab test significance calculator", "conversion rate z test", "cro testing"],
    fields: [
      numField("visA", "Control A Visitors", 5000, { min: 10, max: 1e9 }),
      numField("convA", "Control A Conversions", 150, { min: 0, max: 1e9 }),
      numField("visB", "Variant B Visitors", 5000, { min: 10, max: 1e9 }),
      numField("convB", "Variant B Conversions", 190, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const nA = Math.max(10, n(v.visA, 5000));
      const cA = Math.min(nA, Math.max(0, n(v.convA, 150)));
      const nB = Math.max(10, n(v.visB, 5000));
      const cB = Math.min(nB, Math.max(0, n(v.convB, 190)));
      const pA = cA / nA, pB = cB / nB;
      const pPool = (cA + cB) / (nA + nB);
      const se = Math.sqrt(Math.max(1e-12, pPool * (1 - pPool) * (1 / nA + 1 / nB)));
      const z = (pB - pA) / se;
      const pVal = Math.min(1, 2 * (1 - normalCdf(Math.abs(z))));
      const lift = pA > 0 ? ((pB - pA) / pA) * 100 : 0;
      return {
        primary: { label: "Relative Lift (B vs A)", value: fmtPct(lift, 2) },
        metrics: [
          { label: "Two-Tailed P-Value", value: fmtNum(pVal, 4) },
          { label: "95% Significance", value: pVal < 0.05 ? "Significant (p < 0.05)" : "Not Yet Significant" },
        ],
      };
    },
  }),
  calcDef({
    slug: "email-marketing-ctor-open-rate-calc",
    hub: "seo",
    title: "Email Campaign Open Rate, CTR & CTOR Calculator",
    description: "Calculate Delivery Rate, Open Rate, Click-Through Rate (CTR), and Click-to-Open Rate (CTOR).",
    keywords: ["email ctor calculator", "open rate ctr", "email marketing kpi"],
    fields: [
      numField("delivered", "Delivered Emails", 25000, { min: 1, max: 1e9 }),
      numField("opens", "Unique Opens", 7500, { min: 0, max: 1e9 }),
      numField("clicks", "Unique Clicks", 900, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const del = Math.max(1, n(v.delivered, 25000));
      const op = Math.min(del, Math.max(0, n(v.opens, 7500)));
      const cl = Math.min(op, Math.max(0, n(v.clicks, 900)));
      return {
        primary: { label: "Click-to-Open Rate (CTOR)", value: fmtPct(op > 0 ? (cl / op) * 100 : 0, 2) },
        metrics: [
          { label: "Open Rate", value: fmtPct((op / del) * 100, 2) },
          { label: "Click-Through Rate (CTR)", value: fmtPct((cl / del) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "youtube-adsense-rpm-earnings-calc",
    hub: "seo",
    title: "YouTube AdSense RPM & Monthly Revenue Estimator",
    description: "Estimate monthly and annual YouTube Partner Program ad revenue from monthly views and niche RPM.",
    keywords: ["youtube rpm calculator", "youtube earnings estimator", "adsense revenue"],
    fields: [
      numField("viewsMo", "Monthly Monetized Views", 250000, { min: 0, max: 1e10 }),
      numField("rpmUsd", "Channel RPM ($ per 1,000 views)", 4.5, { min: 0.1, max: 100, step: 0.25 }),
    ],
    compute(v) {
      const revMo = (Math.max(0, n(v.viewsMo, 250000)) / 1000) * Math.max(0.1, n(v.rpmUsd, 4.5));
      return {
        primary: { label: "Estimated Monthly Revenue", value: fmtUsd(revMo, 0) },
        metrics: [{ label: "Annualized Run Rate", value: fmtUsd(revMo * 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "seo-traffic-value-ppc-equivalent-calc",
    hub: "seo",
    title: "SEO Organic Traffic Value (PPC Equivalent) Calculator",
    description: "Quantify monthly and annual equivalent Google Ads savings from your organic search clicks and average niche CPC.",
    keywords: ["seo traffic value", "organic ppc equivalent", "seo roi"],
    fields: [
      numField("orgClicksMo", "Monthly Organic Clicks", 40000, { min: 0, max: 1e10 }),
      numField("avgCpc", "Average Niche CPC ($)", 1.85, { min: 0.05, max: 500, step: 0.05 }),
    ],
    compute(v) {
      const valMo = Math.max(0, n(v.orgClicksMo, 40000)) * Math.max(0.05, n(v.avgCpc, 1.85));
      return {
        primary: { label: "Monthly Traffic Value", value: fmtUsd(valMo, 0) },
        metrics: [{ label: "Annual Equivalent Ad Spend", value: fmtUsd(valMo * 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "nps-net-promoter-score-calc",
    hub: "seo",
    title: "Net Promoter Score (NPS) Survey Calculator",
    description: "Calculate NPS (-100 to +100) from Promoters (9–10), Passives (7–8), and Detractors (0–6) counts.",
    keywords: ["nps calculator", "net promoter score", "customer loyalty"],
    fields: [
      numField("promoters", "Promoters (Score 9–10)", 140, { min: 0, max: 1e8 }),
      numField("passives", "Passives (Score 7–8)", 40, { min: 0, max: 1e8 }),
      numField("detractors", "Detractors (Score 0–6)", 20, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const p = Math.max(0, n(v.promoters, 140));
      const pa = Math.max(0, n(v.passives, 40));
      const d = Math.max(0, n(v.detractors, 20));
      const tot = Math.max(1, p + pa + d);
      const nps = ((p - d) / tot) * 100;
      return {
        primary: { label: "Net Promoter Score (NPS)", value: fmtNum(nps, 1) },
        metrics: [
          { label: "Promoters %", value: fmtPct((p / tot) * 100, 1) },
          { label: "Detractors %", value: fmtPct((d / tot) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cac-payback-period-months-calc",
    hub: "seo",
    title: "CAC Payback Period (Months) Marketing Calculator",
    description: "Calculate how many months of gross-margin revenue are required to recover Customer Acquisition Cost (CAC).",
    keywords: ["cac payback period", "marketing payback months", "saas growth"],
    fields: [
      numField("cac", "Customer Acquisition Cost ($)", 600, { min: 1, max: 1e7 }),
      numField("arpaMo", "Monthly ARPA / Revenue ($)", 80, { min: 1, max: 1e7 }),
      numField("gmPct", "Gross Margin (%)", 75, { min: 1, max: 100 }),
    ],
    compute(v) {
      const payback = Math.max(1, n(v.cac, 600)) / (Math.max(1, n(v.arpaMo, 80)) * (Math.max(1, n(v.gmPct, 75)) / 100));
      return {
        primary: { label: "CAC Payback Period", value: `${fmtNum(payback, 1)} months` },
        metrics: [{ label: "Benchmark", value: payback <= 12 ? "Efficient (≤ 12 mo)" : "Long (> 12 mo)" }],
      };
    },
  }),
  calcDef({
    slug: "viral-k-factor-growth-calc",
    hub: "seo",
    title: "Viral Coefficient (K-Factor) Referral Growth Calculator",
    description: "Compute product K-Factor = Invites per User × Invite Conversion Rate to test exponential viral growth.",
    keywords: ["k factor calculator", "viral coefficient", "referral loop"],
    fields: [
      numField("invites", "Avg Invites Sent per User", 4, { min: 0, max: 500, step: 0.2 }),
      numField("convPct", "Invite Acceptance Rate (%)", 28, { min: 0, max: 100 }),
    ],
    compute(v) {
      const k = Math.max(0, n(v.invites, 4)) * (Math.min(100, Math.max(0, n(v.convPct, 28))) / 100);
      return {
        primary: { label: "Viral K-Factor", value: fmtNum(k, 2) },
        metrics: [{ label: "Growth Regime", value: k >= 1 ? "Exponential Viral (K ≥ 1)" : "Amplified Word-of-Mouth (K < 1)" }],
      };
    },
  }),
  calcDef({
    slug: "podcast-cpm-ad-revenue-calc",
    hub: "seo",
    title: "Podcast Episode CPM Sponsorship Revenue Calculator",
    description: "Estimate per-episode and monthly podcast ad revenue from downloads per episode, ad slots, and CPM rate.",
    keywords: ["podcast cpm calculator", "podcast sponsorship", "audio ads"],
    fields: [
      numField("dlPerEp", "Downloads per Episode (30-day)", 15000, { min: 100, max: 1e8 }),
      numField("cpm", "Ad CPM ($ per 1,000 downloads)", 22, { min: 5, max: 200 }),
      numField("slots", "Ad Slots per Episode (Pre/Mid/Post)", 2, { min: 1, max: 10 }),
      numField("epsMo", "Episodes per Month", 4, { min: 1, max: 31 }),
    ],
    compute(v) {
      const perEp = (Math.max(100, n(v.dlPerEp, 15000)) / 1000) * Math.max(5, n(v.cpm, 22)) * Math.max(1, n(v.slots, 2));
      return {
        primary: { label: "Monthly Sponsorship Revenue", value: fmtUsd(perEp * Math.max(1, n(v.epsMo, 4)), 0) },
        metrics: [{ label: "Revenue per Episode", value: fmtUsd(perEp, 0) }],
      };
    },
  }),
];
