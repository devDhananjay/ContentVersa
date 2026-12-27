import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function twoVarCalc(spec: {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  aLabel: string;
  aDef: number;
  bLabel: string;
  bDef: number;
  outLabel: string;
  unit: string;
  fn: (a: number, b: number) => number;
}): CalcToolDef {
  return calcDef({
    slug: spec.slug,
    hub: "education",
    title: spec.title,
    description: spec.description,
    keywords: spec.keywords,
    fields: [
      numField("a", spec.aLabel, spec.aDef, { min: -1e9, max: 1e9, step: 0.01 }),
      numField("b", spec.bLabel, spec.bDef, { min: -1e9, max: 1e9, step: 0.01 }),
    ],
    compute(v) {
      const res = spec.fn(n(v.a, spec.aDef), n(v.b, spec.bDef));
      const safe = Number.isFinite(res) ? res : 0;
      return {
        primary: { label: spec.outLabel, value: `${fmtNum(safe, 4)}${spec.unit ? ` ${spec.unit}` : ""}` },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  twoVarCalc({
    slug: "physics-work-force-distance-calc",
    title: "Mechanical Work (W = F·d) Calculator",
    description: "Compute mechanical work in Joules from applied force in Newtons and displacement in meters.",
    keywords: ["mechanical work calculator", "force times distance", "joules"],
    aLabel: "Force F (N)", aDef: 50, bLabel: "Displacement d (m)", bDef: 12,
    outLabel: "Work Done (W)", unit: "J", fn: (f, d) => f * d,
  }),
  twoVarCalc({
    slug: "physics-momentum-p-mv-calc",
    title: "Linear Momentum (p = m·v) Calculator",
    description: "Calculate linear momentum in kg·m/s from object mass and velocity.",
    keywords: ["linear momentum calculator", "mass velocity", "physics impulse"],
    aLabel: "Mass m (kg)", aDef: 15, bLabel: "Velocity v (m/s)", bDef: 8,
    outLabel: "Momentum (p)", unit: "kg·m/s", fn: (m, v) => m * v,
  }),
  twoVarCalc({
    slug: "physics-centripetal-acceleration-calc",
    title: "Centripetal Acceleration (a_c = v²/r) Calculator",
    description: "Calculate centripetal acceleration in m/s² from tangential speed and turn radius.",
    keywords: ["centripetal acceleration", "circular motion", "v2 over r"],
    aLabel: "Speed v (m/s)", aDef: 20, bLabel: "Radius r (m)", bDef: 25,
    outLabel: "Centripetal Acceleration", unit: "m/s²", fn: (v, r) => (v * v) / Math.max(0.001, Math.abs(r)),
  }),
  twoVarCalc({
    slug: "physics-hookes-law-spring-force-calc",
    title: "Hooke's Law Spring Force (F = k·x) Calculator",
    description: "Calculate spring restoring force in Newtons from spring constant k (N/m) and displacement x (m).",
    keywords: ["hookes law calculator", "spring constant force", "elasticity"],
    aLabel: "Spring Constant k (N/m)", aDef: 250, bLabel: "Displacement x (m)", bDef: 0.15,
    outLabel: "Restoring Force (F)", unit: "N", fn: (k, x) => k * x,
  }),
  twoVarCalc({
    slug: "physics-spring-elastic-energy-calc",
    title: "Spring Elastic Potential Energy (U = ½kx²) Calculator",
    description: "Compute stored elastic energy in Joules for a compressed or stretched spring.",
    keywords: ["spring potential energy", "elastic energy", "hookes law energy"],
    aLabel: "Spring Constant k (N/m)", aDef: 300, bLabel: "Compression x (m)", bDef: 0.2,
    outLabel: "Elastic Energy (U)", unit: "J", fn: (k, x) => 0.5 * k * x * x,
  }),
  twoVarCalc({
    slug: "physics-torque-tau-r-f-calc",
    title: "Rotational Torque (τ = r·F) Calculator",
    description: "Calculate perpendicular rotational torque in Newton-meters from lever arm length and force.",
    keywords: ["torque calculator", "lever arm force", "rotational mechanics"],
    aLabel: "Lever Arm r (m)", aDef: 0.4, bLabel: "Perpendicular Force F (N)", bDef: 120,
    outLabel: "Torque (τ)", unit: "N·m", fn: (r, f) => r * f,
  }),
  twoVarCalc({
    slug: "physics-rotational-kinetic-energy-calc",
    title: "Rotational Kinetic Energy (K = ½Iω²) Calculator",
    description: "Compute rotational kinetic energy in Joules from moment of inertia I and angular velocity ω.",
    keywords: ["rotational kinetic energy", "moment of inertia", "angular velocity"],
    aLabel: "Moment of Inertia I (kg·m²)", aDef: 2.5, bLabel: "Angular Speed ω (rad/s)", bDef: 12,
    outLabel: "Rotational Energy", unit: "J", fn: (i, w) => 0.5 * i * w * w,
  }),
  twoVarCalc({
    slug: "physics-buoyancy-archimedes-force-calc",
    title: "Archimedes Buoyant Force (F_b = ρgV) Calculator",
    description: "Calculate upward buoyant force in Newtons from fluid density and displaced volume.",
    keywords: ["buoyant force calculator", "archimedes principle", "fluid statics"],
    aLabel: "Fluid Density ρ (kg/m³)", aDef: 1000, bLabel: "Displaced Volume V (m³)", bDef: 0.25,
    outLabel: "Buoyant Force", unit: "N", fn: (rho, v) => Math.max(0, rho) * 9.80665 * Math.max(0, v),
  }),
  twoVarCalc({
    slug: "physics-hydrostatic-pressure-depth-calc",
    title: "Hydrostatic Fluid Pressure (P = ρgh) Calculator",
    description: "Calculate gauge fluid pressure in Pascals at depth h for water, seawater, or any fluid.",
    keywords: ["hydrostatic pressure", "water depth pressure", "rho g h"],
    aLabel: "Fluid Density ρ (kg/m³)", aDef: 1025, bLabel: "Depth h (m)", bDef: 30,
    outLabel: "Gauge Pressure", unit: "Pa", fn: (rho, h) => Math.max(0, rho) * 9.80665 * Math.max(0, h),
  }),
  twoVarCalc({
    slug: "physics-wave-speed-freq-lambda-calc",
    title: "Wave Speed (v = f·λ) Calculator",
    description: "Compute wave propagation speed in m/s from frequency (Hz) and wavelength (m).",
    keywords: ["wave speed calculator", "frequency wavelength", "physics waves"],
    aLabel: "Frequency f (Hz)", aDef: 440, bLabel: "Wavelength λ (m)", bDef: 0.78,
    outLabel: "Wave Speed (v)", unit: "m/s", fn: (f, lam) => Math.max(0, f) * Math.max(0, lam),
  }),
  twoVarCalc({
    slug: "physics-de-broglie-wavelength-calc",
    title: "de Broglie Matter Wavelength (λ = h/mv) Calculator",
    description: "Compute quantum de Broglie wavelength in nanometers for a moving particle.",
    keywords: ["de broglie wavelength", "quantum mechanics", "planck constant"],
    aLabel: "Mass m (10⁻³⁰ kg, Electron=0.911)", aDef: 0.911, bLabel: "Speed v (km/s)", bDef: 1000,
    outLabel: "Wavelength (λ)", unit: "nm", fn: (m, v) => (6.62607e-34 / (Math.max(1e-9, m) * 1e-30 * Math.max(1e-6, v) * 1000)) * 1e9,
  }),
  twoVarCalc({
    slug: "physics-wiens-displacement-peak-calc",
    title: "Wien's Displacement Law Peak Wavelength Calculator",
    description: "Calculate blackbody peak emission wavelength λ_max in nanometers from Kelvin temperature.",
    keywords: ["wiens law calculator", "blackbody peak wavelength", "star temperature"],
    aLabel: "Temperature T (Kelvin, Sun=5778)", aDef: 5778, bLabel: "Scale Factor (1=nm, 0.001=µm)", bDef: 1,
    outLabel: "Peak Wavelength", unit: "nm", fn: (T, scale) => (2897771.955 / Math.max(1, T)) * Math.max(1e-6, scale),
  }),
  twoVarCalc({
    slug: "physics-thermal-linear-expansion-calc",
    title: "Thermal Linear Expansion (ΔL = αL₀ΔT) Calculator",
    description: "Calculate length change in millimeters for steel, aluminum, or concrete under temperature swings.",
    keywords: ["thermal expansion calculator", "linear expansion delta l", "material engineering"],
    aLabel: "L₀ × ΔT (m·°C, e.g. 10m×30°C=300)", aDef: 300, bLabel: "Coeff α (10⁻⁶/°C, Steel=12)", bDef: 12,
    outLabel: "Expansion (ΔL)", unit: "mm", fn: (lDt, alpha) => lDt * alpha * 1e-3,
  }),
  twoVarCalc({
    slug: "electrical-capacitor-energy-calc",
    title: "Capacitor Stored Energy (E = ½CV²) Calculator",
    description: "Calculate electrostatic energy in Millijoules stored in a capacitor at voltage V.",
    keywords: ["capacitor energy calculator", "half c v squared", "electronics"],
    aLabel: "Capacitance C (µF)", aDef: 470, bLabel: "Voltage V (V)", bDef: 24,
    outLabel: "Stored Energy (E)", unit: "mJ", fn: (c, v) => 0.5 * Math.max(0, c) * 1e-3 * v * v,
  }),
  twoVarCalc({
    slug: "electrical-inductor-energy-calc",
    title: "Inductor Magnetic Energy (E = ½LI²) Calculator",
    description: "Calculate magnetic energy in Millijoules stored in an inductor carrying current I.",
    keywords: ["inductor energy calculator", "half l i squared", "magnetics"],
    aLabel: "Inductance L (mH)", aDef: 10, bLabel: "Current I (A)", bDef: 4,
    outLabel: "Stored Energy (E)", unit: "mJ", fn: (l, i) => 0.5 * Math.max(0, l) * i * i,
  }),
  twoVarCalc({
    slug: "electrical-capacitive-reactance-calc",
    title: "Capacitive Reactance (X_C = 1 / 2πfC) Calculator",
    description: "Calculate AC capacitive reactance in Ohms from signal frequency and capacitance.",
    keywords: ["capacitive reactance calculator", "xc ohms", "ac circuit"],
    aLabel: "Frequency f (Hz)", aDef: 1000, bLabel: "Capacitance C (µF)", bDef: 1,
    outLabel: "Reactance (X_C)", unit: "Ω", fn: (f, c) => 1 / (2 * Math.PI * Math.max(0.001, f) * Math.max(1e-6, c) * 1e-6),
  }),
  twoVarCalc({
    slug: "electrical-inductive-reactance-calc",
    title: "Inductive Reactance (X_L = 2πfL) Calculator",
    description: "Calculate AC inductive reactance in Ohms from signal frequency and inductance.",
    keywords: ["inductive reactance calculator", "xl ohms", "ac circuit"],
    aLabel: "Frequency f (Hz)", aDef: 1000, bLabel: "Inductance L (mH)", bDef: 10,
    outLabel: "Reactance (X_L)", unit: "Ω", fn: (f, l) => 2 * Math.PI * Math.max(0, f) * Math.max(0, l) * 1e-3,
  }),
  twoVarCalc({
    slug: "electrical-transformer-turns-ratio-calc",
    title: "Ideal Transformer Secondary Voltage (V₂ = V₁·N₂/N₁) Calculator",
    description: "Compute ideal transformer output voltage from primary voltage and winding turns ratio.",
    keywords: ["transformer turns ratio", "step down voltage", "ac transformer"],
    aLabel: "Primary Voltage V₁ (V)", aDef: 230, bLabel: "Turns Ratio (N₂ / N₁)", bDef: 0.052,
    outLabel: "Secondary Voltage (V₂)", unit: "V", fn: (v1, ratio) => Math.max(0, v1) * Math.max(0, ratio),
  }),
  twoVarCalc({
    slug: "chemistry-boiling-point-elevation-calc",
    title: "Boiling Point Elevation (ΔT_b = i·K_b·m) Calculator",
    description: "Calculate solution boiling point increase for water (K_b = 0.512 °C·kg/mol) or any solvent.",
    keywords: ["boiling point elevation", "colligative properties", "chemistry delta tb"],
    aLabel: "i × Molality (effective m)", aDef: 2, bLabel: "Solvent K_b (Water=0.512)", bDef: 0.512,
    outLabel: "Boiling Point Increase (ΔT_b)", unit: "°C", fn: (im, kb) => Math.max(0, im) * Math.max(0, kb),
  }),
  twoVarCalc({
    slug: "chemistry-freezing-point-depression-calc",
    title: "Freezing Point Depression (ΔT_f = i·K_f·m) Calculator",
    description: "Calculate freezing point lowering for salt water or antifreeze solutions (Water K_f = 1.86).",
    keywords: ["freezing point depression", "colligative properties", "road salt delta tf"],
    aLabel: "i × Molality (effective m)", aDef: 2, bLabel: "Solvent K_f (Water=1.86)", bDef: 1.86,
    outLabel: "Freezing Point Drop (ΔT_f)", unit: "°C", fn: (im, kf) => Math.max(0, im) * Math.max(0, kf),
  }),
  twoVarCalc({
    slug: "chemistry-beer-lambert-absorbance-calc",
    title: "Beer-Lambert Law Absorbance (A = εlc) Calculator",
    description: "Calculate spectrophotometer absorbance from molar absorptivity ε, path length l, and concentration c.",
    keywords: ["beer lambert law", "spectrophotometry absorbance", "epsilon l c"],
    aLabel: "Molar Absorptivity ε (L/mol·cm)", aDef: 1500, bLabel: "Path×Conc (l·c, mol·cm/L)", bDef: 0.0005,
    outLabel: "Absorbance (A)", unit: "AU", fn: (eps, lc) => Math.max(0, eps) * Math.max(0, lc),
  }),
  twoVarCalc({
    slug: "math-harmonic-mean-two-rates-calc",
    title: "Harmonic Mean of Two Rates / Speeds Calculator",
    description: "Compute exact harmonic mean 2ab/(a+b) for round-trip average speeds and financial P/E ratios.",
    keywords: ["harmonic mean calculator", "average round trip speed", "harmonic average"],
    aLabel: "Rate / Speed a", aDef: 60, bLabel: "Rate / Speed b", bDef: 40,
    outLabel: "Harmonic Mean", unit: "", fn: (a, b) => (a + b !== 0 ? (2 * a * b) / (a + b) : 0),
  }),
  twoVarCalc({
    slug: "math-geometric-mean-calc",
    title: "Geometric Mean (√(a·b)) Calculator",
    description: "Calculate geometric mean of two growth factors or positive values.",
    keywords: ["geometric mean calculator", "compound growth average", "sqrt ab"],
    aLabel: "Value a (≥ 0)", aDef: 4, bLabel: "Value b (≥ 0)", bDef: 9,
    outLabel: "Geometric Mean", unit: "", fn: (a, b) => Math.sqrt(Math.max(0, a) * Math.max(0, b)),
  }),
  twoVarCalc({
    slug: "math-root-mean-square-two-calc",
    title: "Root Mean Square (RMS) of Two Values Calculator",
    description: "Compute RMS √((a² + b²)/2) for AC waveforms, signal amplitudes, and statistics.",
    keywords: ["rms calculator", "root mean square", "signal amplitude"],
    aLabel: "Value a", aDef: 3, bLabel: "Value b", bDef: 4,
    outLabel: "RMS Value", unit: "", fn: (a, b) => Math.sqrt((a * a + b * b) / 2),
  }),
  twoVarCalc({
    slug: "math-sector-arc-length-area-calc",
    title: "Circle Sector Area (½r²θ) Calculator",
    description: "Calculate circular sector area from radius r and central angle θ in degrees.",
    keywords: ["circle sector area", "arc area calculator", "geometry sector"],
    aLabel: "Radius (r)", aDef: 10, bLabel: "Central Angle θ (°)", bDef: 60,
    outLabel: "Sector Area", unit: "sq units", fn: (r, deg) => 0.5 * r * r * ((Math.min(360, Math.max(0, deg)) * Math.PI) / 180),
  }),
  twoVarCalc({
    slug: "math-annulus-ring-area-calc",
    title: "Annulus (Concentric Ring) Area Calculator",
    description: "Calculate area of a 2D concentric ring π(R² − r²) from outer and inner radii.",
    keywords: ["annulus area calculator", "concentric ring area", "washer area"],
    aLabel: "Outer Radius (R)", aDef: 8, bLabel: "Inner Radius (r)", bDef: 5,
    outLabel: "Annulus Area", unit: "sq units", fn: (R, r) => Math.PI * Math.max(0, R * R - r * r),
  }),
  twoVarCalc({
    slug: "math-hexagonal-prism-volume-calc",
    title: "Regular Hexagonal Prism Volume Calculator",
    description: "Calculate volume (3√3/2)a²h of a regular hexagonal prism from base edge a and height h.",
    keywords: ["hexagonal prism volume", "hex nut volume", "3d geometry"],
    aLabel: "Base Edge (a)", aDef: 4, bLabel: "Height (h)", bDef: 10,
    outLabel: "Prism Volume", unit: "cubic units", fn: (a, h) => ((3 * Math.sqrt(3)) / 2) * a * a * h,
  }),
  twoVarCalc({
    slug: "math-square-pyramid-volume-calc",
    title: "Square Pyramid Volume (⅓a²h) Calculator",
    description: "Calculate volume of a right square pyramid from base side length a and perpendicular height h.",
    keywords: ["square pyramid volume", "pyramid geometry", "3d volume"],
    aLabel: "Base Side (a)", aDef: 6, bLabel: "Height (h)", bDef: 9,
    outLabel: "Pyramid Volume", unit: "cubic units", fn: (a, h) => (a * a * Math.max(0, h)) / 3,
  }),
  twoVarCalc({
    slug: "math-logarithm-arbitrary-base-calc",
    title: "Logarithm Base-B (log_b(x)) Calculator",
    description: "Compute logarithm of any positive number x to any positive base b ≠ 1.",
    keywords: ["log base b calculator", "arbitrary base logarithm", "change of base"],
    aLabel: "Number (x > 0)", aDef: 1024, bLabel: "Base (b > 0, b ≠ 1)", bDef: 2,
    outLabel: "log_b(x)", unit: "", fn: (x, b) => (b > 0 && b !== 1 && x > 0 ? Math.log(x) / Math.log(b) : 0),
  }),
  twoVarCalc({
    slug: "math-exponential-doubling-time-calc",
    title: "Exponential Growth Doubling Time (ln(2)/r) Calculator",
    description: "Calculate exact doubling time for continuous or discrete percentage growth rate r.",
    keywords: ["doubling time calculator", "exponential growth", "biology population"],
    aLabel: "Growth Rate per Period (%)", aDef: 7, bLabel: "Initial Quantity (N₀)", bDef: 100,
    outLabel: "Doubling Periods", unit: "periods", fn: (rPct) => (rPct > 0 ? Math.log(2) / Math.log(1 + rPct / 100) : 0),
  }),
];
