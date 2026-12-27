import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, n, numField, s, selField } from "./helpers";
import { global1000MathScienceCalc } from "./math-science-pack";
import { global1000MathFormulasPack } from "./math-formulas-pack";

export const global1000EducationCalc: CalcToolDef[] = [
  ...global1000MathScienceCalc,
  ...global1000MathFormulasPack,
  calcDef({
    slug: "coulombs-law-electrostatic-force",
    hub: "education",
    title: "Coulomb's Law Electrostatic Force Calculator",
    description: "Calculate electrostatic force (Newtons) between two point charges separated by distance r.",
    keywords: ["coulombs law", "electrostatic force", "point charge physics"],
    fields: [
      numField("q1Uc", "Charge q₁ (µC)", 5, { step: 0.5 }),
      numField("q2Uc", "Charge q₂ (µC)", -3, { step: 0.5 }),
      numField("distM", "Separation Distance r (meters)", 0.25, { min: 0.001, step: 0.05 }),
    ],
    compute: (v) => {
      const k = 8.98755e9;
      const q1 = n(v.q1Uc, 5) * 1e-6;
      const q2 = n(v.q2Uc, -3) * 1e-6;
      const r = Math.max(0.001, n(v.distM, 0.25));
      const F = (k * Math.abs(q1 * q2)) / (r * r);
      const nature = q1 * q2 < 0 ? "Attractive" : q1 * q2 > 0 ? "Repulsive" : "Zero";
      return {
        primary: { label: "Electrostatic Force |F|", value: `${F >= 1000 || F < 0.01 ? F.toExponential(3) : fmtNum(F, 3)} N`, hint: `Interaction: ${nature}` },
      };
    },
  }),
  calcDef({
    slug: "universal-gravitation-force-calc",
    hub: "education",
    title: "Newton's Universal Gravitation Force Calculator",
    description: "Calculate gravitational attraction F = G·m₁·m₂ / r² between two masses.",
    keywords: ["universal gravitation", "gravitational force", "newton gravity"],
    fields: [
      numField("m1", "Mass m₁ (kg)", 5.972e24, { min: 0.001, step: 100 }),
      numField("m2", "Mass m₂ (kg)", 70, { min: 0.001, step: 5 }),
      numField("rMeters", "Center-to-Center Distance r (m)", 6371000, { min: 0.01, step: 1000 }),
    ],
    compute: (v) => {
      const G = 6.6743e-11;
      const r = Math.max(0.01, n(v.rMeters, 6371000));
      const F = (G * Math.max(0, n(v.m1, 5.972e24)) * Math.max(0, n(v.m2, 70))) / (r * r);
      return { primary: { label: "Gravitational Force", value: `${F >= 1e5 || (F > 0 && F < 0.01) ? F.toExponential(3) : fmtNum(F, 2)} N` } };
    },
  }),
  calcDef({
    slug: "escape-velocity-orbital-speed-calc",
    hub: "education",
    title: "Planetary Escape Velocity & Circular Orbital Speed",
    description: "Calculate escape velocity √(2GM/R) and low-orbit circular velocity √(GM/R) for any celestial body.",
    keywords: ["escape velocity", "orbital velocity", "astrophysics calculator"],
    fields: [
      numField("massKg", "Planet Mass (kg)", 5.972e24, { min: 1e10, step: 1e22 }),
      numField("radiusKm", "Radius from Center (km)", 6371, { min: 1, step: 100 }),
    ],
    compute: (v) => {
      const G = 6.6743e-11;
      const M = Math.max(1e10, n(v.massKg, 5.972e24));
      const R = Math.max(1, n(v.radiusKm, 6371)) * 1000;
      const vOrb = Math.sqrt((G * M) / R) / 1000;
      const vEsc = vOrb * Math.SQRT2;
      return {
        primary: { label: "Escape Velocity", value: `${fmtNum(vEsc, 2)} km/s`, hint: `Circular orbital speed: ${fmtNum(vOrb, 2)} km/s` },
      };
    },
  }),
  calcDef({
    slug: "special-relativity-lorentz-factor",
    hub: "education",
    title: "Special Relativity Lorentz Factor (γ) & Time Dilation",
    description: "Compute Lorentz factor γ, dilated time, and length contraction for relativistic speeds (% of c).",
    keywords: ["lorentz factor", "time dilation", "special relativity"],
    fields: [
      numField("betaPct", "Speed (% of Speed of Light c)", 80, { min: 0, max: 99.9999, step: 1 }),
      numField("properHours", "Proper Time on Ship (hours)", 10, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const beta = clamp(n(v.betaPct, 80), 0, 99.9999) / 100;
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      const dilated = Math.max(0.1, n(v.properHours, 10)) * gamma;
      return {
        primary: { label: "Lorentz Factor (γ)", value: fmtNum(gamma, 4), hint: `Observer time: ${fmtNum(dilated, 2)} hrs | Length factor: ${fmtNum(1 / gamma, 4)}` },
      };
    },
  }),
  calcDef({
    slug: "de-broglie-matter-wavelength-calc",
    hub: "education",
    title: "de Broglie Matter Wavelength Calculator (λ = h / mv)",
    description: "Calculate quantum de Broglie wavelength for electrons, protons, or particles from mass and velocity.",
    keywords: ["de broglie wavelength", "quantum mechanics", "matter wave"],
    fields: [
      numField("massKg", "Particle Mass (kg, e.g. 9.109e-31)", 9.109e-31, { min: 1e-35, step: 1e-31 }),
      numField("velMs", "Velocity (m/s)", 2e6, { min: 0.01, step: 1e5 }),
    ],
    compute: (v) => {
      const h = 6.62607e-34;
      const lambda = h / (Math.max(1e-35, n(v.massKg, 9.109e-31)) * Math.max(0.01, n(v.velMs, 2e6)));
      return { primary: { label: "de Broglie Wavelength (λ)", value: `${lambda.toExponential(3)} m`, hint: `${(lambda * 1e9).toExponential(3)} nm` } };
    },
  }),
  calcDef({
    slug: "thin-lens-mirror-focal-equation",
    hub: "education",
    title: "Thin Lens & Spherical Mirror Equation (1/f = 1/u + 1/v)",
    description: "Find image distance v and linear magnification m from focal length f and object distance u.",
    keywords: ["thin lens equation", "focal length optics", "magnification"],
    fields: [
      numField("focalCm", "Focal Length f (cm)", 15, { step: 1 }),
      numField("objDistCm", "Object Distance u (cm)", 30, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const f = n(v.focalCm, 15) || 0.001;
      const u = Math.max(0.1, n(v.objDistCm, 30));
      const invV = 1 / f - 1 / u;
      if (Math.abs(invV) < 1e-9) return { primary: { label: "Image Distance (v)", value: "∞ (At Infinity)" } };
      const imgV = 1 / invV;
      const mag = -imgV / u;
      return {
        primary: { label: "Image Distance (v)", value: `${fmtNum(imgV, 2)} cm`, hint: `Magnification: ${fmtNum(mag, 2)}x (${imgV > 0 ? "Real & Inverted" : "Virtual & Upright"})` },
      };
    },
  }),
  calcDef({
    slug: "rlc-series-resonant-frequency-calc",
    hub: "education",
    title: "RLC Circuit Resonant Frequency & Q-Factor Calculator",
    description: "Calculate LC/RLC series resonant frequency f₀ = 1 / (2π√LC) and quality factor Q.",
    keywords: ["rlc resonance", "lc resonant frequency", "q factor circuit"],
    fields: [
      numField("inductanceMh", "Inductance L (mH)", 10, { min: 0.001, step: 1 }),
      numField("capacitanceUf", "Capacitance C (µF)", 4.7, { min: 0.001, step: 0.5 }),
      numField("resistanceOhm", "Resistance R (Ω)", 12, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const L = Math.max(1e-9, n(v.inductanceMh, 10) * 1e-3);
      const C = Math.max(1e-12, n(v.capacitanceUf, 4.7) * 1e-6);
      const R = Math.max(0.1, n(v.resistanceOhm, 12));
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const Q = (1 / R) * Math.sqrt(L / C);
      return {
        primary: { label: "Resonant Frequency (f₀)", value: `${fmtNum(f0, 2)} Hz`, hint: `Quality Factor Q: ${fmtNum(Q, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "transformer-turns-voltage-current",
    hub: "education",
    title: "Ideal Transformer Turns, Voltage & Current Ratio",
    description: "Calculate secondary voltage and current from primary voltage, primary current, and turns ratio N₁:N₂.",
    keywords: ["transformer turns ratio", "step up step down", "ac transformer"],
    fields: [
      numField("v1", "Primary Voltage V₁ (V)", 230, { min: 1, step: 10 }),
      numField("n1", "Primary Turns N₁", 1000, { min: 1, step: 50 }),
      numField("n2", "Secondary Turns N₂", 100, { min: 1, step: 10 }),
      numField("i1", "Primary Current I₁ (A)", 2, { min: 0.01, step: 0.5 }),
    ],
    compute: (v) => {
      const n1 = Math.max(1, n(v.n1, 1000));
      const n2 = Math.max(1, n(v.n2, 100));
      const v2 = Math.max(1, n(v.v1, 230)) * (n2 / n1);
      const i2 = Math.max(0.01, n(v.i1, 2)) * (n1 / n2);
      return {
        primary: { label: "Secondary Voltage (V₂)", value: `${fmtNum(v2, 2)} V`, hint: `Secondary Current I₂: ${fmtNum(i2, 2)} A` },
      };
    },
  }),
  calcDef({
    slug: "reynolds-number-fluid-flow-calc",
    hub: "education",
    title: "Reynolds Number (Re) Laminar vs Turbulent Flow",
    description: "Calculate pipe flow Reynolds number Re = ρvD / μ and classify laminar, transitional, or turbulent flow.",
    keywords: ["reynolds number", "laminar vs turbulent", "fluid mechanics"],
    fields: [
      numField("density", "Fluid Density ρ (kg/m³, water=998)", 998, { min: 0.1, step: 10 }),
      numField("velocity", "Flow Velocity v (m/s)", 1.5, { min: 0.01, step: 0.1 }),
      numField("diameterM", "Pipe Diameter D (m)", 0.05, { min: 0.001, step: 0.01 }),
      numField("viscosity", "Dynamic Viscosity μ (Pa·s, water=0.001)", 0.001, { min: 1e-6, step: 0.0002 }),
    ],
    compute: (v) => {
      const re = (Math.max(0.1, n(v.density, 998)) * Math.max(0.01, n(v.velocity, 1.5)) * Math.max(0.001, n(v.diameterM, 0.05))) / Math.max(1e-6, n(v.viscosity, 0.001));
      const regime = re < 2300 ? "Laminar (<2,300)" : re <= 4000 ? "Transitional (2,300–4,000)" : "Turbulent (>4,000)";
      return { primary: { label: "Reynolds Number (Re)", value: fmtNum(re, 0), hint: `Flow Regime: ${regime}` } };
    },
  }),
  calcDef({
    slug: "carnot-heat-engine-efficiency-calc",
    hub: "education",
    title: "Carnot Heat Engine Maximum Efficiency Calculator",
    description: "Compute theoretical maximum thermodynamic efficiency η = 1 − Tc/Th from hot and cold reservoir temperatures.",
    keywords: ["carnot efficiency", "thermodynamics", "heat engine"],
    fields: [
      numField("tHotC", "Hot Reservoir Temp (°C)", 500, { min: -272, step: 25 }),
      numField("tColdC", "Cold Sink Temp (°C)", 25, { min: -272, step: 5 }),
    ],
    compute: (v) => {
      const th = Math.max(1, n(v.tHotC, 500) + 273.15);
      const tc = Math.min(th - 0.1, Math.max(0.5, n(v.tColdC, 25) + 273.15));
      const eff = (1 - tc / th) * 100;
      return { primary: { label: "Max Carnot Efficiency", value: fmtPct(eff, 2), hint: `Th = ${fmtNum(th, 1)} K, Tc = ${fmtNum(tc, 1)} K` } };
    },
  }),
  calcDef({
    slug: "thermal-linear-expansion-calc",
    hub: "education",
    title: "Thermal Linear Expansion (ΔL = α · L₀ · ΔT) Calculator",
    description: "Calculate length expansion of steel, aluminum, copper, or concrete beams across a temperature change.",
    keywords: ["thermal expansion", "linear expansion steel", "delta l physics"],
    fields: [
      numField("lengthM", "Initial Length L₀ (meters)", 20, { min: 0.01, step: 1 }),
      numField("deltaTC", "Temperature Change ΔT (°C)", 40, { step: 5 }),
      selField("mat", "Material (α in 10⁻⁶ /°C)", "12", [
        { label: "Structural Steel (12 × 10⁻⁶)", value: "12" },
        { label: "Aluminum (23 × 10⁻⁶)", value: "23" },
        { label: "Copper (17 × 10⁻⁶)", value: "17" },
        { label: "Concrete (10 × 10⁻⁶)", value: "10" },
      ]),
    ],
    compute: (v) => {
      const L = Math.max(0.01, n(v.lengthM, 20));
      const dT = n(v.deltaTC, 40);
      const alpha = n(v.mat, 12) * 1e-6;
      const dLmm = alpha * L * dT * 1000;
      return { primary: { label: "Length Change (ΔL)", value: `${fmtNum(dLmm, 3)} mm`, hint: `Final length: ${fmtNum(L + dLmm / 1000, 5)} m` } };
    },
  }),
  calcDef({
    slug: "hookes-law-spring-energy-calc",
    hub: "education",
    title: "Hooke's Law Spring Force & Elastic Potential Energy",
    description: "Compute spring restoring force F = kx and elastic potential energy U = ½kx².",
    keywords: ["hookes law", "spring potential energy", "spring constant"],
    fields: [
      numField("k", "Spring Constant k (N/m)", 400, { min: 0.1, step: 25 }),
      numField("xCm", "Displacement x (cm)", 8, { step: 1 }),
    ],
    compute: (v) => {
      const k = Math.max(0.1, n(v.k, 400));
      const x = n(v.xCm, 8) / 100;
      const F = k * Math.abs(x);
      const U = 0.5 * k * x * x;
      return { primary: { label: "Restoring Force |F|", value: `${fmtNum(F, 2)} N`, hint: `Elastic Potential Energy: ${fmtNum(U, 3)} J` } };
    },
  }),
  calcDef({
    slug: "henderson-hasselbalch-buffer-ph",
    hub: "education",
    title: "Henderson-Hasselbalch Buffer Solution pH Calculator",
    description: "Calculate weak acid buffer pH = pKa + log₁₀([A⁻]/[HA]) from pKa and conjugate base/acid concentrations.",
    keywords: ["henderson hasselbalch", "buffer ph calculator", "pka chemistry"],
    fields: [
      numField("pka", "Acid pKa", 4.76, { min: -5, max: 20, step: 0.1 }),
      numField("baseM", "Conjugate Base [A⁻] (M)", 0.25, { min: 0.0001, step: 0.05 }),
      numField("acidM", "Weak Acid [HA] (M)", 0.20, { min: 0.0001, step: 0.05 }),
    ],
    compute: (v) => {
      const pka = n(v.pka, 4.76);
      const ratio = Math.max(0.0001, n(v.baseM, 0.25)) / Math.max(0.0001, n(v.acidM, 0.2));
      const ph = pka + Math.log10(ratio);
      return { primary: { label: "Buffer Solution pH", value: fmtNum(ph, 3), hint: `Ratio [A⁻]/[HA] = ${fmtNum(ratio, 3)}` } };
    },
  }),
  calcDef({
    slug: "beer-lambert-absorbance-conc-calc",
    hub: "education",
    title: "Beer-Lambert Law Spectrophotometry (A = ε·l·c) Calculator",
    description: "Calculate optical absorbance A and % transmittance from molar absorptivity ε, path length l, and concentration c.",
    keywords: ["beer lambert law", "absorbance transmittance", "spectrophotometry"],
    fields: [
      numField("epsilon", "Molar Absorptivity ε (L/mol·cm)", 1500, { min: 0.1, step: 50 }),
      numField("pathCm", "Cuvette Path Length l (cm)", 1, { min: 0.1, step: 0.5 }),
      numField("concMm", "Concentration c (mM)", 0.5, { min: 0.001, step: 0.1 }),
    ],
    compute: (v) => {
      const A = Math.max(0.1, n(v.epsilon, 1500)) * Math.max(0.1, n(v.pathCm, 1)) * (Math.max(0.001, n(v.concMm, 0.5)) / 1000);
      const Tpct = 10 ** (2 - A);
      return { primary: { label: "Absorbance (A)", value: fmtNum(A, 4), hint: `Transmittance: ${fmtPct(Tpct, 2)}` } };
    },
  }),
  calcDef({
    slug: "gibbs-free-energy-spontaneity-calc",
    hub: "education",
    title: "Gibbs Free Energy (ΔG = ΔH − TΔS) Spontaneity Checker",
    description: "Determine thermodynamic reaction spontaneity from enthalpy ΔH (kJ/mol), entropy ΔS (J/mol·K), and temperature.",
    keywords: ["gibbs free energy", "delta g spontaneity", "enthalpy entropy"],
    fields: [
      numField("dhKj", "Enthalpy ΔH (kJ/mol)", -45, { step: 5 }),
      numField("dsJ", "Entropy ΔS (J/mol·K)", -80, { step: 10 }),
      numField("tempK", "Temperature (Kelvin)", 298.15, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const T = Math.max(1, n(v.tempK, 298.15));
      const dG = n(v.dhKj, -45) - (T * n(v.dsJ, -80)) / 1000;
      return {
        primary: { label: "Gibbs Free Energy (ΔG)", value: `${fmtNum(dG, 2)} kJ/mol`, hint: dG < 0 ? "Spontaneous (Exergonic, ΔG < 0)" : dG > 0 ? "Non-spontaneous (Endergonic, ΔG > 0)" : "At Equilibrium (ΔG = 0)" },
      };
    },
  }),
  calcDef({
    slug: "osmotic-pressure-vant-hoff-calc",
    hub: "education",
    title: "Osmotic Pressure (π = i·M·R·T) Calculator",
    description: "Compute solution osmotic pressure in atm and kPa using van 't Hoff factor i, molarity, and temperature.",
    keywords: ["osmotic pressure", "vant hoff factor", "colligative properties"],
    fields: [
      numField("iFactor", "van 't Hoff Factor (i, NaCl=2, Glucose=1)", 2, { min: 0.5, step: 0.5 }),
      numField("molarity", "Molarity M (mol/L)", 0.15, { min: 0.001, step: 0.05 }),
      numField("tempC", "Temperature (°C)", 25, { min: -50, step: 5 }),
    ],
    compute: (v) => {
      const T = Math.max(1, n(v.tempC, 25) + 273.15);
      const piAtm = Math.max(0.5, n(v.iFactor, 2)) * Math.max(0.001, n(v.molarity, 0.15)) * 0.082057 * T;
      return { primary: { label: "Osmotic Pressure (π)", value: `${fmtNum(piAtm, 3)} atm`, hint: `${fmtNum(piAtm * 101.325, 1)} kPa` } };
    },
  }),
  calcDef({
    slug: "hardy-weinberg-genotype-frequency",
    hub: "education",
    title: "Hardy-Weinberg Equilibrium (p² + 2pq + q² = 1) Calculator",
    description: "Calculate dominant/recessive allele frequencies (p, q) and genotype proportions (AA, Aa, aa) in a population.",
    keywords: ["hardy weinberg calculator", "allele frequency", "population genetics"],
    fields: [
      numField("pPct", "Dominant Allele p (%)", 70, { min: 0, max: 100, step: 1 }),
    ],
    compute: (v) => {
      const p = clamp(n(v.pPct, 70), 0, 100) / 100;
      const q = 1 - p;
      return {
        primary: { label: "Heterozygous Carriers (2pq)", value: fmtPct(2 * p * q * 100, 2), hint: `AA (p²): ${fmtPct(p * p * 100, 1)} | aa (q²): ${fmtPct(q * q * 100, 1)}` },
      };
    },
  }),
  calcDef({
    slug: "poisson-distribution-probability-calc",
    hub: "education",
    title: "Poisson Distribution Probability P(X = k) & P(X ≤ k)",
    description: "Compute exact and cumulative Poisson probabilities for rare event counts given mean rate λ.",
    keywords: ["poisson distribution", "poisson probability", "event rate"],
    fields: [
      numField("lambda", "Mean Rate λ (events/interval)", 4.5, { min: 0.01, max: 100, step: 0.5 }),
      numField("k", "Observed Count k (0 – 50)", 3, { min: 0, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const lam = clamp(n(v.lambda, 4.5), 0.01, 100);
      const k = Math.round(clamp(n(v.k, 3), 0, 50));
      const pmf = (x: number) => {
        let fact = 1;
        for (let i = 2; i <= x; i++) fact *= i;
        return (Math.exp(-lam) * lam ** x) / fact;
      };
      const exact = pmf(k);
      let cdf = 0;
      for (let i = 0; i <= k; i++) cdf += pmf(i);
      return {
        primary: { label: `P(X = ${k})`, value: fmtPct(exact * 100, 3), hint: `Cumulative P(X ≤ ${k}): ${fmtPct(cdf * 100, 3)}` },
      };
    },
  }),
  calcDef({
    slug: "confidence-interval-mean-z-calc",
    hub: "education",
    title: "95% / 99% Confidence Interval for Sample Mean",
    description: "Calculate margin of error and lower/upper confidence bounds from sample mean, standard deviation, and sample size n.",
    keywords: ["confidence interval calculator", "margin of error", "standard error"],
    fields: [
      numField("mean", "Sample Mean (x̄)", 74.5, { step: 0.5 }),
      numField("stdDev", "Sample Std Dev (s)", 12.0, { min: 0.01, step: 0.5 }),
      numField("nSize", "Sample Size (n)", 64, { min: 2, step: 1 }),
      selField("conf", "Confidence Level", "1.96", [
        { label: "90% (z = 1.645)", value: "1.645" },
        { label: "95% (z = 1.960)", value: "1.96" },
        { label: "99% (z = 2.576)", value: "2.576" },
      ]),
    ],
    compute: (v) => {
      const m = n(v.mean, 74.5);
      const se = Math.max(0.01, n(v.stdDev, 12)) / Math.sqrt(Math.max(2, n(v.nSize, 64)));
      const moe = n(v.conf, 1.96) * se;
      return {
        primary: { label: "Confidence Interval", value: `[${fmtNum(m - moe, 3)}, ${fmtNum(m + moe, 3)}]`, hint: `Margin of Error: ±${fmtNum(moe, 3)} (SE: ${fmtNum(se, 3)})` },
      };
    },
  }),
  calcDef({
    slug: "cohens-d-effect-size-calculator",
    hub: "education",
    title: "Cohen's d Effect Size & Pooled Std Dev Calculator",
    description: "Measure practical significance (Small 0.2, Medium 0.5, Large 0.8) between two experimental group means.",
    keywords: ["cohens d calculator", "effect size", "t test effect size"],
    fields: [
      numField("m1", "Group 1 Mean", 82, { step: 1 }),
      numField("s1", "Group 1 Std Dev", 10, { min: 0.01, step: 0.5 }),
      numField("m2", "Group 2 Mean", 75, { step: 1 }),
      numField("s2", "Group 2 Std Dev", 11, { min: 0.01, step: 0.5 }),
    ],
    compute: (v) => {
      const pooled = Math.sqrt((Math.max(0.01, n(v.s1, 10)) ** 2 + Math.max(0.01, n(v.s2, 11)) ** 2) / 2);
      const d = (n(v.m1, 82) - n(v.m2, 75)) / pooled;
      const absD = Math.abs(d);
      const mag = absD >= 0.8 ? "Large (≥0.8)" : absD >= 0.5 ? "Medium (0.5–0.8)" : absD >= 0.2 ? "Small (0.2–0.5)" : "Negligible (<0.2)";
      return { primary: { label: "Cohen's d", value: fmtNum(d, 3), hint: `Magnitude: ${mag}` } };
    },
  }),
  calcDef({
    slug: "vector-3d-dot-cross-product-calc",
    hub: "education",
    title: "3D Vector Dot Product, Cross Product & Angle Calculator",
    description: "Compute dot product, cross product (i, j, k), magnitudes, and angle θ between two 3D vectors A and B.",
    keywords: ["3d vector calculator", "dot product", "cross product"],
    fields: [
      numField("ax", "Aₓ", 3, { step: 1 }),
      numField("ay", "Aᵧ", 4, { step: 1 }),
      numField("az", "A_z", 0, { step: 1 }),
      numField("bx", "Bₓ", 1, { step: 1 }),
      numField("by", "Bᵧ", 2, { step: 1 }),
      numField("bz", "B_z", 5, { step: 1 }),
    ],
    compute: (v) => {
      const ax = n(v.ax, 3), ay = n(v.ay, 4), az = n(v.az, 0);
      const bx = n(v.bx, 1), by = n(v.by, 2), bz = n(v.bz, 5);
      const dot = ax * bx + ay * by + az * bz;
      const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
      const magA = Math.hypot(ax, ay, az), magB = Math.hypot(bx, by, bz);
      const angle = magA > 0 && magB > 0 ? (Math.acos(clamp(dot / (magA * magB), -1, 1)) * 180) / Math.PI : 0;
      return {
        primary: { label: "Dot Product (A · B)", value: fmtNum(dot, 2), hint: `Angle θ = ${fmtNum(angle, 2)}°` },
        metrics: [{ label: "Cross Product (A × B)", value: `(${cx}, ${cy}, ${cz})` }],
      };
    },
  }),
  calcDef({
    slug: "polar-cartesian-coordinate-conv",
    hub: "education",
    title: "Polar (r, θ) ↔ Cartesian (x, y) Coordinate Converter",
    description: "Convert Cartesian (x, y) coordinates to Polar radius r and angle θ in degrees/radians.",
    keywords: ["polar to cartesian", "cartesian to polar", "trig coordinates"],
    fields: [
      numField("x", "Cartesian X", 3, { step: 0.5 }),
      numField("y", "Cartesian Y", 4, { step: 0.5 }),
    ],
    compute: (v) => {
      const x = n(v.x, 3), y = n(v.y, 4);
      const r = Math.hypot(x, y);
      const deg = (Math.atan2(y, x) * 180) / Math.PI;
      return { primary: { label: "Polar Coordinates (r, θ)", value: `(${fmtNum(r, 4)}, ${fmtNum(deg, 2)}°)`, hint: `Radians: ${fmtNum((deg * Math.PI) / 180, 4)} rad` } };
    },
  }),
  calcDef({
    slug: "complex-number-polar-operations",
    hub: "education",
    title: "Complex Number Modulus, Argument & Conjugate Calculator",
    description: "Convert complex number z = a + bi into polar form r∠θ, complex conjugate, and reciprocal 1/z.",
    keywords: ["complex number calculator", "modulus argument", "polar form"],
    fields: [
      numField("re", "Real Part (a)", 3, { step: 0.5 }),
      numField("im", "Imaginary Part (b)", 4, { step: 0.5 }),
    ],
    compute: (v) => {
      const a = n(v.re, 3), b = n(v.im, 4);
      const r = Math.hypot(a, b);
      const deg = (Math.atan2(b, a) * 180) / Math.PI;
      return {
        primary: { label: "Polar Form (r ∠ θ)", value: `${fmtNum(r, 4)} ∠ ${fmtNum(deg, 2)}°`, hint: `Conjugate: ${a} ${b >= 0 ? "-" : "+"} ${Math.abs(b)}i` },
      };
    },
  }),
  calcDef({
    slug: "eigenvalue-2x2-matrix-trace-det",
    hub: "education",
    title: "2×2 Matrix Trace, Determinant & Eigenvalues Calculator",
    description: "Compute trace, determinant, and real or complex eigenvalues for any 2×2 matrix [[a, b], [c, d]].",
    keywords: ["2x2 matrix eigenvalues", "trace determinant", "linear algebra"],
    fields: [
      numField("a", "a (row 1, col 1)", 4, { step: 1 }),
      numField("b", "b (row 1, col 2)", 1, { step: 1 }),
      numField("c", "c (row 2, col 1)", 2, { step: 1 }),
      numField("d", "d (row 2, col 2)", 3, { step: 1 }),
    ],
    compute: (v) => {
      const a = n(v.a, 4), b = n(v.b, 1), c = n(v.c, 2), d = n(v.d, 3);
      const tr = a + d;
      const det = a * d - b * c;
      const disc = tr * tr - 4 * det;
      const eig = disc >= 0
        ? `λ₁ = ${fmtNum((tr + Math.sqrt(disc)) / 2, 3)}, λ₂ = ${fmtNum((tr - Math.sqrt(disc)) / 2, 3)}`
        : `${fmtNum(tr / 2, 3)} ± ${fmtNum(Math.sqrt(-disc) / 2, 3)}i`;
      return { primary: { label: "Eigenvalues", value: eig, hint: `Trace = ${tr} | Determinant = ${det}` } };
    },
  }),
  calcDef({
    slug: "chemistry-percent-yield-stoich-calc",
    hub: "education",
    title: "Chemistry Reaction Percent Yield Calculator",
    description: "Calculate lab reaction % yield = (Actual Yield ÷ Theoretical Yield) × 100.",
    keywords: ["percent yield calculator", "stoichiometry", "chemistry lab"],
    fields: [
      numField("actualG", "Actual Lab Yield (g)", 18.4, { min: 0, step: 0.5 }),
      numField("theoreticalG", "Theoretical Yield (g)", 22.0, { min: 0.01, step: 0.5 }),
    ],
    compute: (v) => {
      const pct = (Math.max(0, n(v.actualG, 18.4)) / Math.max(0.01, n(v.theoreticalG, 22))) * 100;
      return { primary: { label: "Percent Yield", value: fmtPct(pct, 2), hint: `Loss: ${fmtNum(Math.max(0, n(v.theoreticalG, 22) - n(v.actualG, 18.4)), 2)} g` } };
    },
  }),
  calcDef({
    slug: "gre-total-score-percentile-band",
    hub: "education",
    title: "GRE General Test Total Score (260–340) & Band Estimator",
    description: "Combine GRE Verbal (130–170) and Quantitative (130–170) scores plus AWA to benchmark competitiveness.",
    keywords: ["gre score calculator", "gre 340 scale", "grad school admissions"],
    fields: [
      numField("verbal", "Verbal Reasoning (130–170)", 158, { min: 130, max: 170, step: 1 }),
      numField("quant", "Quantitative Reasoning (130–170)", 164, { min: 130, max: 170, step: 1 }),
    ],
    compute: (v) => {
      const vr = Math.round(clamp(n(v.verbal, 158), 130, 170));
      const qt = Math.round(clamp(n(v.quant, 164), 130, 170));
      const total = vr + qt;
      const tier = total >= 325 ? "Top-10% Competitive" : total >= 312 ? "Strong / Above Average" : "Average Range";
      return { primary: { label: "Total GRE Score", value: `${total} / 340`, hint: tier } };
    },
  }),
  calcDef({
    slug: "toefl-ibt-four-section-score-calc",
    hub: "education",
    title: "TOEFL iBT Total Score (0–120) & CEFR Level Mapper",
    description: "Sum TOEFL iBT Reading, Listening, Speaking, and Writing scores and map to CEFR B1/B2/C1/C2 proficiency.",
    keywords: ["toefl score calculator", "toefl cefr level", "english proficiency"],
    fields: [
      numField("reading", "Reading (0–30)", 26, { min: 0, max: 30, step: 1 }),
      numField("listening", "Listening (0–30)", 25, { min: 0, max: 30, step: 1 }),
      numField("speaking", "Speaking (0–30)", 24, { min: 0, max: 30, step: 1 }),
      numField("writing", "Writing (0–30)", 25, { min: 0, max: 30, step: 1 }),
    ],
    compute: (v) => {
      const tot = clamp(n(v.reading, 26), 0, 30) + clamp(n(v.listening, 25), 0, 30) + clamp(n(v.speaking, 24), 0, 30) + clamp(n(v.writing, 25), 0, 30);
      const cefr = tot >= 114 ? "C2 Mastery" : tot >= 95 ? "C1 Advanced" : tot >= 72 ? "B2 Upper-Intermediate" : "B1 Intermediate";
      return { primary: { label: "Total TOEFL iBT Score", value: `${Math.round(tot)} / 120`, hint: `CEFR Band: ${cefr}` } };
    },
  }),
  calcDef({
    slug: "college-cost-per-lecture-value",
    hub: "education",
    title: "College Tuition Cost per Class Lecture Calculator",
    description: "Calculate the real dollar/rupee cost of each individual lecture you attend (or skip) based on semester tuition and credits.",
    keywords: ["cost per college class", "tuition per lecture", "student value"],
    fields: [
      numField("semesterTuition", "Semester Tuition ($ or ₹)", 8000, { min: 100, step: 500 }),
      numField("credits", "Enrolled Credit Hours", 15, { min: 1, max: 30, step: 1 }),
      numField("weeks", "Semester Weeks", 15, { min: 4, max: 24, step: 1 }),
    ],
    compute: (v) => {
      const totalClasses = Math.max(1, n(v.credits, 15)) * Math.max(4, n(v.weeks, 15));
      const perHour = Math.max(100, n(v.semesterTuition, 8000)) / totalClasses;
      return { primary: { label: "Cost per 1-Hr Lecture", value: fmtNum(perHour, 2), hint: `${totalClasses} total instructional hours/semester` } };
    },
  }),
  calcDef({
    slug: "anki-flashcard-backlog-clear-days",
    hub: "education",
    title: "Spaced Repetition (Anki) Backlog & Daily Study Time",
    description: "Estimate days and minutes/day needed to clear a flashcard review backlog plus new daily cards.",
    keywords: ["anki backlog calculator", "spaced repetition time", "flashcard planner"],
    fields: [
      numField("backlog", "Due Review Backlog (cards)", 450, { min: 0, step: 25 }),
      numField("dailyCap", "Max Reviews / Day", 120, { min: 10, step: 10 }),
      numField("secPerCard", "Avg Seconds / Card", 9, { min: 2, max: 60, step: 1 }),
    ],
    compute: (v) => {
      const cap = Math.max(10, n(v.dailyCap, 120));
      const days = Math.ceil(Math.max(0, n(v.backlog, 450)) / cap);
      const minsPerDay = (cap * Math.max(2, n(v.secPerCard, 9))) / 60;
      return { primary: { label: "Days to Clear Backlog", value: `${days} days`, hint: `Daily time commitment: ~${fmtNum(minsPerDay, 1)} min/day` } };
    },
  }),
  calcDef({
    slug: "bacterial-doubling-time-growth-calc",
    hub: "education",
    title: "Microbiology Bacterial Exponential Growth & Doubling Time",
    description: "Calculate final cell count N(t) = N₀ · 2^(t / td) from initial CFU, doubling time, and incubation hours.",
    keywords: ["bacterial growth calculator", "doubling time cfu", "microbiology"],
    fields: [
      numField("n0", "Initial Count N₀ (CFU/mL)", 1000, { min: 1, step: 100 }),
      numField("doublingMins", "Generation / Doubling Time (min)", 20, { min: 1, step: 5 }),
      numField("hours", "Incubation Time (hours)", 4, { min: 0.1, max: 24, step: 0.5 }),
    ],
    compute: (v) => {
      const gens = (Math.max(0.1, n(v.hours, 4)) * 60) / Math.max(1, n(v.doublingMins, 20));
      const nt = Math.max(1, n(v.n0, 1000)) * 2 ** Math.min(50, gens);
      return { primary: { label: "Final Population N(t)", value: nt > 1e7 ? nt.toExponential(3) : fmtNum(nt, 0), hint: `${fmtNum(gens, 1)} generations` } };
    },
  }),
];
