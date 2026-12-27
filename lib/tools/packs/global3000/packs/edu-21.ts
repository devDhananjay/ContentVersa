import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "elastic-1d-collision-velocities-calc",
    hub: "education",
    title: "Elastic 1D Head-On Collision Final Velocities Calc",
    description: "Compute exact post-collision velocities v₁′ and v₂′ conserving both momentum and kinetic energy.",
    keywords: ["elastic collision calculator", "1d collision physics", "momentum conservation"],
    fields: [
      numField("m1", "Mass 1 (kg)", 4, { min: 0.01, max: 1e8 }),
      numField("v1", "Initial Velocity 1 (m/s)", 8, { min: -1e5, max: 1e5 }),
      numField("m2", "Mass 2 (kg)", 2, { min: 0.01, max: 1e8 }),
      numField("v2", "Initial Velocity 2 (m/s)", -4, { min: -1e5, max: 1e5 }),
    ],
    compute(v) {
      const m1 = Math.max(0.01, n(v.m1, 4)), v1 = n(v.v1, 8);
      const m2 = Math.max(0.01, n(v.m2, 2)), v2 = n(v.v2, -4);
      const v1f = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
      const v2f = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
      return {
        primary: { label: "Final Velocity 1 (v₁′)", value: `${fmtNum(v1f, 3)} m/s` },
        metrics: [{ label: "Final Velocity 2 (v₂′)", value: `${fmtNum(v2f, 3)} m/s` }],
      };
    },
  }),
  calcDef({
    slug: "torque-lever-arm-angle-calc",
    hub: "education",
    title: "Torque from Force, Lever Arm & Angle (τ = r·F·sin θ)",
    description: "Calculate rotational torque in N·m and lbf·ft from lever radius r, applied force F, and angle θ.",
    keywords: ["torque angle calculator", "r f sin theta", "physics mechanics"],
    fields: [
      numField("rM", "Lever Arm Radius r (m)", 0.4, { min: 0.001, max: 1000, step: 0.05 }),
      numField("forceN", "Applied Force F (N)", 120, { min: 0.01, max: 1e7 }),
      numField("deg", "Angle θ (degrees, 90° = perpendicular)", 90, { min: 0, max: 180 }),
    ],
    compute(v) {
      const tNm = Math.max(0.001, n(v.rM, 0.4)) * Math.max(0.01, n(v.forceN, 120)) * Math.sin((n(v.deg, 90) * Math.PI) / 180);
      return {
        primary: { label: "Torque (τ)", value: `${fmtNum(tNm, 3)} N·m` },
        metrics: [{ label: "Pound-Feet (lbf·ft)", value: `${fmtNum(tNm * 0.737562, 3)} lbf·ft` }],
      };
    },
  }),
  calcDef({
    slug: "circular-segment-area-chord-calc",
    hub: "education",
    title: "Circular Segment Area & Sagitta Height Calculator",
    description: "Calculate area and arc length of a circular segment cut off by a chord at central angle θ.",
    keywords: ["circular segment area", "chord sagitta", "circle geometry"],
    fields: [
      numField("r", "Circle Radius (r)", 10, { min: 0.01, max: 1e6 }),
      numField("deg", "Central Angle θ (degrees)", 90, { min: 0.1, max: 359.9 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.r, 10));
      const rad = (Math.min(359.9, Math.max(0.1, n(v.deg, 90))) * Math.PI) / 180;
      const area = 0.5 * r * r * (rad - Math.sin(rad));
      const sagitta = r * (1 - Math.cos(rad / 2));
      return {
        primary: { label: "Circular Segment Area", value: fmtNum(area, 3) },
        metrics: [{ label: "Sagitta (Segment Height)", value: fmtNum(sagitta, 3) }],
      };
    },
  }),
  calcDef({
    slug: "sample-std-dev-4-values-calc",
    hub: "education",
    title: "Sample Standard Deviation (s) & Variance (s²) of 4 Values",
    description: "Calculate exact mean, sample variance (n−1), and sample standard deviation for 4 data points.",
    keywords: ["sample standard deviation calculator", "variance 4 numbers", "statistics"],
    fields: [
      numField("x1", "x₁", 12, { min: -1e7, max: 1e7 }),
      numField("x2", "x₂", 15, { min: -1e7, max: 1e7 }),
      numField("x3", "x₃", 18, { min: -1e7, max: 1e7 }),
      numField("x4", "x₄", 23, { min: -1e7, max: 1e7 }),
    ],
    compute(v) {
      const a = [n(v.x1, 12), n(v.x2, 15), n(v.x3, 18), n(v.x4, 23)];
      const mean = a.reduce((s, x) => s + x, 0) / 4;
      const varSample = a.reduce((s, x) => s + (x - mean) ** 2, 0) / 3;
      return {
        primary: { label: "Sample Std Dev (s)", value: fmtNum(Math.sqrt(varSample), 4) },
        metrics: [
          { label: "Sample Variance (s²)", value: fmtNum(varSample, 4) },
          { label: "Mean (x̄)", value: fmtNum(mean, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "one-sample-t-statistic-calc",
    hub: "education",
    title: "One-Sample t-Test Statistic Calculator",
    description: "Compute Student's one-sample t-statistic t = (x̄ − μ₀) / (s / √n) for hypothesis testing.",
    keywords: ["one sample t test calculator", "t statistic", "hypothesis testing"],
    fields: [
      numField("xbar", "Sample Mean (x̄)", 105, { min: -1e7, max: 1e7 }),
      numField("mu0", "Null Hypothesis Mean (μ₀)", 100, { min: -1e7, max: 1e7 }),
      numField("sd", "Sample Std Dev (s)", 12, { min: 0.001, max: 1e7 }),
      numField("n", "Sample Size (n ≥ 2)", 25, { min: 2, max: 1e8 }),
    ],
    compute(v) {
      const nn = Math.max(2, Math.round(n(v.n, 25)));
      const se = Math.max(0.001, n(v.sd, 12)) / Math.sqrt(nn);
      const t = (n(v.xbar, 105) - n(v.mu0, 100)) / se;
      return {
        primary: { label: "t-Statistic", value: fmtNum(t, 4) },
        metrics: [
          { label: "Degrees of Freedom (df)", value: String(nn - 1) },
          { label: "Standard Error", value: fmtNum(se, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "wheatstone-strain-gauge-bridge-mv-calc",
    hub: "education",
    title: "Quarter-Bridge Strain Gauge Output (mV/V) Calculator",
    description: "Calculate Wheatstone quarter-bridge output voltage (mV) from gauge factor GF, microstrain (με), and excitation.",
    keywords: ["strain gauge bridge calculator", "microstrain to mv", "load cell sensor"],
    fields: [
      numField("gf", "Gauge Factor (GF, Foil≈2.1)", 2.1, { min: 0.5, max: 200, step: 0.1 }),
      numField("microstrain", "Strain (με, microstrain)", 1000, { min: -50000, max: 50000 }),
      numField("vEx", "Bridge Excitation V_ex (V)", 5, { min: 1, max: 24 }),
    ],
    compute(v) {
      const eps = n(v.microstrain, 1000) * 1e-6;
      const gf = Math.max(0.5, n(v.gf, 2.1));
      const vEx = Math.max(1, n(v.vEx, 5));
      const vOutMv = (vEx * (gf * eps)) / 4 * 1000;
      return {
        primary: { label: "Bridge Output Voltage", value: `${fmtNum(vOutMv, 4)} mV` },
        metrics: [{ label: "Sensitivity (mV / V)", value: `${fmtNum(vOutMv / vEx, 4)} mV/V` }],
      };
    },
  }),
];
