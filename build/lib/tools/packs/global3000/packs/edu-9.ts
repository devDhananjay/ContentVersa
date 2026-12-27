import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import { normalCdf } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

function factorial(k: number): number {
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
}

function nCr(nVal: number, kVal: number): number {
  if (kVal < 0 || kVal > nVal) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(kVal, nVal - kVal); i++) {
    res = (res * (nVal - i + 1)) / i;
  }
  return res;
}

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "matrix-3x3-determinant-calc",
    hub: "education",
    title: "3×3 Matrix Determinant & Trace Calculator",
    description: "Calculate the exact determinant and trace of any 3×3 matrix.",
    keywords: ["3x3 matrix determinant", "linear algebra", "sarrus rule"],
    fields: [
      numField("a11", "a11", 2, { min: -1e5, max: 1e5 }),
      numField("a12", "a12", 1, { min: -1e5, max: 1e5 }),
      numField("a13", "a13", 3, { min: -1e5, max: 1e5 }),
      numField("a21", "a21", 0, { min: -1e5, max: 1e5 }),
      numField("a22", "a22", 4, { min: -1e5, max: 1e5 }),
      numField("a23", "a23", -1, { min: -1e5, max: 1e5 }),
      numField("a31", "a31", 5, { min: -1e5, max: 1e5 }),
      numField("a32", "a32", 2, { min: -1e5, max: 1e5 }),
      numField("a33", "a33", 1, { min: -1e5, max: 1e5 }),
    ],
    compute(v) {
      const a11 = n(v.a11, 2), a12 = n(v.a12, 1), a13 = n(v.a13, 3);
      const a21 = n(v.a21, 0), a22 = n(v.a22, 4), a23 = n(v.a23, -1);
      const a31 = n(v.a31, 5), a32 = n(v.a32, 2), a33 = n(v.a33, 1);
      const det = a11 * (a22 * a33 - a23 * a32) - a12 * (a21 * a33 - a23 * a31) + a13 * (a21 * a32 - a22 * a31);
      return {
        primary: { label: "Determinant", value: fmtNum(det, 4) },
        metrics: [
          { label: "Trace", value: fmtNum(a11 + a22 + a33, 4) },
          { label: "Invertible?", value: Math.abs(det) > 1e-12 ? "Yes (det ≠ 0)" : "No (Singular)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "line-2d-slope-distance-midpoint-calc",
    hub: "education",
    title: "2D Coordinate Slope, Distance & Midpoint Calculator",
    description: "Find Euclidean distance, slope m, y-intercept b, and midpoint between two points (x₁, y₁) and (x₂, y₂).",
    keywords: ["slope distance midpoint calculator", "coordinate geometry", "line equation"],
    fields: [
      numField("x1", "x₁", 2, { min: -1e6, max: 1e6 }),
      numField("y1", "y₁", 3, { min: -1e6, max: 1e6 }),
      numField("x2", "x₂", 8, { min: -1e6, max: 1e6 }),
      numField("y2", "y₂", 15, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const x1 = n(v.x1, 2), y1 = n(v.y1, 3), x2 = n(v.x2, 8), y2 = n(v.y2, 15);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const dx = x2 - x1;
      const slope = Math.abs(dx) < 1e-12 ? "Vertical (∞)" : fmtNum((y2 - y1) / dx, 4);
      const mid = `(${fmtNum((x1 + x2) / 2, 2)}, ${fmtNum((y1 + y2) / 2, 2)})`;
      return {
        primary: { label: "Euclidean Distance", value: fmtNum(dist, 4) },
        metrics: [
          { label: "Slope (m)", value: slope },
          { label: "Midpoint", value: mid },
        ],
      };
    },
  }),
  calcDef({
    slug: "ellipse-area-ramanujan-perimeter-calc",
    hub: "education",
    title: "Ellipse Area, Eccentricity & Perimeter Calculator",
    description: "Compute exact ellipse area, eccentricity, and Ramanujan perimeter from semi-major and semi-minor axes.",
    keywords: ["ellipse perimeter calculator", "ellipse area", "ramanujan formula"],
    fields: [
      numField("a", "Semi-Major Axis (a)", 10, { min: 0.01, max: 1e6 }),
      numField("b", "Semi-Minor Axis (b)", 6, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 10));
      const b = Math.max(0.01, n(v.b, 6));
      const area = Math.PI * a * b;
      const h = Math.pow(a - b, 2) / Math.pow(a + b, 2);
      const perim = Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
      const major = Math.max(a, b), minor = Math.min(a, b);
      const ecc = Math.sqrt(1 - (minor * minor) / (major * major));
      return {
        primary: { label: "Ellipse Area", value: fmtNum(area, 4) },
        metrics: [
          { label: "Perimeter (Ramanujan)", value: fmtNum(perim, 4) },
          { label: "Eccentricity (e)", value: fmtNum(ecc, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cone-frustum-volume-area-calc",
    hub: "education",
    title: "Truncated Cone (Frustum) Volume & Surface Area Calc",
    description: "Calculate volume, slant height, and lateral surface area of a conical frustum from radii R₁, R₂ and height h.",
    keywords: ["frustum volume calculator", "truncated cone", "bucket volume"],
    fields: [
      numField("r1", "Bottom Radius R₁", 8, { min: 0.01, max: 1e5 }),
      numField("r2", "Top Radius R₂", 4, { min: 0, max: 1e5 }),
      numField("h", "Vertical Height h", 12, { min: 0.01, max: 1e5 }),
    ],
    compute(v) {
      const r1 = Math.max(0.01, n(v.r1, 8));
      const r2 = Math.max(0, n(v.r2, 4));
      const h = Math.max(0.01, n(v.h, 12));
      const vol = (Math.PI * h * (r1 * r1 + r1 * r2 + r2 * r2)) / 3;
      const slant = Math.hypot(r1 - r2, h);
      const latArea = Math.PI * (r1 + r2) * slant;
      return {
        primary: { label: "Frustum Volume", value: fmtNum(vol, 3) },
        metrics: [
          { label: "Slant Height", value: fmtNum(slant, 3) },
          { label: "Lateral Surface Area", value: fmtNum(latArea, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "regular-polygon-ngon-geometry-calc",
    hub: "education",
    title: "Regular Polygon (N-gon) Area & Interior Angle Calc",
    description: "Compute area, perimeter, interior angle, and exterior angle for any regular n-sided polygon.",
    keywords: ["regular polygon calculator", "interior angle n-gon", "hexagon octagon area"],
    fields: [
      numField("sides", "Number of Sides (n ≥ 3)", 6, { min: 3, max: 1000 }),
      numField("sideLen", "Side Length (s)", 10, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const nSides = Math.max(3, Math.round(n(v.sides, 6)));
      const s = Math.max(0.01, n(v.sideLen, 10));
      const area = (nSides * s * s) / (4 * Math.tan(Math.PI / nSides));
      const intAngle = ((nSides - 2) * 180) / nSides;
      return {
        primary: { label: "Polygon Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Perimeter", value: fmtNum(nSides * s, 2) },
          { label: "Each Interior Angle", value: `${fmtNum(intAngle, 2)}°` },
        ],
      };
    },
  }),
  calcDef({
    slug: "arithmetic-progression-ap-sum-calc",
    hub: "education",
    title: "Arithmetic Progression (AP) nth Term & Sum Calculator",
    description: "Find the nth term a_n and sum S_n of an arithmetic sequence from first term a₁ and common difference d.",
    keywords: ["arithmetic progression calculator", "ap sum nth term", "math sequence"],
    fields: [
      numField("a1", "First Term (a₁)", 5, { min: -1e7, max: 1e7 }),
      numField("d", "Common Difference (d)", 3, { min: -1e7, max: 1e7 }),
      numField("nTerms", "Number of Terms (n)", 20, { min: 1, max: 1e6 }),
    ],
    compute(v) {
      const a1 = n(v.a1, 5), d = n(v.d, 3), k = Math.max(1, Math.round(n(v.nTerms, 20)));
      const an = a1 + (k - 1) * d;
      const sum = (k / 2) * (a1 + an);
      return {
        primary: { label: `Sum of ${k} Terms (S_n)`, value: fmtNum(sum, 2) },
        metrics: [{ label: `nth Term (a_${k})`, value: fmtNum(an, 2) }],
      };
    },
  }),
  calcDef({
    slug: "geometric-progression-gp-sum-calc",
    hub: "education",
    title: "Geometric Progression (GP) nth Term & Sum Calculator",
    description: "Calculate nth term, finite sum S_n, and infinite sum S_∞ (when |r| < 1) for a geometric series.",
    keywords: ["geometric progression calculator", "gp infinite sum", "geometric series"],
    fields: [
      numField("a1", "First Term (a₁)", 4, { min: -1e6, max: 1e6 }),
      numField("r", "Common Ratio (r)", 0.5, { min: -100, max: 100, step: 0.1 }),
      numField("nTerms", "Number of Terms (n)", 8, { min: 1, max: 200 }),
    ],
    compute(v) {
      const a1 = n(v.a1, 4), r = n(v.r, 0.5), k = Math.max(1, Math.round(n(v.nTerms, 8)));
      const an = a1 * Math.pow(r, k - 1);
      const sum = Math.abs(r - 1) < 1e-12 ? a1 * k : (a1 * (1 - Math.pow(r, k))) / (1 - r);
      const inf = Math.abs(r) < 1 ? fmtNum(a1 / (1 - r), 4) : "Diverges (|r| ≥ 1)";
      return {
        primary: { label: `Finite Sum (S_${k})`, value: fmtNum(sum, 4) },
        metrics: [
          { label: `nth Term (a_${k})`, value: fmtNum(an, 4) },
          { label: "Infinite Sum (S_∞)", value: inf },
        ],
      };
    },
  }),
  calcDef({
    slug: "poisson-probability-pmf-calc",
    hub: "education",
    title: "Poisson Probability Distribution P(X = k) Calculator",
    description: "Calculate exact and cumulative Poisson probabilities from average event rate λ and count k.",
    keywords: ["poisson distribution calculator", "lambda probability", "event rate"],
    fields: [
      numField("lambda", "Average Rate λ (events/interval)", 3.5, { min: 0.01, max: 100, step: 0.1 }),
      numField("k", "Observed Count k (0–50)", 4, { min: 0, max: 50 }),
    ],
    compute(v) {
      const lam = Math.max(0.01, n(v.lambda, 3.5));
      const kk = Math.min(50, Math.max(0, Math.round(n(v.k, 4))));
      const pmf = (i: number) => (Math.pow(lam, i) * Math.exp(-lam)) / factorial(i);
      let cdf = 0;
      for (let i = 0; i <= kk; i++) cdf += pmf(i);
      return {
        primary: { label: `Exact P(X = ${kk})`, value: fmtPct(pmf(kk) * 100, 3) },
        metrics: [{ label: `Cumulative P(X ≤ ${kk})`, value: fmtPct(cdf * 100, 3) }],
      };
    },
  }),
  calcDef({
    slug: "cohens-d-effect-size-calc",
    hub: "education",
    title: "Cohen's d Effect Size Calculator (Two Groups)",
    description: "Measure standardized mean difference (Cohen's d) between treatment and control groups.",
    keywords: ["cohens d calculator", "effect size", "research statistics"],
    fields: [
      numField("m1", "Group 1 Mean (μ₁)", 78, { min: -1e7, max: 1e7 }),
      numField("m2", "Group 2 Mean (μ₂)", 72, { min: -1e7, max: 1e7 }),
      numField("sd1", "Group 1 Std Dev (s₁)", 10, { min: 0.01, max: 1e7 }),
      numField("sd2", "Group 2 Std Dev (s₂)", 12, { min: 0.01, max: 1e7 }),
    ],
    compute(v) {
      const sdPooled = Math.sqrt((Math.pow(Math.max(0.01, n(v.sd1, 10)), 2) + Math.pow(Math.max(0.01, n(v.sd2, 12)), 2)) / 2);
      const d = (n(v.m1, 78) - n(v.m2, 72)) / sdPooled;
      const absD = Math.abs(d);
      const mag = absD >= 0.8 ? "Large (≥ 0.8)" : absD >= 0.5 ? "Medium (0.5–0.79)" : absD >= 0.2 ? "Small (0.2–0.49)" : "Negligible (< 0.2)";
      return {
        primary: { label: "Cohen's d", value: fmtNum(d, 3) },
        metrics: [{ label: "Magnitude", value: mag }],
      };
    },
  }),
  calcDef({
    slug: "odds-ratio-relative-risk-calc",
    hub: "education",
    title: "2×2 Odds Ratio & Relative Risk Calculator",
    description: "Compute Odds Ratio (OR) and Relative Risk (RR) from a 2×2 clinical/epidemiology contingency table.",
    keywords: ["odds ratio calculator", "relative risk", "epidemiology 2x2"],
    fields: [
      numField("a", "Exposed + Outcome (a)", 30, { min: 0, max: 1e8 }),
      numField("b", "Exposed + No Outcome (b)", 70, { min: 1, max: 1e8 }),
      numField("c", "Unexposed + Outcome (c)", 15, { min: 0, max: 1e8 }),
      numField("d", "Unexposed + No Outcome (d)", 85, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const a = Math.max(0.5, n(v.a, 30)), b = Math.max(0.5, n(v.b, 70)), c = Math.max(0.5, n(v.c, 15)), d = Math.max(0.5, n(v.d, 85));
      const or = (a * d) / (b * c);
      const rr = (a / (a + b)) / (c / (c + d));
      return {
        primary: { label: "Odds Ratio (OR)", value: fmtNum(or, 3) },
        metrics: [{ label: "Relative Risk (RR)", value: fmtNum(rr, 3) }],
      };
    },
  }),
  calcDef({
    slug: "complex-number-rectangular-polar-calc",
    hub: "education",
    title: "Complex Number Rectangular (a + bi) to Polar (r ∠ θ)",
    description: "Convert a complex number from rectangular form a + bi to polar magnitude r and phase angle θ (degrees & radians).",
    keywords: ["complex number polar", "rectangular to polar", "phasor angle"],
    fields: [
      numField("re", "Real Part (a)", 3, { min: -1e7, max: 1e7 }),
      numField("im", "Imaginary Part (b)", 4, { min: -1e7, max: 1e7 }),
    ],
    compute(v) {
      const a = n(v.re, 3), b = n(v.im, 4);
      const r = Math.hypot(a, b);
      const rad = Math.atan2(b, a);
      const deg = (rad * 180) / Math.PI;
      return {
        primary: { label: "Polar Form", value: `${fmtNum(r, 4)} ∠ ${fmtNum(deg, 2)}°` },
        metrics: [{ label: "Phase Angle (Radians)", value: `${fmtNum(rad, 4)} rad` }],
      };
    },
  }),
  calcDef({
    slug: "modular-exponentiation-gcd-calc",
    hub: "education",
    title: "Modular Exponentiation (a^b mod m) Calculator",
    description: "Compute exact (a^b) mod m using fast binary exponentiation for cryptography and number theory.",
    keywords: ["modular exponentiation", "a^b mod m", "number theory"],
    fields: [
      numField("base", "Base (a)", 7, { min: 0, max: 1e7 }),
      numField("exp", "Exponent (b)", 256, { min: 0, max: 1e6 }),
      numField("mod", "Modulus (m ≥ 2)", 1000000007, { min: 2, max: 1e12 }),
    ],
    compute(v) {
      let a = BigInt(Math.max(0, Math.round(n(v.base, 7))));
      let b = BigInt(Math.max(0, Math.round(n(v.exp, 256))));
      const m = BigInt(Math.max(2, Math.round(n(v.mod, 1000000007))));
      let res = 1n;
      a = a % m;
      while (b > 0n) {
        if (b & 1n) res = (res * a) % m;
        a = (a * a) % m;
        b >>= 1n;
      }
      return {
        primary: { label: "Result (a^b mod m)", value: res.toString() },
        metrics: [{ label: "Modulus", value: m.toString() }],
      };
    },
  }),
  calcDef({
    slug: "logarithm-any-base-calc",
    hub: "education",
    title: "Logarithm Base-b (log_b x) & Antilog Calculator",
    description: "Compute log_b(x), natural log ln(x), and common log₁₀(x) for any positive base b ≠ 1.",
    keywords: ["log base b calculator", "change of base", "logarithm"],
    fields: [
      numField("base", "Base (b > 0, b ≠ 1)", 2, { min: 0.0001, max: 1e7 }),
      numField("x", "Value (x > 0)", 1024, { min: 0.0001, max: 1e12 }),
    ],
    compute(v) {
      const b = Math.max(0.0001, n(v.base, 2));
      const x = Math.max(0.0001, n(v.x, 1024));
      const val = Math.abs(b - 1) < 1e-9 ? 0 : Math.log(x) / Math.log(b);
      return {
        primary: { label: `log_${fmtNum(b, 2)}(${fmtNum(x, 2)})`, value: fmtNum(val, 6) },
        metrics: [{ label: "Natural Log ln(x)", value: fmtNum(Math.log(x), 6) }],
      };
    },
  }),
  calcDef({
    slug: "projectile-motion-range-height-calc",
    hub: "education",
    title: "Projectile Motion Range, Max Height & Flight Time Calc",
    description: "Calculate horizontal range, apex height, and total flight time for a projectile launched at speed v₀ and angle θ.",
    keywords: ["projectile motion calculator", "trajectory range", "kinematics physics"],
    fields: [
      numField("v0", "Launch Speed v₀ (m/s)", 30, { min: 0.1, max: 5000 }),
      numField("angleDeg", "Launch Angle θ (degrees)", 45, { min: 0, max: 90 }),
      numField("h0", "Initial Height h₀ (m)", 0, { min: 0, max: 10000 }),
    ],
    compute(v) {
      const v0 = Math.max(0.1, n(v.v0, 30));
      const th = (Math.min(90, Math.max(0, n(v.angleDeg, 45))) * Math.PI) / 180;
      const h0 = Math.max(0, n(v.h0, 0));
      const g = 9.80665;
      const vx = v0 * Math.cos(th);
      const vy = v0 * Math.sin(th);
      const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
      const range = vx * tFlight;
      const maxH = h0 + (vy * vy) / (2 * g);
      return {
        primary: { label: "Horizontal Range", value: `${fmtNum(range, 2)} m` },
        metrics: [
          { label: "Max Height", value: `${fmtNum(maxH, 2)} m` },
          { label: "Flight Time", value: `${fmtNum(tFlight, 2)} s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "z-score-p-value-normal-calc",
    hub: "education",
    title: "Z-Score to Percentile & Two-Tailed P-Value Calculator",
    description: "Convert a standard normal Z-score into cumulative percentile, one-tailed, and two-tailed p-values.",
    keywords: ["z score to p value", "normal distribution percentile", "statistics"],
    fields: [numField("z", "Z-Score", 1.96, { min: -8, max: 8, step: 0.01 })],
    compute(v) {
      const z = n(v.z, 1.96);
      const cdf = normalCdf(z);
      const oneTail = z >= 0 ? 1 - cdf : cdf;
      const twoTail = Math.min(1, 2 * oneTail);
      return {
        primary: { label: "Two-Tailed P-Value", value: fmtNum(twoTail, 5) },
        metrics: [
          { label: "Percentile P(Z ≤ z)", value: fmtPct(cdf * 100, 2) },
          { label: "One-Tailed P-Value", value: fmtNum(oneTail, 5) },
        ],
      };
    },
  }),
];
