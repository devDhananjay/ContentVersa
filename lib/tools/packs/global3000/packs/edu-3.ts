import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "electrical-parallel-resistors-calc",
    hub: "education",
    title: "Parallel & Series Resistors Equivalent Resistance Calculator",
    description: "Compute total equivalent resistance for 2 or 3 resistors in parallel and series.",
    keywords: ["parallel resistor calculator", "equivalent resistance", "circuit analysis"],
    fields: [
      numField("r1", "Resistor R₁ (Ω)", 100, { min: 0.01, max: 1e9 }),
      numField("r2", "Resistor R₂ (Ω)", 220, { min: 0.01, max: 1e9 }),
      numField("r3", "Resistor R₃ (Ω, 0 = 2 resistors)", 0, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const r1 = Math.max(0.01, n(v.r1, 100)), r2 = Math.max(0.01, n(v.r2, 220)), r3 = Math.max(0, n(v.r3, 0));
      const inv = 1 / r1 + 1 / r2 + (r3 > 0 ? 1 / r3 : 0);
      return {
        primary: { label: "Parallel Equivalent (R_p)", value: `${fmtNum(1 / inv, 3)} Ω` },
        metrics: [{ label: "Series Equivalent (R_s)", value: `${fmtNum(r1 + r2 + r3, 2)} Ω` }],
      };
    },
  }),
  calcDef({
    slug: "electrical-voltage-divider-calc",
    hub: "education",
    title: "Resistive Voltage Divider Output (V_out) Calculator",
    description: "Calculate V_out = V_in × R₂ / (R₁ + R₂) and divider quiescent current in milliamps.",
    keywords: ["voltage divider calculator", "resistor divider", "vout r1 r2"],
    fields: [
      numField("vin", "Input Voltage V_in (V)", 12, { min: 0, max: 10000 }),
      numField("r1", "Top Resistor R₁ (Ω)", 10000, { min: 1, max: 1e9 }),
      numField("r2", "Bottom Resistor R₂ (Ω)", 4700, { min: 1, max: 1e9 }),
    ],
    compute(v) {
      const vin = Math.max(0, n(v.vin, 12)), r1 = Math.max(1, n(v.r1, 10000)), r2 = Math.max(1, n(v.r2, 4700));
      const vout = (vin * r2) / (r1 + r2);
      const ma = (vin / (r1 + r2)) * 1000;
      return {
        primary: { label: "Output Voltage (V_out)", value: `${fmtNum(vout, 3)} V` },
        metrics: [{ label: "Divider Current", value: `${fmtNum(ma, 3)} mA` }],
      };
    },
  }),
  calcDef({
    slug: "electrical-wheatstone-bridge-calc",
    hub: "education",
    title: "Wheatstone Bridge Unknown Resistance & Balance Calculator",
    description: "Calculate unknown resistance R_x = R₃ × (R₂ / R₁) at balance and bridge differential voltage.",
    keywords: ["wheatstone bridge calculator", "sensor bridge", "unknown resistance"],
    fields: [
      numField("r1", "R₁ (Ω)", 1000, { min: 1, max: 1e9 }),
      numField("r2", "R₂ (Ω)", 2000, { min: 1, max: 1e9 }),
      numField("r3", "R₃ (Ω)", 1500, { min: 1, max: 1e9 }),
      numField("r4", "R₄ / Sensor (Ω)", 3100, { min: 1, max: 1e9 }),
      numField("vin", "Excitation V_in (V)", 5, { min: 0.1, max: 100 }),
    ],
    compute(v) {
      const r1 = Math.max(1, n(v.r1, 1000)), r2 = Math.max(1, n(v.r2, 2000)), r3 = Math.max(1, n(v.r3, 1500)), r4 = Math.max(1, n(v.r4, 3100));
      const vin = Math.max(0.1, n(v.vin, 5));
      const rxBal = r3 * (r2 / r1);
      const vBridge = vin * (r3 / (r1 + r3) - r4 / (r2 + r4));
      return {
        primary: { label: "Balanced Unknown R_x", value: `${fmtNum(rxBal, 2)} Ω` },
        metrics: [{ label: "Current Bridge Output V_g", value: `${fmtNum(vBridge * 1000, 2)} mV` }],
      };
    },
  }),
  calcDef({
    slug: "electrical-lc-resonant-frequency-calc",
    hub: "education",
    title: "LC Tank Resonant Frequency (f₀) Calculator",
    description: "Calculate resonant frequency f₀ = 1 / (2π√LC) for RF and filter LC tank circuits.",
    keywords: ["lc resonant frequency", "tank circuit calculator", "rf resonance"],
    fields: [
      numField("lUh", "Inductance L (µH)", 10, { min: 0.001, max: 1e9 }),
      numField("cPf", "Capacitance C (pF)", 100, { min: 0.1, max: 1e12 }),
    ],
    compute(v) {
      const L = Math.max(1e-9, n(v.lUh, 10) * 1e-6);
      const C = Math.max(1e-13, n(v.cPf, 100) * 1e-12);
      const fHz = 1 / (2 * Math.PI * Math.sqrt(L * C));
      return {
        primary: { label: "Resonant Frequency", value: fHz >= 1e6 ? `${fmtNum(fHz / 1e6, 3)} MHz` : `${fmtNum(fHz / 1e3, 2)} kHz` },
        metrics: [{ label: "Reactance at Resonance (X_L = X_C)", value: `${fmtNum(2 * Math.PI * fHz * L, 2)} Ω` }],
      };
    },
  }),
  calcDef({
    slug: "physics-magnetic-lorentz-force-calc",
    hub: "education",
    title: "Magnetic Lorentz Force (F = qvB sinθ) Calculator",
    description: "Calculate magnetic force on a moving charged particle in a uniform magnetic field B.",
    keywords: ["magnetic lorentz force", "qvb sin theta", "electromagnetism"],
    fields: [
      numField("qUc", "Charge q (µC)", 2, { min: -1e6, max: 1e6 }),
      numField("vel", "Speed v (m/s)", 500, { min: 0, max: 3e8 }),
      numField("bTesla", "Magnetic Field B (Tesla)", 0.4, { min: 0, max: 100, step: 0.05 }),
      numField("deg", "Angle θ (°)", 90, { min: 0, max: 180 }),
    ],
    compute(v) {
      const q = Math.abs(n(v.qUc, 2)) * 1e-6;
      const f = q * Math.max(0, n(v.vel, 500)) * Math.max(0, n(v.bTesla, 0.4)) * Math.sin((n(v.deg, 90) * Math.PI) / 180);
      return { primary: { label: "Magnetic Force (F)", value: `${f.toExponential(3)} N` }, metrics: [] };
    },
  }),
  calcDef({
    slug: "physics-stefan-boltzmann-radiation-calc",
    hub: "education",
    title: "Stefan-Boltzmann Thermal Radiation Power (P = εσAT⁴) Calculator",
    description: "Calculate radiated thermal power in Watts from emissivity, surface area, and absolute temperature.",
    keywords: ["stefan boltzmann calculator", "blackbody radiation", "thermal emission"],
    fields: [
      numField("emissivity", "Emissivity ε (0–1)", 0.9, { min: 0.01, max: 1, step: 0.05 }),
      numField("areaM2", "Surface Area A (m²)", 1.5, { min: 0.001, max: 1e6 }),
      numField("tempC", "Surface Temp (°C)", 120, { min: -270, max: 10000 }),
    ],
    compute(v) {
      const eps = Math.min(1, Math.max(0.01, n(v.emissivity, 0.9)));
      const A = Math.max(0.001, n(v.areaM2, 1.5));
      const T = Math.max(1, n(v.tempC, 120) + 273.15);
      const P = eps * 5.670374e-8 * A * T ** 4;
      return {
        primary: { label: "Radiated Power (P)", value: `${fmtNum(P, 2)} W` },
        metrics: [{ label: "Peak Wavelength (Wien)", value: `${fmtNum(2897.77 / T, 2)} µm` }],
      };
    },
  }),
  calcDef({
    slug: "physics-photon-energy-wavelength-calc",
    hub: "education",
    title: "Photon Energy (E = hc/λ) & Frequency Calculator",
    description: "Calculate photon energy in Electronvolts (eV) and Joules from light wavelength in nanometers.",
    keywords: ["photon energy calculator", "wavelength to ev", "planck equation"],
    fields: [numField("nm", "Wavelength λ (nm, Green≈532)", 532, { min: 0.001, max: 1e9 })],
    compute(v) {
      const lam = Math.max(0.001, n(v.nm, 532)) * 1e-9;
      const eJ = (6.62607e-34 * 2.99792e8) / lam;
      const eEv = eJ / 1.60218e-19;
      return {
        primary: { label: "Photon Energy (eV)", value: `${fmtNum(eEv, 4)} eV` },
        metrics: [{ label: "Frequency", value: `${(2.99792e8 / lam / 1e12).toFixed(2)} THz` }],
      };
    },
  }),
  calcDef({
    slug: "physics-lorentz-factor-time-dilation-calc",
    hub: "education",
    title: "Special Relativity Lorentz Factor (γ) & Time Dilation Calculator",
    description: "Compute Lorentz factor γ, time dilation, and length contraction at relativistic speeds (% of c).",
    keywords: ["lorentz factor calculator", "time dilation relativity", "length contraction"],
    fields: [
      numField("betaPct", "Speed (% of Speed of Light c)", 80, { min: 0, max: 99.9999, step: 0.1 }),
      numField("properYears", "Proper Time on Ship (years)", 5, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const beta = Math.min(0.9999999, Math.max(0, n(v.betaPct, 80) / 100));
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      return {
        primary: { label: "Lorentz Factor (γ)", value: fmtNum(gamma, 4) },
        metrics: [
          { label: "Observer Elapsed Time", value: `${fmtNum(n(v.properYears, 5) * gamma, 3)} yrs` },
          { label: "Length Contraction Factor", value: `${fmtNum((1 / gamma) * 100, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-pendulum-period-frequency-calc",
    hub: "education",
    title: "Simple Pendulum Period & Frequency Calculator",
    description: "Calculate small-angle pendulum oscillation period T = 2π√(L/g) from length and gravity.",
    keywords: ["pendulum period calculator", "simple harmonic motion", "gravity pendulum"],
    fields: [
      numField("lenM", "Pendulum Length (m)", 1.0, { min: 0.01, max: 10000, step: 0.05 }),
      numField("g", "Gravity g (m/s², Earth=9.807)", 9.80665, { min: 0.1, max: 100, step: 0.01 }),
    ],
    compute(v) {
      const T = 2 * Math.PI * Math.sqrt(Math.max(0.01, n(v.lenM, 1)) / Math.max(0.1, n(v.g, 9.80665)));
      return {
        primary: { label: "Oscillation Period (T)", value: `${fmtNum(T, 4)} sec` },
        metrics: [{ label: "Frequency", value: `${fmtNum(1 / T, 4)} Hz` }],
      };
    },
  }),
  calcDef({
    slug: "mechanical-gear-ratio-speed-torque-calc",
    hub: "education",
    title: "Mechanical Gear Ratio, Output RPM & Torque Calculator",
    description: "Compute gear ratio, output shaft RPM, and output torque from driving and driven tooth counts.",
    keywords: ["gear ratio calculator", "output torque rpm", "mechanical engineering"],
    fields: [
      numField("t1", "Driver Gear Teeth (N₁)", 16, { min: 4, max: 1000 }),
      numField("t2", "Driven Gear Teeth (N₂)", 48, { min: 4, max: 1000 }),
      numField("inRpm", "Input Speed (RPM)", 1500, { min: 1, max: 100000 }),
      numField("inTorque", "Input Torque (N·m)", 10, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const ratio = Math.max(4, n(v.t2, 48)) / Math.max(4, n(v.t1, 16));
      return {
        primary: { label: "Gear Ratio (N₂ : N₁)", value: `${fmtNum(ratio, 2)} : 1` },
        metrics: [
          { label: "Output Speed", value: `${fmtNum(n(v.inRpm, 1500) / ratio, 1)} RPM` },
          { label: "Ideal Output Torque", value: `${fmtNum(n(v.inTorque, 10) * ratio, 2)} N·m` },
        ],
      };
    },
  }),
  calcDef({
    slug: "chemistry-gibbs-free-energy-calc",
    hub: "education",
    title: "Gibbs Free Energy (ΔG = ΔH − TΔS) Spontaneity Calculator",
    description: "Determine thermodynamic reaction spontaneity from enthalpy ΔH, entropy ΔS, and temperature.",
    keywords: ["gibbs free energy calculator", "delta g spontaneity", "thermochemistry"],
    fields: [
      numField("dhKj", "Enthalpy ΔH (kJ/mol)", -45, { min: -1e6, max: 1e6 }),
      numField("dsJ", "Entropy ΔS (J/(mol·K))", 120, { min: -1e5, max: 1e5 }),
      numField("tempK", "Temperature (K)", 298.15, { min: 0.1, max: 10000 }),
    ],
    compute(v) {
      const dg = n(v.dhKj, -45) - Math.max(0.1, n(v.tempK, 298.15)) * (n(v.dsJ, 120) / 1000);
      return {
        primary: { label: "Gibbs Free Energy (ΔG)", value: `${fmtNum(dg, 2)} kJ/mol` },
        metrics: [{ label: "Reaction Spontaneity", value: dg < 0 ? "Spontaneous (Exergonic)" : dg > 0 ? "Non-spontaneous (Endergonic)" : "At Equilibrium" }],
      };
    },
  }),
  calcDef({
    slug: "biology-hardy-weinberg-equilibrium-calc",
    hub: "education",
    title: "Hardy-Weinberg Genotype Frequency (p² + 2pq + q² = 1) Calculator",
    description: "Calculate dominant allele p, homozygous/heterozygous carrier frequencies from recessive phenotype frequency q².",
    keywords: ["hardy weinberg calculator", "allele frequency genetics", "carrier frequency"],
    fields: [numField("q2Pct", "Recessive Phenotype q² (% of pop)", 4, { min: 0.001, max: 100, step: 0.1 })],
    compute(v) {
      const q2 = Math.min(1, Math.max(0.00001, n(v.q2Pct, 4) / 100));
      const q = Math.sqrt(q2), p = 1 - q;
      return {
        primary: { label: "Heterozygous Carriers (2pq)", value: `${fmtNum(2 * p * q * 100, 2)}%` },
        metrics: [
          { label: "Dominant Allele (p)", value: fmtNum(p, 4) },
          { label: "Recessive Allele (q)", value: fmtNum(q, 4) },
          { label: "Homozygous Dominant (p²)", value: `${fmtNum(p * p * 100, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "geo-haversine-great-circle-distance-calc",
    hub: "education",
    title: "Great-Circle Haversine Distance Calculator (Lat/Lon)",
    description: "Compute shortest spherical distance in km and miles between two latitude/longitude coordinates on Earth.",
    keywords: ["haversine distance calculator", "lat lon distance", "great circle km"],
    fields: [
      numField("lat1", "Point 1 Lat (°)", 28.6139, { min: -90, max: 90, step: 0.001 }),
      numField("lon1", "Point 1 Lon (°)", 77.209, { min: -180, max: 180, step: 0.001 }),
      numField("lat2", "Point 2 Lat (°)", 19.076, { min: -90, max: 90, step: 0.001 }),
      numField("lon2", "Point 2 Lon (°)", 72.8777, { min: -180, max: 180, step: 0.001 }),
    ],
    compute(v) {
      const toRad = (d: number) => (d * Math.PI) / 180;
      const dLat = toRad(n(v.lat2, 19.076) - n(v.lat1, 28.6139));
      const dLon = toRad(n(v.lon2, 72.8777) - n(v.lon1, 77.209));
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(n(v.lat1, 28.6139))) * Math.cos(toRad(n(v.lat2, 19.076))) * Math.sin(dLon / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return {
        primary: { label: "Great-Circle Distance", value: `${fmtNum(km, 2)} km` },
        metrics: [{ label: "Distance in Miles", value: `${fmtNum(km * 0.621371, 2)} mi` }],
      };
    },
  }),
  calcDef({
    slug: "math-golden-ratio-segment-calc",
    hub: "education",
    title: "Golden Ratio (φ = 1.618) Segment Splitter Calculator",
    description: "Divide any length into Golden Ratio major (a) and minor (b) segments where (a+b)/a = a/b = φ.",
    keywords: ["golden ratio calculator", "phi 1.618 splitter", "fibonacci ratio"],
    fields: [numField("total", "Total Length (a + b)", 100, { min: 0.01, max: 1e9 })],
    compute(v) {
      const phi = (1 + Math.sqrt(5)) / 2;
      const tot = Math.max(0.01, n(v.total, 100));
      const major = tot / phi;
      const minor = tot - major;
      return {
        primary: { label: "Major Segment (a)", value: fmtNum(major, 4) },
        metrics: [
          { label: "Minor Segment (b)", value: fmtNum(minor, 4) },
          { label: "Golden Ratio (φ)", value: fmtNum(phi, 6) },
        ],
      };
    },
  }),
  calcDef({
    slug: "math-arithmetic-geometric-progression-calc",
    hub: "education",
    title: "Arithmetic & Geometric Series (AP / GP) Sum Calculator",
    description: "Compute the n-th term and partial sum S_n of both Arithmetic (AP) and Geometric (GP) progressions.",
    keywords: ["ap gp sum calculator", "arithmetic progression", "geometric series"],
    fields: [
      numField("a1", "First Term (a₁)", 2, { min: -1e6, max: 1e6 }),
      numField("stepOrRatio", "Common Difference d / Ratio r", 3, { min: -1000, max: 1000, step: 0.1 }),
      numField("terms", "Number of Terms (n)", 10, { min: 1, max: 200 }),
    ],
    compute(v) {
      const a = n(v.a1, 2), dr = n(v.stepOrRatio, 3), N = Math.min(200, Math.max(1, Math.round(n(v.terms, 10))));
      const apNth = a + (N - 1) * dr;
      const apSum = (N / 2) * (a + apNth);
      const gpSum = Math.abs(dr - 1) < 1e-9 ? a * N : (a * (1 - dr ** N)) / (1 - dr);
      return {
        primary: { label: "AP Sum (S_n)", value: fmtNum(apSum, 3) },
        metrics: [
          { label: "AP n-th Term", value: fmtNum(apNth, 3) },
          { label: "GP Sum (if r = step)", value: Number.isFinite(gpSum) ? fmtNum(gpSum, 3) : "Overflow" },
        ],
      };
    },
  }),
];
