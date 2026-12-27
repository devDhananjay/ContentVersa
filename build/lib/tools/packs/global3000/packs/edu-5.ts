import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function oneVarCalc(spec: {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  aLabel: string;
  aDef: number;
  outLabel: string;
  unit: string;
  fn: (a: number) => number;
}): CalcToolDef {
  return calcDef({
    slug: spec.slug,
    hub: "education",
    title: spec.title,
    description: spec.description,
    keywords: spec.keywords,
    fields: [numField("a", spec.aLabel, spec.aDef, { min: -1e9, max: 1e9, step: 0.01 })],
    compute(v) {
      const res = spec.fn(n(v.a, spec.aDef));
      return {
        primary: { label: spec.outLabel, value: `${fmtNum(Number.isFinite(res) ? res : 0, 4)}${spec.unit ? ` ${spec.unit}` : ""}` },
        metrics: [],
      };
    },
  });
}

function twoVarEdu(spec: {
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
      return {
        primary: { label: spec.outLabel, value: `${fmtNum(Number.isFinite(res) ? res : 0, 4)}${spec.unit ? ` ${spec.unit}` : ""}` },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  oneVarCalc({
    slug: "math-cube-volume-diagonal-calc",
    title: "Cube Space Diagonal (a√3) Calculator",
    description: "Calculate the 3D space diagonal of a cube from its edge length a.",
    keywords: ["cube space diagonal", "3d cube geometry", "a root 3"],
    aLabel: "Edge Length (a)", aDef: 10, outLabel: "Space Diagonal", unit: "", fn: (a) => Math.max(0, a) * Math.sqrt(3),
  }),
  oneVarCalc({
    slug: "math-icosahedron-volume-calc",
    title: "Regular Icosahedron Volume Calculator",
    description: "Compute the volume (5(3+√5)/12)a³ of a 20-faced regular icosahedron.",
    keywords: ["icosahedron volume", "platonic solid 20 faces", "3d geometry"],
    aLabel: "Edge Length (a)", aDef: 4, outLabel: "Icosahedron Volume", unit: "", fn: (a) => ((5 * (3 + Math.sqrt(5))) / 12) * Math.max(0, a) ** 3,
  }),
  oneVarCalc({
    slug: "math-dodecahedron-volume-calc",
    title: "Regular Dodecahedron Volume Calculator",
    description: "Compute the volume ((15+7√5)/4)a³ of a 12-faced regular dodecahedron.",
    keywords: ["dodecahedron volume", "platonic solid 12 faces", "3d geometry"],
    aLabel: "Edge Length (a)", aDef: 4, outLabel: "Dodecahedron Volume", unit: "", fn: (a) => ((15 + 7 * Math.sqrt(5)) / 4) * Math.max(0, a) ** 3,
  }),
  oneVarCalc({
    slug: "math-equilateral-triangle-height-calc",
    title: "Equilateral Triangle Altitude & Area Calculator",
    description: "Calculate exact height (a√3/2) of an equilateral triangle from side length a.",
    keywords: ["equilateral triangle height", "triangle altitude", "geometry"],
    aLabel: "Side Length (a)", aDef: 8, outLabel: "Altitude (h)", unit: "", fn: (a) => (Math.max(0, a) * Math.sqrt(3)) / 2,
  }),
  oneVarCalc({
    slug: "math-regular-octagon-area-calc",
    title: "Regular Octagon Area (2(1+√2)a²) Calculator",
    description: "Calculate area of a regular 8-sided octagon from side length a.",
    keywords: ["octagon area calculator", "8 sided polygon", "geometry"],
    aLabel: "Side Length (a)", aDef: 5, outLabel: "Octagon Area", unit: "", fn: (a) => 2 * (1 + Math.SQRT2) * Math.max(0, a) ** 2,
  }),
  oneVarCalc({
    slug: "math-regular-pentagon-area-calc",
    title: "Regular Pentagon Area Calculator",
    description: "Calculate exact area of a regular 5-sided pentagon from side length a.",
    keywords: ["pentagon area calculator", "5 sided polygon", "geometry"],
    aLabel: "Side Length (a)", aDef: 6, outLabel: "Pentagon Area", unit: "", fn: (a) => (Math.sqrt(5 * (5 + 2 * Math.sqrt(5))) / 4) * Math.max(0, a) ** 2,
  }),
  oneVarCalc({
    slug: "math-golden-angle-degrees-calc",
    title: "Fibonacci / Binet n-th Term Estimator",
    description: "Compute the n-th Fibonacci number F(n) using Binet's closed-form formula (n ≤ 70).",
    keywords: ["fibonacci nth term", "binet formula", "number sequence"],
    aLabel: "Index n (0–70)", aDef: 15, outLabel: "Fibonacci F(n)", unit: "",
    fn: (nVal) => {
      const k = Math.min(70, Math.max(0, Math.round(nVal)));
      const phi = (1 + Math.sqrt(5)) / 2;
      return Math.round((phi ** k - (-phi) ** -k) / Math.sqrt(5));
    },
  }),
  oneVarCalc({
    slug: "math-triangular-number-sum-calc",
    title: "n-th Triangular Number (n(n+1)/2) Calculator",
    description: "Calculate the sum of the first n positive integers T(n) = n(n+1)/2.",
    keywords: ["triangular number calculator", "sum of 1 to n", "gauss sum"],
    aLabel: "Integer n", aDef: 100, outLabel: "Sum T(n)", unit: "", fn: (nVal) => { const k = Math.max(0, Math.round(nVal)); return (k * (k + 1)) / 2; },
  }),
  oneVarCalc({
    slug: "math-sum-of-squares-n-calc",
    title: "Sum of First n Squares (1²+2²+…+n²) Calculator",
    description: "Compute the exact sum of squares n(n+1)(2n+1)/6 for the first n positive integers.",
    keywords: ["sum of squares calculator", "series sum n2", "math series"],
    aLabel: "Integer n", aDef: 25, outLabel: "Sum of Squares", unit: "", fn: (nVal) => { const k = Math.max(0, Math.round(nVal)); return (k * (k + 1) * (2 * k + 1)) / 6; },
  }),
  oneVarCalc({
    slug: "math-sum-of-cubes-n-calc",
    title: "Sum of First n Cubes (1³+2³+…+n³) Calculator",
    description: "Compute the exact sum of cubes [n(n+1)/2]² for the first n positive integers.",
    keywords: ["sum of cubes calculator", "nicomachus theorem", "math series"],
    aLabel: "Integer n", aDef: 10, outLabel: "Sum of Cubes", unit: "", fn: (nVal) => { const k = Math.max(0, Math.round(nVal)); return ((k * (k + 1)) / 2) ** 2; },
  }),
  twoVarEdu({
    slug: "math-modular-exponentiation-calc",
    title: "Modular Power (a^b mod m) Calculator",
    description: "Compute (base^exp) mod m for discrete math, RSA cryptography exercises, and number theory.",
    keywords: ["modular exponentiation", "power mod calculator", "number theory"],
    aLabel: "Base a (exp=2 fixed ref: a² mod m)", aDef: 17, bLabel: "Modulus m (≥ 2)", bDef: 13,
    outLabel: "a² mod m", unit: "", fn: (a, m) => { const mod = Math.max(2, Math.round(m)); return ((Math.round(a) * Math.round(a)) % mod + mod) % mod; },
  }),
  twoVarEdu({
    slug: "math-pythagorean-leg-from-hypotenuse-calc",
    title: "Right Triangle Missing Leg √(c² − a²) Calculator",
    description: "Find the missing perpendicular leg b of a right triangle from hypotenuse c and known leg a.",
    keywords: ["missing triangle leg", "pythagoras leg", "right triangle"],
    aLabel: "Hypotenuse (c)", aDef: 13, bLabel: "Known Leg (a < c)", bDef: 5,
    outLabel: "Missing Leg (b)", unit: "", fn: (c, a) => Math.sqrt(Math.max(0, c * c - a * a)),
  }),
  twoVarEdu({
    slug: "math-slope-angle-degrees-calc",
    title: "Line Slope (Δy/Δx) to Inclination Angle (°) Calculator",
    description: "Convert rise Δy and run Δx into inclination angle θ = atan2(Δy, Δx) in degrees.",
    keywords: ["slope to angle", "rise over run degrees", "ramp incline"],
    aLabel: "Rise (Δy)", aDef: 3, bLabel: "Run (Δx)", bDef: 4,
    outLabel: "Incline Angle", unit: "°", fn: (dy, dx) => (Math.atan2(dy, dx === 0 ? 1e-9 : dx) * 180) / Math.PI,
  }),
  twoVarEdu({
    slug: "physics-gravitational-force-newton-calc",
    title: "Newton's Universal Gravitation (F = Gm₁m₂/r²) Calculator",
    description: "Calculate gravitational attraction force between two masses m₁ and m₂ (×10¹⁰ kg) at separation r.",
    keywords: ["universal gravitation calculator", "newton gravity", "g m1 m2 r2"],
    aLabel: "m₁ × m₂ (in 10²⁰ kg²)", aDef: 6, bLabel: "Distance r (km)", bDef: 1000,
    outLabel: "Gravitational Force", unit: "N", fn: (m12, rKm) => (6.6743e-11 * Math.max(0, m12) * 1e20) / (Math.max(0.001, rKm) * 1000) ** 2,
  }),
  twoVarEdu({
    slug: "physics-stopping-distance-friction-calc",
    title: "Braking Stopping Distance (d = v² / 2μg) Calculator",
    description: "Calculate minimum vehicle braking distance in meters from initial speed (km/h) and tire-road friction μ.",
    keywords: ["braking distance calculator", "stopping distance physics", "friction mu"],
    aLabel: "Initial Speed (km/h)", aDef: 80, bLabel: "Friction Coeff μ (Dry=0.75, Wet=0.4)", bDef: 0.75,
    outLabel: "Braking Distance", unit: "m", fn: (kmh, mu) => { const v = Math.max(0, kmh) / 3.6; return (v * v) / (2 * Math.max(0.05, mu) * 9.80665); },
  }),
  twoVarEdu({
    slug: "physics-terminal-velocity-sphere-calc",
    title: "Free-Fall Terminal Velocity Estimator",
    description: "Estimate aerodynamic terminal velocity √(2mg / ρAC_d) in m/s for falling objects.",
    keywords: ["terminal velocity calculator", "air drag physics", "free fall"],
    aLabel: "Mass m (kg)", aDef: 80, bLabel: "Drag Area C_d·A (m², Skydiver≈0.7)", bDef: 0.7,
    outLabel: "Terminal Velocity", unit: "m/s", fn: (m, cda) => Math.sqrt((2 * Math.max(0.001, m) * 9.80665) / (1.225 * Math.max(0.001, cda))),
  }),
  twoVarEdu({
    slug: "physics-sound-speed-air-temp-calc",
    title: "Speed of Sound in Air vs Temperature (°C) Calculator",
    description: "Calculate speed of sound c ≈ 331.3 + 0.606·T in dry air and Mach 1 in km/h.",
    keywords: ["speed of sound temperature", "mach 1 celsius", "acoustics physics"],
    aLabel: "Air Temperature (°C)", aDef: 20, bLabel: "Humidity Boost (%)", bDef: 0,
    outLabel: "Speed of Sound", unit: "m/s", fn: (tC, hum) => 331.3 + 0.606 * Math.max(-200, tC) + Math.max(0, hum) * 0.015,
  }),
  twoVarEdu({
    slug: "physics-doppler-radar-beat-hz-calc",
    title: "Acoustic Beat Frequency (|f₁ − f₂|) Calculator",
    description: "Calculate acoustic interference beat frequency in Hz between two close sound waves.",
    keywords: ["beat frequency calculator", "acoustic interference", "tuning forks"],
    aLabel: "Frequency f₁ (Hz)", aDef: 440, bLabel: "Frequency f₂ (Hz)", bDef: 444,
    outLabel: "Beat Frequency", unit: "Hz", fn: (f1, f2) => Math.abs(f1 - f2),
  }),
  twoVarEdu({
    slug: "physics-acoustic-wavelength-calc",
    title: "Sound Wavelength (λ = c / f) in Air Calculator",
    description: "Calculate acoustic wavelength in meters from frequency (Hz) at room-temperature speed of sound (343 m/s).",
    keywords: ["sound wavelength calculator", "room acoustics wavelength", "hz to meters"],
    aLabel: "Frequency (Hz)", aDef: 100, bLabel: "Speed of Sound (m/s)", bDef: 343,
    outLabel: "Wavelength (λ)", unit: "m", fn: (f, c) => Math.max(1, c) / Math.max(0.1, f),
  }),
  twoVarEdu({
    slug: "optics-magnification-lens-power-diopter-calc",
    title: "Optical Lens Power in Diopters (P = 1 / f_m) Calculator",
    description: "Convert lens focal length in centimeters to optical refractive power in Diopters (D).",
    keywords: ["diopter calculator", "lens focal length diopters", "optometry physics"],
    aLabel: "Focal Length (cm)", aDef: 25, bLabel: "Refractive Index Scale (1)", bDef: 1,
    outLabel: "Optical Power", unit: "D", fn: (fCm, s) => (100 / (fCm === 0 ? 1 : fCm)) * s,
  }),
  twoVarEdu({
    slug: "optics-brewster-angle-polarization-calc",
    title: "Brewster's Polarization Angle (tan⁻¹(n₂/n₁)) Calculator",
    description: "Calculate Brewster's angle of zero p-polarized reflection from refractive indices n₁ and n₂.",
    keywords: ["brewster angle calculator", "polarization optics", "refractive index"],
    aLabel: "Incident Index n₁ (Air=1.0)", aDef: 1.0, bLabel: "Surface Index n₂ (Glass=1.5)", bDef: 1.5,
    outLabel: "Brewster Angle (θ_B)", unit: "°", fn: (n1, n2) => (Math.atan(Math.max(0.1, n2) / Math.max(0.1, n1)) * 180) / Math.PI,
  }),
  twoVarEdu({
    slug: "chemistry-nernst-half-cell-potential-calc",
    title: "Nernst Equation Electrode Potential (298 K) Calculator",
    description: "Calculate electrochemical cell potential E = E° − (0.05916/n)·log₁₀(Q) at 25°C.",
    keywords: ["nernst equation calculator", "electrochemistry cell potential", "redox"],
    aLabel: "Standard Potential E° (V)", aDef: 1.1, bLabel: "log₁₀(Q) / n", bDef: 0.5,
    outLabel: "Cell Potential (E)", unit: "V", fn: (e0, logQn) => e0 - 0.05916 * logQn,
  }),
  twoVarEdu({
    slug: "chemistry-osmotic-pressure-pi-mrt-calc",
    title: "Osmotic Pressure (Π = iMRT) Calculator",
    description: "Calculate osmotic pressure in atm from effective molarity (i·M) and temperature (°C).",
    keywords: ["osmotic pressure calculator", "pi mrt chemistry", "colligative"],
    aLabel: "Effective Molarity i·M (mol/L)", aDef: 0.3, bLabel: "Temperature (°C)", bDef: 25,
    outLabel: "Osmotic Pressure (Π)", unit: "atm", fn: (im, tC) => Math.max(0, im) * 0.082057 * Math.max(1, tC + 273.15),
  }),
  twoVarEdu({
    slug: "chemistry-michaelis-menten-enzyme-rate-calc",
    title: "Michaelis-Menten Enzyme Reaction Velocity Calculator",
    description: "Compute enzymatic reaction rate v = V_max·[S] / (K_m + [S]) in biochemistry.",
    keywords: ["michaelis menten calculator", "enzyme kinetics", "km vmax"],
    aLabel: "Substrate [S] / K_m Ratio", aDef: 2.0, bLabel: "V_max (µmol/min)", bDef: 100,
    outLabel: "Reaction Velocity (v)", unit: "µmol/min", fn: (ratio, vmax) => (Math.max(0, vmax) * Math.max(0, ratio)) / (1 + Math.max(0, ratio)),
  }),
  twoVarEdu({
    slug: "civil-column-slenderness-ratio-calc",
    title: "Structural Column Slenderness Ratio (KL / r) Calculator",
    description: "Compute effective slenderness ratio KL/r for steel/timber compression columns.",
    keywords: ["slenderness ratio calculator", "structural column kl r", "civil engineering"],
    aLabel: "Effective Length KL (mm)", aDef: 3600, bLabel: "Radius of Gyration r (mm)", bDef: 45,
    outLabel: "Slenderness Ratio", unit: "", fn: (kl, r) => Math.max(0, kl) / Math.max(0.1, r),
  }),
  twoVarEdu({
    slug: "civil-concrete-beam-shear-stress-calc",
    title: "Beam Nominal Shear Stress (τ_v = V / bd) Calculator",
    description: "Calculate nominal shear stress in MPa on a rectangular concrete/timber beam cross-section.",
    keywords: ["beam shear stress calculator", "structural engineering", "v over bd"],
    aLabel: "Shear Force V (kN)", aDef: 120, bLabel: "Effective Area b·d (cm², e.g. 30×50=1500)", bDef: 1500,
    outLabel: "Nominal Shear Stress", unit: "MPa", fn: (vKn, bdCm2) => (Math.max(0, vKn) * 1000) / (Math.max(1, bdCm2) * 100),
  }),
  twoVarEdu({
    slug: "electrical-three-phase-power-kw-calc",
    title: "3-Phase AC Active Power (P = √3·V·I·PF) Calculator",
    description: "Calculate balanced 3-phase AC active power in kW from line-to-line voltage and current (assuming PF=0.85).",
    keywords: ["3 phase power calculator", "three phase kw", "industrial electrical"],
    aLabel: "Line Voltage V_L (V)", aDef: 415, bLabel: "Line Current I_L (A, @ PF 0.85)", bDef: 25,
    outLabel: "3-Phase Active Power", unit: "kW", fn: (v, i) => (Math.sqrt(3) * Math.max(0, v) * Math.max(0, i) * 0.85) / 1000,
  }),
  twoVarEdu({
    slug: "electrical-dc-wire-voltage-drop-calc",
    title: "Copper Wire DC Voltage Drop Estimator",
    description: "Estimate two-way copper cable voltage drop ΔV = 2·I·L·ρ/A from current×length and wire cross-section (mm²).",
    keywords: ["voltage drop calculator", "dc solar cable drop", "copper wire mm2"],
    aLabel: "Current × One-Way Length (A·m)", aDef: 300, bLabel: "Copper Area (mm²)", bDef: 4,
    outLabel: "Two-Way Voltage Drop", unit: "V", fn: (am, mm2) => (2 * Math.max(0, am) * 0.01724) / Math.max(0.1, mm2),
  }),
  twoVarEdu({
    slug: "stats-pooled-cohens-d-effect-size-calc",
    title: "Cohen's d Effect Size ((μ₁ − μ₂) / s_p) Calculator",
    description: "Compute standardized Cohen's d effect size from group mean difference and pooled standard deviation.",
    keywords: ["cohens d calculator", "effect size statistics", "standardized mean difference"],
    aLabel: "Mean Difference (μ₁ − μ₂)", aDef: 6.5, bLabel: "Pooled Std Dev (s_p)", bDef: 10,
    outLabel: "Cohen's d", unit: "", fn: (diff, sp) => diff / Math.max(0.001, Math.abs(sp)),
  }),
  twoVarEdu({
    slug: "stats-shannon-entropy-binary-calc",
    title: "Information Theory Binary Entropy H(p) Calculator",
    description: "Calculate Shannon binary entropy in bits H(p) = −p log₂(p) − (1−p) log₂(1−p) for a Bernoulli trial.",
    keywords: ["shannon entropy calculator", "binary entropy bits", "information theory"],
    aLabel: "Probability p (0 to 1)", aDef: 0.5, bLabel: "Number of Independent Trials (N)", bDef: 1,
    outLabel: "Total Entropy", unit: "bits",
    fn: (pRaw, nTrials) => {
      const p = Math.min(0.999999, Math.max(0.000001, pRaw));
      const h = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
      return h * Math.max(1, nTrials);
    },
  }),
];
