import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, n, numField } from "./helpers";

const POLY_SPECS = [
  { slug: "pentagon-area-perimeter-calc", name: "Regular Pentagon (5-Side)", sides: 5 },
  { slug: "hexagon-area-perimeter-calc", name: "Regular Hexagon (6-Side)", sides: 6 },
  { slug: "heptagon-area-perimeter-calc", name: "Regular Heptagon (7-Side)", sides: 7 },
  { slug: "octagon-area-perimeter-calc", name: "Regular Octagon (8-Side)", sides: 8 },
  { slug: "nonagon-area-perimeter-calc", name: "Regular Nonagon (9-Side)", sides: 9 },
  { slug: "decagon-area-perimeter-calc", name: "Regular Decagon (10-Side)", sides: 10 },
  { slug: "dodecagon-area-perimeter-calc", name: "Regular Dodecagon (12-Side)", sides: 12 },
];

const polyTools: CalcToolDef[] = POLY_SPECS.map((p) =>
  calcDef({
    slug: p.slug,
    hub: "education",
    title: `${p.name} Area & Perimeter Calculator`,
    description: `Calculate exact area, perimeter, apothem, and interior angle of a ${p.name.toLowerCase()} from side length s.`,
    keywords: [p.slug.replaceAll("-", " "), "polygon area", "geometry"],
    fields: [numField("side", "Side Length (s)", 10, { min: 0.01, step: 1 })],
    compute: (v) => {
      const s = Math.max(0.01, n(v.side, 10));
      const perim = p.sides * s;
      const apothem = s / (2 * Math.tan(Math.PI / p.sides));
      const area = (perim * apothem) / 2;
      const angle = ((p.sides - 2) * 180) / p.sides;
      return {
        primary: { label: "Area", value: fmtNum(area, 3), hint: `Perimeter: ${fmtNum(perim, 2)} · Interior angle: ${fmtNum(angle, 2)}°` },
        metrics: [{ label: "Apothem (Inradius)", value: fmtNum(apothem, 3) }],
      };
    },
  })
);

const TRIG_SPECS = [
  { slug: "trig-sine-cosine-tangent-calc", name: "Sine, Cosine & Tangent (sin/cos/tan)", fn: (rad: number) => ({ a: Math.sin(rad), b: Math.cos(rad), c: Math.tan(rad), la: "sin(θ)", lb: "cos(θ)", lc: "tan(θ)" }) },
  { slug: "trig-cosecant-secant-cotangent", name: "Cosecant, Secant & Cotangent (csc/sec/cot)", fn: (rad: number) => ({ a: 1 / (Math.sin(rad) || 1e-9), b: 1 / (Math.cos(rad) || 1e-9), c: 1 / (Math.tan(rad) || 1e-9), la: "csc(θ)", lb: "sec(θ)", lc: "cot(θ)" }) },
  { slug: "hyperbolic-sinh-cosh-tanh-calc", name: "Hyperbolic Functions (sinh/cosh/tanh)", fn: (x: number) => ({ a: Math.sinh(x), b: Math.cosh(x), c: Math.tanh(x), la: "sinh(x)", lb: "cosh(x)", lc: "tanh(x)" }) },
];

const trigTools: CalcToolDef[] = TRIG_SPECS.map((t) =>
  calcDef({
    slug: t.slug,
    hub: "education",
    title: `${t.name} Calculator`,
    description: `Compute exact ${t.name} values for any input angle in degrees or real number x.`,
    keywords: [t.slug.replaceAll("-", " "), "trigonometry calculator"],
    fields: [numField("deg", "Angle (Degrees) or x", 45, { step: 5 })],
    compute: (v) => {
      const inp = n(v.deg, 45);
      const rad = t.slug.startsWith("hyperbolic") ? clamp(inp, -20, 20) : (inp * Math.PI) / 180;
      const r = t.fn(rad);
      return {
        primary: { label: r.la, value: fmtNum(r.a, 6), hint: `${r.lb} = ${fmtNum(r.b, 6)} | ${r.lc} = ${fmtNum(r.c, 6)}` },
      };
    },
  })
);

export const global1000MathScienceCalc: CalcToolDef[] = [
  ...polyTools,
  ...trigTools,
  calcDef({
    slug: "torus-volume-surface-area-calc",
    hub: "education",
    title: "Torus (Donut) Volume & Surface Area Calculator",
    description: "Calculate volume (2π²Rr²) and surface area (4π²Rr) of a torus from major radius R and minor tube radius r.",
    keywords: ["torus volume", "torus surface area", "3d geometry"],
    fields: [
      numField("majorR", "Major Radius R", 10, { min: 0.1, step: 1 }),
      numField("minorR", "Tube Radius r", 3, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const R = Math.max(0.1, n(v.majorR, 10)), r = Math.max(0.1, n(v.minorR, 3));
      const vol = 2 * Math.PI ** 2 * R * r * r;
      const sa = 4 * Math.PI ** 2 * R * r;
      return { primary: { label: "Torus Volume", value: fmtNum(vol, 3), hint: `Surface Area: ${fmtNum(sa, 3)}` } };
    },
  }),
  calcDef({
    slug: "cone-frustum-volume-surface-calc",
    hub: "education",
    title: "Frustum of a Cone Volume & Lateral Area Calculator",
    description: "Calculate volume and slant surface area of a truncated cone from top radius r₁, bottom radius r₂, and height h.",
    keywords: ["frustum volume", "truncated cone", "bucket volume"],
    fields: [
      numField("r1", "Top Radius r₁", 4, { min: 0.1, step: 0.5 }),
      numField("r2", "Bottom Radius r₂", 8, { min: 0.1, step: 0.5 }),
      numField("h", "Height h", 12, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const r1 = Math.max(0.1, n(v.r1, 4)), r2 = Math.max(0.1, n(v.r2, 8)), h = Math.max(0.1, n(v.h, 12));
      const vol = (Math.PI * h * (r1 * r1 + r1 * r2 + r2 * r2)) / 3;
      const slant = Math.hypot(h, r2 - r1);
      const lat = Math.PI * (r1 + r2) * slant;
      return { primary: { label: "Frustum Volume", value: fmtNum(vol, 3), hint: `Lateral Surface Area: ${fmtNum(lat, 3)} (Slant: ${fmtNum(slant, 2)})` } };
    },
  }),
  calcDef({
    slug: "square-pyramid-volume-surface-calc",
    hub: "education",
    title: "Square Pyramid Volume & Surface Area Calculator",
    description: "Calculate volume (⅓b²h), slant height, and total surface area of a right square pyramid.",
    keywords: ["square pyramid volume", "pyramid surface area", "3d geometry"],
    fields: [
      numField("base", "Base Edge Length (b)", 10, { min: 0.1, step: 1 }),
      numField("height", "Vertical Height (h)", 12, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const b = Math.max(0.1, n(v.base, 10)), h = Math.max(0.1, n(v.height, 12));
      const vol = (b * b * h) / 3;
      const slant = Math.hypot(h, b / 2);
      const sa = b * b + 2 * b * slant;
      return { primary: { label: "Pyramid Volume", value: fmtNum(vol, 3), hint: `Total Surface Area: ${fmtNum(sa, 3)}` } };
    },
  }),
  calcDef({
    slug: "annulus-ring-area-perimeter-calc",
    hub: "education",
    title: "Annulus (Concentric Ring / Washer) Area Calculator",
    description: "Compute area π(R² − r²) and inner/outer circumferences of a circular ring or washer.",
    keywords: ["annulus area", "ring area calculator", "washer area"],
    fields: [
      numField("outerR", "Outer Radius R", 12, { min: 0.2, step: 1 }),
      numField("innerR", "Inner Radius r", 7, { min: 0, step: 1 }),
    ],
    compute: (v) => {
      const R = Math.max(0.2, n(v.outerR, 12)), r = Math.min(R, Math.max(0, n(v.innerR, 7)));
      const area = Math.PI * (R * R - r * r);
      return { primary: { label: "Annulus Ring Area", value: fmtNum(area, 3), hint: `Ring width: ${fmtNum(R - r, 2)}` } };
    },
  }),
  calcDef({
    slug: "circular-sector-arc-length-calc",
    hub: "education",
    title: "Circle Sector Area & Arc Length Calculator",
    description: "Calculate arc length, chord length, and sector area from circle radius r and central angle θ (degrees).",
    keywords: ["circle sector area", "arc length calculator", "chord length"],
    fields: [
      numField("radius", "Radius (r)", 10, { min: 0.1, step: 1 }),
      numField("angleDeg", "Central Angle θ (degrees)", 60, { min: 0.1, max: 360, step: 5 }),
    ],
    compute: (v) => {
      const r = Math.max(0.1, n(v.radius, 10)), deg = clamp(n(v.angleDeg, 60), 0.1, 360);
      const rad = (deg * Math.PI) / 180;
      const area = 0.5 * r * r * rad;
      const arc = r * rad;
      const chord = 2 * r * Math.sin(rad / 2);
      return { primary: { label: "Sector Area", value: fmtNum(area, 3), hint: `Arc Length: ${fmtNum(arc, 3)} · Chord: ${fmtNum(chord, 3)}` } };
    },
  }),
  calcDef({
    slug: "ellipse-area-ramanujan-perimeter",
    hub: "education",
    title: "Ellipse Area & Ramanujan Perimeter Calculator",
    description: "Calculate exact ellipse area (πab), eccentricity, and Ramanujan's high-accuracy circumference approximation.",
    keywords: ["ellipse area", "ellipse perimeter ramanujan", "eccentricity"],
    fields: [
      numField("a", "Semi-Major Axis (a)", 12, { min: 0.1, step: 1 }),
      numField("b", "Semi-Minor Axis (b)", 7, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const a = Math.max(0.1, n(v.a, 12)), b = Math.max(0.1, n(v.b, 7));
      const area = Math.PI * a * b;
      const h = ((a - b) ** 2) / ((a + b) ** 2);
      const perim = Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
      const ecc = Math.sqrt(1 - (Math.min(a, b) / Math.max(a, b)) ** 2);
      return { primary: { label: "Ellipse Area", value: fmtNum(area, 3), hint: `Perimeter ≈ ${fmtNum(perim, 3)} · Eccentricity: ${fmtNum(ecc, 4)}` } };
    },
  }),
  calcDef({
    slug: "law-of-cosines-triangle-solver",
    hub: "education",
    title: "Law of Cosines Triangle Side & Angles Solver (SAS)",
    description: "Find unknown third side c and area of a triangle given sides a, b and included angle C.",
    keywords: ["law of cosines", "sas triangle solver", "trigonometry"],
    fields: [
      numField("a", "Side a", 8, { min: 0.1, step: 1 }),
      numField("b", "Side b", 11, { min: 0.1, step: 1 }),
      numField("angleC", "Included Angle C (degrees)", 60, { min: 0.1, max: 179.9, step: 5 }),
    ],
    compute: (v) => {
      const a = Math.max(0.1, n(v.a, 8)), b = Math.max(0.1, n(v.b, 11)), C = (clamp(n(v.angleC, 60), 0.1, 179.9) * Math.PI) / 180;
      const c = Math.sqrt(Math.max(1e-9, a * a + b * b - 2 * a * b * Math.cos(C)));
      const area = 0.5 * a * b * Math.sin(C);
      return { primary: { label: "Third Side (c)", value: fmtNum(c, 4), hint: `Triangle Area: ${fmtNum(area, 3)}` } };
    },
  }),
  calcDef({
    slug: "harmonic-geometric-rms-mean-calc",
    hub: "education",
    title: "Arithmetic, Geometric, Harmonic & RMS Mean (2 Numbers)",
    description: "Compare AM, GM, HM, and Root-Mean-Square (Quadratic Mean) for any two positive numbers a and b.",
    keywords: ["harmonic mean", "geometric mean", "rms quadratic mean"],
    fields: [
      numField("a", "Positive Number a", 4, { min: 0.001, step: 1 }),
      numField("b", "Positive Number b", 16, { min: 0.001, step: 1 }),
    ],
    compute: (v) => {
      const a = Math.max(0.001, n(v.a, 4)), b = Math.max(0.001, n(v.b, 16));
      const am = (a + b) / 2;
      const gm = Math.sqrt(a * b);
      const hm = (2 * a * b) / (a + b);
      const rms = Math.sqrt((a * a + b * b) / 2);
      return {
        primary: { label: "GM / HM", value: `${fmtNum(gm, 4)} / ${fmtNum(hm, 4)}`, hint: `AM: ${fmtNum(am, 4)} · RMS: ${fmtNum(rms, 4)}` },
      };
    },
  }),
  calcDef({
    slug: "shannon-information-entropy-calc",
    hub: "education",
    title: "Binary Shannon Entropy H(p) Information Bits Calculator",
    description: "Compute binary Shannon entropy H(p) = −p log₂(p) − (1−p) log₂(1−p) in bits for probability p.",
    keywords: ["shannon entropy", "binary entropy", "information theory"],
    fields: [numField("pPct", "Event Probability p (%)", 50, { min: 0, max: 100, step: 5 })],
    compute: (v) => {
      const p = clamp(n(v.pPct, 50), 0, 100) / 100;
      const h = (p === 0 || p === 1) ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
      return { primary: { label: "Shannon Entropy H(p)", value: `${fmtNum(h, 4)} bits`, hint: "Max 1.0000 bit at p = 50%" } };
    },
  }),
  calcDef({
    slug: "boyles-law-pressure-volume-calc",
    hub: "education",
    title: "Boyle's Law Gas Pressure-Volume (P₁V₁ = P₂V₂) Calculator",
    description: "Calculate final gas pressure P₂ at constant temperature when volume changes from V₁ to V₂.",
    keywords: ["boyles law", "p1v1 p2v2", "gas law chemistry"],
    fields: [
      numField("p1", "Initial Pressure P₁ (atm or kPa)", 1.0, { min: 0.01, step: 0.5 }),
      numField("v1", "Initial Volume V₁ (L)", 10, { min: 0.01, step: 1 }),
      numField("v2", "Final Volume V₂ (L)", 4, { min: 0.01, step: 1 }),
    ],
    compute: (v) => {
      const p2 = (Math.max(0.01, n(v.p1, 1)) * Math.max(0.01, n(v.v1, 10))) / Math.max(0.01, n(v.v2, 4));
      return { primary: { label: "Final Pressure (P₂)", value: fmtNum(p2, 4) } };
    },
  }),
  calcDef({
    slug: "charles-law-volume-temp-calc",
    hub: "education",
    title: "Charles's Law Gas Volume-Temperature (V₁/T₁ = V₂/T₂)",
    description: "Calculate final gas volume V₂ at constant pressure when temperature changes from T₁ to T₂ (°C).",
    keywords: ["charles law", "v1/t1 v2/t2", "gas volume temperature"],
    fields: [
      numField("v1", "Initial Volume V₁ (L)", 5, { min: 0.01, step: 0.5 }),
      numField("t1C", "Initial Temp T₁ (°C)", 20, { min: -270, step: 5 }),
      numField("t2C", "Final Temp T₂ (°C)", 100, { min: -270, step: 5 }),
    ],
    compute: (v) => {
      const T1 = Math.max(1, n(v.t1C, 20) + 273.15);
      const T2 = Math.max(1, n(v.t2C, 100) + 273.15);
      const v2 = Math.max(0.01, n(v.v1, 5)) * (T2 / T1);
      return { primary: { label: "Final Volume (V₂)", value: `${fmtNum(v2, 4)} L` } };
    },
  }),
  calcDef({
    slug: "photon-energy-planck-frequency",
    hub: "education",
    title: "Photon Energy (E = h·f = h·c/λ) Quantum Calculator",
    description: "Calculate photon energy in Joules and Electronvolts (eV) from light wavelength λ in nanometers.",
    keywords: ["photon energy", "wavelength to ev", "planck equation"],
    fields: [numField("lambdaNm", "Wavelength λ (nm, e.g. 550 green)", 550, { min: 0.01, step: 10 })],
    compute: (v) => {
      const lamM = Math.max(0.01, n(v.lambdaNm, 550)) * 1e-9;
      const eJ = (6.62607e-34 * 2.99792e8) / lamM;
      const eV = eJ / 1.6021766e-19;
      return { primary: { label: "Photon Energy", value: `${fmtNum(eV, 4)} eV`, hint: `${eJ.toExponential(3)} Joules` } };
    },
  }),
  calcDef({
    slug: "wiens-displacement-blackbody-peak",
    hub: "education",
    title: "Wien's Displacement Law Blackbody Peak Wavelength",
    description: "Calculate peak thermal radiation wavelength λ_max = b / T for stars, lamps, and infrared emitters.",
    keywords: ["wiens displacement law", "blackbody wavelength", "star temperature"],
    fields: [numField("tempK", "Surface Temperature (Kelvin)", 5778, { min: 1, step: 100 })],
    compute: (v) => {
      const T = Math.max(1, n(v.tempK, 5778));
      const nm = (2.89777e-3 / T) * 1e9;
      return { primary: { label: "Peak Wavelength (λ_max)", value: `${fmtNum(nm, 1)} nm`, hint: nm < 380 ? "Ultraviolet" : nm <= 750 ? "Visible Light" : "Infrared" } };
    },
  }),
  calcDef({
    slug: "rc-low-pass-cutoff-frequency",
    hub: "education",
    title: "RC Low-Pass / High-Pass Filter Cutoff Frequency (-3dB)",
    description: "Calculate -3dB cutoff frequency fc = 1 / (2πRC) for passive resistor-capacitor analog filters.",
    keywords: ["rc cutoff frequency", "low pass filter", "3db frequency"],
    fields: [
      numField("rOhm", "Resistance R (Ohms)", 10000, { min: 1, step: 100 }),
      numField("cUf", "Capacitance C (µF)", 0.1, { min: 0.0001, step: 0.05 }),
    ],
    compute: (v) => {
      const fc = 1 / (2 * Math.PI * Math.max(1, n(v.rOhm, 10000)) * (Math.max(1e-6, n(v.cUf, 0.1)) * 1e-6));
      return { primary: { label: "Cutoff Frequency (-3dB)", value: fc >= 1000 ? `${fmtNum(fc / 1000, 3)} kHz` : `${fmtNum(fc, 2)} Hz` } };
    },
  }),
  calcDef({
    slug: "wheatstone-bridge-unknown-resistor",
    hub: "education",
    title: "Balanced Wheatstone Bridge Unknown Resistor (Rx)",
    description: "Solve for unknown resistance Rx = (R₂ / R₁) × R₃ in a balanced Wheatstone bridge circuit.",
    keywords: ["wheatstone bridge", "unknown resistor", "bridge circuit"],
    fields: [
      numField("r1", "R₁ (Ohms)", 1000, { min: 0.1, step: 100 }),
      numField("r2", "R₂ (Ohms)", 2200, { min: 0.1, step: 100 }),
      numField("r3", "R₃ Variable Arm (Ohms)", 470, { min: 0.1, step: 10 }),
    ],
    compute: (v) => {
      const rx = (Math.max(0.1, n(v.r2, 2200)) / Math.max(0.1, n(v.r1, 1000))) * Math.max(0.1, n(v.r3, 470));
      return { primary: { label: "Unknown Resistance (Rx)", value: `${fmtNum(rx, 2)} Ω` } };
    },
  }),
  calcDef({
    slug: "faraday-electrolysis-mass-deposited",
    hub: "education",
    title: "Faraday's Law of Electrolysis Deposited Mass",
    description: "Calculate electroplated metal mass m = (I · t · M) / (n · F) from current, time, molar mass, and ion valency.",
    keywords: ["faraday electrolysis", "electroplating mass", "electrochemistry"],
    fields: [
      numField("currentA", "Current I (Amps)", 5, { min: 0.01, step: 0.5 }),
      numField("mins", "Time (minutes)", 30, { min: 0.1, step: 5 }),
      numField("molarMass", "Molar Mass M (g/mol, Cu=63.55)", 63.55, { min: 1, step: 1 }),
      numField("valency", "Ion Valency n (Cu²⁺=2, Ag⁺=1)", 2, { min: 1, max: 6, step: 1 }),
    ],
    compute: (v) => {
      const Q = Math.max(0.01, n(v.currentA, 5)) * Math.max(0.1, n(v.mins, 30)) * 60;
      const massG = (Q * Math.max(1, n(v.molarMass, 63.55))) / (Math.max(1, n(v.valency, 2)) * 96485.33);
      return { primary: { label: "Deposited Mass", value: `${fmtNum(massG, 4)} g`, hint: `Total Charge Q: ${fmtNum(Q, 0)} C` } };
    },
  }),
  calcDef({
    slug: "geometric-distribution-first-success",
    hub: "education",
    title: "Geometric Distribution Probability (First Success on Trial k)",
    description: "Calculate P(X = k) = (1−p)^(k−1) · p and expected trials 1/p until first success.",
    keywords: ["geometric distribution", "first success probability", "statistics"],
    fields: [
      numField("pPct", "Success Probability per Trial (%)", 20, { min: 0.1, max: 100, step: 5 }),
      numField("k", "Trial Number k", 3, { min: 1, max: 100, step: 1 }),
    ],
    compute: (v) => {
      const p = clamp(n(v.pPct, 20), 0.1, 100) / 100;
      const k = Math.max(1, Math.round(n(v.k, 3)));
      const prob = (1 - p) ** (k - 1) * p;
      return { primary: { label: `P(First Success on #${k})`, value: fmtPct(prob * 100, 3), hint: `Expected trials to success: ${fmtNum(1 / p, 2)}` } };
    },
  }),
  calcDef({
    slug: "cramers-rule-2x2-linear-solver",
    hub: "education",
    title: "Cramer's Rule 2×2 Linear System (ax+by=e, cx+dy=f) Solver",
    description: "Solve two linear equations in two unknowns (x, y) using determinants via Cramer's Rule.",
    keywords: ["cramers rule", "2x2 linear equations", "system of equations"],
    fields: [
      numField("a", "a (x₁ coeff)", 2, { step: 1 }),
      numField("b", "b (y₁ coeff)", 3, { step: 1 }),
      numField("e", "e (RHS₁)", 8, { step: 1 }),
      numField("c", "c (x₂ coeff)", 1, { step: 1 }),
      numField("d", "d (y₂ coeff)", -2, { step: 1 }),
      numField("f", "f (RHS₂)", -3, { step: 1 }),
    ],
    compute: (v) => {
      const a = n(v.a, 2), b = n(v.b, 3), e = n(v.e, 8), c = n(v.c, 1), d = n(v.d, -2), f = n(v.f, -3);
      const det = a * d - b * c;
      if (Math.abs(det) < 1e-12) return { primary: { label: "Solution", value: "No Unique Solution (det = 0)" } };
      const x = (e * d - b * f) / det;
      const y = (a * f - e * c) / det;
      return { primary: { label: "Unique Solution (x, y)", value: `(${fmtNum(x, 4)}, ${fmtNum(y, 4)})`, hint: `Determinant = ${det}` } };
    },
  }),
];
