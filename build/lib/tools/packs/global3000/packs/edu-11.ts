import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "spherical-cap-volume-surface-calc",
    hub: "education",
    title: "Spherical Cap Volume & Curved Surface Area Calculator",
    description: "Calculate volume and curved surface area of a spherical dome/cap from sphere radius R and cap height h.",
    keywords: ["spherical cap volume", "dome surface area", "solid geometry"],
    fields: [
      numField("R", "Sphere Radius (R)", 10, { min: 0.1, max: 1e5 }),
      numField("h", "Cap Height (h ≤ 2R)", 4, { min: 0.01, max: 2e5 }),
    ],
    compute(v) {
      const R = Math.max(0.1, n(v.R, 10));
      const h = Math.min(2 * R, Math.max(0.01, n(v.h, 4)));
      const vol = (Math.PI * h * h * (3 * R - h)) / 3;
      const area = 2 * Math.PI * R * h;
      return {
        primary: { label: "Spherical Cap Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Curved Surface Area", value: fmtNum(area, 3) }],
      };
    },
  }),
  calcDef({
    slug: "ellipsoid-volume-approx-area-calc",
    hub: "education",
    title: "Triaxial Ellipsoid Volume & Surface Area Calculator",
    description: "Compute exact ellipsoid volume (4/3·π·a·b·c) and Knud Thomsen surface area from semi-axes a, b, c.",
    keywords: ["ellipsoid volume calculator", "triaxial ellipsoid", "3d geometry"],
    fields: [
      numField("a", "Semi-Axis a", 8, { min: 0.01, max: 1e5 }),
      numField("b", "Semi-Axis b", 5, { min: 0.01, max: 1e5 }),
      numField("c", "Semi-Axis c", 3, { min: 0.01, max: 1e5 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 8)), b = Math.max(0.01, n(v.b, 5)), c = Math.max(0.01, n(v.c, 3));
      const vol = (4 / 3) * Math.PI * a * b * c;
      const p = 1.6075;
      const sa = 4 * Math.PI * Math.pow((Math.pow(a * b, p) + Math.pow(a * c, p) + Math.pow(b * c, p)) / 3, 1 / p);
      return {
        primary: { label: "Ellipsoid Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Approx. Surface Area", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "square-pyramid-volume-slant-calc",
    hub: "education",
    title: "Square Pyramid Volume, Slant Height & Surface Area Calc",
    description: "Calculate volume, slant height, lateral area, and total surface area of a right square pyramid.",
    keywords: ["square pyramid calculator", "pyramid surface area", "geometry"],
    fields: [
      numField("base", "Base Edge Length (a)", 10, { min: 0.01, max: 1e5 }),
      numField("h", "Vertical Height (h)", 12, { min: 0.01, max: 1e5 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.base, 10)), h = Math.max(0.01, n(v.h, 12));
      const vol = (a * a * h) / 3;
      const slant = Math.hypot(a / 2, h);
      const sa = a * a + 2 * a * slant;
      return {
        primary: { label: "Pyramid Volume", value: fmtNum(vol, 3) },
        metrics: [
          { label: "Slant Height", value: fmtNum(slant, 3) },
          { label: "Total Surface Area", value: fmtNum(sa, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "circular-sector-arc-area-calc",
    hub: "education",
    title: "Circle Sector Area, Arc Length & Chord Calculator",
    description: "Compute sector area, arc length, and chord length from radius r and central angle θ (degrees).",
    keywords: ["circle sector calculator", "arc length", "chord geometry"],
    fields: [
      numField("r", "Circle Radius (r)", 12, { min: 0.01, max: 1e6 }),
      numField("deg", "Central Angle θ (degrees)", 60, { min: 0.1, max: 360 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.r, 12));
      const deg = Math.min(360, Math.max(0.1, n(v.deg, 60)));
      const rad = (deg * Math.PI) / 180;
      const area = 0.5 * r * r * rad;
      const arc = r * rad;
      const chord = 2 * r * Math.sin(rad / 2);
      return {
        primary: { label: "Sector Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Arc Length", value: fmtNum(arc, 3) },
          { label: "Chord Length", value: fmtNum(chord, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "heron-triangle-area-inradius-calc",
    hub: "education",
    title: "Heron's Formula Triangle Area, Inradius & Circumradius",
    description: "Calculate triangle area, semiperimeter, inradius, and circumradius from three side lengths a, b, c.",
    keywords: ["herons formula calculator", "triangle area 3 sides", "inradius circumradius"],
    fields: [
      numField("a", "Side a", 7, { min: 0.01, max: 1e6 }),
      numField("b", "Side b", 8, { min: 0.01, max: 1e6 }),
      numField("c", "Side c", 9, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 7)), b = Math.max(0.01, n(v.b, 8)), c = Math.max(0.01, n(v.c, 9));
      if (a + b <= c || a + c <= b || b + c <= a) {
        return { primary: { label: "Triangle Validity", value: "Invalid (violates triangle inequality)" }, metrics: [] };
      }
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      return {
        primary: { label: "Triangle Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Inradius (r)", value: fmtNum(area / s, 3) },
          { label: "Circumradius (R)", value: fmtNum((a * b * c) / (4 * area), 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "archimedes-buoyant-force-calc",
    hub: "education",
    title: "Archimedes Buoyant Force & Submerged Fraction Calc",
    description: "Calculate upward buoyant force (F_b = ρ·V·g) and displaced fluid mass for submerged objects.",
    keywords: ["buoyant force calculator", "archimedes principle", "fluid statics"],
    fields: [
      numField("volL", "Displaced Fluid Volume (Liters)", 50, { min: 0.001, max: 1e8 }),
      numField("rho", "Fluid Density (kg/m³, Fresh=1000, Sea=1025)", 1025, { min: 1, max: 20000 }),
    ],
    compute(v) {
      const volM3 = Math.max(0.001, n(v.volL, 50)) / 1000;
      const rho = Math.max(1, n(v.rho, 1025));
      const massDisp = rho * volM3;
      const fb = massDisp * 9.80665;
      return {
        primary: { label: "Upward Buoyant Force", value: `${fmtNum(fb, 2)} N` },
        metrics: [{ label: "Displaced Fluid Mass", value: `${fmtNum(massDisp, 2)} kg` }],
      };
    },
  }),
  calcDef({
    slug: "tsiolkovsky-rocket-delta-v-calc",
    hub: "education",
    title: "Tsiolkovsky Rocket Equation Delta-V (Δv) Calculator",
    description: "Calculate spacecraft/rocket Δv = I_sp · g₀ · ln(m₀ / m_f) from specific impulse and wet/dry mass.",
    keywords: ["rocket equation calculator", "delta v", "aerospace propulsion"],
    fields: [
      numField("isp", "Specific Impulse I_sp (sec)", 320, { min: 10, max: 5000 }),
      numField("m0", "Wet / Launch Mass m₀ (kg)", 50000, { min: 1, max: 1e9 }),
      numField("mf", "Dry / Final Mass m_f (kg)", 12000, { min: 0.5, max: 1e9 }),
    ],
    compute(v) {
      const isp = Math.max(10, n(v.isp, 320));
      const m0 = Math.max(1, n(v.m0, 50000));
      const mf = Math.min(m0, Math.max(0.5, n(v.mf, 12000)));
      const dv = isp * 9.80665 * Math.log(m0 / mf);
      return {
        primary: { label: "Delta-V (Δv)", value: `${fmtNum(dv, 1)} m/s` },
        metrics: [{ label: "Mass Ratio (m₀ / m_f)", value: fmtNum(m0 / mf, 2) }],
      };
    },
  }),
  calcDef({
    slug: "three-phase-ac-power-kva-kw-calc",
    hub: "education",
    title: "3-Phase AC Power (kW, kVA, kVAR) & Line Current Calc",
    description: "Calculate 3-phase real power (kW), apparent power (kVA), and reactive power (kVAR) from V_LL, I_L, and PF.",
    keywords: ["3 phase power calculator", "kva to kw", "electrical power factor"],
    fields: [
      numField("vll", "Line-to-Line Voltage (V)", 400, { min: 10, max: 500000 }),
      numField("amps", "Line Current (A)", 50, { min: 0.1, max: 100000 }),
      numField("pf", "Power Factor (0.1 to 1.0)", 0.85, { min: 0.1, max: 1, step: 0.05 }),
    ],
    compute(v) {
      const kva = (Math.sqrt(3) * Math.max(10, n(v.vll, 400)) * Math.max(0.1, n(v.amps, 50))) / 1000;
      const pf = Math.min(1, Math.max(0.1, n(v.pf, 0.85)));
      const kw = kva * pf;
      const kvar = Math.sqrt(Math.max(0, kva * kva - kw * kw));
      return {
        primary: { label: "Real Power (kW)", value: `${fmtNum(kw, 2)} kW` },
        metrics: [
          { label: "Apparent Power (kVA)", value: `${fmtNum(kva, 2)} kVA` },
          { label: "Reactive Power (kVAR)", value: `${fmtNum(kvar, 2)} kVAR` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rc-circuit-time-constant-cutoff-calc",
    hub: "education",
    title: "RC Time Constant (τ = RC) & Low-Pass Cutoff Freq Calc",
    description: "Compute RC time constant τ, 5τ full-charge time, and -3 dB cutoff frequency f_c = 1 / (2πRC).",
    keywords: ["rc time constant calculator", "low pass filter cutoff", "electronics"],
    fields: [
      numField("rOhm", "Resistance R (Ω)", 10000, { min: 0.1, max: 1e9 }),
      numField("cUf", "Capacitance C (μF)", 1, { min: 0.000001, max: 1e6 }),
    ],
    compute(v) {
      const r = Math.max(0.1, n(v.rOhm, 10000));
      const c = Math.max(1e-6, n(v.cUf, 1)) * 1e-6;
      const tauMs = r * c * 1000;
      const fc = 1 / (2 * Math.PI * r * c);
      return {
        primary: { label: "Time Constant (τ)", value: `${fmtNum(tauMs, 3)} ms` },
        metrics: [
          { label: "Full Charge (5τ)", value: `${fmtNum(5 * tauMs, 3)} ms` },
          { label: "-3 dB Cutoff Freq (f_c)", value: `${fmtNum(fc, 2)} Hz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "capacitive-inductive-reactance-calc",
    hub: "education",
    title: "Capacitive (X_C) & Inductive (X_L) AC Reactance Calc",
    description: "Calculate AC reactance X_C and X_L in Ohms at any operating frequency f.",
    keywords: ["capacitive reactance calculator", "inductive reactance", "ac impedance"],
    fields: [
      numField("freqHz", "Frequency (Hz)", 60, { min: 0.1, max: 1e10 }),
      numField("cUf", "Capacitance (μF)", 10, { min: 0.0001, max: 1e6 }),
      numField("lMh", "Inductance (mH)", 100, { min: 0.0001, max: 1e6 }),
    ],
    compute(v) {
      const f = Math.max(0.1, n(v.freqHz, 60));
      const c = Math.max(0.0001, n(v.cUf, 10)) * 1e-6;
      const l = Math.max(0.0001, n(v.lMh, 100)) * 1e-3;
      const xc = 1 / (2 * Math.PI * f * c);
      const xl = 2 * Math.PI * f * l;
      return {
        primary: { label: "Capacitive Reactance (X_C)", value: `${fmtNum(xc, 2)} Ω` },
        metrics: [{ label: "Inductive Reactance (X_L)", value: `${fmtNum(xl, 2)} Ω` }],
      };
    },
  }),
  calcDef({
    slug: "555-timer-astable-frequency-duty-calc",
    hub: "education",
    title: "555 Timer Astable Mode Frequency & Duty Cycle Calc",
    description: "Calculate NE555 astable oscillator output frequency, period, and high duty cycle % from R₁, R₂, and C.",
    keywords: ["555 timer calculator", "astable frequency", "ne555 duty cycle"],
    fields: [
      numField("r1", "Resistor R₁ (Ω)", 1000, { min: 10, max: 1e8 }),
      numField("r2", "Resistor R₂ (Ω)", 10000, { min: 10, max: 1e8 }),
      numField("cUf", "Capacitor C (μF)", 10, { min: 0.0001, max: 100000 }),
    ],
    compute(v) {
      const r1 = Math.max(10, n(v.r1, 1000)), r2 = Math.max(10, n(v.r2, 10000));
      const c = Math.max(0.0001, n(v.cUf, 10)) * 1e-6;
      const freq = 1.44 / ((r1 + 2 * r2) * c);
      const duty = ((r1 + r2) / (r1 + 2 * r2)) * 100;
      return {
        primary: { label: "Output Frequency", value: `${fmtNum(freq, 2)} Hz` },
        metrics: [
          { label: "Period", value: `${fmtNum(1000 / freq, 2)} ms` },
          { label: "High Duty Cycle", value: fmtPct(duty, 1) },
        ],
      };
    },
  }),
];
