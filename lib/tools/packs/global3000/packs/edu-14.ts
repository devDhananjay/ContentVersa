import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "cone-volume-slant-lateral-area-calc",
    hub: "education",
    title: "Right Circular Cone Volume, Slant Height & Surface Area",
    description: "Calculate cone volume, slant height, lateral surface area, and total surface area from radius r and height h.",
    keywords: ["cone volume calculator", "cone surface area", "3d geometry"],
    fields: [
      numField("r", "Base Radius (r)", 5, { min: 0.01, max: 1e6 }),
      numField("h", "Vertical Height (h)", 12, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.r, 5)), h = Math.max(0.01, n(v.h, 12));
      const slant = Math.hypot(r, h);
      const vol = (Math.PI * r * r * h) / 3;
      const totArea = Math.PI * r * (r + slant);
      return {
        primary: { label: "Cone Volume", value: fmtNum(vol, 3) },
        metrics: [
          { label: "Slant Height (l)", value: fmtNum(slant, 3) },
          { label: "Total Surface Area", value: fmtNum(totArea, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hemisphere-volume-surface-area-calc",
    hub: "education",
    title: "Hemisphere Volume & Total Surface Area Calculator",
    description: "Calculate hemisphere volume (2/3·πr³), curved area (2πr²), and total closed surface area (3πr²).",
    keywords: ["hemisphere volume calculator", "half sphere area", "geometry"],
    fields: [numField("r", "Radius (r)", 7, { min: 0.01, max: 1e6 })],
    compute(v) {
      const r = Math.max(0.01, n(v.r, 7));
      return {
        primary: { label: "Hemisphere Volume", value: fmtNum((2 / 3) * Math.PI * Math.pow(r, 3), 3) },
        metrics: [
          { label: "Curved Area (2πr²)", value: fmtNum(2 * Math.PI * r * r, 3) },
          { label: "Total Closed Area (3πr²)", value: fmtNum(3 * Math.PI * r * r, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hexagonal-prism-volume-area-calc",
    hub: "education",
    title: "Regular Hexagonal Prism Volume & Surface Area Calc",
    description: "Calculate volume and surface area of a regular hexagonal prism (bolt head, honeycomb cell) from side a and height h.",
    keywords: ["hexagonal prism calculator", "hexagon volume", "geometry"],
    fields: [
      numField("a", "Hexagon Side Length (a)", 4, { min: 0.01, max: 1e6 }),
      numField("h", "Prism Height (h)", 10, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 4)), h = Math.max(0.01, n(v.h, 10));
      const baseArea = ((3 * Math.sqrt(3)) / 2) * a * a;
      const vol = baseArea * h;
      const sa = 2 * baseArea + 6 * a * h;
      return {
        primary: { label: "Hexagonal Prism Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Total Surface Area", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "law-of-cosines-triangle-side-calc",
    hub: "education",
    title: "Law of Cosines Third Side (c² = a² + b² − 2ab cos C) Calc",
    description: "Find the missing third side c of any triangle given two sides (a, b) and included angle C (degrees).",
    keywords: ["law of cosines calculator", "sas triangle", "trigonometry"],
    fields: [
      numField("a", "Side a", 10, { min: 0.01, max: 1e6 }),
      numField("b", "Side b", 14, { min: 0.01, max: 1e6 }),
      numField("angleC", "Included Angle C (degrees)", 60, { min: 0.1, max: 179.9 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 10)), b = Math.max(0.01, n(v.b, 14));
      const rad = (Math.min(179.9, Math.max(0.1, n(v.angleC, 60))) * Math.PI) / 180;
      const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));
      return {
        primary: { label: "Third Side (c)", value: fmtNum(c, 4) },
        metrics: [{ label: "Triangle Area", value: fmtNum(0.5 * a * b * Math.sin(rad), 3) }],
      };
    },
  }),
  calcDef({
    slug: "point-to-line-2d-distance-calc",
    hub: "education",
    title: "Point-to-Line Perpendicular Distance (Ax + By + C = 0)",
    description: "Calculate shortest perpendicular distance from point (x₀, y₀) to line Ax + By + C = 0.",
    keywords: ["point to line distance", "analytic geometry", "perpendicular distance"],
    fields: [
      numField("x0", "Point x₀", 3, { min: -1e6, max: 1e6 }),
      numField("y0", "Point y₀", 4, { min: -1e6, max: 1e6 }),
      numField("A", "Line Coeff A", 2, { min: -1e5, max: 1e5 }),
      numField("B", "Line Coeff B", -5, { min: -1e5, max: 1e5 }),
      numField("C", "Line Constant C", 7, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const a = n(v.A, 2), b = n(v.B, -5), c = n(v.C, 7);
      const denom = Math.hypot(a, b);
      if (denom < 1e-12) return { primary: { label: "Distance", value: "Invalid line (A=B=0)" }, metrics: [] };
      const d = Math.abs(a * n(v.x0, 3) + b * n(v.y0, 4) + c) / denom;
      return {
        primary: { label: "Perpendicular Distance", value: fmtNum(d, 4) },
        metrics: [{ label: "Line Normal Magnitude √(A²+B²)", value: fmtNum(denom, 4) }],
      };
    },
  }),
  calcDef({
    slug: "sum-of-squares-cubes-series-calc",
    hub: "education",
    title: "Sum of First N Integers, Squares (Σk²) & Cubes (Σk³)",
    description: "Compute exact closed-form sums Σk, Σk², and Σk³ from 1 to N.",
    keywords: ["sum of squares calculator", "sum of cubes", "math series"],
    fields: [numField("n", "Upper Limit N", 100, { min: 1, max: 100000 })],
    compute(v) {
      const k = Math.min(100000, Math.max(1, Math.round(n(v.n, 100))));
      const s1 = (k * (k + 1)) / 2;
      const s2 = (k * (k + 1) * (2 * k + 1)) / 6;
      const s3 = s1 * s1;
      return {
        primary: { label: `Sum of Squares (1²..${k}²)`, value: fmtNum(s2, 0) },
        metrics: [
          { label: `Sum of Integers (1..${k})`, value: fmtNum(s1, 0) },
          { label: `Sum of Cubes (1³..${k}³)`, value: fmtNum(s3, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "gcd-lcm-euclidean-two-numbers-calc",
    hub: "education",
    title: "GCD (HCF) & LCM of Two Integers Calculator",
    description: "Compute Greatest Common Divisor (Euclidean algorithm) and Least Common Multiple for any two positive integers.",
    keywords: ["gcd lcm calculator", "hcf lcm", "number theory"],
    fields: [
      numField("a", "First Integer (a)", 48, { min: 1, max: 1e12 }),
      numField("b", "Second Integer (b)", 180, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const a = Math.max(1, Math.round(n(v.a, 48))), b = Math.max(1, Math.round(n(v.b, 180)));
      let x = a, y = b;
      while (y) { const t = y; y = x % y; x = t; }
      const lcm = (a / x) * b;
      return {
        primary: { label: "GCD / HCF", value: fmtNum(x, 0) },
        metrics: [{ label: "LCM", value: fmtNum(lcm, 0) }],
      };
    },
  }),
  calcDef({
    slug: "kinetic-potential-energy-mechanics-calc",
    hub: "education",
    title: "Kinetic Energy (½mv²) & Gravitational Potential Energy (mgh)",
    description: "Calculate mechanical kinetic energy and gravitational potential energy in Joules and kJ.",
    keywords: ["kinetic energy calculator", "potential energy mgh", "physics"],
    fields: [
      numField("massKg", "Mass m (kg)", 75, { min: 0.001, max: 1e9 }),
      numField("vel", "Speed v (m/s)", 12, { min: 0, max: 1e6 }),
      numField("heightM", "Height h (m)", 10, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const m = Math.max(0.001, n(v.massKg, 75));
      const ke = 0.5 * m * Math.pow(Math.max(0, n(v.vel, 12)), 2);
      const pe = m * 9.80665 * Math.max(0, n(v.heightM, 10));
      return {
        primary: { label: "Kinetic Energy (KE)", value: `${fmtNum(ke, 2)} J` },
        metrics: [
          { label: "Potential Energy (PE)", value: `${fmtNum(pe, 2)} J` },
          { label: "Total Mechanical Energy", value: `${fmtNum((ke + pe) / 1000, 3)} kJ` },
        ],
      };
    },
  }),
  calcDef({
    slug: "combined-gas-law-p2-calc",
    hub: "education",
    title: "Combined Gas Law (P₁V₁/T₁ = P₂V₂/T₂) Pressure Calculator",
    description: "Solve for final gas pressure P₂ after simultaneous volume and temperature (°C) changes.",
    keywords: ["combined gas law calculator", "p1v1/t1=p2v2/t2", "chemistry"],
    fields: [
      numField("p1", "Initial Pressure P₁ (kPa)", 101.3, { min: 0.1, max: 1e6 }),
      numField("v1", "Initial Volume V₁ (L)", 10, { min: 0.01, max: 1e6 }),
      numField("t1C", "Initial Temp T₁ (°C)", 25, { min: -250, max: 3000 }),
      numField("v2", "Final Volume V₂ (L)", 4, { min: 0.01, max: 1e6 }),
      numField("t2C", "Final Temp T₂ (°C)", 100, { min: -250, max: 3000 }),
    ],
    compute(v) {
      const t1 = Math.max(1, n(v.t1C, 25) + 273.15);
      const t2 = Math.max(1, n(v.t2C, 100) + 273.15);
      const p2 = (Math.max(0.1, n(v.p1, 101.3)) * Math.max(0.01, n(v.v1, 10)) * t2) / (t1 * Math.max(0.01, n(v.v2, 4)));
      return {
        primary: { label: "Final Pressure (P₂)", value: `${fmtNum(p2, 2)} kPa` },
        metrics: [{ label: "Atmospheres (atm)", value: `${fmtNum(p2 / 101.325, 3)} atm` }],
      };
    },
  }),
  calcDef({
    slug: "faraday-electrolysis-mass-deposited-calc",
    hub: "education",
    title: "Faraday's Law of Electrolysis Mass Deposited Calc",
    description: "Calculate metal mass plated/deposited at an electrode from current (A), time (min), molar mass, and valence n.",
    keywords: ["faraday electrolysis calculator", "electroplating mass", "chemistry"],
    fields: [
      numField("amps", "Current I (Amps)", 5, { min: 0.01, max: 10000 }),
      numField("mins", "Time (Minutes)", 30, { min: 0.1, max: 10000 }),
      numField("molarMass", "Molar Mass M (g/mol, Cu=63.55)", 63.55, { min: 1, max: 300 }),
      numField("valence", "Ion Valence Electrons (n, Cu²⁺=2)", 2, { min: 1, max: 8 }),
    ],
    compute(v) {
      const q = Math.max(0.01, n(v.amps, 5)) * Math.max(0.1, n(v.mins, 30)) * 60;
      const massG = (q * Math.max(1, n(v.molarMass, 63.55))) / (Math.max(1, Math.round(n(v.valence, 2))) * 96485.33);
      return {
        primary: { label: "Mass Deposited", value: `${fmtNum(massG, 3)} g` },
        metrics: [{ label: "Total Charge Passed", value: `${fmtNum(q, 0)} C` }],
      };
    },
  }),
  calcDef({
    slug: "percent-yield-experimental-error-calc",
    hub: "education",
    title: "Chemistry Percent Yield & Experimental Percent Error Calc",
    description: "Calculate lab reaction percent yield and absolute percent error between measured and theoretical values.",
    keywords: ["percent yield calculator", "percent error", "chemistry lab"],
    fields: [
      numField("actual", "Actual / Experimental Value", 18.4, { min: 0, max: 1e9 }),
      numField("theoretical", "Theoretical / Expected Value", 20.0, { min: 0.0001, max: 1e9 }),
    ],
    compute(v) {
      const act = Math.max(0, n(v.actual, 18.4));
      const theo = Math.max(0.0001, n(v.theoretical, 20.0));
      const yld = (act / theo) * 100;
      const err = (Math.abs(act - theo) / theo) * 100;
      return {
        primary: { label: "Percent Yield", value: fmtPct(yld, 2) },
        metrics: [{ label: "Absolute Percent Error", value: fmtPct(err, 2) }],
      };
    },
  }),
];
