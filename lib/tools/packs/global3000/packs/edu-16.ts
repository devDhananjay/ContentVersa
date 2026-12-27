import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "moment-of-inertia-cylinder-sphere-calc",
    hub: "education",
    title: "Rotational Moment of Inertia (Cylinder, Sphere, Rod)",
    description: "Compute mass moment of inertia I (kg·m²) for a solid cylinder, solid sphere, and thin rod of mass M and radius/length R.",
    keywords: ["moment of inertia rotational", "solid sphere cylinder inertia", "physics"],
    fields: [
      numField("massKg", "Mass M (kg)", 10, { min: 0.001, max: 1e9 }),
      numField("radM", "Radius or Half-Length R (m)", 0.5, { min: 0.001, max: 1e5, step: 0.05 }),
    ],
    compute(v) {
      const m = Math.max(0.001, n(v.massKg, 10)), r = Math.max(0.001, n(v.radM, 0.5));
      return {
        primary: { label: "Solid Cylinder / Disk (½MR²)", value: `${fmtNum(0.5 * m * r * r, 4)} kg·m²` },
        metrics: [
          { label: "Solid Sphere (⅖MR²)", value: `${fmtNum(0.4 * m * r * r, 4)} kg·m²` },
          { label: "Hollow Ring / Hoop (MR²)", value: `${fmtNum(m * r * r, 4)} kg·m²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rotational-kinetic-energy-angular-calc",
    hub: "education",
    title: "Rotational Kinetic Energy (½Iω²) & Angular Momentum",
    description: "Calculate rotational kinetic energy (Joules) and angular momentum L = I·ω from inertia and RPM.",
    keywords: ["rotational kinetic energy", "angular momentum flywheel", "physics"],
    fields: [
      numField("inertia", "Moment of Inertia I (kg·m²)", 2.5, { min: 0.0001, max: 1e8 }),
      numField("rpm", "Rotational Speed (RPM)", 1200, { min: 0, max: 500000 }),
    ],
    compute(v) {
      const i = Math.max(0.0001, n(v.inertia, 2.5));
      const omega = (Math.max(0, n(v.rpm, 1200)) * 2 * Math.PI) / 60;
      const ke = 0.5 * i * omega * omega;
      return {
        primary: { label: "Rotational Kinetic Energy", value: `${fmtNum(ke, 1)} J` },
        metrics: [
          { label: "Angular Velocity (ω)", value: `${fmtNum(omega, 2)} rad/s` },
          { label: "Angular Momentum (L)", value: `${fmtNum(i * omega, 2)} kg·m²/s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "fourier-thermal-conduction-wall-calc",
    hub: "education",
    title: "Fourier's Law 1D Thermal Conduction Heat Flow (Q = kAΔT/L)",
    description: "Calculate steady-state conductive heat transfer rate (Watts) across a slab or insulated wall.",
    keywords: ["fouriers law calculator", "thermal conduction", "heat transfer watts"],
    fields: [
      numField("k", "Thermal Conductivity k (W/(m·K), Concrete≈1.4)", 1.4, { min: 0.01, max: 500, step: 0.1 }),
      numField("areaM2", "Wall Area A (m²)", 20, { min: 0.01, max: 1e6 }),
      numField("dt", "Temp Difference ΔT (°C)", 25, { min: 0, max: 3000 }),
      numField("thickCm", "Wall Thickness L (cm)", 20, { min: 0.1, max: 1000 }),
    ],
    compute(v) {
      const qW = (Math.max(0.01, n(v.k, 1.4)) * Math.max(0.01, n(v.areaM2, 20)) * Math.max(0, n(v.dt, 25))) / (Math.max(0.1, n(v.thickCm, 20)) / 100);
      return {
        primary: { label: "Heat Transfer Rate (Q̇)", value: `${fmtNum(qW, 1)} W` },
        metrics: [{ label: "Heat Flux", value: `${fmtNum(qW / Math.max(0.01, n(v.areaM2, 20)), 1)} W/m²` }],
      };
    },
  }),
  calcDef({
    slug: "orifice-plate-flow-rate-calc",
    hub: "education",
    title: "Orifice Plate Volumetric Flow Rate (Q = C_d·A·√(2ΔP/ρ))",
    description: "Compute liquid or gas flow rate through a sharp-edged orifice plate from diameter, ΔP, and fluid density.",
    keywords: ["orifice flow calculator", "differential pressure flow", "fluid mechanics"],
    fields: [
      numField("diamMm", "Orifice Bore Diameter (mm)", 25, { min: 1, max: 2000 }),
      numField("dpKpa", "Differential Pressure ΔP (kPa)", 25, { min: 0.01, max: 10000 }),
      numField("cd", "Discharge Coefficient C_d (Sharp≈0.61)", 0.61, { min: 0.2, max: 1.0, step: 0.01 }),
      numField("rho", "Fluid Density ρ (kg/m³, Water=1000)", 1000, { min: 0.5, max: 20000 }),
    ],
    compute(v) {
      const r = Math.max(1, n(v.diamMm, 25)) / 2000;
      const area = Math.PI * r * r;
      const qM3s = Math.max(0.2, n(v.cd, 0.61)) * area * Math.sqrt((2 * Math.max(0.01, n(v.dpKpa, 25)) * 1000) / Math.max(0.5, n(v.rho, 1000)));
      return {
        primary: { label: "Volumetric Flow Rate", value: `${fmtNum(qM3s * 1000, 3)} L/s` },
        metrics: [{ label: "Liters per Minute", value: `${fmtNum(qM3s * 60000, 1)} L/min` }],
      };
    },
  }),
  calcDef({
    slug: "geometric-harmonic-rms-mean-calc",
    hub: "education",
    title: "Geometric, Harmonic & Root-Mean-Square (RMS) Mean Calc",
    description: "Compute Arithmetic, Geometric, Harmonic, and RMS means simultaneously for 4 positive numbers.",
    keywords: ["geometric mean calculator", "harmonic mean", "rms root mean square"],
    fields: [
      numField("x1", "x₁", 4, { min: 0.0001, max: 1e9 }),
      numField("x2", "x₂", 8, { min: 0.0001, max: 1e9 }),
      numField("x3", "x₃", 16, { min: 0.0001, max: 1e9 }),
      numField("x4", "x₄", 32, { min: 0.0001, max: 1e9 }),
    ],
    compute(v) {
      const a = [n(v.x1, 4), n(v.x2, 8), n(v.x3, 16), n(v.x4, 32)].map((x) => Math.max(0.0001, x));
      const arith = a.reduce((s, x) => s + x, 0) / 4;
      const geom = Math.pow(a.reduce((p, x) => p * x, 1), 0.25);
      const harm = 4 / a.reduce((s, x) => s + 1 / x, 0);
      const rms = Math.sqrt(a.reduce((s, x) => s + x * x, 0) / 4);
      return {
        primary: { label: "Geometric Mean", value: fmtNum(geom, 4) },
        metrics: [
          { label: "Harmonic Mean", value: fmtNum(harm, 4) },
          { label: "RMS (Quadratic Mean)", value: fmtNum(rms, 4) },
          { label: "Arithmetic Mean", value: fmtNum(arith, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "coefficient-of-variation-sem-calc",
    hub: "education",
    title: "Coefficient of Variation (CV %) & Standard Error (SEM)",
    description: "Calculate relative dispersion (CV = σ / μ × 100%) and Standard Error of the Mean (σ / √n).",
    keywords: ["coefficient of variation calculator", "standard error mean sem", "statistics"],
    fields: [
      numField("mean", "Sample Mean (μ)", 50, { min: 0.0001, max: 1e9 }),
      numField("sd", "Standard Deviation (σ)", 7.5, { min: 0, max: 1e9 }),
      numField("n", "Sample Size (n)", 25, { min: 1, max: 1e9 }),
    ],
    compute(v) {
      const mu = Math.max(0.0001, Math.abs(n(v.mean, 50)));
      const sd = Math.max(0, n(v.sd, 7.5));
      const nn = Math.max(1, n(v.n, 25));
      return {
        primary: { label: "Coefficient of Variation (CV)", value: fmtPct((sd / mu) * 100, 2) },
        metrics: [{ label: "Standard Error (SEM)", value: fmtNum(sd / Math.sqrt(nn), 4) }],
      };
    },
  }),
  calcDef({
    slug: "op-amp-non-inverting-gain-calc",
    hub: "education",
    title: "Op-Amp Non-Inverting & Inverting Amplifier Gain Calc",
    description: "Calculate closed-loop voltage gain (A_v), dB gain, and output voltage for R_f and R_in resistor networks.",
    keywords: ["op amp gain calculator", "non inverting amplifier", "electronics"],
    fields: [
      numField("rf", "Feedback Resistor R_f (kΩ)", 47, { min: 0.01, max: 1e6 }),
      numField("rin", "Input/Ground Resistor R_in (kΩ)", 10, { min: 0.01, max: 1e6 }),
      numField("vin", "Input Signal V_in (V)", 0.5, { min: -50, max: 50, step: 0.1 }),
    ],
    compute(v) {
      const ratio = Math.max(0.01, n(v.rf, 47)) / Math.max(0.01, n(v.rin, 10));
      const avNonInv = 1 + ratio;
      const vin = n(v.vin, 0.5);
      return {
        primary: { label: "Non-Inverting Gain (1 + R_f/R_in)", value: `${fmtNum(avNonInv, 2)}× (${fmtNum(20 * Math.log10(avNonInv), 1)} dB)` },
        metrics: [
          { label: "Non-Inverting V_out", value: `${fmtNum(vin * avNonInv, 3)} V` },
          { label: "Inverting Gain (-R_f/R_in)", value: `${fmtNum(-ratio, 2)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "rl-circuit-time-constant-calc",
    hub: "education",
    title: "RL Circuit Time Constant (τ = L / R) & Cutoff Freq Calc",
    description: "Calculate inductor-resistor time constant τ, 5τ steady-state current time, and -3 dB corner frequency.",
    keywords: ["rl time constant calculator", "inductor resistor", "electronics"],
    fields: [
      numField("lMh", "Inductance L (mH)", 100, { min: 0.001, max: 1e6 }),
      numField("rOhm", "Resistance R (Ω)", 50, { min: 0.01, max: 1e8 }),
    ],
    compute(v) {
      const l = Math.max(0.001, n(v.lMh, 100)) * 1e-3;
      const r = Math.max(0.01, n(v.rOhm, 50));
      const tauMs = (l / r) * 1000;
      const fc = r / (2 * Math.PI * l);
      return {
        primary: { label: "Time Constant (τ = L/R)", value: `${fmtNum(tauMs, 3)} ms` },
        metrics: [
          { label: "Steady-State (5τ)", value: `${fmtNum(5 * tauMs, 3)} ms` },
          { label: "-3 dB Corner Freq", value: `${fmtNum(fc, 2)} Hz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "lc-tank-resonant-frequency-calc",
    hub: "education",
    title: "LC Tank Resonant Frequency (f₀ = 1 / 2π√(LC)) Calc",
    description: "Calculate RF/oscillator LC tank resonant frequency and characteristic impedance √(L/C).",
    keywords: ["lc resonance calculator", "tank circuit frequency", "rf electronics"],
    fields: [
      numField("lUh", "Inductance L (μH)", 10, { min: 0.0001, max: 1e8 }),
      numField("cPf", "Capacitance C (pF)", 100, { min: 0.01, max: 1e9 }),
    ],
    compute(v) {
      const l = Math.max(0.0001, n(v.lUh, 10)) * 1e-6;
      const c = Math.max(0.01, n(v.cPf, 100)) * 1e-12;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c));
      const z0 = Math.sqrt(l / c);
      return {
        primary: { label: "Resonant Frequency (f₀)", value: f0 >= 1e6 ? `${fmtNum(f0 / 1e6, 3)} MHz` : `${fmtNum(f0 / 1e3, 2)} kHz` },
        metrics: [{ label: "Tank Impedance √(L/C)", value: `${fmtNum(z0, 1)} Ω` }],
      };
    },
  }),
  calcDef({
    slug: "malus-law-polarizer-intensity-calc",
    hub: "education",
    title: "Malus's Law Optical Polarizer Intensity (I = I₀ cos²θ)",
    description: "Calculate transmitted polarized light intensity after passing through an analyzer rotated at angle θ.",
    keywords: ["malus law calculator", "polarized light optics", "physics"],
    fields: [
      numField("i0", "Incident Polarized Intensity I₀ (W/m²)", 100, { min: 0.01, max: 1e8 }),
      numField("thetaDeg", "Analyzer Angle θ (degrees)", 30, { min: 0, max: 180 }),
    ],
    compute(v) {
      const rad = (n(v.thetaDeg, 30) * Math.PI) / 180;
      const iOut = Math.max(0.01, n(v.i0, 100)) * Math.pow(Math.cos(rad), 2);
      return {
        primary: { label: "Transmitted Intensity (I)", value: `${fmtNum(iOut, 2)} W/m²` },
        metrics: [{ label: "Transmission %", value: fmtPct(Math.pow(Math.cos(rad), 2) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "brewsters-angle-polarization-calc",
    hub: "education",
    title: "Brewster's Angle of Polarization (tan θ_B = n₂ / n₁)",
    description: "Find Brewster's polarizing angle where reflected light is 100% s-polarized at a dielectric interface.",
    keywords: ["brewsters angle calculator", "optical polarization", "refractive index"],
    fields: [
      numField("n1", "Incident Medium n₁ (Air=1.0)", 1.0, { min: 1, max: 4, step: 0.01 }),
      numField("n2", "Refracting Medium n₂ (Glass=1.52)", 1.52, { min: 1, max: 4, step: 0.01 }),
    ],
    compute(v) {
      const thB = (Math.atan(Math.max(1, n(v.n2, 1.52)) / Math.max(1, n(v.n1, 1.0))) * 180) / Math.PI;
      return {
        primary: { label: "Brewster's Angle (θ_B)", value: `${fmtNum(thB, 2)}°` },
        metrics: [{ label: "Refracted Angle (90° − θ_B)", value: `${fmtNum(90 - thB, 2)}°` }],
      };
    },
  }),
  calcDef({
    slug: "3d-euclidean-distance-midpoint-calc",
    hub: "education",
    title: "3D Space Distance & Midpoint Between Two Points",
    description: "Calculate 3D Euclidean distance √((Δx)²+(Δy)²+(Δz)²) and midpoint between (x₁,y₁,z₁) and (x₂,y₂,z₂).",
    keywords: ["3d distance calculator", "3d midpoint", "analytic geometry"],
    fields: [
      numField("x1", "x₁", 1, { min: -1e6, max: 1e6 }),
      numField("y1", "y₁", 2, { min: -1e6, max: 1e6 }),
      numField("z1", "z₁", 3, { min: -1e6, max: 1e6 }),
      numField("x2", "x₂", 4, { min: -1e6, max: 1e6 }),
      numField("y2", "y₂", 6, { min: -1e6, max: 1e6 }),
      numField("z2", "z₂", 15, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const x1 = n(v.x1, 1), y1 = n(v.y1, 2), z1 = n(v.z1, 3);
      const x2 = n(v.x2, 4), y2 = n(v.y2, 6), z2 = n(v.z2, 15);
      const d = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
      return {
        primary: { label: "3D Distance", value: fmtNum(d, 4) },
        metrics: [{ label: "3D Midpoint", value: `(${fmtNum((x1 + x2) / 2, 2)}, ${fmtNum((y1 + y2) / 2, 2)}, ${fmtNum((z1 + z2) / 2, 2)})` }],
      };
    },
  }),
];
