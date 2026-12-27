import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function edu2b(
  slug: string,
  title: string,
  description: string,
  keywords: string[],
  aLabel: string,
  aDef: number,
  bLabel: string,
  bDef: number,
  outLabel: string,
  unit: string,
  fn: (a: number, b: number) => number
): CalcToolDef {
  return calcDef({
    slug,
    hub: "education",
    title,
    description,
    keywords,
    fields: [
      numField("a", aLabel, aDef, { min: -1e9, max: 1e9, step: 0.01 }),
      numField("b", bLabel, bDef, { min: -1e9, max: 1e9, step: 0.01 }),
    ],
    compute(v) {
      const res = fn(n(v.a, aDef), n(v.b, bDef));
      return {
        primary: { label: outLabel, value: `${fmtNum(Number.isFinite(res) ? res : 0, 4)}${unit ? ` ${unit}` : ""}` },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  edu2b("geometry-parallelogram-area-calc", "Parallelogram Area (b × h) Calculator", "Compute parallelogram area from base length b and perpendicular height h.", ["parallelogram area", "base times height", "2d geometry"], "Base (b)", 14, "Perpendicular Height (h)", 8, "Parallelogram Area", "sq units", (b, h) => Math.max(0, b) * Math.max(0, h)),
  edu2b("geometry-triangular-prism-volume-calc", "Triangular Prism Volume (½·b·h_tri·L) Calculator", "Calculate volume of a right triangular prism from triangle area and prism length.", ["triangular prism volume", "3d prism", "geometry"], "Triangle Base Area (½bh)", 24, "Prism Length (L)", 12, "Prism Volume", "cubic units", (a, l) => Math.max(0, a) * Math.max(0, l)),
  edu2b("geometry-rectangular-pyramid-volume-calc", "Rectangular Pyramid Volume (⅓·l·w·h) Calculator", "Calculate volume of a right rectangular pyramid from base area and height.", ["rectangular pyramid volume", "3d geometry", "pyramid"], "Base Area (l × w)", 48, "Height (h)", 10, "Pyramid Volume", "cubic units", (a, h) => (Math.max(0, a) * Math.max(0, h)) / 3),
  edu2b("geometry-cone-lateral-area-calc", "Cone Lateral Surface Area (π·r·l) Calculator", "Compute curved lateral surface area of a cone from base radius r and slant height l.", ["cone lateral area", "pi r l", "3d geometry"], "Base Radius (r)", 5, "Slant Height (l)", 13, "Lateral Area", "sq units", (r, l) => Math.PI * Math.max(0, r) * Math.max(0, l)),
  edu2b("geometry-circle-sagitta-arc-height-calc", "Circle Segment Sagitta (Arc Height) Calculator", "Calculate sagitta height s = r − √(r² − (c/2)²) of a circular arc from radius r and chord c.", ["sagitta calculator", "arc height", "circle segment"], "Radius (r)", 10, "Chord Length (c ≤ 2r)", 12, "Sagitta Height (s)", "", (r, c) => { const rr = Math.max(0.01, r); const halfC = Math.min(rr, Math.max(0, c / 2)); return rr - Math.sqrt(rr * rr - halfC * halfC); }),
  edu2b("geometry-2d-dot-product-calc", "2D Vector Dot Product (x₁x₂ + y₁y₂) Calculator", "Compute dot product of two 2D vectors (u₁, u₂) and (v₁, v₂) for orthogonality checks.", ["2d dot product", "vector inner product", "linear algebra"], "u₁·v₁ (x-component product)", 6, "u₂·v₂ (y-component product)", -6, "2D Dot Product", "", (a, b) => a + b),
  edu2b("geometry-2d-cross-determinant-calc", "2D Vector Cross Determinant (x₁y₂ − y₁x₂) Calculator", "Compute signed parallelogram area spanned by two 2D vectors.", ["2d cross product", "shoelace determinant", "vector area"], "x₁·y₂", 15, "y₁·x₂", 4, "Signed Area (x₁y₂ − y₁x₂)", "", (a, b) => a - b),
  edu2b("trig-arc-length-radian-calc", "Circle Arc Length (s = r · θ) Calculator", "Compute arc length along a circle of radius r subtended by angle θ in degrees.", ["arc length calculator", "s equals r theta", "circle arc"], "Radius (r)", 10, "Angle θ (degrees)", 45, "Arc Length (s)", "", (r, deg) => Math.max(0, r) * ((deg * Math.PI) / 180)),
  edu2b("trig-hyperbolic-sinh-cosh-calc", "Hyperbolic Functions sinh(x) & cosh(x) Calculator", "Evaluate hyperbolic sine sinh(x) or cosh(x) for catenary curves and engineering.", ["hyperbolic sine", "sinh cosh calculator", "catenary math"], "Value x", 1.5, "Scale Multiplier (1)", 1, "sinh(x)", "", (x, s) => Math.sinh(x) * s),
  edu2b("physics-hoop-stress-thin-cylinder-calc", "Thin-Walled Pressure Vessel Hoop Stress (σ = P·r / t) Calculator", "Calculate circumferential hoop stress in MPa inside a pressurized cylindrical pipe or tank.", ["hoop stress calculator", "pressure vessel", "barlow formula"], "Internal Pressure × Radius (MPa·mm)", 250, "Wall Thickness t (mm)", 5, "Hoop Stress (σ_θ)", "MPa", (pr, t) => pr / Math.max(0.01, t)),
  edu2b("physics-axial-tensile-stress-calc", "Axial Tensile / Compressive Stress (σ = F / A) Calculator", "Calculate normal mechanical stress in MPa from axial load in kN and cross-sectional area in mm².", ["axial stress calculator", "force over area", "strength of materials"], "Axial Force F (kN)", 50, "Cross-Section Area A (mm²)", 250, "Normal Stress (σ)", "MPa", (fKn, aMm2) => (fKn * 1000) / Math.max(0.01, aMm2)),
  edu2b("physics-factor-of-safety-fos-calc", "Engineering Factor of Safety (FoS = Yield / Working) Calculator", "Calculate structural Factor of Safety from material yield strength and applied working stress.", ["factor of safety calculator", "structural fos", "engineering design"], "Material Yield Strength (MPa)", 250, "Applied Working Stress (MPa)", 110, "Factor of Safety (FoS)", "×", (y, w) => Math.max(0, y) / Math.max(0.01, w)),
  edu2b("physics-flywheel-rotational-energy-calc", "Flywheel Kinetic Energy (E = ½Iω²) Calculator", "Compute stored mechanical energy in kJ in a rotating flywheel.", ["flywheel energy", "rotational storage", "moment of inertia"], "Moment of Inertia I (kg·m²)", 12, "Angular Speed ω (rad/s)", 150, "Stored Energy", "kJ", (i, w) => (0.5 * Math.max(0, i) * w * w) / 1000),
  edu2b("physics-froude-hull-speed-knots-calc", "Displacement Boat Hull Speed (1.34 · √LWL) Calculator", "Estimate theoretical displacement hull speed in knots from Waterline Length (LWL) in feet.", ["hull speed calculator", "naval architecture", "waterline length"], "Waterline Length LWL (feet)", 36, "Hull Factor (1.34 standard)", 1.34, "Max Hull Speed", "knots", (lwl, k) => k * Math.sqrt(Math.max(0, lwl))),
  edu2b("rf-wavelength-in-dielectric-calc", "RF Wavelength in Dielectric / PCB (λ₀ / √ε_r) Calculator", "Calculate shortened signal wavelength in FR4 PCB or coaxial dielectric from free-space wavelength.", ["dielectric wavelength", "pcb fr4 er", "rf transmission line"], "Free-Space Wavelength λ₀ (mm)", 125, "Relative Permittivity ε_r (FR4=4.4)", 4.4, "Dielectric Wavelength", "mm", (l0, er) => Math.max(0, l0) / Math.sqrt(Math.max(1, er))),
  edu2b("rf-radar-range-max-approx-calc", "Antenna Half-Wave Dipole Length (142.65 / f_MHz) Calculator", "Calculate practical half-wave dipole wire length in meters from resonant frequency in MHz.", ["half wave dipole", "ham radio antenna", "dipole length meters"], "Frequency (MHz)", 14.2, "End-Effect Factor (142.65)", 142.65, "Total Dipole Length", "m", (f, k) => k / Math.max(0.1, f)),
  edu2b("electronics-solenoid-magnetic-field-calc", "Long Solenoid Magnetic Field (B = μ₀·n·I) Calculator", "Calculate magnetic flux density B in milliTesla inside an air-core solenoid.", ["solenoid magnetic field", "mu0 n i", "electromagnet"], "Turns per Meter n (turns/m)", 2000, "Coil Current I (A)", 3.5, "Magnetic Field (B)", "mT", (nT, i) => 4 * Math.PI * 1e-7 * Math.max(0, nT) * Math.max(0, i) * 1000),
  edu2b("electronics-faraday-induced-emf-calc", "Faraday's Law Induced EMF (|ε| = N·ΔΦ/Δt) Calculator", "Calculate induced voltage in Volts across an N-turn coil from magnetic flux change rate.", ["faradays law emf", "magnetic flux change", "electromagnetic induction"], "Coil Turns (N)", 250, "Flux Rate ΔΦ/Δt (Wb/s)", 0.04, "Induced EMF (|ε|)", "V", (N, rate) => Math.max(0, N) * Math.abs(rate)),
  edu2b("chemistry-henry-law-gas-solubility-calc", "Henry's Law Dissolved Gas Concentration (C = k_H · P) Calculator", "Calculate dissolved gas molarity from Henry's law constant k_H and partial pressure.", ["henrys law calculator", "dissolved oxygen", "gas solubility"], "Henry Constant k_H (mol/(L·atm))", 0.034, "Gas Partial Pressure (atm)", 2.5, "Dissolved Concentration (C)", "mol/L", (kh, p) => Math.max(0, kh) * Math.max(0, p)),
  edu2b("chemistry-raoults-law-vapor-pressure-calc", "Raoult's Law Solution Vapor Pressure (P = X_solv · P°) Calculator", "Calculate lowered solvent vapor pressure from solvent mole fraction and pure vapor pressure.", ["raoults law calculator", "vapor pressure lowering", "solution chemistry"], "Solvent Mole Fraction (0–1)", 0.85, "Pure Vapor Pressure P° (kPa)", 3.17, "Solution Vapor Pressure", "kPa", (x, p0) => Math.min(1, Math.max(0, x)) * Math.max(0, p0)),
  edu2b("chemistry-decay-constant-lambda-calc", "Radioactive Decay Constant (λ = ln(2) / t½) Calculator", "Convert isotope half-life into first-order decay constant λ (per unit time).", ["decay constant lambda", "nuclear half life", "radiochemistry"], "Half-Life (t½)", 5.27, "Time Scale Factor (1)", 1, "Decay Constant (λ)", "/time", (hl, s) => (Math.LN2 / Math.max(1e-9, hl)) * s),
  edu2b("stats-poisson-probability-pmf-calc", "Poisson Distribution Probability P(X = k) Calculator", "Calculate exact Poisson event probability P(k; λ) = λ^k·e^(−λ) / k! for count data.", ["poisson probability calculator", "pmf poisson", "queue arrivals"], "Mean Rate λ (events/interval)", 3.5, "Observed Count k (0–50)", 4, "Probability P(X = k)", "", (lam, kRaw) => { const l = Math.max(0, lam); const k = Math.min(50, Math.max(0, Math.round(kRaw))); let fact = 1; for (let i = 2; i <= k; i++) fact *= i; return (l ** k * Math.exp(-l)) / fact; }),
  edu2b("stats-geometric-mean-return-approx", "Logistic Growth Curve Population P(t) Estimator", "Evaluate logistic population size K / (1 + A·e^(−r·t)) at time t.", ["logistic growth calculator", "carrying capacity", "population biology"], "Carrying Capacity (K)", 10000, "r·t (Growth × Time, e.g. 0.5×4=2)", 2, "Population P(t) (with A=9)", "", (K, rt) => Math.max(0, K) / (1 + 9 * Math.exp(-rt))),
  edu2b("stats-linear-interpolation-lerp-calc", "Linear Interpolation (a + t·(b − a)) Calculator", "Interpolate between start value a and end value b at normalized fraction t ∈ [0, 1].", ["linear interpolation calculator", "lerp math", "numerical methods"], "Start Value (a) at t=0", 20, "End Value (b) at t=1 (at t=0.35 ref)", 80, "Value at t=0.35", "", (a, b) => a + 0.35 * (b - a)),
];
