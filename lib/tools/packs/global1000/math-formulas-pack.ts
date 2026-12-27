import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, n, numField } from "./helpers";

export const global1000MathFormulasPack: CalcToolDef[] = [
  calcDef({
    slug: "arithmetic-sequence-nth-sum-calc",
    hub: "education",
    title: "Arithmetic Sequence Nth Term & Sum Calculator",
    description: "Compute the Nth term aₙ = a₁ + (n−1)d and partial sum Sₙ of an arithmetic progression.",
    keywords: ["arithmetic sequence", "nth term", "sum of ap"],
    fields: [
      numField("a1", "First Term (a₁)", 5, { step: 1 }),
      numField("d", "Common Difference (d)", 3, { step: 1 }),
      numField("n", "Term Count (n)", 20, { min: 1, max: 10000, step: 1 }),
    ],
    compute: (v) => {
      const a1 = n(v.a1, 5), d = n(v.d, 3), k = Math.max(1, Math.round(n(v.n, 20)));
      const an = a1 + (k - 1) * d;
      const sn = (k * (a1 + an)) / 2;
      return { primary: { label: `Term a_${k}`, value: fmtNum(an, 2), hint: `Sum S_${k}: ${fmtNum(sn, 2)}` } };
    },
  }),
  calcDef({
    slug: "geometric-sequence-nth-sum-calc",
    hub: "education",
    title: "Geometric Sequence Nth Term & Sum Calculator",
    description: "Compute the Nth term aₙ = a₁·r^(n−1) and finite/infinite geometric series sum.",
    keywords: ["geometric sequence", "sum of gp", "common ratio"],
    fields: [
      numField("a1", "First Term (a₁)", 2, { step: 1 }),
      numField("r", "Common Ratio (r)", 1.5, { step: 0.1 }),
      numField("n", "Term Count (n)", 10, { min: 1, max: 100, step: 1 }),
    ],
    compute: (v) => {
      const a1 = n(v.a1, 2), r = clamp(n(v.r, 1.5), -10, 10), k = Math.max(1, Math.round(clamp(n(v.n, 10), 1, 100)));
      const an = a1 * r ** (k - 1);
      const sn = Math.abs(r - 1) < 1e-9 ? a1 * k : (a1 * (1 - r ** k)) / (1 - r);
      return { primary: { label: `Term a_${k}`, value: fmtNum(an, 3), hint: `Sum S_${k}: ${fmtNum(sn, 3)}` } };
    },
  }),
  calcDef({
    slug: "quadratic-vertex-discriminant-calc",
    hub: "education",
    title: "Quadratic Parabola Vertex, Axis & Discriminant",
    description: "Find vertex (h, k), axis of symmetry, and discriminant Δ = b² − 4ac for y = ax² + bx + c.",
    keywords: ["parabola vertex", "quadratic discriminant", "axis of symmetry"],
    fields: [
      numField("a", "Coefficient a", 1, { step: 1 }),
      numField("b", "Coefficient b", -6, { step: 1 }),
      numField("c", "Constant c", 5, { step: 1 }),
    ],
    compute: (v) => {
      const a = n(v.a, 1) || 1, b = n(v.b, -6), c = n(v.c, 5);
      const h = -b / (2 * a);
      const k = a * h * h + b * h + c;
      const disc = b * b - 4 * a * c;
      return { primary: { label: "Vertex (h, k)", value: `(${fmtNum(h, 3)}, ${fmtNum(k, 3)})`, hint: `Discriminant Δ = ${fmtNum(disc, 2)} (${disc > 0 ? "2 real roots" : disc === 0 ? "1 double root" : "complex roots"})` } };
    },
  }),
  calcDef({
    slug: "distance-midpoint-3d-points-calc",
    hub: "education",
    title: "3D Euclidean Distance & Midpoint Between Two Points",
    description: "Calculate straight-line 3D distance √((x₂−x₁)² + (y₂−y₁)² + (z₂−z₁)²) and midpoint.",
    keywords: ["3d distance formula", "3d midpoint", "euclidean distance"],
    fields: [
      numField("x1", "x₁", 1, { step: 1 }), numField("y1", "y₁", 2, { step: 1 }), numField("z1", "z₁", 3, { step: 1 }),
      numField("x2", "x₂", 4, { step: 1 }), numField("y2", "y₂", 6, { step: 1 }), numField("z2", "z₂", 8, { step: 1 }),
    ],
    compute: (v) => {
      const dx = n(v.x2, 4) - n(v.x1, 1), dy = n(v.y2, 6) - n(v.y1, 2), dz = n(v.z2, 8) - n(v.z1, 3);
      const dist = Math.hypot(dx, dy, dz);
      const mx = (n(v.x1, 1) + n(v.x2, 4)) / 2, my = (n(v.y1, 2) + n(v.y2, 6)) / 2, mz = (n(v.z1, 3) + n(v.z2, 8)) / 2;
      return { primary: { label: "3D Distance", value: fmtNum(dist, 4), hint: `Midpoint: (${fmtNum(mx, 2)}, ${fmtNum(my, 2)}, ${fmtNum(mz, 2)})` } };
    },
  }),
  calcDef({
    slug: "spherical-cap-volume-area-calc",
    hub: "education",
    title: "Spherical Cap (Dome) Volume & Surface Area",
    description: "Calculate volume and curved surface area of a sphere dome/cap of height h and sphere radius R.",
    keywords: ["spherical cap volume", "dome surface area", "3d geometry"],
    fields: [
      numField("r", "Sphere Radius R", 10, { min: 0.1, step: 1 }),
      numField("h", "Cap Height h", 4, { min: 0.1, step: 0.5 }),
    ],
    compute: (v) => {
      const R = Math.max(0.1, n(v.r, 10));
      const h = Math.min(2 * R, Math.max(0.1, n(v.h, 4)));
      const vol = (Math.PI * h * h * (3 * R - h)) / 3;
      const area = 2 * Math.PI * R * h;
      return { primary: { label: "Spherical Cap Volume", value: fmtNum(vol, 3), hint: `Curved Surface Area: ${fmtNum(area, 3)}` } };
    },
  }),
  calcDef({
    slug: "triangular-prism-volume-surface",
    hub: "education",
    title: "Triangular Prism Volume & Surface Area Calculator",
    description: "Calculate volume and surface area of a right triangular prism from base, triangle height, and prism length.",
    keywords: ["triangular prism volume", "prism surface area"],
    fields: [
      numField("base", "Triangle Base (b)", 6, { min: 0.1, step: 1 }),
      numField("triH", "Triangle Height (h)", 4, { min: 0.1, step: 1 }),
      numField("len", "Prism Length (L)", 12, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const b = Math.max(0.1, n(v.base, 6)), h = Math.max(0.1, n(v.triH, 4)), l = Math.max(0.1, n(v.len, 12));
      const triArea = 0.5 * b * h;
      const vol = triArea * l;
      const side = Math.hypot(b / 2, h);
      const sa = 2 * triArea + (b + 2 * side) * l;
      return { primary: { label: "Prism Volume", value: fmtNum(vol, 3), hint: `Isosceles Surface Area: ${fmtNum(sa, 3)}` } };
    },
  }),
  calcDef({
    slug: "momentum-impulse-collision-calc",
    hub: "education",
    title: "Linear Momentum (p = m·v) & Impulse (J = F·Δt)",
    description: "Calculate linear momentum, impulse, and velocity change Δv from mass, force, and impact duration.",
    keywords: ["momentum impulse", "physics collision", "p mv"],
    fields: [
      numField("massKg", "Object Mass (kg)", 10, { min: 0.01, step: 1 }),
      numField("velMs", "Initial Velocity (m/s)", 15, { step: 1 }),
      numField("forceN", "Applied Force (N)", 200, { step: 10 }),
      numField("timeSec", "Force Duration Δt (sec)", 0.5, { min: 0.001, step: 0.1 }),
    ],
    compute: (v) => {
      const m = Math.max(0.01, n(v.massKg, 10));
      const p = m * n(v.velMs, 15);
      const J = n(v.forceN, 200) * Math.max(0.001, n(v.timeSec, 0.5));
      const vFinal = (p + J) / m;
      return { primary: { label: "Impulse (J = Δp)", value: `${fmtNum(J, 2)} N·s`, hint: `Initial p: ${fmtNum(p, 2)} kg·m/s → Final v: ${fmtNum(vFinal, 2)} m/s` } };
    },
  }),
  calcDef({
    slug: "centripetal-force-acceleration-calc",
    hub: "education",
    title: "Centripetal Force (Fc = mv²/r) & Acceleration",
    description: "Calculate centripetal acceleration and inward force for circular motion from mass, tangential speed, and radius.",
    keywords: ["centripetal force", "circular motion", "mv2/r"],
    fields: [
      numField("massKg", "Mass (kg)", 1200, { min: 0.01, step: 50 }),
      numField("speedMs", "Speed v (m/s)", 20, { min: 0.1, step: 2 }),
      numField("radiusM", "Turn Radius r (m)", 50, { min: 0.1, step: 5 }),
    ],
    compute: (v) => {
      const r = Math.max(0.1, n(v.radiusM, 50));
      const vMs = Math.max(0.1, n(v.speedMs, 20));
      const ac = (vMs * vMs) / r;
      const fc = Math.max(0.01, n(v.massKg, 1200)) * ac;
      return { primary: { label: "Centripetal Force (Fc)", value: `${fmtNum(fc, 1)} N`, hint: `Acceleration: ${fmtNum(ac, 2)} m/s² (${fmtNum(ac / 9.80665, 2)} g)` } };
    },
  }),
  calcDef({
    slug: "inductive-capacitive-reactance-calc",
    hub: "education",
    title: "AC Inductive (XL) & Capacitive (XC) Reactance",
    description: "Compute inductive reactance XL = 2πfL and capacitive reactance XC = 1/(2πfC) at frequency f.",
    keywords: ["reactance xl xc", "ac circuit impedance", "electrical engineering"],
    fields: [
      numField("freqHz", "Frequency f (Hz)", 50, { min: 0.1, step: 10 }),
      numField("indMh", "Inductance L (mH)", 100, { min: 0.01, step: 10 }),
      numField("capUf", "Capacitance C (µF)", 10, { min: 0.001, step: 1 }),
    ],
    compute: (v) => {
      const f = Math.max(0.1, n(v.freqHz, 50));
      const xl = 2 * Math.PI * f * (Math.max(0.01, n(v.indMh, 100)) * 1e-3);
      const xc = 1 / (2 * Math.PI * f * (Math.max(0.001, n(v.capUf, 10)) * 1e-6));
      return { primary: { label: "Reactance XL / XC", value: `${fmtNum(xl, 2)} Ω / ${fmtNum(xc, 2)} Ω`, hint: `Net |XL − XC| = ${fmtNum(Math.abs(xl - xc), 2)} Ω` } };
    },
  }),
  calcDef({
    slug: "led-series-resistor-ohm-calc",
    hub: "education",
    title: "LED Current-Limiting Series Resistor Calculator",
    description: "Calculate exact series resistor value R = (Vs − Vf) / If and power rating (Watts) for an LED circuit.",
    keywords: ["led resistor calculator", "series resistor", "electronics diy"],
    fields: [
      numField("vs", "Supply Voltage Vs (V)", 5, { min: 1.5, step: 0.5 }),
      numField("vf", "LED Forward Voltage Vf (V, Red=2V, Blue/White=3.2V)", 2.0, { min: 1, max: 12, step: 0.2 }),
      numField("ifMa", "LED Target Current If (mA)", 20, { min: 1, max: 1000, step: 5 }),
    ],
    compute: (v) => {
      const vs = Math.max(1.5, n(v.vs, 5)), vf = Math.min(vs - 0.1, Math.max(1, n(v.vf, 2)));
      const iA = Math.max(1, n(v.ifMa, 20)) / 1000;
      const r = (vs - vf) / iA;
      const watts = (vs - vf) * iA;
      return { primary: { label: "Minimum Resistor (R)", value: `${fmtNum(r, 0)} Ω`, hint: `Dissipated power: ${fmtNum(watts * 1000, 1)} mW (Use ≥${watts > 0.125 ? "0.5W" : "0.25W"} resistor)` } };
    },
  }),
  calcDef({
    slug: "acoustic-inverse-square-spl-calc",
    hub: "education",
    title: "Sound Pressure Level (SPL) Distance Attenuation Calculator",
    description: "Calculate outdoor free-field dB drop when moving from distance r₁ to r₂ (ΔdB = 20·log₁₀(r₁/r₂)).",
    keywords: ["spl distance drop", "inverse square law sound", "decibel attenuation"],
    fields: [
      numField("spl1", "SPL at Reference Distance r₁ (dB)", 95, { min: 10, max: 160, step: 5 }),
      numField("r1", "Reference Distance r₁ (m)", 1, { min: 0.1, step: 0.5 }),
      numField("r2", "Target Distance r₂ (m)", 10, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const r1 = Math.max(0.1, n(v.r1, 1)), r2 = Math.max(0.1, n(v.r2, 10));
      const spl2 = n(v.spl1, 95) + 20 * Math.log10(r1 / r2);
      return { primary: { label: `SPL at ${r2}m`, value: `${fmtNum(spl2, 1)} dB`, hint: `Change: ${fmtNum(spl2 - n(v.spl1, 95), 1)} dB` } };
    },
  }),
  calcDef({
    slug: "molarity-from-mass-volume-calc",
    hub: "education",
    title: "Solution Molarity (M) from Mass, Molar Mass & Volume",
    description: "Calculate molar concentration M = (Mass ÷ Molar Mass) ÷ Volume(L) for chemistry lab preparation.",
    keywords: ["molarity calculator", "grams to molarity", "solution prep"],
    fields: [
      numField("massG", "Solute Mass (g)", 5.844, { min: 0.001, step: 0.5 }),
      numField("molarMass", "Molar Mass (g/mol, NaCl=58.44)", 58.44, { min: 1, step: 1 }),
      numField("volMl", "Solution Volume (mL)", 500, { min: 1, step: 50 }),
    ],
    compute: (v) => {
      const moles = Math.max(0.001, n(v.massG, 5.844)) / Math.max(1, n(v.molarMass, 58.44));
      const M = moles / (Math.max(1, n(v.volMl, 500)) / 1000);
      return { primary: { label: "Molarity (M)", value: `${fmtNum(M, 4)} mol/L`, hint: `Moles dissolved: ${fmtNum(moles, 4)} mol` } };
    },
  }),
  calcDef({
    slug: "strong-acid-base-ph-poh-calc",
    hub: "education",
    title: "Strong Acid / Base pH, pOH & [OH⁻] Calculator",
    description: "Calculate pH, pOH, and [H⁺]/[OH⁻] concentrations for monoprotic strong acids (HCl, HNO₃) at molarity M.",
    keywords: ["strong acid ph", "poh calculator", "molarity to ph"],
    fields: [numField("molarity", "Strong Acid [H⁺] Molarity (M)", 0.0025, { min: 1e-7, max: 10, step: 0.001 })],
    compute: (v) => {
      const m = clamp(n(v.molarity, 0.0025), 1e-7, 10);
      const ph = -Math.log10(m);
      const poh = 14 - ph;
      return { primary: { label: "Solution pH", value: fmtNum(ph, 3), hint: `pOH: ${fmtNum(poh, 3)} (at 25°C)` } };
    },
  }),
  calcDef({
    slug: "einstein-mass-energy-emc2-calc",
    hub: "education",
    title: "Mass-Energy Equivalence (E = mc²) Calculator",
    description: "Calculate relativistic rest energy in Joules and Megatons TNT equivalent from mass in grams.",
    keywords: ["e=mc2 calculator", "mass energy equivalence", "nuclear energy"],
    fields: [numField("massG", "Mass (grams)", 1, { min: 1e-9, step: 0.5 })],
    compute: (v) => {
      const mKg = Math.max(1e-12, n(v.massG, 1) / 1000);
      const E = mKg * 2.99792458e8 ** 2;
      const ktTnt = E / 4.184e12;
      return { primary: { label: "Rest Energy (E = mc²)", value: `${E.toExponential(3)} J`, hint: `≈ ${fmtNum(ktTnt, 2)} kilotons TNT` } };
    },
  }),
  calcDef({
    slug: "kepler-third-law-orbital-period",
    hub: "education",
    title: "Kepler's 3rd Law Planetary Orbital Period (T² = a³)",
    description: "Calculate orbital period in Earth years for any planet or exoplanet orbiting a Sun-mass star at semi-major axis a (AU).",
    keywords: ["keplers third law", "orbital period au", "astronomy"],
    fields: [
      numField("aAu", "Semi-Major Axis a (AU, Mars=1.524)", 1.524, { min: 0.01, step: 0.5 }),
      numField("starMassSolar", "Host Star Mass (Solar Masses)", 1.0, { min: 0.05, step: 0.1 }),
    ],
    compute: (v) => {
      const a = Math.max(0.01, n(v.aAu, 1.524));
      const m = Math.max(0.05, n(v.starMassSolar, 1));
      const yrs = Math.sqrt((a ** 3) / m);
      return { primary: { label: "Orbital Period (T)", value: `${fmtNum(yrs, 3)} Earth years`, hint: `${fmtNum(yrs * 365.25, 1)} days` } };
    },
  }),
];
