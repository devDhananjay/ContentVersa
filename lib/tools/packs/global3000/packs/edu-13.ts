import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "vector-2d-cosine-similarity-calc",
    hub: "education",
    title: "3D Vector Cosine Similarity & Euclidean Distance Calc",
    description: "Compute cosine similarity (-1 to +1), Euclidean L2 distance, and Manhattan L1 distance between two 3D vectors.",
    keywords: ["cosine similarity calculator", "euclidean manhattan distance", "ml embeddings"],
    fields: [
      numField("a1", "A₁", 1, { min: -1e5, max: 1e5 }),
      numField("a2", "A₂", 2, { min: -1e5, max: 1e5 }),
      numField("a3", "A₃", 3, { min: -1e5, max: 1e5 }),
      numField("b1", "B₁", 2, { min: -1e5, max: 1e5 }),
      numField("b2", "B₂", 3, { min: -1e5, max: 1e5 }),
      numField("b3", "B₃", 4, { min: -1e5, max: 1e5 }),
    ],
    compute(v) {
      const a1 = n(v.a1, 1), a2 = n(v.a2, 2), a3 = n(v.a3, 3);
      const b1 = n(v.b1, 2), b2 = n(v.b2, 3), b3 = n(v.b3, 4);
      const dot = a1 * b1 + a2 * b2 + a3 * b3;
      const ma = Math.hypot(a1, a2, a3), mb = Math.hypot(b1, b2, b3);
      const cosSim = ma * mb > 0 ? dot / (ma * mb) : 0;
      const l2 = Math.hypot(a1 - b1, a2 - b2, a3 - b3);
      const l1 = Math.abs(a1 - b1) + Math.abs(a2 - b2) + Math.abs(a3 - b3);
      return {
        primary: { label: "Cosine Similarity", value: fmtNum(cosSim, 5) },
        metrics: [
          { label: "Euclidean Distance (L2)", value: fmtNum(l2, 4) },
          { label: "Manhattan Distance (L1)", value: fmtNum(l1, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ml-f1-precision-recall-mcc-calc",
    hub: "education",
    title: "ML Confusion Matrix: F1 Score, Precision, Recall & MCC",
    description: "Calculate Precision, Recall, Specificity, F1 Score, and Matthews Correlation Coefficient (MCC) from TP/FP/FN/TN.",
    keywords: ["f1 score calculator", "confusion matrix mcc", "machine learning metrics"],
    fields: [
      numField("tp", "True Positives (TP)", 85, { min: 0, max: 1e9 }),
      numField("fp", "False Positives (FP)", 15, { min: 0, max: 1e9 }),
      numField("fn", "False Negatives (FN)", 10, { min: 0, max: 1e9 }),
      numField("tn", "True Negatives (TN)", 190, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const tp = Math.max(0, n(v.tp, 85)), fp = Math.max(0, n(v.fp, 15)), fn = Math.max(0, n(v.fn, 10)), tn = Math.max(0, n(v.tn, 190));
      const prec = tp + fp > 0 ? tp / (tp + fp) : 0;
      const rec = tp + fn > 0 ? tp / (tp + fn) : 0;
      const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
      const denom = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
      const mcc = denom > 0 ? (tp * tn - fp * fn) / denom : 0;
      return {
        primary: { label: "F1 Score", value: fmtPct(f1 * 100, 2) },
        metrics: [
          { label: "Precision / Recall", value: `${fmtPct(prec * 100, 1)} / ${fmtPct(rec * 100, 1)}` },
          { label: "Matthews Corr (MCC)", value: fmtNum(mcc, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "jaccard-dice-set-similarity-calc",
    hub: "education",
    title: "Jaccard Index & Dice-Sørensen Set Similarity Calc",
    description: "Compute Jaccard similarity |A∩B|/|A∪B| and Sørensen-Dice coefficient from set sizes and intersection count.",
    keywords: ["jaccard similarity calculator", "dice coefficient", "set overlap"],
    fields: [
      numField("sizeA", "Size of Set A |A|", 50, { min: 1, max: 1e9 }),
      numField("sizeB", "Size of Set B |B|", 60, { min: 1, max: 1e9 }),
      numField("inter", "Intersection Size |A ∩ B|", 25, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const a = Math.max(1, n(v.sizeA, 50)), b = Math.max(1, n(v.sizeB, 60));
      const ab = Math.min(a, b, Math.max(0, n(v.inter, 25)));
      const jac = ab / (a + b - ab);
      const dice = (2 * ab) / (a + b);
      return {
        primary: { label: "Jaccard Index", value: fmtNum(jac, 4) },
        metrics: [{ label: "Sørensen-Dice Coefficient", value: fmtNum(dice, 4) }],
      };
    },
  }),
  calcDef({
    slug: "platonic-tetrahedron-octahedron-calc",
    hub: "education",
    title: "Regular Tetrahedron Volume & Surface Area Calculator",
    description: "Compute exact volume, surface area, and face height of a regular 4-face tetrahedron from edge length a.",
    keywords: ["tetrahedron volume calculator", "platonic solid", "3d geometry"],
    fields: [numField("edge", "Edge Length (a)", 10, { min: 0.01, max: 1e6 })],
    compute(v) {
      const a = Math.max(0.01, n(v.edge, 10));
      const vol = Math.pow(a, 3) / (6 * Math.SQRT2);
      const sa = Math.sqrt(3) * a * a;
      return {
        primary: { label: "Tetrahedron Volume", value: fmtNum(vol, 4) },
        metrics: [{ label: "Total Surface Area", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "regular-octahedron-geometry-calc",
    hub: "education",
    title: "Regular Octahedron Volume & Surface Area Calculator",
    description: "Compute exact volume and surface area of a regular 8-face octahedron from edge length a.",
    keywords: ["octahedron volume calculator", "8 sided solid", "geometry"],
    fields: [numField("edge", "Edge Length (a)", 8, { min: 0.01, max: 1e6 })],
    compute(v) {
      const a = Math.max(0.01, n(v.edge, 8));
      const vol = (Math.SQRT2 / 3) * Math.pow(a, 3);
      const sa = 2 * Math.sqrt(3) * a * a;
      return {
        primary: { label: "Octahedron Volume", value: fmtNum(vol, 4) },
        metrics: [{ label: "Total Surface Area", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "coulombs-law-electrostatic-force-calc",
    hub: "education",
    title: "Coulomb's Law Electrostatic Force (F = k·q₁q₂/r²) Calc",
    description: "Compute electrostatic attraction or repulsion force in Newtons between two microcoulomb point charges.",
    keywords: ["coulombs law calculator", "electrostatic force", "physics charges"],
    fields: [
      numField("q1Uc", "Charge q₁ (μC)", 5, { min: -1e6, max: 1e6 }),
      numField("q2Uc", "Charge q₂ (μC)", -3, { min: -1e6, max: 1e6 }),
      numField("distM", "Separation Distance r (m)", 0.25, { min: 0.001, max: 1e6, step: 0.01 }),
    ],
    compute(v) {
      const q1 = n(v.q1Uc, 5) * 1e-6, q2 = n(v.q2Uc, -3) * 1e-6;
      const r = Math.max(0.001, n(v.distM, 0.25));
      const f = (8.9875517923e9 * q1 * q2) / (r * r);
      return {
        primary: { label: "Electrostatic Force", value: `${fmtNum(Math.abs(f), 4)} N` },
        metrics: [{ label: "Interaction", value: f < 0 ? "Attractive (Opposite Signs)" : f > 0 ? "Repulsive (Same Sign)" : "Zero" }],
      };
    },
  }),
  calcDef({
    slug: "parallel-plate-capacitor-energy-calc",
    hub: "education",
    title: "Parallel-Plate Capacitor Capacitance & Stored Energy Calc",
    description: "Calculate capacitance (pF/nF) and stored electrostatic energy (½CV²) from plate area, gap, and dielectric κ.",
    keywords: ["parallel plate capacitor calculator", "capacitance dielectric", "electronics"],
    fields: [
      numField("areaCm2", "Plate Area A (cm²)", 50, { min: 0.01, max: 1e7 }),
      numField("gapMm", "Plate Separation d (mm)", 1.0, { min: 0.001, max: 1000, step: 0.1 }),
      numField("kappa", "Relative Permittivity κ (Air=1, FR4=4.4)", 4.4, { min: 1, max: 10000 }),
      numField("volts", "Applied Voltage (V)", 12, { min: 0, max: 100000 }),
    ],
    compute(v) {
      const areaM2 = Math.max(0.01, n(v.areaCm2, 50)) * 1e-4;
      const dM = Math.max(0.001, n(v.gapMm, 1)) * 1e-3;
      const k = Math.max(1, n(v.kappa, 4.4));
      const cF = (k * 8.854187817e-12 * areaM2) / dM;
      const volts = Math.max(0, n(v.volts, 12));
      const energyUj = 0.5 * cF * volts * volts * 1e6;
      return {
        primary: { label: "Capacitance (C)", value: `${fmtNum(cF * 1e12, 2)} pF` },
        metrics: [{ label: "Stored Energy (½CV²)", value: `${fmtNum(energyUj, 5)} μJ` }],
      };
    },
  }),
  calcDef({
    slug: "led-series-resistor-sizing-calc",
    hub: "education",
    title: "LED Current-Limiting Series Resistor & Wattage Calc",
    description: "Calculate exact series resistor value (Ω) and power rating (mW) for an LED from supply voltage and forward current.",
    keywords: ["led resistor calculator", "series resistor ohms", "arduino led"],
    fields: [
      numField("vs", "Supply Voltage V_s (V)", 5, { min: 1.5, max: 100 }),
      numField("vf", "LED Forward Voltage V_f (Red≈2.0, Blue/White≈3.2)", 2.0, { min: 1, max: 20, step: 0.1 }),
      numField("ifMa", "Desired LED Current I_f (mA)", 15, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const vs = Math.max(1.5, n(v.vs, 5));
      const vf = Math.min(vs - 0.1, Math.max(1, n(v.vf, 2.0)));
      const iA = Math.max(1, n(v.ifMa, 15)) / 1000;
      const r = (vs - vf) / iA;
      const pMw = (vs - vf) * iA * 1000;
      return {
        primary: { label: "Minimum Resistor Value", value: `${fmtNum(r, 1)} Ω` },
        metrics: [{ label: "Resistor Power Dissipation", value: `${fmtNum(pMw, 1)} mW` }],
      };
    },
  }),
  calcDef({
    slug: "solenoid-magnetic-field-b-calc",
    hub: "education",
    title: "Long Solenoid Interior Magnetic Field (B = μ₀nI) Calc",
    description: "Compute magnetic flux density B (mT and Gauss) inside an air-core solenoid from turns, length, and current.",
    keywords: ["solenoid magnetic field calculator", "electromagnet tesla", "physics"],
    fields: [
      numField("turns", "Total Coil Turns (N)", 500, { min: 1, max: 1e6 }),
      numField("lenCm", "Solenoid Length (cm)", 20, { min: 0.5, max: 1000 }),
      numField("amps", "Coil Current (A)", 2.5, { min: 0.01, max: 1000, step: 0.1 }),
    ],
    compute(v) {
      const nTurns = Math.max(1, n(v.turns, 500)) / (Math.max(0.5, n(v.lenCm, 20)) / 100);
      const bTesla = 4 * Math.PI * 1e-7 * nTurns * Math.max(0.01, n(v.amps, 2.5));
      return {
        primary: { label: "Magnetic Field (B)", value: `${fmtNum(bTesla * 1000, 3)} mT` },
        metrics: [{ label: "Gauss (G)", value: `${fmtNum(bTesla * 10000, 2)} G` }],
      };
    },
  }),
  calcDef({
    slug: "heatsink-junction-temperature-calc",
    hub: "education",
    title: "Semiconductor Heatsink Junction Temperature (T_J) Calc",
    description: "Check MOSFET / CPU / Regulator thermal safety by computing T_J = T_A + P · (R_θJC + R_θCS + R_θSA).",
    keywords: ["heatsink thermal resistance calculator", "junction temperature", "mosfet cooling"],
    fields: [
      numField("powerW", "Dissipated Power (W)", 15, { min: 0.1, max: 2000 }),
      numField("tAmb", "Ambient Temp T_A (°C)", 35, { min: -20, max: 85 }),
      numField("rJc", "R_θJC Junction-to-Case (°C/W)", 1.5, { min: 0.1, max: 50, step: 0.1 }),
      numField("rSa", "R_θSA Heatsink-to-Ambient (°C/W)", 3.5, { min: 0.1, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.max(0.1, n(v.powerW, 15));
      const ta = n(v.tAmb, 35);
      const rTot = Math.max(0.1, n(v.rJc, 1.5)) + 0.5 + Math.max(0.1, n(v.rSa, 3.5)); // +0.5 TIM
      const tj = ta + p * rTot;
      return {
        primary: { label: "Estimated Junction Temp (T_J)", value: `${fmtNum(tj, 1)} °C` },
        metrics: [{ label: "Thermal Safety (vs 125°C)", value: tj <= 125 ? "Safe Margin" : "Overheating Risk (> 125°C)" }],
      };
    },
  }),
  calcDef({
    slug: "copper-dc-wire-voltage-drop-calc",
    hub: "education",
    title: "DC Copper Wire Voltage Drop & Power Loss Calculator",
    description: "Calculate 2-wire round-trip DC voltage drop (V and %) from current, one-way cable length, and wire cross-section mm².",
    keywords: ["dc voltage drop calculator", "copper wire gauge", "solar cable loss"],
    fields: [
      numField("volts", "System DC Voltage (V)", 24, { min: 3, max: 1000 }),
      numField("amps", "Load Current (A)", 20, { min: 0.1, max: 1000 }),
      numField("lenM", "One-Way Cable Length (m)", 15, { min: 0.5, max: 5000 }),
      numField("areaMm2", "Copper Cross-Section (mm², 12AWG≈3.31)", 4, { min: 0.25, max: 500, step: 0.5 }),
    ],
    compute(v) {
      const vs = Math.max(3, n(v.volts, 24));
      const amps = Math.max(0.1, n(v.amps, 20));
      const len = Math.max(0.5, n(v.lenM, 15));
      const area = Math.max(0.25, n(v.areaMm2, 4));
      const rTot = (0.0172 * (2 * len)) / area;
      const vDrop = amps * rTot;
      return {
        primary: { label: "Voltage Drop (Round-Trip)", value: `${fmtNum(vDrop, 2)} V (${fmtPct((vDrop / vs) * 100, 2)})` },
        metrics: [{ label: "Cable Power Loss", value: `${fmtNum(vDrop * amps, 1)} W` }],
      };
    },
  }),
  calcDef({
    slug: "bohr-hydrogen-rydberg-spectral-calc",
    hub: "education",
    title: "Hydrogen Spectral Line (Rydberg Formula) Wavelength Calc",
    description: "Calculate emitted photon wavelength (nm) for hydrogen electron transitions between shells n_initial and n_final.",
    keywords: ["rydberg formula calculator", "hydrogen spectrum", "balmer lyman"],
    fields: [
      numField("nHigh", "Upper Shell (n_i ≥ 2)", 3, { min: 2, max: 20 }),
      numField("nLow", "Lower Shell (n_f < n_i)", 2, { min: 1, max: 19 }),
    ],
    compute(v) {
      const nh = Math.max(2, Math.round(n(v.nHigh, 3)));
      const nl = Math.min(nh - 1, Math.max(1, Math.round(n(v.nLow, 2))));
      const invLam = 1.09737316e7 * (1 / (nl * nl) - 1 / (nh * nh));
      const lamNm = (1 / invLam) * 1e9;
      return {
        primary: { label: "Emitted Wavelength (λ)", value: `${fmtNum(lamNm, 2)} nm` },
        metrics: [{ label: "Spectral Series", value: nl === 1 ? "Lyman (UV)" : nl === 2 ? "Balmer (Visible)" : "Paschen+ (IR)" }],
      };
    },
  }),
];
