import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "planet-escape-velocity-calc",
    hub: "education",
    title: "Planetary Escape Velocity (v_e = √(2GM/R)) Calculator",
    description: "Calculate gravitational escape velocity from celestial body mass (in Earth masses) and radius (km).",
    keywords: ["escape velocity calculator", "astrophysics", "orbital mechanics"],
    fields: [
      numField("earthMasses", "Body Mass (Earth Masses, Earth=1)", 1, { min: 0.0001, max: 1e7, step: 0.1 }),
      numField("radiusKm", "Body Radius (km, Earth=6371)", 6371, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const m = Math.max(0.0001, n(v.earthMasses, 1)) * 5.9722e24;
      const r = Math.max(1, n(v.radiusKm, 6371)) * 1000;
      const ve = Math.sqrt((2 * 6.6743e-11 * m) / r);
      return {
        primary: { label: "Escape Velocity", value: `${fmtNum(ve / 1000, 3)} km/s` },
        metrics: [{ label: "Speed in km/h", value: `${fmtNum((ve / 1000) * 3600, 0)} km/h` }],
      };
    },
  }),
  calcDef({
    slug: "schwarzschild-black-hole-radius-calc",
    hub: "education",
    title: "Schwarzschild Radius (Black Hole Event Horizon) Calc",
    description: "Compute the Schwarzschild radius r_s = 2GM/c² for any mass in Solar Masses (M☉).",
    keywords: ["schwarzschild radius calculator", "black hole event horizon", "relativity"],
    fields: [numField("solarMasses", "Mass (Solar Masses M☉)", 10, { min: 1e-10, max: 1e11, step: 0.5 })],
    compute(v) {
      const mKg = Math.max(1e-10, n(v.solarMasses, 10)) * 1.98847e30;
      const rsMeters = (2 * 6.6743e-11 * mKg) / (299792458 * 299792458);
      return {
        primary: { label: "Schwarzschild Radius (r_s)", value: `${fmtNum(rsMeters / 1000, 3)} km` },
        metrics: [{ label: "Event Horizon Diameter", value: `${fmtNum((2 * rsMeters) / 1000, 3)} km` }],
      };
    },
  }),
  calcDef({
    slug: "lorentz-time-dilation-calc",
    hub: "education",
    title: "Special Relativity Time Dilation & Lorentz Factor (γ)",
    description: "Calculate Lorentz factor γ, dilated proper time, and length contraction at relativistic speeds (% of c).",
    keywords: ["time dilation calculator", "lorentz factor", "special relativity"],
    fields: [
      numField("vPctC", "Velocity (% of Speed of Light c)", 80, { min: 0, max: 99.9999, step: 0.5 }),
      numField("properYrs", "Proper Time on Ship (Years)", 5, { min: 0.01, max: 1e6, step: 0.5 }),
    ],
    compute(v) {
      const beta = Math.min(0.999999, Math.max(0, n(v.vPctC, 80) / 100));
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      const earthYrs = Math.max(0.01, n(v.properYrs, 5)) * gamma;
      return {
        primary: { label: "Observer Time Elapsed", value: `${fmtNum(earthYrs, 3)} years` },
        metrics: [
          { label: "Lorentz Factor (γ)", value: fmtNum(gamma, 4) },
          { label: "Length Contraction Factor", value: fmtNum(1 / gamma, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "de-broglie-wavelength-calc",
    hub: "education",
    title: "de Broglie Matter Wavelength (λ = h / mv) Calculator",
    description: "Calculate quantum de Broglie wavelength for a particle given mass (in electron masses) and velocity (m/s).",
    keywords: ["de broglie wavelength", "quantum mechanics", "matter wave"],
    fields: [
      numField("mElectronUnits", "Particle Mass (Electron Masses, e⁻=1)", 1, { min: 0.01, max: 1e12 }),
      numField("vel", "Velocity (m/s)", 1e6, { min: 1, max: 299000000 }),
    ],
    compute(v) {
      const mKg = Math.max(0.01, n(v.mElectronUnits, 1)) * 9.1093837e-31;
      const vel = Math.max(1, n(v.vel, 1e6));
      const lamNm = (6.62607015e-34 / (mKg * vel)) * 1e9;
      return {
        primary: { label: "de Broglie Wavelength", value: `${fmtNum(lamNm, 5)} nm` },
        metrics: [{ label: "Angstroms (Å)", value: `${fmtNum(lamNm * 10, 4)} Å` }],
      };
    },
  }),
  calcDef({
    slug: "braggs-law-xray-diffraction-calc",
    hub: "education",
    title: "Bragg's Law X-Ray Diffraction (nλ = 2d sin θ) Calculator",
    description: "Solve for diffraction angle θ (degrees) from X-ray wavelength λ, crystal plane spacing d, and order n.",
    keywords: ["braggs law calculator", "xrd diffraction", "crystallography"],
    fields: [
      numField("order", "Diffraction Order (n)", 1, { min: 1, max: 10 }),
      numField("lambdaA", "Wavelength λ (Å, Cu-Kα=1.5406)", 1.5406, { min: 0.05, max: 20, step: 0.01 }),
      numField("dSpaceA", "Interplanar Spacing d (Å)", 2.82, { min: 0.1, max: 100, step: 0.01 }),
    ],
    compute(v) {
      const nn = Math.max(1, Math.round(n(v.order, 1)));
      const lam = Math.max(0.05, n(v.lambdaA, 1.5406));
      const d = Math.max(0.1, n(v.dSpaceA, 2.82));
      const sinT = (nn * lam) / (2 * d);
      if (sinT > 1) return { primary: { label: "Diffraction Angle (2θ)", value: "No solution (nλ > 2d)" }, metrics: [] };
      const theta = (Math.asin(sinT) * 180) / Math.PI;
      return {
        primary: { label: "XRD Peak Position (2θ)", value: `${fmtNum(2 * theta, 2)}°` },
        metrics: [{ label: "Bragg Angle (θ)", value: `${fmtNum(theta, 2)}°` }],
      };
    },
  }),
  calcDef({
    slug: "beer-lambert-absorbance-calc",
    hub: "education",
    title: "Beer-Lambert Law Absorbance & Transmittance Calc",
    description: "Compute optical absorbance (A = ε·b·c) and % transmittance from molar absorptivity, path length, and concentration.",
    keywords: ["beer lambert law calculator", "spectrophotometry absorbance", "chemistry uv vis"],
    fields: [
      numField("eps", "Molar Absorptivity ε (L/(mol·cm))", 1500, { min: 0.1, max: 1e8 }),
      numField("pathCm", "Cuvette Path Length b (cm)", 1, { min: 0.01, max: 100, step: 0.1 }),
      numField("concMm", "Concentration c (mM / mmol/L)", 0.4, { min: 0.0001, max: 10000, step: 0.05 }),
    ],
    compute(v) {
      const abs = Math.max(0.1, n(v.eps, 1500)) * Math.max(0.01, n(v.pathCm, 1)) * (Math.max(0.0001, n(v.concMm, 0.4)) / 1000);
      const transPct = Math.pow(10, -abs) * 100;
      return {
        primary: { label: "Absorbance (A)", value: fmtNum(abs, 4) },
        metrics: [{ label: "Transmittance (%T)", value: fmtPct(transPct, 2) }],
      };
    },
  }),
  calcDef({
    slug: "molarity-dilution-c1v1-c2v2-calc",
    hub: "education",
    title: "Solution Dilution (C₁V₁ = C₂V₂) Lab Calculator",
    description: "Calculate stock volume V₁ needed to prepare a desired final concentration C₂ and volume V₂.",
    keywords: ["c1v1 c2v2 calculator", "molarity dilution", "biology lab"],
    fields: [
      numField("c1", "Stock Concentration C₁ (M or mM)", 10, { min: 0.001, max: 1e6 }),
      numField("c2", "Target Concentration C₂ (same unit)", 0.5, { min: 0.0001, max: 1e6 }),
      numField("v2", "Target Final Volume V₂ (mL)", 250, { min: 0.1, max: 1e7 }),
    ],
    compute(v) {
      const c1 = Math.max(0.001, n(v.c1, 10));
      const c2 = Math.min(c1, Math.max(0.0001, n(v.c2, 0.5)));
      const v2 = Math.max(0.1, n(v.v2, 250));
      const v1 = (c2 * v2) / c1;
      return {
        primary: { label: "Stock Volume Needed (V₁)", value: `${fmtNum(v1, 2)} mL` },
        metrics: [{ label: "Diluent / Water to Add", value: `${fmtNum(v2 - v1, 2)} mL` }],
      };
    },
  }),
  calcDef({
    slug: "sensible-heat-q-mc-dt-calc",
    hub: "education",
    title: "Specific Heat Capacity (Q = m·c·ΔT) Thermal Energy Calc",
    description: "Calculate heat energy required to raise a substance's temperature from mass, specific heat c, and ΔT.",
    keywords: ["specific heat calculator", "q=mcdt", "calorimetry"],
    fields: [
      numField("massKg", "Mass (kg)", 5, { min: 0.001, max: 1e7 }),
      numField("cp", "Specific Heat c (kJ/(kg·°C), Water=4.184)", 4.184, { min: 0.05, max: 20, step: 0.01 }),
      numField("dt", "Temperature Change ΔT (°C or K)", 60, { min: -1000, max: 5000 }),
    ],
    compute(v) {
      const qKj = Math.max(0.001, n(v.massKg, 5)) * Math.max(0.05, n(v.cp, 4.184)) * n(v.dt, 60);
      return {
        primary: { label: "Heat Energy (Q)", value: `${fmtNum(qKj, 2)} kJ` },
        metrics: [{ label: "Kilowatt-Hours (kWh)", value: `${fmtNum(qKj / 3600, 4)} kWh` }],
      };
    },
  }),
  calcDef({
    slug: "linear-thermal-expansion-calc",
    hub: "education",
    title: "Linear Thermal Expansion (ΔL = α·L₀·ΔT) Calculator",
    description: "Calculate thermal expansion or contraction of steel, aluminum, copper, or pipework over a temperature swing.",
    keywords: ["thermal expansion calculator", "pipe expansion", "materials engineering"],
    fields: [
      numField("lenM", "Initial Length L₀ (m)", 30, { min: 0.01, max: 100000 }),
      numField("alphaPpm", "Expansion Coeff α (×10⁻⁶ /°C, Steel=12, Al=23)", 12, { min: 0.1, max: 200 }),
      numField("dt", "Temperature Change ΔT (°C)", 45, { min: -200, max: 1500 }),
    ],
    compute(v) {
      const dlMm = Math.max(0.01, n(v.lenM, 30)) * (Math.max(0.1, n(v.alphaPpm, 12)) * 1e-6) * n(v.dt, 45) * 1000;
      return {
        primary: { label: "Length Change (ΔL)", value: `${fmtNum(dlMm, 2)} mm` },
        metrics: [{ label: "Inches", value: `${fmtNum(dlMm / 25.4, 3)} in` }],
      };
    },
  }),
  calcDef({
    slug: "magnus-dew-point-humidity-calc",
    hub: "education",
    title: "Dew Point Temperature Calculator (Magnus Formula)",
    description: "Calculate atmospheric dew point temperature (°C & °F) from ambient temperature and relative humidity %.",
    keywords: ["dew point calculator", "relative humidity", "meteorology hvac"],
    fields: [
      numField("tempC", "Air Temperature (°C)", 28, { min: -40, max: 60 }),
      numField("rhPct", "Relative Humidity (%)", 65, { min: 1, max: 100 }),
    ],
    compute(v) {
      const T = n(v.tempC, 28);
      const rh = Math.min(100, Math.max(1, n(v.rhPct, 65)));
      const a = 17.625, b = 243.04;
      const alpha = Math.log(rh / 100) + (a * T) / (b + T);
      const dpC = (b * alpha) / (a - alpha);
      return {
        primary: { label: "Dew Point (°C)", value: `${fmtNum(dpC, 1)} °C` },
        metrics: [{ label: "Dew Point (°F)", value: `${fmtNum((dpC * 9) / 5 + 32, 1)} °F` }],
      };
    },
  }),
  calcDef({
    slug: "gear-ratio-torque-rpm-calc",
    hub: "education",
    title: "Gear Ratio, Output Speed (RPM) & Output Torque Calculator",
    description: "Calculate gear reduction ratio, driven RPM, and mechanical torque multiplication from teeth counts and efficiency.",
    keywords: ["gear ratio calculator", "torque speed", "mechanical robotics"],
    fields: [
      numField("zDriver", "Driver Gear Teeth (N₁)", 16, { min: 4, max: 500 }),
      numField("zDriven", "Driven Gear Teeth (N₂)", 48, { min: 4, max: 500 }),
      numField("rpmIn", "Input Speed (RPM)", 1500, { min: 1, max: 100000 }),
      numField("torqueIn", "Input Torque (N·m)", 10, { min: 0.01, max: 1e6 }),
      numField("effPct", "Gearbox Efficiency (%)", 95, { min: 20, max: 100 }),
    ],
    compute(v) {
      const z1 = Math.max(4, n(v.zDriver, 16));
      const z2 = Math.max(4, n(v.zDriven, 48));
      const ratio = z2 / z1;
      const rpmOut = Math.max(1, n(v.rpmIn, 1500)) / ratio;
      const tOut = Math.max(0.01, n(v.torqueIn, 10)) * ratio * (Math.max(20, n(v.effPct, 95)) / 100);
      return {
        primary: { label: "Gear Ratio (N₂ : N₁)", value: `${fmtNum(ratio, 2)} : 1` },
        metrics: [
          { label: "Output Speed", value: `${fmtNum(rpmOut, 1)} RPM` },
          { label: "Output Torque", value: `${fmtNum(tOut, 2)} N·m` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hydraulic-cylinder-force-speed-calc",
    hub: "education",
    title: "Hydraulic Cylinder Push/Pull Force & Flow Speed Calc",
    description: "Calculate hydraulic cylinder extension/retraction force (kN / tons) from bore, rod diameter, and system pressure.",
    keywords: ["hydraulic cylinder force calculator", "bore pressure", "fluid power"],
    fields: [
      numField("boreMm", "Cylinder Bore Diameter (mm)", 100, { min: 10, max: 1000 }),
      numField("rodMm", "Piston Rod Diameter (mm)", 50, { min: 0, max: 800 }),
      numField("bar", "Operating Pressure (Bar)", 160, { min: 1, max: 700 }),
    ],
    compute(v) {
      const rB = Math.max(10, n(v.boreMm, 100)) / 2000;
      const rR = Math.min(rB * 0.9, Math.max(0, n(v.rodMm, 50)) / 2000);
      const pPa = Math.max(1, n(v.bar, 160)) * 1e5;
      const fPushKn = (pPa * Math.PI * rB * rB) / 1000;
      const fPullKn = (pPa * Math.PI * (rB * rB - rR * rR)) / 1000;
      return {
        primary: { label: "Extension (Push) Force", value: `${fmtNum(fPushKn, 2)} kN` },
        metrics: [
          { label: "Retraction (Pull) Force", value: `${fmtNum(fPullKn, 2)} kN` },
          { label: "Push Tonnage (Metric)", value: `${fmtNum(fPushKn / 9.80665, 2)} t` },
        ],
      };
    },
  }),
  calcDef({
    slug: "centrifugal-pump-shaft-power-calc",
    hub: "education",
    title: "Centrifugal Pump Hydraulic & Shaft Power (kW) Calc",
    description: "Estimate hydraulic water power and motor shaft kW needed from flow rate (m³/h), total head (m), and pump efficiency.",
    keywords: ["pump power calculator", "hydraulic kw", "centrifugal pump"],
    fields: [
      numField("flowM3h", "Flow Rate Q (m³/hr)", 50, { min: 0.1, max: 100000 }),
      numField("headM", "Total Dynamic Head H (m)", 35, { min: 0.5, max: 2000 }),
      numField("effPct", "Pump Efficiency (%)", 72, { min: 10, max: 95 }),
    ],
    compute(v) {
      const qM3s = Math.max(0.1, n(v.flowM3h, 50)) / 3600;
      const h = Math.max(0.5, n(v.headM, 35));
      const pHyd = (1000 * 9.80665 * qM3s * h) / 1000;
      const pShaft = pHyd / (Math.max(10, n(v.effPct, 72)) / 100);
      return {
        primary: { label: "Required Shaft Power", value: `${fmtNum(pShaft, 2)} kW` },
        metrics: [
          { label: "Hydraulic Power", value: `${fmtNum(pHyd, 2)} kW` },
          { label: "Motor Horsepower", value: `${fmtNum(pShaft / 0.7457, 2)} HP` },
        ],
      };
    },
  }),
  calcDef({
    slug: "steel-rebar-weight-d2-162-calc",
    hub: "education",
    title: "Steel Rebar Weight Calculator (d²/162 Civil Formula)",
    description: "Calculate steel reinforcement bar unit weight (kg/m) and total tonnage from bar diameter (mm) and total length.",
    keywords: ["rebar weight calculator", "d2/162 formula", "civil engineering steel"],
    fields: [
      numField("diamMm", "Bar Diameter d (mm)", 16, { min: 6, max: 50 }),
      numField("totalLenM", "Total Bar Length (meters)", 1200, { min: 1, max: 1e7 }),
    ],
    compute(v) {
      const d = Math.max(6, n(v.diamMm, 16));
      const kgPerM = (d * d) / 162.2;
      const totalKg = kgPerM * Math.max(1, n(v.totalLenM, 1200));
      return {
        primary: { label: "Total Steel Weight", value: `${fmtNum(totalKg, 1)} kg` },
        metrics: [
          { label: "Unit Weight", value: `${fmtNum(kgPerM, 3)} kg/m` },
          { label: "Metric Tonnes", value: `${fmtNum(totalKg / 1000, 3)} MT` },
        ],
      };
    },
  }),
  calcDef({
    slug: "acoustic-inverse-square-db-drop-calc",
    hub: "education",
    title: "Sound Level Drop Over Distance (Inverse Square Law dB)",
    description: "Calculate outdoor free-field sound pressure level (dB) at distance d₂ from a reference measurement at d₁.",
    keywords: ["sound attenuation distance", "inverse square law db", "noise engineering"],
    fields: [
      numField("db1", "Measured Level L₁ (dB)", 95, { min: 10, max: 180 }),
      numField("d1", "Reference Distance d₁ (m)", 1, { min: 0.1, max: 1000 }),
      numField("d2", "Target Distance d₂ (m)", 16, { min: 0.1, max: 10000 }),
    ],
    compute(v) {
      const l1 = n(v.db1, 95);
      const d1 = Math.max(0.1, n(v.d1, 1));
      const d2 = Math.max(0.1, n(v.d2, 16));
      const drop = 20 * Math.log10(d2 / d1);
      return {
        primary: { label: "Sound Level at d₂", value: `${fmtNum(l1 - drop, 1)} dB` },
        metrics: [{ label: "Attenuation (ΔL)", value: `${fmtNum(-drop, 1)} dB` }],
      };
    },
  }),
  calcDef({
    slug: "sabine-rt60-room-acoustics-calc",
    hub: "education",
    title: "Sabine RT60 Room Reverberation Time Calculator",
    description: "Estimate studio or auditorium reverberation time RT60 = 0.161·V / (S·α) from volume, surface area, and absorption.",
    keywords: ["rt60 calculator", "sabine formula", "studio acoustics"],
    fields: [
      numField("volM3", "Room Volume V (m³)", 120, { min: 5, max: 1e6 }),
      numField("areaM2", "Total Surface Area S (m²)", 150, { min: 10, max: 1e6 }),
      numField("alpha", "Avg Absorption Coefficient α (0.05–0.8)", 0.25, { min: 0.02, max: 0.95, step: 0.02 }),
    ],
    compute(v) {
      const vM3 = Math.max(5, n(v.volM3, 120));
      const s = Math.max(10, n(v.areaM2, 150));
      const a = Math.min(0.95, Math.max(0.02, n(v.alpha, 0.25)));
      const rt60 = (0.161 * vM3) / (s * a);
      return {
        primary: { label: "Reverberation Time (RT60)", value: `${fmtNum(rt60, 2)} sec` },
        metrics: [{ label: "Equivalent Absorption Area", value: `${fmtNum(s * a, 1)} m² sabins` }],
      };
    },
  }),
];
