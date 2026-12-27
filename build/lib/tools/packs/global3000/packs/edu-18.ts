import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "binary-search-max-steps-calc",
    hub: "education",
    title: "Binary Search Max Comparisons (⌈log₂ N⌉) Calculator",
    description: "Calculate worst-case binary search comparisons vs linear search for a sorted array of N elements.",
    keywords: ["binary search complexity", "log2 n steps", "algorithms cs"],
    fields: [numField("nItems", "Sorted Array Size (N)", 1000000, { min: 1, max: 1e12 })],
    compute(v) {
      const N = Math.max(1, Math.round(n(v.nItems, 1000000)));
      const steps = Math.ceil(Math.log2(N + 1));
      return {
        primary: { label: "Worst-Case Binary Search Steps", value: `${steps} comparisons` },
        metrics: [{ label: "Speedup vs Avg Linear Search", value: `${fmtNum(N / 2 / Math.max(1, steps), 0)}× faster` }],
      };
    },
  }),
  calcDef({
    slug: "nyquist-sampling-max-bitrate-calc",
    hub: "education",
    title: "Nyquist Noiseless Channel Max Bitrate (2B log₂ M) Calc",
    description: "Calculate Nyquist theoretical maximum data rate (Mbps) from bandwidth B (MHz) and M discrete signal levels.",
    keywords: ["nyquist bitrate calculator", "2b log2 m", "telecommunications"],
    fields: [
      numField("bwMhz", "Channel Bandwidth B (MHz)", 20, { min: 0.001, max: 100000 }),
      numField("levelsM", "Signal Levels M (e.g. QAM-64 = 64)", 64, { min: 2, max: 4096 }),
    ],
    compute(v) {
      const bw = Math.max(0.001, n(v.bwMhz, 20));
      const m = Math.max(2, n(v.levelsM, 64));
      const mbps = 2 * bw * Math.log2(m);
      return {
        primary: { label: "Nyquist Max Bitrate", value: `${fmtNum(mbps, 2)} Mbps` },
        metrics: [{ label: "Bits per Symbol (log₂ M)", value: fmtNum(Math.log2(m), 2) }],
      };
    },
  }),
  calcDef({
    slug: "regular-dodecahedron-volume-area-calc",
    hub: "education",
    title: "Regular Dodecahedron Volume & Surface Area Calculator",
    description: "Compute exact volume and surface area of a 12-faced Platonic dodecahedron from edge length a.",
    keywords: ["dodecahedron volume calculator", "12 sided solid", "platonic solid"],
    fields: [numField("a", "Edge Length (a)", 5, { min: 0.01, max: 1e5 })],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 5));
      const vol = ((15 + 7 * Math.sqrt(5)) / 4) * Math.pow(a, 3);
      const sa = 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * a * a;
      return {
        primary: { label: "Dodecahedron Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Surface Area (12 Pentagons)", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "regular-icosahedron-volume-area-calc",
    hub: "education",
    title: "Regular Icosahedron Volume & Surface Area Calculator",
    description: "Compute exact volume and surface area of a 20-faced Platonic icosahedron (d20 die) from edge length a.",
    keywords: ["icosahedron volume calculator", "20 sided solid", "d20 geometry"],
    fields: [numField("a", "Edge Length (a)", 5, { min: 0.01, max: 1e5 })],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 5));
      const vol = (5 / 12) * (3 + Math.sqrt(5)) * Math.pow(a, 3);
      const sa = 5 * Math.sqrt(3) * a * a;
      return {
        primary: { label: "Icosahedron Volume", value: fmtNum(vol, 3) },
        metrics: [{ label: "Surface Area (20 Triangles)", value: fmtNum(sa, 3) }],
      };
    },
  }),
  calcDef({
    slug: "venturi-meter-throat-velocity-calc",
    hub: "education",
    title: "Venturi Flow Meter Throat Velocity & Flow Rate Calc",
    description: "Calculate incompressible fluid flow rate Q through a Venturi constriction from pipe/throat diameters and ΔP.",
    keywords: ["venturi meter calculator", "differential pressure flow", "fluid mechanics"],
    fields: [
      numField("d1Mm", "Inlet Pipe Diameter D₁ (mm)", 100, { min: 5, max: 5000 }),
      numField("d2Mm", "Throat Diameter D₂ (mm)", 50, { min: 2, max: 4000 }),
      numField("dpKpa", "Pressure Drop ΔP (kPa)", 15, { min: 0.01, max: 5000 }),
      numField("rho", "Fluid Density ρ (kg/m³, Water=1000)", 1000, { min: 0.5, max: 20000 }),
    ],
    compute(v) {
      const d1 = Math.max(5, n(v.d1Mm, 100)) / 1000;
      const d2 = Math.min(d1 * 0.95, Math.max(2, n(v.d2Mm, 50)) / 1000);
      const a1 = Math.PI * (d1 / 2) ** 2, a2 = Math.PI * (d2 / 2) ** 2;
      const dp = Math.max(0.01, n(v.dpKpa, 15)) * 1000;
      const rho = Math.max(0.5, n(v.rho, 1000));
      const v2 = Math.sqrt((2 * dp) / (rho * (1 - (a2 / a1) ** 2)));
      const qLps = a2 * v2 * 1000;
      return {
        primary: { label: "Venturi Flow Rate", value: `${fmtNum(qLps, 2)} L/s` },
        metrics: [{ label: "Throat Velocity (v₂)", value: `${fmtNum(v2, 2)} m/s` }],
      };
    },
  }),
  calcDef({
    slug: "inelastic-1d-collision-energy-loss-calc",
    hub: "education",
    title: "Perfectly Inelastic 1D Collision Final Speed & Energy Loss",
    description: "Calculate common final velocity v_f and kinetic energy lost as heat when two colliding masses stick together.",
    keywords: ["inelastic collision calculator", "momentum conservation", "physics"],
    fields: [
      numField("m1", "Mass 1 (kg)", 4, { min: 0.01, max: 1e8 }),
      numField("v1", "Velocity 1 (m/s)", 6, { min: -1e5, max: 1e5 }),
      numField("m2", "Mass 2 (kg)", 2, { min: 0.01, max: 1e8 }),
      numField("v2", "Velocity 2 (m/s)", -3, { min: -1e5, max: 1e5 }),
    ],
    compute(v) {
      const m1 = Math.max(0.01, n(v.m1, 4)), v1 = n(v.v1, 6);
      const m2 = Math.max(0.01, n(v.m2, 2)), v2 = n(v.v2, -3);
      const vf = (m1 * v1 + m2 * v2) / (m1 + m2);
      const keBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
      const keAfter = 0.5 * (m1 + m2) * vf * vf;
      const loss = Math.max(0, keBefore - keAfter);
      return {
        primary: { label: "Final Combined Velocity (v_f)", value: `${fmtNum(vf, 3)} m/s` },
        metrics: [
          { label: "Kinetic Energy Lost", value: `${fmtNum(loss, 2)} J` },
          { label: "% Energy Dissipated", value: fmtPct(keBefore > 0 ? (loss / keBefore) * 100 : 0, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "lensmakers-equation-focal-length-calc",
    hub: "education",
    title: "Lensmaker's Equation Focal Length & Optical Power Calc",
    description: "Calculate thin lens focal length (cm) and Diopters from refractive index n and radii of curvature R₁, R₂.",
    keywords: ["lensmakers equation calculator", "optical diopter", "lens curvature"],
    fields: [
      numField("n", "Lens Refractive Index (n, Glass≈1.52)", 1.52, { min: 1.05, max: 3.5, step: 0.01 }),
      numField("r1Cm", "Front Radius R₁ (cm, + convex)", 20, { min: -1000, max: 1000 }),
      numField("r2Cm", "Back Radius R₂ (cm, - convex biconvex)", -20, { min: -1000, max: 1000 }),
    ],
    compute(v) {
      const idx = Math.max(1.05, n(v.n, 1.52));
      const r1 = n(v.r1Cm, 20) === 0 ? 20 : n(v.r1Cm, 20);
      const r2 = n(v.r2Cm, -20) === 0 ? -20 : n(v.r2Cm, -20);
      const invF = (idx - 1) * (1 / r1 - 1 / r2);
      if (Math.abs(invF) < 1e-9) return { primary: { label: "Focal Length", value: "∞ (Afocal)" }, metrics: [] };
      const fCm = 1 / invF;
      return {
        primary: { label: "Focal Length (f)", value: `${fmtNum(fCm, 2)} cm` },
        metrics: [{ label: "Optical Power (Diopters)", value: `${fmtNum(100 / fCm, 2)} D` }],
      };
    },
  }),
  calcDef({
    slug: "nuclear-mass-defect-binding-energy-calc",
    hub: "education",
    title: "Nuclear Mass Defect & Binding Energy (MeV) Calculator",
    description: "Convert atomic mass defect Δm (amu / u) into nuclear binding energy in MeV (1 u = 931.494 MeV/c²).",
    keywords: ["mass defect calculator", "nuclear binding energy mev", "e=mc2"],
    fields: [numField("deltaU", "Mass Defect Δm (Atomic Mass Units u)", 0.030377, { min: 1e-7, max: 10, step: 0.001 })],
    compute(v) {
      const du = Math.max(1e-7, n(v.deltaU, 0.030377));
      const mev = du * 931.494102;
      return {
        primary: { label: "Binding Energy", value: `${fmtNum(mev, 3)} MeV` },
        metrics: [{ label: "Energy in Picojoules", value: `${fmtNum(mev * 0.16021766, 4)} pJ` }],
      };
    },
  }),
  calcDef({
    slug: "soil-void-ratio-porosity-density-calc",
    hub: "education",
    title: "Geotechnical Soil Void Ratio, Porosity & Dry Density Calc",
    description: "Compute soil void ratio (e), porosity (n %), and dry unit weight from specific gravity G_s and void/solid volumes.",
    keywords: ["soil void ratio calculator", "geotechnical porosity", "civil engineering"],
    fields: [
      numField("gs", "Soil Specific Gravity G_s (Quartz≈2.65)", 2.65, { min: 1.5, max: 4.0, step: 0.05 }),
      numField("e", "Void Ratio (e = V_v / V_s)", 0.65, { min: 0.1, max: 3.0, step: 0.05 }),
    ],
    compute(v) {
      const gs = Math.max(1.5, n(v.gs, 2.65));
      const e = Math.max(0.1, n(v.e, 0.65));
      const porosityPct = (e / (1 + e)) * 100;
      const dryDensity = (gs * 1000) / (1 + e);
      return {
        primary: { label: "Soil Porosity (n)", value: fmtPct(porosityPct, 2) },
        metrics: [{ label: "Dry Density (ρ_d)", value: `${fmtNum(dryDensity, 0)} kg/m³` }],
      };
    },
  }),
  calcDef({
    slug: "boyles-law-p1v1-p2v2-calc",
    hub: "education",
    title: "Boyle's Law Isothermal Gas Pressure (P₁V₁ = P₂V₂) Calc",
    description: "Calculate final gas pressure P₂ when gas is compressed or expanded isothermally from V₁ to V₂.",
    keywords: ["boyles law calculator", "p1v1=p2v2", "isothermal gas"],
    fields: [
      numField("p1", "Initial Pressure P₁ (kPa or atm)", 101.325, { min: 0.01, max: 1e7 }),
      numField("v1", "Initial Volume V₁ (L)", 12, { min: 0.01, max: 1e7 }),
      numField("v2", "Final Volume V₂ (L)", 4, { min: 0.01, max: 1e7 }),
    ],
    compute(v) {
      const p2 = (Math.max(0.01, n(v.p1, 101.325)) * Math.max(0.01, n(v.v1, 12))) / Math.max(0.01, n(v.v2, 4));
      return {
        primary: { label: "Final Pressure (P₂)", value: fmtNum(p2, 3) },
        metrics: [{ label: "Compression Ratio (V₁/V₂)", value: `${fmtNum(Math.max(0.01, n(v.v1, 12)) / Math.max(0.01, n(v.v2, 4)), 2)}×` }],
      };
    },
  }),
];
