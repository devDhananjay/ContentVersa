import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "weber-number-droplet-breakup-calc",
    hub: "education",
    title: "Weber Number (We = ρ·v²·L / σ) Fluid Breakup Calc",
    description: "Calculate dimensionless Weber number comparing inertial forces to surface tension for sprays and droplets.",
    keywords: ["weber number calculator", "spray atomization", "fluid mechanics"],
    fields: [
      numField("rho", "Fluid Density ρ (kg/m³, Water=1000)", 1000, { min: 0.1, max: 20000 }),
      numField("vel", "Relative Velocity v (m/s)", 8, { min: 0.01, max: 1000 }),
      numField("diamMm", "Droplet / Jet Diameter L (mm)", 2, { min: 0.01, max: 1000 }),
      numField("sigmaMnM", "Surface Tension σ (mN/m, Water=72.8)", 72.8, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const we = (Math.max(0.1, n(v.rho, 1000)) * Math.pow(Math.max(0.01, n(v.vel, 8)), 2) * (Math.max(0.01, n(v.diamMm, 2)) / 1000)) / (Math.max(1, n(v.sigmaMnM, 72.8)) / 1000);
      return {
        primary: { label: "Weber Number (We)", value: fmtNum(we, 2) },
        metrics: [{ label: "Breakup Regime", value: we > 12 ? "Droplet Breakup Likely (We > 12)" : "Surface Tension Dominant" }],
      };
    },
  }),
  calcDef({
    slug: "capillary-rise-height-tube-calc",
    hub: "education",
    title: "Capillary Rise Height (h = 2γ cos θ / ρgr) Calculator",
    description: "Calculate capillary fluid rise or depression height in a narrow cylindrical glass tube.",
    keywords: ["capillary rise calculator", "jurins law", "surface tension"],
    fields: [
      numField("sigmaMnM", "Surface Tension γ (mN/m, Water=72.8)", 72.8, { min: 1, max: 1000 }),
      numField("thetaDeg", "Contact Angle θ (deg, Water/Glass≈0)", 0, { min: 0, max: 180 }),
      numField("radMm", "Tube Inner Radius r (mm)", 0.5, { min: 0.01, max: 50, step: 0.05 }),
      numField("rho", "Liquid Density ρ (kg/m³, Water=1000)", 1000, { min: 100, max: 20000 }),
    ],
    compute(v) {
      const g = 9.80665;
      const gam = Math.max(1, n(v.sigmaMnM, 72.8)) * 1e-3;
      const rad = (n(v.thetaDeg, 0) * Math.PI) / 180;
      const r = Math.max(0.01, n(v.radMm, 0.5)) * 1e-3;
      const rho = Math.max(100, n(v.rho, 1000));
      const hMm = ((2 * gam * Math.cos(rad)) / (rho * g * r)) * 1000;
      return {
        primary: { label: "Capillary Rise Height (h)", value: `${fmtNum(hMm, 2)} mm` },
        metrics: [{ label: "Centimeters", value: `${fmtNum(hMm / 10, 3)} cm` }],
      };
    },
  }),
  calcDef({
    slug: "stokes-terminal-velocity-sphere-calc",
    hub: "education",
    title: "Stokes' Law Sphere Terminal Settling Velocity Calc",
    description: "Calculate creeping-flow terminal settling velocity of a small sphere in a viscous fluid (Re < 1).",
    keywords: ["stokes law terminal velocity", "settling velocity", "fluid mechanics"],
    fields: [
      numField("radMm", "Sphere Radius r (mm)", 0.2, { min: 0.001, max: 20, step: 0.05 }),
      numField("rhoP", "Particle Density ρ_p (kg/m³)", 2500, { min: 100, max: 25000 }),
      numField("rhoF", "Fluid Density ρ_f (kg/m³)", 1000, { min: 1, max: 20000 }),
      numField("muMpas", "Dynamic Viscosity μ (mPa·s / cP)", 1.0, { min: 0.01, max: 100000 }),
    ],
    compute(v) {
      const r = Math.max(0.001, n(v.radMm, 0.2)) * 1e-3;
      const dRho = n(v.rhoP, 2500) - n(v.rhoF, 1000);
      const mu = Math.max(0.01, n(v.muMpas, 1.0)) * 1e-3;
      const vel = (2 * r * r * dRho * 9.80665) / (9 * mu);
      return {
        primary: { label: "Terminal Velocity (v_t)", value: `${fmtNum(vel * 1000, 3)} mm/s` },
        metrics: [{ label: "Meters/Second", value: `${fmtNum(vel, 5)} m/s` }],
      };
    },
  }),
  calcDef({
    slug: "kite-area-perimeter-diagonals-calc",
    hub: "education",
    title: "Geometric Kite Area & Perimeter Calculator",
    description: "Compute kite area (½·p·q) and perimeter from diagonals p, q and distinct side lengths a, b.",
    keywords: ["kite area calculator", "quadrilateral geometry", "perimeter"],
    fields: [
      numField("p", "Main Diagonal (p)", 14, { min: 0.01, max: 1e6 }),
      numField("q", "Cross Diagonal (q)", 10, { min: 0.01, max: 1e6 }),
      numField("a", "Short Side Length (a)", 6, { min: 0.01, max: 1e6 }),
      numField("b", "Long Side Length (b)", 10, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const area = 0.5 * Math.max(0.01, n(v.p, 14)) * Math.max(0.01, n(v.q, 10));
      const perim = 2 * (Math.max(0.01, n(v.a, 6)) + Math.max(0.01, n(v.b, 10)));
      return {
        primary: { label: "Kite Area", value: fmtNum(area, 3) },
        metrics: [{ label: "Perimeter", value: fmtNum(perim, 2) }],
      };
    },
  }),
  calcDef({
    slug: "full-wave-rectifier-dc-ripple-calc",
    hub: "education",
    title: "Full-Wave Bridge Rectifier DC Output & Capacitor Ripple",
    description: "Estimate filtered DC bus voltage and peak-to-peak ripple voltage V_pp = I / (2·f·C) for 50/60 Hz supplies.",
    keywords: ["bridge rectifier ripple calculator", "power supply filter capacitor", "electronics"],
    fields: [
      numField("vrms", "Transformer Secondary V_rms (V)", 12, { min: 1, max: 1000 }),
      numField("freqHz", "AC Mains Frequency (50 or 60 Hz)", 60, { min: 25, max: 1000 }),
      numField("loadMa", "DC Load Current (mA)", 500, { min: 1, max: 50000 }),
      numField("capUf", "Filter Capacitor (μF)", 2200, { min: 1, max: 1e6 }),
    ],
    compute(v) {
      const vPeak = Math.max(1, n(v.vrms, 12)) * Math.SQRT2 - 1.4; // 2 diode drops
      const vRipple = (Math.max(1, n(v.loadMa, 500)) / 1000) / (2 * Math.max(25, n(v.freqHz, 60)) * (Math.max(1, n(v.capUf, 2200)) * 1e-6));
      return {
        primary: { label: "Peak-to-Peak Ripple (V_pp)", value: `${fmtNum(vRipple, 3)} V` },
        metrics: [
          { label: "Peak DC Output (after diodes)", value: `${fmtNum(Math.max(0, vPeak), 2)} V` },
          { label: "Avg Filtered DC Voltage", value: `${fmtNum(Math.max(0, vPeak - vRipple / 2), 2)} V` },
        ],
      };
    },
  }),
  calcDef({
    slug: "quadratic-vertex-axis-symmetry-calc",
    hub: "education",
    title: "Quadratic Parabola Vertex, Focus & Axis of Symmetry",
    description: "Find vertex (h, k), axis of symmetry x = h, and discriminant Δ for f(x) = ax² + bx + c.",
    keywords: ["parabola vertex calculator", "axis of symmetry", "quadratic algebra"],
    fields: [
      numField("a", "Coefficient a (≠ 0)", 2, { min: -1e5, max: 1e5 }),
      numField("b", "Coefficient b", -8, { min: -1e6, max: 1e6 }),
      numField("c", "Constant c", 5, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const a = n(v.a, 2) === 0 ? 1 : n(v.a, 2), b = n(v.b, -8), c = n(v.c, 5);
      const h = -b / (2 * a);
      const k = a * h * h + b * h + c;
      const disc = b * b - 4 * a * c;
      return {
        primary: { label: "Vertex (h, k)", value: `(${fmtNum(h, 3)}, ${fmtNum(k, 3)})` },
        metrics: [
          { label: "Axis of Symmetry", value: `x = ${fmtNum(h, 3)}` },
          { label: "Discriminant (b² − 4ac)", value: fmtNum(disc, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "golden-ratio-segment-divider-calc",
    hub: "education",
    title: "Golden Ratio (φ = 1.618) Line Segment Divider Calc",
    description: "Split a total length L into golden ratio major (a) and minor (b) segments such that (a+b)/a = a/b = φ.",
    keywords: ["golden ratio calculator", "phi 1.618 divider", "design proportion"],
    fields: [numField("totalLen", "Total Length (px, cm, or mm)", 1000, { min: 0.1, max: 1e9 })],
    compute(v) {
      const L = Math.max(0.1, n(v.totalLen, 1000));
      const phi = (1 + Math.sqrt(5)) / 2;
      const a = L / phi;
      const b = L - a;
      return {
        primary: { label: "Major Segment (a ≈ 61.8%)", value: fmtNum(a, 2) },
        metrics: [{ label: "Minor Segment (b ≈ 38.2%)", value: fmtNum(b, 2) }],
      };
    },
  }),
  calcDef({
    slug: "mach-cone-angle-supersonic-calc",
    hub: "education",
    title: "Supersonic Mach Cone Angle (sin μ = 1 / M) Calculator",
    description: "Calculate shockwave Mach cone half-angle μ (degrees) for supersonic flight at Mach M ≥ 1.",
    keywords: ["mach cone angle", "supersonic shockwave", "aerodynamics"],
    fields: [numField("mach", "Mach Number (M ≥ 1)", 2.0, { min: 1, max: 25, step: 0.1 })],
    compute(v) {
      const m = Math.max(1, n(v.mach, 2.0));
      const mu = (Math.asin(1 / m) * 180) / Math.PI;
      return {
        primary: { label: "Mach Cone Half-Angle (μ)", value: `${fmtNum(mu, 2)}°` },
        metrics: [{ label: "Full Cone Angle (2μ)", value: `${fmtNum(2 * mu, 2)}°` }],
      };
    },
  }),
];
