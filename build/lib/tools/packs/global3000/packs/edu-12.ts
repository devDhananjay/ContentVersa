import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ideal-gas-density-pm-rt-calc",
    hub: "education",
    title: "Ideal Gas Density (ρ = P·M / (R·T)) Calculator",
    description: "Calculate gas density in kg/m³ from pressure (kPa), molar mass (g/mol), and temperature (°C).",
    keywords: ["gas density calculator", "pm=drt", "chemistry gas"],
    fields: [
      numField("pKpa", "Pressure P (kPa)", 101.325, { min: 0.1, max: 100000 }),
      numField("molarMass", "Molar Mass M (g/mol, Air≈28.97)", 28.97, { min: 1, max: 500 }),
      numField("tempC", "Temperature (°C)", 20, { min: -250, max: 3000 }),
    ],
    compute(v) {
      const p = Math.max(0.1, n(v.pKpa, 101.325)) * 1000;
      const mKg = Math.max(1, n(v.molarMass, 28.97)) / 1000;
      const tK = Math.max(1, n(v.tempC, 20) + 273.15);
      const rho = (p * mKg) / (8.3144626 * tK);
      return {
        primary: { label: "Gas Density (ρ)", value: `${fmtNum(rho, 4)} kg/m³` },
        metrics: [{ label: "Specific Volume", value: `${fmtNum(1 / rho, 4)} m³/kg` }],
      };
    },
  }),
  calcDef({
    slug: "grahams-law-effusion-ratio-calc",
    hub: "education",
    title: "Graham's Law Gas Diffusion / Effusion Rate Ratio Calc",
    description: "Compare relative effusion speeds of two gases using r₁ / r₂ = √(M₂ / M₁).",
    keywords: ["grahams law calculator", "gas effusion ratio", "molar mass diffusion"],
    fields: [
      numField("m1", "Gas 1 Molar Mass M₁ (g/mol, He=4)", 4.0026, { min: 1, max: 500 }),
      numField("m2", "Gas 2 Molar Mass M₂ (g/mol, N₂=28)", 28.013, { min: 1, max: 500 }),
    ],
    compute(v) {
      const m1 = Math.max(1, n(v.m1, 4.0026)), m2 = Math.max(1, n(v.m2, 28.013));
      const ratio = Math.sqrt(m2 / m1);
      return {
        primary: { label: "Effusion Rate Ratio (r₁ / r₂)", value: `${fmtNum(ratio, 3)}×` },
        metrics: [{ label: "Interpretation", value: `Gas 1 effuses ${fmtNum(ratio, 2)}× as fast as Gas 2` }],
      };
    },
  }),
  calcDef({
    slug: "gibbs-free-energy-equilibrium-k-calc",
    hub: "education",
    title: "Standard Gibbs Free Energy (ΔG° = −RT ln K) Calculator",
    description: "Compute ΔG° in kJ/mol from reaction equilibrium constant K and temperature (°C).",
    keywords: ["gibbs free energy calculator", "equilibrium constant k", "thermochemistry"],
    fields: [
      numField("kEq", "Equilibrium Constant (K > 0)", 100, { min: 1e-12, max: 1e12 }),
      numField("tempC", "Temperature (°C)", 25, { min: -200, max: 3000 }),
    ],
    compute(v) {
      const k = Math.max(1e-12, n(v.kEq, 100));
      const tK = Math.max(1, n(v.tempC, 25) + 273.15);
      const dgKj = (-8.3144626 * tK * Math.log(k)) / 1000;
      return {
        primary: { label: "Standard ΔG°", value: `${fmtNum(dgKj, 2)} kJ/mol` },
        metrics: [{ label: "Spontaneity", value: dgKj < 0 ? "Product-Favored (ΔG° < 0)" : "Reactant-Favored (ΔG° > 0)" }],
      };
    },
  }),
  calcDef({
    slug: "hardy-weinberg-genotype-frequency-calc",
    hub: "education",
    title: "Hardy-Weinberg Equilibrium (p² + 2pq + q²) Calculator",
    description: "Compute homozygous dominant (AA), heterozygous carrier (Aa), and recessive (aa) frequencies from allele p.",
    keywords: ["hardy weinberg calculator", "allele frequency", "population genetics"],
    fields: [numField("p", "Dominant Allele Frequency p (0 to 1)", 0.7, { min: 0, max: 1, step: 0.05 })],
    compute(v) {
      const p = Math.min(1, Math.max(0, n(v.p, 0.7)));
      const q = 1 - p;
      return {
        primary: { label: "Heterozygous Carriers (2pq)", value: fmtPct(2 * p * q * 100, 2) },
        metrics: [
          { label: "Homozygous Dominant (p²)", value: fmtPct(p * p * 100, 2) },
          { label: "Homozygous Recessive (q²)", value: fmtPct(q * q * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "earthquake-richter-energy-ratio-calc",
    hub: "education",
    title: "Earthquake Richter Magnitude Energy Ratio Calculator",
    description: "Compare seismic wave amplitude (10^ΔM) and released energy (10^(1.5·ΔM)) between two earthquake magnitudes.",
    keywords: ["richter scale energy calculator", "earthquake magnitude comparison", "seismology"],
    fields: [
      numField("m1", "Larger Magnitude (M₁)", 7.2, { min: 0, max: 10, step: 0.1 }),
      numField("m2", "Smaller Magnitude (M₂)", 5.2, { min: 0, max: 10, step: 0.1 }),
    ],
    compute(v) {
      const dm = Math.max(0, n(v.m1, 7.2) - n(v.m2, 5.2));
      const ampRatio = Math.pow(10, dm);
      const energyRatio = Math.pow(10, 1.5 * dm);
      return {
        primary: { label: "Energy Released Multiplier", value: `${fmtNum(energyRatio, 1)}× more energy` },
        metrics: [{ label: "Wave Amplitude Multiplier", value: `${fmtNum(ampRatio, 1)}×` }],
      };
    },
  }),
  calcDef({
    slug: "earth-curvature-horizon-distance-calc",
    hub: "education",
    title: "Geometric Horizon Distance & Earth Curvature Drop Calc",
    description: "Calculate line-of-sight distance to the horizon and Earth curvature drop from observer height or target distance.",
    keywords: ["horizon distance calculator", "earth curvature drop", "radio line of sight"],
    fields: [numField("heightM", "Observer Eye Height (meters)", 2, { min: 0.1, max: 100000, step: 0.5 })],
    compute(v) {
      const h = Math.max(0.1, n(v.heightM, 2));
      const R = 6371000;
      const dKm = Math.sqrt(2 * R * h + h * h) / 1000;
      const radioKm = 4.12 * Math.sqrt(h); // standard k=4/3 refraction
      return {
        primary: { label: "Geometric Horizon Distance", value: `${fmtNum(dKm, 2)} km` },
        metrics: [
          { label: "Horizon in Miles", value: `${fmtNum(dKm * 0.621371, 2)} mi` },
          { label: "Radio Horizon (k=4/3)", value: `${fmtNum(radioKm, 2)} km` },
        ],
      };
    },
  }),
  calcDef({
    slug: "stellar-luminosity-stefan-boltzmann-calc",
    hub: "education",
    title: "Stellar Luminosity (L = 4πR²σT⁴) & Habitable Zone Calc",
    description: "Estimate star luminosity in Solar Luminosities (L☉) and conservative habitable zone orbital radius (AU).",
    keywords: ["stellar luminosity calculator", "habitable zone au", "astrophysics"],
    fields: [
      numField("rSolar", "Star Radius (Solar Radii R☉)", 1.0, { min: 0.01, max: 2000, step: 0.1 }),
      numField("tempK", "Effective Surface Temp (K, Sun=5778)", 5778, { min: 1500, max: 50000 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.rSolar, 1.0));
      const t = Math.max(1500, n(v.tempK, 5778));
      const lumSolar = r * r * Math.pow(t / 5778, 4);
      const hzCenterAu = Math.sqrt(lumSolar);
      return {
        primary: { label: "Luminosity (L / L☉)", value: `${fmtNum(lumSolar, 3)} L☉` },
        metrics: [{ label: "Earth-Equivalent Orbit", value: `${fmtNum(hzCenterAu, 3)} AU` }],
      };
    },
  }),
  calcDef({
    slug: "beam-bending-stress-sigma-calc",
    hub: "education",
    title: "Beam Bending Stress (σ = M·y / I) & Safety Factor Calc",
    description: "Calculate maximum flexural bending stress (MPa) in a beam and Factor of Safety against material yield strength.",
    keywords: ["bending stress calculator", "flexural stress", "mechanical engineering"],
    fields: [
      numField("momentNm", "Bending Moment M (N·m)", 4500, { min: 1, max: 1e9 }),
      numField("yMm", "Distance to Extreme Fiber y (mm)", 100, { min: 1, max: 5000 }),
      numField("iCm4", "Moment of Inertia I (cm⁴)", 2000, { min: 0.1, max: 1e8 }),
      numField("yieldMpa", "Material Yield Strength (MPa, A36=250)", 250, { min: 10, max: 3000 }),
    ],
    compute(v) {
      const m = Math.max(1, n(v.momentNm, 4500));
      const y = Math.max(1, n(v.yMm, 100)) * 1e-3;
      const i = Math.max(0.1, n(v.iCm4, 2000)) * 1e-8;
      const sigMpa = ((m * y) / i) / 1e6;
      const fos = Math.max(10, n(v.yieldMpa, 250)) / Math.max(0.001, sigMpa);
      return {
        primary: { label: "Max Bending Stress (σ)", value: `${fmtNum(sigMpa, 2)} MPa` },
        metrics: [{ label: "Factor of Safety (Yield / σ)", value: `${fmtNum(fos, 2)}×` }],
      };
    },
  }),
  calcDef({
    slug: "helical-spring-rate-stiffness-calc",
    hub: "education",
    title: "Helical Compression Spring Rate (k = Gd⁴ / 8D³N) Calc",
    description: "Calculate spring constant k (N/mm) for steel or stainless coil springs from wire diameter, coil diameter, and turns.",
    keywords: ["spring rate calculator", "helical coil spring", "mechanical design"],
    fields: [
      numField("wireMm", "Wire Diameter d (mm)", 3, { min: 0.2, max: 50, step: 0.2 }),
      numField("meanDiamMm", "Mean Coil Diameter D (mm)", 24, { min: 2, max: 500 }),
      numField("activeCoils", "Active Coils (N_a)", 8, { min: 1, max: 100 }),
      numField("gGpa", "Shear Modulus G (GPa, Music Wire=79.3)", 79.3, { min: 10, max: 200, step: 0.5 }),
    ],
    compute(v) {
      const d = Math.max(0.2, n(v.wireMm, 3));
      const D = Math.max(2, n(v.meanDiamMm, 24));
      const na = Math.max(1, n(v.activeCoils, 8));
      const G = Math.max(10, n(v.gGpa, 79.3)) * 1000; // N/mm²
      const k = (G * Math.pow(d, 4)) / (8 * Math.pow(D, 3) * na);
      return {
        primary: { label: "Spring Rate (k)", value: `${fmtNum(k, 2)} N/mm` },
        metrics: [{ label: "Spring Index (C = D/d)", value: fmtNum(D / d, 2) }],
      };
    },
  }),
  calcDef({
    slug: "water-hammer-joukowsky-surge-calc",
    hub: "education",
    title: "Water Hammer Pressure Surge (Joukowsky ΔP) Calculator",
    description: "Estimate peak hydraulic shock pressure rise ΔP = ρ·c·Δv when a valve closes instantaneously.",
    keywords: ["water hammer calculator", "joukowsky equation", "pipe surge pressure"],
    fields: [
      numField("waveSpeed", "Pressure Wave Speed c (m/s, Steel≈1200, PVC≈400)", 1100, { min: 100, max: 2000 }),
      numField("dv", "Velocity Change Δv (m/s)", 2.5, { min: 0.1, max: 30, step: 0.1 }),
      numField("rho", "Fluid Density (kg/m³, Water=1000)", 1000, { min: 100, max: 5000 }),
    ],
    compute(v) {
      const dpPa = Math.max(100, n(v.rho, 1000)) * Math.max(100, n(v.waveSpeed, 1100)) * Math.max(0.1, n(v.dv, 2.5));
      return {
        primary: { label: "Surge Pressure Rise (ΔP)", value: `${fmtNum(dpPa / 1e5, 2)} Bar` },
        metrics: [{ label: "Surge in PSI", value: `${fmtNum(dpPa * 0.000145038, 1)} PSI` }],
      };
    },
  }),
  calcDef({
    slug: "stormwater-rational-runoff-q-cia-calc",
    hub: "education",
    title: "Stormwater Rational Method Peak Runoff (Q = C·i·A) Calc",
    description: "Estimate peak stormwater drainage runoff (m³/s and L/s) from runoff coefficient C, rainfall intensity, and catchment area.",
    keywords: ["rational method runoff", "stormwater drainage q=cia", "civil hydrology"],
    fields: [
      numField("c", "Runoff Coefficient C (Asphalt=0.9, Lawn=0.2)", 0.75, { min: 0.05, max: 1.0, step: 0.05 }),
      numField("rainMmHr", "Rainfall Intensity i (mm/hr)", 50, { min: 1, max: 500 }),
      numField("areaHa", "Catchment Area A (Hectares)", 4, { min: 0.01, max: 10000, step: 0.1 }),
    ],
    compute(v) {
      const qM3s = (Math.min(1, Math.max(0.05, n(v.c, 0.75))) * Math.max(1, n(v.rainMmHr, 50)) * Math.max(0.01, n(v.areaHa, 4))) / 360;
      return {
        primary: { label: "Peak Runoff Discharge (Q)", value: `${fmtNum(qM3s, 3)} m³/s` },
        metrics: [{ label: "Liters per Second", value: `${fmtNum(qM3s * 1000, 1)} L/s` }],
      };
    },
  }),
  calcDef({
    slug: "wind-turbine-betz-limit-power-calc",
    hub: "education",
    title: "Wind Turbine Swept Area & Betz Limit Power Calculator",
    description: "Calculate rotor swept area, available wind power, and Betz Limit (59.3%) / practical electrical output (kW).",
    keywords: ["wind turbine power calculator", "betz limit", "renewable energy"],
    fields: [
      numField("diamM", "Rotor Diameter (m)", 40, { min: 1, max: 300 }),
      numField("windMs", "Wind Speed (m/s)", 10, { min: 1, max: 50, step: 0.5 }),
      numField("cp", "Power Coefficient C_p (max 0.593)", 0.42, { min: 0.1, max: 0.593, step: 0.02 }),
    ],
    compute(v) {
      const r = Math.max(1, n(v.diamM, 40)) / 2;
      const area = Math.PI * r * r;
      const vel = Math.max(1, n(v.windMs, 10));
      const pAvailKw = (0.5 * 1.225 * area * Math.pow(vel, 3)) / 1000;
      const cp = Math.min(0.593, Math.max(0.1, n(v.cp, 0.42)));
      return {
        primary: { label: "Electrical Output", value: `${fmtNum(pAvailKw * cp, 1)} kW` },
        metrics: [
          { label: "Betz Theoretical Max (59.3%)", value: `${fmtNum(pAvailKw * 0.593, 1)} kW` },
          { label: "Rotor Swept Area", value: `${fmtNum(area, 1)} m²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "battery-c-rate-discharge-amps-calc",
    hub: "education",
    title: "Battery C-Rate Discharge Time & Current (Amps) Calc",
    description: "Calculate maximum continuous current (Amps) and exact runtime minutes from battery Ah and C-rate.",
    keywords: ["battery c rate calculator", "lipo discharge current", "drone battery runtime"],
    fields: [
      numField("mah", "Battery Capacity (mAh)", 5000, { min: 50, max: 1e7 }),
      numField("cRate", "Discharge Rate (C)", 2.5, { min: 0.05, max: 150, step: 0.25 }),
    ],
    compute(v) {
      const ah = Math.max(50, n(v.mah, 5000)) / 1000;
      const c = Math.max(0.05, n(v.cRate, 2.5));
      const amps = ah * c;
      const mins = 60 / c;
      return {
        primary: { label: "Discharge Current", value: `${fmtNum(amps, 2)} A` },
        metrics: [{ label: "Runtime at C-Rate", value: `${fmtNum(mins, 1)} min` }],
      };
    },
  }),
  calcDef({
    slug: "decibel-uncorrelated-source-addition-calc",
    hub: "education",
    title: "Uncorrelated Sound Decibel (dB) Addition Calculator",
    description: "Logarithmically combine two independent noise sources (e.g. 70 dB + 70 dB = 73.01 dB).",
    keywords: ["add decibels calculator", "combine noise levels", "acoustics db"],
    fields: [
      numField("db1", "Source 1 Level (dB)", 70, { min: 0, max: 200 }),
      numField("db2", "Source 2 Level (dB)", 70, { min: 0, max: 200 }),
    ],
    compute(v) {
      const l1 = n(v.db1, 70), l2 = n(v.db2, 70);
      const sumDb = 10 * Math.log10(Math.pow(10, l1 / 10) + Math.pow(10, l2 / 10));
      return {
        primary: { label: "Combined Sound Level", value: `${fmtNum(sumDb, 2)} dB` },
        metrics: [{ label: "Increase Over Louder Source", value: `+${fmtNum(sumDb - Math.max(l1, l2), 2)} dB` }],
      };
    },
  }),
];
