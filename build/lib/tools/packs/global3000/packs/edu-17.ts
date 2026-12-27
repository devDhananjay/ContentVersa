import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "froude-number-open-channel-calc",
    hub: "education",
    title: "Froude Number (Fr = V / √(g·D)) Open Channel Flow Calc",
    description: "Classify open-channel hydraulic flow as Subcritical (Fr < 1), Critical (Fr = 1), or Supercritical (Fr > 1).",
    keywords: ["froude number calculator", "subcritical supercritical flow", "hydraulics"],
    fields: [
      numField("vel", "Flow Velocity V (m/s)", 1.8, { min: 0.01, max: 100, step: 0.1 }),
      numField("depth", "Hydraulic Depth D (m)", 0.8, { min: 0.01, max: 100, step: 0.05 }),
    ],
    compute(v) {
      const fr = Math.max(0.01, n(v.vel, 1.8)) / Math.sqrt(9.80665 * Math.max(0.01, n(v.depth, 0.8)));
      const regime = fr < 0.99 ? "Subcritical (Tranquil)" : fr <= 1.01 ? "Critical Flow" : "Supercritical (Rapid)";
      return {
        primary: { label: "Froude Number (Fr)", value: fmtNum(fr, 3) },
        metrics: [{ label: "Flow Regime", value: regime }],
      };
    },
  }),
  calcDef({
    slug: "prandtl-number-fluid-heat-calc",
    hub: "education",
    title: "Prandtl Number (Pr = c_p·μ / k) Heat Transfer Calc",
    description: "Calculate dimensionless Prandtl number comparing momentum diffusivity to thermal diffusivity.",
    keywords: ["prandtl number calculator", "convective heat transfer", "fluid thermodynamics"],
    fields: [
      numField("cp", "Specific Heat c_p (J/(kg·K), Water≈4184)", 4184, { min: 10, max: 20000 }),
      numField("muMpas", "Dynamic Viscosity μ (mPa·s / cP, Water≈1)", 1.0, { min: 0.001, max: 100000, step: 0.1 }),
      numField("k", "Thermal Conductivity k (W/(m·K), Water≈0.6)", 0.6, { min: 0.001, max: 500, step: 0.05 }),
    ],
    compute(v) {
      const pr = (Math.max(10, n(v.cp, 4184)) * (Math.max(0.001, n(v.muMpas, 1)) * 0.001)) / Math.max(0.001, n(v.k, 0.6));
      return {
        primary: { label: "Prandtl Number (Pr)", value: fmtNum(pr, 3) },
        metrics: [{ label: "Boundary Layer", value: pr > 1 ? "Thermal BL thinner than Velocity BL" : "Thermal BL thicker" }],
      };
    },
  }),
  calcDef({
    slug: "copper-rf-skin-depth-calc",
    hub: "education",
    title: "RF Skin Depth in Copper (δ) Calculator",
    description: "Calculate electromagnetic AC skin depth in copper (μm / mm) at any operating frequency (kHz to GHz).",
    keywords: ["skin depth calculator", "copper rf skin effect", "electromagnetics"],
    fields: [numField("freqMhz", "Frequency (MHz)", 100, { min: 0.001, max: 100000 })],
    compute(v) {
      const f = Math.max(0.001, n(v.freqMhz, 100)) * 1e6;
      const rho = 1.68e-8;
      const mu = 4 * Math.PI * 1e-7;
      const deltaM = Math.sqrt(rho / (Math.PI * f * mu));
      return {
        primary: { label: "Copper Skin Depth (δ)", value: `${fmtNum(deltaM * 1e6, 3)} μm` },
        metrics: [{ label: "Millimeters", value: `${fmtNum(deltaM * 1000, 5)} mm` }],
      };
    },
  }),
  calcDef({
    slug: "coaxial-cable-impedance-z0-calc",
    hub: "education",
    title: "Coaxial Cable Characteristic Impedance (Z₀) Calculator",
    description: "Calculate RF coaxial transmission line impedance Z₀ = (138 / √ε_r) · log₁₀(D / d) from outer/inner diameters.",
    keywords: ["coax impedance calculator", "characteristic impedance z0", "rf transmission line"],
    fields: [
      numField("outerD", "Shield Inner Diameter D (mm)", 4.6, { min: 0.2, max: 200, step: 0.1 }),
      numField("innerD", "Center Conductor Diameter d (mm)", 1.0, { min: 0.05, max: 100, step: 0.1 }),
      numField("er", "Dielectric Constant ε_r (PE=2.25, PTFE=2.1)", 2.25, { min: 1, max: 20, step: 0.05 }),
    ],
    compute(v) {
      const D = Math.max(0.2, n(v.outerD, 4.6));
      const d = Math.min(D * 0.95, Math.max(0.05, n(v.innerD, 1.0)));
      const er = Math.max(1, n(v.er, 2.25));
      const z0 = (138 / Math.sqrt(er)) * Math.log10(D / d);
      return {
        primary: { label: "Characteristic Impedance (Z₀)", value: `${fmtNum(z0, 2)} Ω` },
        metrics: [{ label: "Velocity Factor", value: fmtPct((1 / Math.sqrt(er)) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "diffraction-grating-maxima-angle-calc",
    hub: "education",
    title: "Diffraction Grating Angle (d sin θ = mλ) Calculator",
    description: "Compute first- or higher-order diffraction angle θ (degrees) from grating line density (lines/mm) and wavelength.",
    keywords: ["diffraction grating calculator", "optics spectrometer", "physics"],
    fields: [
      numField("linesPerMm", "Grating Lines per mm", 600, { min: 10, max: 5000 }),
      numField("lambdaNm", "Light Wavelength λ (nm)", 532, { min: 100, max: 5000 }),
      numField("orderM", "Diffraction Order (m)", 1, { min: 1, max: 5 }),
    ],
    compute(v) {
      const dNm = 1e6 / Math.max(10, n(v.linesPerMm, 600));
      const mLam = Math.max(1, Math.round(n(v.orderM, 1))) * Math.max(100, n(v.lambdaNm, 532));
      const sinT = mLam / dNm;
      if (sinT > 1) return { primary: { label: "Diffraction Angle (θ)", value: "Order not visible (mλ > d)" }, metrics: [] };
      const deg = (Math.asin(sinT) * 180) / Math.PI;
      return {
        primary: { label: "Diffraction Angle (θ)", value: `${fmtNum(deg, 2)}°` },
        metrics: [{ label: "Grating Groove Spacing (d)", value: `${fmtNum(dNm, 1)} nm` }],
      };
    },
  }),
  calcDef({
    slug: "compton-scattering-wavelength-shift-calc",
    hub: "education",
    title: "Compton Scattering Wavelength Shift (Δλ) Calculator",
    description: "Calculate quantum Compton X-ray/gamma wavelength shift Δλ = (h / m_e c)·(1 − cos θ) at scattering angle θ.",
    keywords: ["compton scattering calculator", "quantum physics", "photon electron"],
    fields: [numField("thetaDeg", "Scattering Angle θ (degrees)", 90, { min: 0, max: 180 })],
    compute(v) {
      const rad = (Math.min(180, Math.max(0, n(v.thetaDeg, 90))) * Math.PI) / 180;
      const comptonPm = 2.426310238; // picometers
      const dLamPm = comptonPm * (1 - Math.cos(rad));
      return {
        primary: { label: "Wavelength Shift (Δλ)", value: `${fmtNum(dLamPm, 4)} pm` },
        metrics: [{ label: "Angstroms (Å)", value: `${fmtNum(dLamPm * 0.01, 6)} Å` }],
      };
    },
  }),
  calcDef({
    slug: "zener-diode-series-resistor-calc",
    hub: "education",
    title: "Zener Diode Voltage Regulator Series Resistor Calc",
    description: "Calculate series dropping resistor R_s (Ω) and power rating (W) for a simple Zener shunt voltage regulator.",
    keywords: ["zener diode resistor calculator", "voltage regulator", "electronics"],
    fields: [
      numField("vin", "Input DC Voltage V_in (V)", 12, { min: 2, max: 200 }),
      numField("vz", "Zener Voltage V_z (V)", 5.1, { min: 1.5, max: 100, step: 0.1 }),
      numField("iLoadMa", "Max Load Current I_L (mA)", 30, { min: 1, max: 2000 }),
      numField("izMinMa", "Min Zener Knee Current (mA)", 10, { min: 1, max: 200 }),
    ],
    compute(v) {
      const vin = Math.max(2, n(v.vin, 12));
      const vz = Math.min(vin - 0.5, Math.max(1.5, n(v.vz, 5.1)));
      const iTotA = (Math.max(1, n(v.iLoadMa, 30)) + Math.max(1, n(v.izMinMa, 10))) / 1000;
      const rs = (vin - vz) / iTotA;
      const pRes = (vin - vz) * iTotA;
      return {
        primary: { label: "Series Resistor (R_s)", value: `${fmtNum(rs, 1)} Ω` },
        metrics: [{ label: "Resistor Power Dissipation", value: `${fmtNum(pRes * 1000, 1)} mW` }],
      };
    },
  }),
  calcDef({
    slug: "trapezoidal-prism-volume-calc",
    hub: "education",
    title: "Trapezoidal Prism (Trench / Canal) Volume Calculator",
    description: "Calculate volume of a trapezoidal prism (canal, ditch, ramp) from top/bottom widths, height, and length.",
    keywords: ["trapezoidal prism volume", "trench volume", "earthwork geometry"],
    fields: [
      numField("b1", "Bottom Width (a)", 2, { min: 0.01, max: 10000 }),
      numField("b2", "Top Width (b)", 4, { min: 0.01, max: 10000 }),
      numField("h", "Vertical Depth / Height (h)", 1.5, { min: 0.01, max: 10000 }),
      numField("len", "Prism Length (L)", 50, { min: 0.01, max: 100000 }),
    ],
    compute(v) {
      const area = 0.5 * (Math.max(0.01, n(v.b1, 2)) + Math.max(0.01, n(v.b2, 4))) * Math.max(0.01, n(v.h, 1.5));
      const vol = area * Math.max(0.01, n(v.len, 50));
      return {
        primary: { label: "Trapezoidal Prism Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Cross-Sectional Area", value: fmtNum(area, 3) }],
      };
    },
  }),
  calcDef({
    slug: "rhombus-area-side-diagonals-calc",
    hub: "education",
    title: "Rhombus Area, Side Length & Perimeter from Diagonals",
    description: "Compute rhombus area (½·p·q), side length, and perimeter from its two perpendicular diagonals p and q.",
    keywords: ["rhombus area calculator", "rhombus diagonals", "geometry"],
    fields: [
      numField("p", "Diagonal 1 (p)", 12, { min: 0.01, max: 1e6 }),
      numField("q", "Diagonal 2 (q)", 16, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const p = Math.max(0.01, n(v.p, 12)), q = Math.max(0.01, n(v.q, 16));
      const area = 0.5 * p * q;
      const side = Math.hypot(p / 2, q / 2);
      return {
        primary: { label: "Rhombus Area", value: fmtNum(area, 3) },
        metrics: [
          { label: "Side Length", value: fmtNum(side, 3) },
          { label: "Perimeter", value: fmtNum(4 * side, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "heat-index-apparent-temp-calc",
    hub: "education",
    title: "NOAA Heat Index (Feels-Like Temperature) Calculator",
    description: "Calculate apparent 'feels-like' Heat Index (°F & °C) from air temperature (≥ 80°F) and relative humidity %.",
    keywords: ["heat index calculator", "feels like temperature", "humidity heat"],
    fields: [
      numField("tempF", "Air Temperature (°F, ≥ 80°F)", 92, { min: 80, max: 135 }),
      numField("rhPct", "Relative Humidity (%)", 65, { min: 10, max: 100 }),
    ],
    compute(v) {
      const T = Math.max(80, n(v.tempF, 92));
      const R = Math.min(100, Math.max(10, n(v.rhPct, 65)));
      const hiF =
        -42.379 +
        2.04901523 * T +
        10.14333127 * R -
        0.22475541 * T * R -
        0.00683783 * T * T -
        0.05481717 * R * R +
        0.00122874 * T * T * R +
        0.00085282 * T * R * R -
        0.00000199 * T * T * R * R;
      const hiC = ((hiF - 32) * 5) / 9;
      return {
        primary: { label: "Heat Index (°F)", value: `${fmtNum(hiF, 1)} °F` },
        metrics: [{ label: "Heat Index (°C)", value: `${fmtNum(hiC, 1)} °C` }],
      };
    },
  }),
];
