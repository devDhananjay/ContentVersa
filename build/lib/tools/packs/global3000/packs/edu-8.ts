import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "reynolds-number-pipe-flow-calc",
    hub: "education",
    title: "Reynolds Number (Re) Pipe Flow Regime Calculator",
    description: "Calculate Reynolds number from fluid velocity, pipe diameter, and kinematic viscosity to classify laminar vs turbulent flow.",
    keywords: ["reynolds number calculator", "laminar turbulent flow", "fluid mechanics"],
    fields: [
      numField("vel", "Flow Velocity (m/s)", 2.5, { min: 0.001, max: 500, step: 0.1 }),
      numField("diam", "Pipe Inner Diameter (m)", 0.05, { min: 0.001, max: 20, step: 0.005 }),
      numField("nu", "Kinematic Viscosity (×10⁻⁶ m²/s, water≈1)", 1.004, { min: 0.01, max: 10000, step: 0.01 }),
    ],
    compute(v) {
      const re = (Math.max(0.001, n(v.vel, 2.5)) * Math.max(0.001, n(v.diam, 0.05))) / (Math.max(0.01, n(v.nu, 1.004)) * 1e-6);
      const regime = re < 2300 ? "Laminar (< 2,300)" : re <= 4000 ? "Transitional (2,300–4,000)" : "Turbulent (> 4,000)";
      return {
        primary: { label: "Reynolds Number (Re)", value: fmtNum(re, 0) },
        metrics: [{ label: "Flow Regime", value: regime }],
      };
    },
  }),
  calcDef({
    slug: "darcy-weisbach-head-loss-calc",
    hub: "education",
    title: "Darcy-Weisbach Pipe Friction Head Loss Calculator",
    description: "Compute pipe friction head loss (m) and pressure drop (kPa) from friction factor, length, diameter, and velocity.",
    keywords: ["darcy weisbach calculator", "pipe head loss", "hydraulic friction"],
    fields: [
      numField("f", "Darcy Friction Factor (f)", 0.02, { min: 0.005, max: 0.2, step: 0.001 }),
      numField("len", "Pipe Length (m)", 100, { min: 0.1, max: 100000 }),
      numField("diam", "Pipe Diameter (m)", 0.1, { min: 0.005, max: 10, step: 0.01 }),
      numField("vel", "Flow Velocity (m/s)", 2, { min: 0.01, max: 50, step: 0.1 }),
    ],
    compute(v) {
      const f = Math.max(0.005, n(v.f, 0.02));
      const len = Math.max(0.1, n(v.len, 100));
      const d = Math.max(0.005, n(v.diam, 0.1));
      const vel = Math.max(0.01, n(v.vel, 2));
      const hf = f * (len / d) * ((vel * vel) / (2 * 9.80665));
      const dpKpa = 9.80665 * hf; // water 1000 kg/m3
      return {
        primary: { label: "Friction Head Loss", value: `${fmtNum(hf, 3)} m` },
        metrics: [{ label: "Pressure Drop (Water)", value: `${fmtNum(dpKpa, 2)} kPa` }],
      };
    },
  }),
  calcDef({
    slug: "mannings-open-channel-flow-calc",
    hub: "education",
    title: "Manning's Equation Open Channel Flow Calculator",
    description: "Calculate open channel velocity and volumetric discharge using Manning's roughness n, hydraulic radius, and slope.",
    keywords: ["mannings equation calculator", "open channel flow", "civil hydraulics"],
    fields: [
      numField("nVal", "Manning's Roughness (n)", 0.013, { min: 0.005, max: 0.2, step: 0.001 }),
      numField("area", "Cross-Section Flow Area (m²)", 2.5, { min: 0.01, max: 10000, step: 0.1 }),
      numField("rh", "Hydraulic Radius R (m)", 0.5, { min: 0.01, max: 100, step: 0.05 }),
      numField("slope", "Channel Bed Slope (m/m)", 0.002, { min: 0.00001, max: 0.5, step: 0.0005 }),
    ],
    compute(v) {
      const nMan = Math.max(0.005, n(v.nVal, 0.013));
      const area = Math.max(0.01, n(v.area, 2.5));
      const rh = Math.max(0.01, n(v.rh, 0.5));
      const s = Math.max(0.00001, n(v.slope, 0.002));
      const vel = (1 / nMan) * Math.pow(rh, 2 / 3) * Math.sqrt(s);
      const q = area * vel;
      return {
        primary: { label: "Discharge (Q)", value: `${fmtNum(q, 3)} m³/s` },
        metrics: [{ label: "Mean Velocity (V)", value: `${fmtNum(vel, 3)} m/s` }],
      };
    },
  }),
  calcDef({
    slug: "stefan-boltzmann-radiation-power-calc",
    hub: "education",
    title: "Stefan-Boltzmann Thermal Radiation Power Calculator",
    description: "Compute radiant power emitted by a grey/blackbody surface using P = ε·σ·A·T⁴.",
    keywords: ["stefan boltzmann calculator", "blackbody radiation", "thermal emission"],
    fields: [
      numField("emissivity", "Emissivity ε (0 to 1)", 0.9, { min: 0.01, max: 1, step: 0.05 }),
      numField("area", "Surface Area (m²)", 1.5, { min: 0.0001, max: 100000, step: 0.1 }),
      numField("tempC", "Surface Temperature (°C)", 400, { min: -270, max: 10000 }),
    ],
    compute(v) {
      const eps = Math.min(1, Math.max(0.01, n(v.emissivity, 0.9)));
      const a = Math.max(0.0001, n(v.area, 1.5));
      const tK = Math.max(1, n(v.tempC, 400) + 273.15);
      const sigma = 5.670374419e-8;
      const power = eps * sigma * a * Math.pow(tK, 4);
      return {
        primary: { label: "Radiated Power", value: `${fmtNum(power, 2)} W` },
        metrics: [{ label: "Heat Flux", value: `${fmtNum(power / a, 2)} W/m²` }],
      };
    },
  }),
  calcDef({
    slug: "wiens-displacement-wavelength-calc",
    hub: "education",
    title: "Wien's Displacement Peak Wavelength Calculator",
    description: "Find the peak emission wavelength (nm / μm) of a blackbody at a given Kelvin temperature.",
    keywords: ["wiens displacement law", "peak wavelength", "blackbody temperature"],
    fields: [numField("tempK", "Temperature (Kelvin)", 5778, { min: 1, max: 1e7 })],
    compute(v) {
      const t = Math.max(1, n(v.tempK, 5778));
      const lambdaM = 2.897771955e-3 / t;
      return {
        primary: { label: "Peak Wavelength (λ_max)", value: `${fmtNum(lambdaM * 1e9, 2)} nm` },
        metrics: [{ label: "Micrometers (μm)", value: `${fmtNum(lambdaM * 1e6, 4)} μm` }],
      };
    },
  }),
  calcDef({
    slug: "snells-law-refraction-angle-calc",
    hub: "education",
    title: "Snell's Law Angle of Refraction & Critical Angle Calc",
    description: "Compute refraction angle θ₂ and critical angle for total internal reflection between two optical media.",
    keywords: ["snells law calculator", "refraction angle", "critical angle optics"],
    fields: [
      numField("n1", "Medium 1 Refractive Index (n₁)", 1.0, { min: 1, max: 4, step: 0.01 }),
      numField("n2", "Medium 2 Refractive Index (n₂)", 1.5, { min: 1, max: 4, step: 0.01 }),
      numField("theta1", "Angle of Incidence θ₁ (deg)", 35, { min: 0, max: 89.9 }),
    ],
    compute(v) {
      const n1 = Math.max(1, n(v.n1, 1.0));
      const n2 = Math.max(1, n(v.n2, 1.5));
      const th1 = Math.min(89.9, Math.max(0, n(v.theta1, 35)));
      const sin2 = (n1 / n2) * Math.sin((th1 * Math.PI) / 180);
      const tir = sin2 > 1;
      const th2 = tir ? "Total Internal Reflection" : `${fmtNum((Math.asin(sin2) * 180) / Math.PI, 2)}°`;
      const crit = n1 > n2 ? `${fmtNum((Math.asin(n2 / n1) * 180) / Math.PI, 2)}°` : "N/A (n₁ ≤ n₂)";
      return {
        primary: { label: "Refracted Angle (θ₂)", value: th2 },
        metrics: [{ label: "Critical Angle", value: crit }],
      };
    },
  }),
  calcDef({
    slug: "thin-lens-equation-focal-calc",
    hub: "education",
    title: "Thin Lens Equation Image Distance & Magnification Calc",
    description: "Compute image distance (v) and lateral magnification (m) from focal length (f) and object distance (u).",
    keywords: ["thin lens calculator", "focal length image distance", "optics magnification"],
    fields: [
      numField("f", "Focal Length f (cm)", 15, { min: -500, max: 500, step: 0.5 }),
      numField("u", "Object Distance u (cm, + in front)", 45, { min: 0.1, max: 5000, step: 0.5 }),
    ],
    compute(v) {
      const f = n(v.f, 15) === 0 ? 15 : n(v.f, 15);
      const u = Math.max(0.1, n(v.u, 45));
      const invV = 1 / f - 1 / u;
      if (Math.abs(invV) < 1e-9) {
        return { primary: { label: "Image Distance (v)", value: "∞ (At infinity)" }, metrics: [{ label: "Magnification", value: "∞" }] };
      }
      const imgV = 1 / invV;
      const mag = -imgV / u;
      return {
        primary: { label: "Image Distance (v)", value: `${fmtNum(imgV, 2)} cm` },
        metrics: [
          { label: "Magnification (m)", value: `${fmtNum(mag, 3)}×` },
          { label: "Image Nature", value: imgV > 0 ? "Real, Inverted" : "Virtual, Upright" },
        ],
      };
    },
  }),
  calcDef({
    slug: "doppler-effect-sound-frequency-calc",
    hub: "education",
    title: "Doppler Effect Observed Sound Frequency Calculator",
    description: "Calculate observed frequency when source and/or observer are moving relative to air.",
    keywords: ["doppler effect calculator", "sound frequency shift", "acoustics physics"],
    fields: [
      numField("f0", "Emitted Frequency f₀ (Hz)", 500, { min: 1, max: 100000 }),
      numField("vSound", "Speed of Sound (m/s)", 343, { min: 100, max: 2000 }),
      numField("vObs", "Observer Speed Toward Source (m/s)", 15, { min: -300, max: 300 }),
      numField("vSrc", "Source Speed Toward Observer (m/s)", 25, { min: -300, max: 300 }),
    ],
    compute(v) {
      const f0 = Math.max(1, n(v.f0, 500));
      const c = Math.max(100, n(v.vSound, 343));
      const vo = n(v.vObs, 15);
      const vs = Math.min(c - 1, n(v.vSrc, 25));
      const fObs = f0 * ((c + vo) / (c - vs));
      return {
        primary: { label: "Observed Frequency", value: `${fmtNum(fObs, 2)} Hz` },
        metrics: [{ label: "Frequency Shift (Δf)", value: `${fmtNum(fObs - f0, 2)} Hz` }],
      };
    },
  }),
  calcDef({
    slug: "moment-of-inertia-rectangle-beam-calc",
    hub: "education",
    title: "Rectangular Beam Moment of Inertia & Section Modulus",
    description: "Calculate second moment of area (I_x, I_y) and elastic section modulus (S_x) for rectangular cross-sections.",
    keywords: ["moment of inertia calculator", "section modulus beam", "structural engineering"],
    fields: [
      numField("b", "Beam Width b (mm)", 100, { min: 1, max: 10000 }),
      numField("h", "Beam Depth h (mm)", 200, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const b = Math.max(1, n(v.b, 100));
      const h = Math.max(1, n(v.h, 200));
      const ix = (b * Math.pow(h, 3)) / 12;
      const sx = (b * h * h) / 6;
      return {
        primary: { label: "Moment of Inertia (I_x)", value: `${fmtNum(ix / 1e4, 2)} cm⁴` },
        metrics: [
          { label: "Section Modulus (S_x)", value: `${fmtNum(sx / 1e3, 2)} cm³` },
          { label: "Cross-Section Area", value: `${fmtNum((b * h) / 100, 2)} cm²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "euler-column-buckling-load-calc",
    hub: "education",
    title: "Euler Column Critical Buckling Load Calculator",
    description: "Estimate critical axial buckling load P_cr = π²·E·I / (K·L)² for slender structural columns.",
    keywords: ["euler buckling load", "column critical load", "structural stability"],
    fields: [
      numField("eGpa", "Young's Modulus E (GPa, steel≈200)", 200, { min: 0.1, max: 1000 }),
      numField("iCm4", "Min Moment of Inertia I (cm⁴)", 500, { min: 0.1, max: 1e7 }),
      numField("lenM", "Unsupported Length L (m)", 4, { min: 0.1, max: 100, step: 0.1 }),
      numField("kFactor", "Effective Length Factor K (pinned=1)", 1, { min: 0.5, max: 2.5, step: 0.1 }),
    ],
    compute(v) {
      const ePa = Math.max(0.1, n(v.eGpa, 200)) * 1e9;
      const iM4 = Math.max(0.1, n(v.iCm4, 500)) * 1e-8;
      const kL = Math.max(0.5, n(v.kFactor, 1)) * Math.max(0.1, n(v.lenM, 4));
      const pCrKn = ((Math.PI * Math.PI * ePa * iM4) / (kL * kL)) / 1000;
      return {
        primary: { label: "Critical Buckling Load (P_cr)", value: `${fmtNum(pCrKn, 2)} kN` },
        metrics: [{ label: "Effective Length (K·L)", value: `${fmtNum(kL, 2)} m` }],
      };
    },
  }),
  calcDef({
    slug: "cantilever-beam-deflection-calc",
    hub: "education",
    title: "Cantilever Beam Tip Point Load Deflection Calculator",
    description: "Calculate maximum tip deflection δ = P·L³ / (3·E·I) and fixed-end bending moment for a cantilever beam.",
    keywords: ["cantilever beam deflection", "bending moment", "mechanical design"],
    fields: [
      numField("loadN", "Tip Point Load P (N)", 2000, { min: 1, max: 1e7 }),
      numField("lenM", "Beam Length L (m)", 1.5, { min: 0.05, max: 50, step: 0.1 }),
      numField("eGpa", "Elastic Modulus E (GPa)", 200, { min: 0.1, max: 1000 }),
      numField("iCm4", "Moment of Inertia I (cm⁴)", 250, { min: 0.1, max: 1e7 }),
    ],
    compute(v) {
      const p = Math.max(1, n(v.loadN, 2000));
      const l = Math.max(0.05, n(v.lenM, 1.5));
      const e = Math.max(0.1, n(v.eGpa, 200)) * 1e9;
      const i = Math.max(0.1, n(v.iCm4, 250)) * 1e-8;
      const defMm = ((p * Math.pow(l, 3)) / (3 * e * i)) * 1000;
      const mMax = p * l;
      return {
        primary: { label: "Max Tip Deflection (δ)", value: `${fmtNum(defMm, 3)} mm` },
        metrics: [{ label: "Max Bending Moment", value: `${fmtNum(mMax, 1)} N·m` }],
      };
    },
  }),
  calcDef({
    slug: "wheatstone-bridge-resistance-calc",
    hub: "education",
    title: "Balanced Wheatstone Bridge Unknown Resistor Calc",
    description: "Solve for unknown resistance R_x in a balanced Wheatstone bridge using R_x = R₃ · (R₂ / R₁).",
    keywords: ["wheatstone bridge calculator", "unknown resistance", "sensor bridge"],
    fields: [
      numField("r1", "R₁ (Ω)", 1000, { min: 0.1, max: 1e8 }),
      numField("r2", "R₂ (Ω)", 2200, { min: 0.1, max: 1e8 }),
      numField("r3", "R₃ Variable Arm (Ω)", 470, { min: 0.1, max: 1e8 }),
    ],
    compute(v) {
      const r1 = Math.max(0.1, n(v.r1, 1000));
      const r2 = Math.max(0.1, n(v.r2, 2200));
      const r3 = Math.max(0.1, n(v.r3, 470));
      const rx = r3 * (r2 / r1);
      return {
        primary: { label: "Balanced Unknown R_x", value: `${fmtNum(rx, 2)} Ω` },
        metrics: [{ label: "Bridge Ratio (R₂/R₁)", value: fmtNum(r2 / r1, 4) }],
      };
    },
  }),
  calcDef({
    slug: "rlc-series-resonance-q-factor-calc",
    hub: "education",
    title: "RLC Series Resonant Frequency & Q-Factor Calculator",
    description: "Compute resonant frequency f₀, bandwidth, and quality factor Q for a series RLC circuit.",
    keywords: ["rlc resonance calculator", "q factor", "electrical engineering"],
    fields: [
      numField("rOhm", "Resistance R (Ω)", 10, { min: 0.01, max: 1e6 }),
      numField("lMh", "Inductance L (mH)", 10, { min: 0.001, max: 1e5 }),
      numField("cUf", "Capacitance C (μF)", 1, { min: 0.0001, max: 1e6 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.rOhm, 10));
      const l = Math.max(0.001, n(v.lMh, 10)) * 1e-3;
      const c = Math.max(0.0001, n(v.cUf, 1)) * 1e-6;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c));
      const q = (1 / r) * Math.sqrt(l / c);
      return {
        primary: { label: "Resonant Frequency (f₀)", value: `${fmtNum(f0, 2)} Hz` },
        metrics: [
          { label: "Quality Factor (Q)", value: fmtNum(q, 2) },
          { label: "Bandwidth (f₀ / Q)", value: `${fmtNum(f0 / q, 2)} Hz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "transformer-turns-ratio-voltage-calc",
    hub: "education",
    title: "Ideal Transformer Turns Ratio & Current Calculator",
    description: "Calculate secondary voltage, secondary current, and turns ratio for an ideal AC transformer.",
    keywords: ["transformer turns ratio", "step down step up", "ac power"],
    fields: [
      numField("vp", "Primary Voltage V_p (V)", 230, { min: 1, max: 500000 }),
      numField("np", "Primary Turns N_p", 1000, { min: 1, max: 100000 }),
      numField("ns", "Secondary Turns N_s", 100, { min: 1, max: 100000 }),
      numField("ip", "Primary Current I_p (A)", 1, { min: 0.001, max: 10000 }),
    ],
    compute(v) {
      const vp = Math.max(1, n(v.vp, 230));
      const np = Math.max(1, n(v.np, 1000));
      const ns = Math.max(1, n(v.ns, 100));
      const ip = Math.max(0.001, n(v.ip, 1));
      const vs = vp * (ns / np);
      const is = ip * (np / ns);
      return {
        primary: { label: "Secondary Voltage (V_s)", value: `${fmtNum(vs, 2)} V` },
        metrics: [
          { label: "Secondary Current (I_s)", value: `${fmtNum(is, 2)} A` },
          { label: "Turns Ratio (N_p : N_s)", value: `${fmtNum(np / ns, 2)} : 1` },
        ],
      };
    },
  }),
  calcDef({
    slug: "voltage-divider-loaded-output-calc",
    hub: "education",
    title: "Resistive Voltage Divider Output & Power Calculator",
    description: "Calculate output voltage V_out and resistor power dissipation for a 2-resistor voltage divider.",
    keywords: ["voltage divider calculator", "vout r1 r2", "electronics"],
    fields: [
      numField("vin", "Input Voltage V_in (V)", 12, { min: 0.1, max: 1000 }),
      numField("r1", "Top Resistor R₁ (Ω)", 10000, { min: 1, max: 1e8 }),
      numField("r2", "Bottom Resistor R₂ (Ω)", 4700, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const vin = Math.max(0.1, n(v.vin, 12));
      const r1 = Math.max(1, n(v.r1, 10000));
      const r2 = Math.max(1, n(v.r2, 4700));
      const vout = vin * (r2 / (r1 + r2));
      const iMa = (vin / (r1 + r2)) * 1000;
      return {
        primary: { label: "Output Voltage (V_out)", value: `${fmtNum(vout, 3)} V` },
        metrics: [{ label: "Divider Current", value: `${fmtNum(iMa, 3)} mA` }],
      };
    },
  }),
  calcDef({
    slug: "decibel-power-voltage-gain-calc",
    hub: "education",
    title: "Decibel (dB) Power & Voltage Gain Ratio Calculator",
    description: "Convert linear output/input power or voltage ratios into decibels (dB) for audio and RF engineering.",
    keywords: ["decibel calculator", "db power ratio", "rf gain"],
    fields: [
      numField("pOut", "Output Power / Voltage", 100, { min: 0.0001, max: 1e9 }),
      numField("pIn", "Input Power / Voltage", 10, { min: 0.0001, max: 1e9 }),
    ],
    compute(v) {
      const out = Math.max(0.0001, n(v.pOut, 100));
      const inn = Math.max(0.0001, n(v.pIn, 10));
      const dbP = 10 * Math.log10(out / inn);
      const dbV = 20 * Math.log10(out / inn);
      return {
        primary: { label: "Power Gain (10·log₁₀)", value: `${fmtNum(dbP, 2)} dB` },
        metrics: [{ label: "Voltage/Amplitude Gain (20·log₁₀)", value: `${fmtNum(dbV, 2)} dB` }],
      };
    },
  }),
  calcDef({
    slug: "radioactive-half-life-decay-calc",
    hub: "education",
    title: "Radioactive Half-Life & Remaining Mass Calculator",
    description: "Calculate remaining isotope mass and activity after elapsed time using N(t) = N₀ · (½)^(t / t½).",
    keywords: ["half life calculator", "radioactive decay", "nuclear chemistry"],
    fields: [
      numField("n0", "Initial Mass / Activity (N₀)", 100, { min: 0.001, max: 1e9 }),
      numField("halfLife", "Half-Life (t½, same time unit)", 5.27, { min: 0.0001, max: 1e12 }),
      numField("elapsed", "Elapsed Time (t)", 10.54, { min: 0, max: 1e12 }),
    ],
    compute(v) {
      const n0 = Math.max(0.001, n(v.n0, 100));
      const hl = Math.max(0.0001, n(v.halfLife, 5.27));
      const t = Math.max(0, n(v.elapsed, 10.54));
      const rem = n0 * Math.pow(0.5, t / hl);
      return {
        primary: { label: "Remaining Quantity N(t)", value: fmtNum(rem, 4) },
        metrics: [
          { label: "Fraction Remaining", value: `${fmtNum((rem / n0) * 100, 2)}%` },
          { label: "Half-Lives Elapsed", value: fmtNum(t / hl, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "nernst-equation-cell-potential-calc",
    hub: "education",
    title: "Nernst Equation Electrochemical Cell Potential (25°C)",
    description: "Calculate non-standard electrode/cell potential E = E° − (0.05916 / n)·log₁₀(Q) at 298.15 K.",
    keywords: ["nernst equation calculator", "cell potential", "electrochemistry"],
    fields: [
      numField("e0", "Standard Cell Potential E° (V)", 1.1, { min: -10, max: 10, step: 0.01 }),
      numField("electrons", "Electrons Transferred (n)", 2, { min: 1, max: 12 }),
      numField("q", "Reaction Quotient (Q)", 0.1, { min: 1e-12, max: 1e12, step: 0.01 }),
    ],
    compute(v) {
      const e0 = n(v.e0, 1.1);
      const ne = Math.max(1, Math.round(n(v.electrons, 2)));
      const q = Math.max(1e-12, n(v.q, 0.1));
      const e = e0 - (0.05916 / ne) * Math.log10(q);
      return {
        primary: { label: "Cell Potential (E)", value: `${fmtNum(e, 4)} V` },
        metrics: [{ label: "ΔG = -nFE (kJ/mol)", value: `${fmtNum((-ne * 96.485 * e), 2)} kJ/mol` }],
      };
    },
  }),
  calcDef({
    slug: "bernoulli-pipe-pressure-change-calc",
    hub: "education",
    title: "Bernoulli Equation Pipe Pressure Change Calculator",
    description: "Compute downstream static pressure P₂ from upstream pressure, velocity change, and elevation change.",
    keywords: ["bernoulli equation calculator", "pipe pressure", "fluid dynamics"],
    fields: [
      numField("p1Kpa", "Upstream Pressure P₁ (kPa)", 200, { min: 0, max: 100000 }),
      numField("v1", "Upstream Velocity v₁ (m/s)", 2, { min: 0, max: 200, step: 0.1 }),
      numField("v2", "Downstream Velocity v₂ (m/s)", 5, { min: 0, max: 200, step: 0.1 }),
      numField("dz", "Elevation Change z₂ − z₁ (m)", 3, { min: -500, max: 500, step: 0.5 }),
      numField("rho", "Fluid Density ρ (kg/m³, water=1000)", 1000, { min: 1, max: 20000 }),
    ],
    compute(v) {
      const p1 = n(v.p1Kpa, 200) * 1000;
      const v1 = Math.max(0, n(v.v1, 2));
      const v2 = Math.max(0, n(v.v2, 5));
      const dz = n(v.dz, 3);
      const rho = Math.max(1, n(v.rho, 1000));
      const p2Pa = p1 + 0.5 * rho * (v1 * v1 - v2 * v2) - rho * 9.80665 * dz;
      return {
        primary: { label: "Downstream Pressure P₂", value: `${fmtNum(p2Pa / 1000, 2)} kPa` },
        metrics: [{ label: "Net Pressure Change", value: `${fmtNum((p2Pa - p1) / 1000, 2)} kPa` }],
      };
    },
  }),
  calcDef({
    slug: "ideal-gas-law-pressure-calc",
    hub: "education",
    title: "Ideal Gas Law (PV = nRT) Pressure Calculator",
    description: "Calculate gas pressure in kPa and atm from moles (n), temperature (°C), and container volume (L).",
    keywords: ["ideal gas law calculator", "pv=nrt", "chemistry gas"],
    fields: [
      numField("moles", "Amount of Gas n (mol)", 2, { min: 0.001, max: 1e6, step: 0.1 }),
      numField("tempC", "Temperature (°C)", 25, { min: -270, max: 5000 }),
      numField("volL", "Volume (Liters)", 22.4, { min: 0.001, max: 1e7, step: 0.1 }),
    ],
    compute(v) {
      const mol = Math.max(0.001, n(v.moles, 2));
      const tK = Math.max(1, n(v.tempC, 25) + 273.15);
      const volM3 = Math.max(0.001, n(v.volL, 22.4)) * 0.001;
      const pKpa = ((mol * 8.3144626 * tK) / volM3) / 1000;
      return {
        primary: { label: "Gas Pressure (P)", value: `${fmtNum(pKpa, 2)} kPa` },
        metrics: [{ label: "Atmospheres (atm)", value: `${fmtNum(pKpa / 101.325, 3)} atm` }],
      };
    },
  }),
  calcDef({
    slug: "hazen-williams-water-velocity-calc",
    hub: "education",
    title: "Hazen-Williams Water Pipe Velocity & Flow Calculator",
    description: "Estimate water flow velocity and discharge in circular pipes using Hazen-Williams C coefficient.",
    keywords: ["hazen williams calculator", "water pipe flow", "plumbing engineering"],
    fields: [
      numField("cCoeff", "Hazen-Williams C (PVC=150, Steel=120)", 140, { min: 40, max: 160 }),
      numField("diamMm", "Pipe Inner Diameter (mm)", 100, { min: 10, max: 5000 }),
      numField("slope", "Hydraulic Slope (m/m)", 0.005, { min: 0.0001, max: 0.5, step: 0.001 }),
    ],
    compute(v) {
      const c = Math.max(40, n(v.cCoeff, 140));
      const d = Math.max(10, n(v.diamMm, 100)) / 1000;
      const s = Math.max(0.0001, n(v.slope, 0.005));
      const rh = d / 4;
      const vel = 0.849 * c * Math.pow(rh, 0.63) * Math.pow(s, 0.54);
      const qLps = vel * Math.PI * (d / 2) * (d / 2) * 1000;
      return {
        primary: { label: "Flow Rate (Q)", value: `${fmtNum(qLps, 2)} L/s` },
        metrics: [{ label: "Flow Velocity (V)", value: `${fmtNum(vel, 3)} m/s` }],
      };
    },
  }),
  calcDef({
    slug: "acoustic-quarter-wave-resonator-calc",
    hub: "education",
    title: "Acoustic Wavelength & Quarter-Wave Tube Length Calc",
    description: "Calculate sound wavelength λ and quarter-wave / half-wave pipe resonance length for a target frequency.",
    keywords: ["acoustic wavelength calculator", "quarter wave tube", "sound resonance"],
    fields: [
      numField("freq", "Frequency (Hz)", 440, { min: 1, max: 100000 }),
      numField("tempC", "Air Temperature (°C)", 20, { min: -50, max: 100 }),
    ],
    compute(v) {
      const f = Math.max(1, n(v.freq, 440));
      const c = 331.3 + 0.606 * n(v.tempC, 20);
      const lambda = c / f;
      return {
        primary: { label: "Wavelength (λ)", value: `${fmtNum(lambda, 3)} m` },
        metrics: [
          { label: "Quarter-Wave Length (λ/4)", value: `${fmtNum(lambda * 25, 2)} cm` },
          { label: "Speed of Sound", value: `${fmtNum(c, 1)} m/s` },
        ],
      };
    },
  }),
];
