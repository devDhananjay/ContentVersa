import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, fmtNum, interDef, n, numField, s, selField } from "./helpers";

export const global500Batch9MathPrivacyCalc: CalcToolDef[] = [
  // Math & Science (13 calc)
  calcDef({
    slug: "ohms-law-power-circuit-calc",
    hub: "education",
    title: "Ohm's Law (V, I, R, P) Electrical Circuit Calculator",
    description: "Calculate Voltage, Current, Resistance, and Power (Watts) from any two known electrical parameters.",
    keywords: ["ohms law calculator", "voltage current resistance watts"],
    fields: [
      numField("volts", "Voltage (V)", 12, { min: 0.01, step: 1 }),
      numField("ohms", "Resistance (Ω)", 240, { min: 0.01, step: 10 }),
    ],
    compute(v) {
      const I = n(v.volts) / Math.max(1e-6, n(v.ohms));
      const P = n(v.volts) * I;
      return {
        metrics: [
          { label: "Current (I)", value: I >= 1 ? `${fmtNum(I, 3)} A` : `${fmtNum(I * 1000, 2)} mA`, highlight: true },
          { label: "Power Dissipated (P)", value: `${fmtNum(P, 3)} W` },
        ],
      };
    },
  }),
  calcDef({
    slug: "resistor-color-code-decoder",
    hub: "education",
    title: "4-Band & 5-Band Resistor Color Code Calculator",
    description: "Decode resistor color bands into Ohms, kOhms, MOhms, and tolerance percentage.",
    keywords: ["resistor color code calculator", "4 band resistor decoder"],
    fields: [
      selField("b1", "Band 1 (1st Digit)", "1", [
        { label: "Brown (1)", value: "1" }, { label: "Red (2)", value: "2" }, { label: "Orange (3)", value: "3" },
        { label: "Yellow (4)", value: "4" }, { label: "Green (5)", value: "5" }, { label: "Blue (6)", value: "6" },
        { label: "Violet (7)", value: "7" }, { label: "Grey (8)", value: "8" }, { label: "White (9)", value: "9" },
      ]),
      selField("b2", "Band 2 (2nd Digit)", "0", [
        { label: "Black (0)", value: "0" }, { label: "Brown (1)", value: "1" }, { label: "Red (2)", value: "2" },
        { label: "Orange (3)", value: "3" }, { label: "Yellow (4)", value: "4" }, { label: "Green (5)", value: "5" },
        { label: "Blue (6)", value: "6" }, { label: "Violet (7)", value: "7" }, { label: "Grey (8)", value: "8" }, { label: "White (9)", value: "9" },
      ]),
      selField("mult", "Band 3 (Multiplier)", "100", [
        { label: "Black (×1 Ω)", value: "1" }, { label: "Brown (×10 Ω)", value: "10" }, { label: "Red (×100 Ω)", value: "100" },
        { label: "Orange (×1 kΩ)", value: "1000" }, { label: "Yellow (×10 kΩ)", value: "10000" }, { label: "Green (×100 kΩ)", value: "100000" }, { label: "Blue (×1 MΩ)", value: "1000000" },
      ]),
    ],
    compute(v) {
      const ohms = (Number(v.b1) * 10 + Number(v.b2)) * Number(v.mult);
      const fmt = ohms >= 1e6 ? `${fmtNum(ohms / 1e6, 2)} MΩ` : ohms >= 1e3 ? `${fmtNum(ohms / 1e3, 2)} kΩ` : `${ohms} Ω`;
      return {
        metrics: [
          { label: "Resistor Value", value: `${fmt} ±5%`, highlight: true },
          { label: "Exact Ohms", value: `${fmtNum(ohms, 0)} Ω` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ideal-gas-law-pv-nrt",
    hub: "education",
    title: "Ideal Gas Law (PV = nRT) Chemistry Calculator",
    description: "Solve for Pressure, Volume, Moles, or Temperature using the Ideal Gas Law in atm, liters, and Kelvin.",
    keywords: ["ideal gas law calculator", "pv nrt solver"],
    fields: [
      numField("nMoles", "Moles of Gas (n)", 1, { min: 0.001, step: 0.5 }),
      numField("tempK", "Temperature (Kelvin, °C + 273.15)", 298.15, { min: 1, step: 5 }),
      numField("volL", "Volume (Liters)", 22.4, { min: 0.01, step: 1 }),
    ],
    compute(v) {
      const R = 0.082057;
      const pAtm = (n(v.nMoles) * R * n(v.tempK)) / Math.max(1e-6, n(v.volL));
      return {
        metrics: [
          { label: "Pressure (atm)", value: `${fmtNum(pAtm, 4)} atm`, highlight: true },
          { label: "Pressure (kPa)", value: `${fmtNum(pAtm * 101.325, 2)} kPa` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ph-poh-hydronium-calculator",
    hub: "education",
    title: "pH, pOH, [H+] & [OH-] Acid-Base Calculator",
    description: "Convert between pH, pOH, hydrogen ion concentration [H+], and hydroxide concentration [OH-] at 25°C.",
    keywords: ["ph poh calculator", "hydronium concentration ph"],
    fields: [numField("ph", "Solution pH (0–14)", 4.5, { min: 0, max: 14, step: 0.25 })],
    compute(v) {
      const ph = Math.min(14, Math.max(0, n(v.ph, 7)));
      const poh = 14 - ph;
      const hConc = Math.pow(10, -ph);
      return {
        metrics: [
          { label: "pOH (at 25°C)", value: fmtNum(poh, 2), highlight: true },
          { label: "[H+] Molarity", value: hConc.toExponential(2) + " M" },
          { label: "Nature", value: ph < 7 ? "Acidic" : ph > 7 ? "Basic / Alkaline" : "Neutral" },
        ],
      };
    },
  }),
  calcDef({
    slug: "half-life-radioactive-decay",
    hub: "education",
    title: "Exponential & Radioactive Half-Life Decay Calculator",
    description: "Calculate remaining quantity after elapsed time given initial amount and half-life.",
    keywords: ["half life decay calculator", "exponential decay formula"],
    fields: [
      numField("initial", "Initial Quantity (N0)", 100, { min: 0.001 }),
      numField("halfLife", "Half-Life (t½, same time unit)", 5.27, { min: 0.001, step: 0.5 }),
      numField("elapsed", "Elapsed Time (t)", 15, { min: 0, step: 1 }),
    ],
    compute(v) {
      const rem = n(v.initial) * Math.pow(0.5, n(v.elapsed) / Math.max(1e-9, n(v.halfLife)));
      return {
        metrics: [
          { label: "Remaining Quantity N(t)", value: fmtNum(rem, 4), highlight: true },
          { label: "Half-Lives Elapsed", value: fmtNum(n(v.elapsed) / Math.max(1e-9, n(v.halfLife)), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "projectile-motion-range-height",
    hub: "education",
    title: "Projectile Motion Range, Max Height & Flight Time",
    description: "Calculate horizontal range, peak altitude, and time of flight from launch velocity, angle, and gravity.",
    keywords: ["projectile motion calculator", "trajectory range height"],
    fields: [
      numField("v0", "Launch Speed (m/s)", 30, { min: 0.1 }),
      numField("angleDeg", "Launch Angle (Degrees, 0–90)", 45, { min: 0, max: 90 }),
      numField("g", "Gravity (m/s², Earth = 9.81)", 9.81, { min: 0.5, step: 0.1 }),
    ],
    compute(v) {
      const rad = (n(v.angleDeg) * Math.PI) / 180;
      const g = Math.max(0.1, n(v.g, 9.81));
      const v0 = n(v.v0);
      const tFlight = (2 * v0 * Math.sin(rad)) / g;
      const maxH = (v0 * Math.sin(rad)) ** 2 / (2 * g);
      const range = (v0 ** 2 * Math.sin(2 * rad)) / g;
      return {
        metrics: [
          { label: "Horizontal Range", value: `${fmtNum(range, 2)} m`, highlight: true },
          { label: "Maximum Height", value: `${fmtNum(maxH, 2)} m` },
          { label: "Time of Flight", value: `${fmtNum(tFlight, 2)} s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "kinetic-potential-energy-calc",
    hub: "education",
    title: "Kinetic Energy, Potential Energy & Momentum Calculator",
    description: "Compute mechanical kinetic energy (1/2 mv²), gravitational potential energy (mgh), and linear momentum.",
    keywords: ["kinetic potential energy calculator", "momentum physics"],
    fields: [
      numField("massKg", "Mass (kg)", 10, { min: 0.001 }),
      numField("velMs", "Velocity (m/s)", 12, { min: 0 }),
      numField("heightM", "Height Above Reference (m)", 5, { min: 0 }),
    ],
    compute(v) {
      const ke = 0.5 * n(v.massKg) * n(v.velMs) ** 2;
      const pe = n(v.massKg) * 9.80665 * n(v.heightM);
      const p = n(v.massKg) * n(v.velMs);
      return {
        metrics: [
          { label: "Kinetic Energy (KE)", value: `${fmtNum(ke, 2)} J`, highlight: true },
          { label: "Potential Energy (PE)", value: `${fmtNum(pe, 2)} J` },
          { label: "Momentum (p = mv)", value: `${fmtNum(p, 2)} kg·m/s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "prime-factorization-gcd-lcm",
    hub: "education",
    title: "GCD, LCM & Prime Factorization Calculator",
    description: "Find Greatest Common Divisor (HCF), Least Common Multiple (LCM), and prime factors of integers.",
    keywords: ["gcd lcm prime factor calculator", "hcf lcm solver"],
    fields: [
      numField("a", "Integer A", 48, { min: 1, max: 10000000 }),
      numField("b", "Integer B", 180, { min: 1, max: 10000000 }),
    ],
    compute(v) {
      const a = Math.max(1, Math.round(n(v.a, 48)));
      const b = Math.max(1, Math.round(n(v.b, 180)));
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      const g = gcd(a, b);
      const lcm = (a * b) / g;
      const factorize = (num: number) => {
        const f: number[] = [];
        let x = num;
        for (let d = 2; d * d <= x; d++) {
          while (x % d === 0) { f.push(d); x /= d; }
        }
        if (x > 1) f.push(x);
        return f.join(" × ") || "1";
      };
      return {
        metrics: [
          { label: "GCD / HCF", value: String(g), highlight: true },
          { label: "LCM", value: fmtNum(lcm, 0) },
          { label: `Factors of ${a}`, value: factorize(a) },
          { label: `Factors of ${b}`, value: factorize(b) },
        ],
      };
    },
  }),
  calcDef({
    slug: "logarithm-antilog-base-calc",
    hub: "education",
    title: "Logarithm (log10, ln, log2, Custom Base) & Antilog Calculator",
    description: "Compute common log, natural log, binary log, custom-base log, and antilog values.",
    keywords: ["custom base logarithm calculator", "antilog log2 ln"],
    fields: [
      numField("x", "Value (x > 0)", 1024, { min: 0.0001 }),
      numField("base", "Custom Base (b > 0, b ≠ 1)", 2, { min: 0.1, step: 1 }),
    ],
    compute(v) {
      const x = Math.max(1e-9, n(v.x, 1024));
      const b = n(v.base, 2) === 1 ? 2 : Math.max(0.01, n(v.base, 2));
      return {
        metrics: [
          { label: `log_${b}(${x})`, value: fmtNum(Math.log(x) / Math.log(b), 6), highlight: true },
          { label: "log₁₀(x)", value: fmtNum(Math.log10(x), 6) },
          { label: "ln(x)", value: fmtNum(Math.log(x), 6) },
          { label: "log₂(x)", value: fmtNum(Math.log2(x), 6) },
        ],
      };
    },
  }),
  calcDef({
    slug: "golden-ratio-fibonacci-checker",
    hub: "education",
    title: "Golden Ratio (Phi 1.618) & Fibonacci Sequence Generator",
    description: "Compute Phi (1.618) harmonic proportions for any base value and list Fibonacci numbers up to N terms.",
    keywords: ["golden ratio phi calculator", "fibonacci sequence generator"],
    fields: [
      numField("baseVal", "Base Dimension (for Phi Scale)", 100, { min: 1 }),
      numField("terms", "Fibonacci Terms to Generate", 10, { min: 2, max: 35 }),
    ],
    compute(v) {
      const phi = (1 + Math.sqrt(5)) / 2;
      const fib = [0, 1];
      const lim = Math.min(35, Math.max(2, Math.round(n(v.terms, 10))));
      while (fib.length < lim) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
      return {
        metrics: [
          { label: "Larger Phi Segment (×1.618)", value: fmtNum(n(v.baseVal) * phi, 2), highlight: true },
          { label: "Smaller Phi Segment (÷1.618)", value: fmtNum(n(v.baseVal) / phi, 2) },
          { label: `First ${lim} Fibonacci`, value: fib.join(", ") },
        ],
      };
    },
  }),
  calcDef({
    slug: "sphere-cone-cylinder-volume",
    hub: "education",
    title: "3D Geometry Volume & Surface Area (Cylinder, Cone, Sphere)",
    description: "Calculate exact volume, lateral area, and total surface area for cylinders, cones, and spheres.",
    keywords: ["cylinder cone sphere volume", "3d surface area calculator"],
    fields: [
      selField("shape", "3D Solid", "cylinder", [
        { label: "Cylinder", value: "cylinder" },
        { label: "Cone", value: "cone" },
        { label: "Sphere", value: "sphere" },
      ]),
      numField("r", "Radius (r)", 5, { min: 0.01 }),
      numField("h", "Height (h, ignored for Sphere)", 12, { min: 0.01 }),
    ],
    compute(v) {
      const r = n(v.r, 5);
      const h = n(v.h, 12);
      const sh = s(v.shape, "cylinder");
      const vol = sh === "sphere" ? (4 / 3) * Math.PI * r ** 3 : sh === "cone" ? (1 / 3) * Math.PI * r ** 2 * h : Math.PI * r ** 2 * h;
      const area = sh === "sphere" ? 4 * Math.PI * r ** 2 : sh === "cone" ? Math.PI * r * (r + Math.hypot(r, h)) : 2 * Math.PI * r * (r + h);
      return {
        metrics: [
          { label: "Volume", value: fmtNum(vol, 3), highlight: true },
          { label: "Total Surface Area", value: fmtNum(area, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "bayes-theorem-probability-calc",
    hub: "education",
    title: "Bayes' Theorem Conditional Probability Calculator",
    description: "Compute posterior probability P(A|B) from prior probability, sensitivity (true positive), and false positive rate.",
    keywords: ["bayes theorem calculator", "conditional probability test"],
    fields: [
      numField("priorPct", "Prior Prevalence P(A) (%)", 1, { min: 0.01, max: 99.9, step: 0.5 }),
      numField("sensPct", "Test Sensitivity P(B|A) (%)", 95, { min: 1, max: 100 }),
      numField("fprPct", "False Positive Rate P(B|¬A) (%)", 5, { min: 0.01, max: 100 }),
    ],
    compute(v) {
      const pA = n(v.priorPct) / 100;
      const pBA = n(v.sensPct) / 100;
      const pBnotA = n(v.fprPct) / 100;
      const pB = pBA * pA + pBnotA * (1 - pA);
      const post = (pBA * pA) / Math.max(1e-9, pB);
      return {
        metrics: [
          { label: "Posterior Probability P(A|B)", value: `${fmtNum(post * 100, 2)}%`, highlight: true },
          { label: "Total Positive Rate P(B)", value: `${fmtNum(pB * 100, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "snells-law-refraction-angle",
    hub: "education",
    title: "Snell's Law Optics Refraction & Critical Angle Calculator",
    description: "Calculate refracted angle (n1 sin θ1 = n2 sin θ2) and total internal reflection critical angle.",
    keywords: ["snells law calculator", "refraction critical angle"],
    fields: [
      numField("n1", "Medium 1 Index (n1, Air=1.0, Water=1.33)", 1.0, { min: 1, max: 3.5, step: 0.05 }),
      numField("n2", "Medium 2 Index (n2, Glass=1.5)", 1.5, { min: 1, max: 3.5, step: 0.05 }),
      numField("theta1", "Angle of Incidence (θ1, Degrees)", 35, { min: 0, max: 89 }),
    ],
    compute(v) {
      const sin2 = (n(v.n1) / Math.max(1, n(v.n2))) * Math.sin((n(v.theta1) * Math.PI) / 180);
      const refracted = Math.abs(sin2) <= 1 ? (Math.asin(sin2) * 180) / Math.PI : null;
      const crit = n(v.n1) > n(v.n2) ? (Math.asin(n(v.n2) / n(v.n1)) * 180) / Math.PI : null;
      return {
        metrics: [
          { label: "Refracted Angle (θ2)", value: refracted !== null ? `${fmtNum(refracted, 2)}°` : "Total Internal Reflection!", highlight: true },
          { label: "Critical Angle", value: crit !== null ? `${fmtNum(crit, 2)}°` : "N/A (n1 ≤ n2)" },
        ],
      };
    },
  }),
];

export const global500Batch9Interactive: InteractiveToolDef[] = [
  // Math Interactive (2)
  interDef({
    slug: "scientific-notation-sig-figs",
    hub: "education",
    title: "Scientific Notation & Significant Figures Counter",
    description: "Convert decimals to normalized scientific notation (a × 10^b) and count exact significant figures.",
    keywords: ["significant figures counter", "scientific notation converter"],
    inputLabel: "Number or Scientific Value",
    inputPlaceholder: "0.004520",
    defaultInput: "0.004520",
    process({ input }) {
      const raw = input.trim();
      const val = Number(raw);
      if (!raw || !Number.isFinite(val)) return { error: "Enter a valid decimal or scientific number." };
      const cleaned = raw.toLowerCase().split("e")[0].replace(/^[+-]/, "");
      const hasDot = cleaned.includes(".");
      const sigStr = hasDot ? cleaned.replace(/^0+\.?0*/, "").replace(".", "") : cleaned.replace(/^0+/, "").replace(/0+$/, "");
      return {
        metrics: [
          { label: "Scientific Notation", value: val.toExponential(4), highlight: true },
          { label: "Significant Figures", value: String(Math.max(1, sigStr.length)) },
        ],
        outputText: `Normalized: ${val.toExponential()}\nSignificant Digits: ${Math.max(1, sigStr.length)}`,
      };
    },
  }),
  interDef({
    slug: "molecular-weight-molar-mass",
    hub: "education",
    title: "Chemical Formula Molar Mass (g/mol) Calculator",
    description: "Calculate exact molecular weight (g/mol) and elemental mass percentage for any chemical formula like H2SO4 or C6H12O6.",
    keywords: ["molar mass calculator", "molecular weight formula"],
    inputLabel: "Chemical Formula (Case-Sensitive, e.g. H2O, NaCl, C6H12O6)",
    inputPlaceholder: "C6H12O6",
    defaultInput: "C6H12O6",
    process({ input }) {
      const MASS: Record<string, number> = { H: 1.008, He: 4.0026, Li: 6.94, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87, I: 126.9 };
      const tokens = Array.from(input.trim().matchAll(/([A-Z][a-z]?)(\d*)/g));
      if (!tokens.length) return { error: "Enter a valid formula like H2O or H2SO4." };
      let total = 0;
      const parts: string[] = [];
      for (const [, el, cntStr] of tokens) {
        const m = MASS[el];
        if (!m) return { error: `Unknown or unsupported element: ${el}` };
        const cnt = cntStr ? Number(cntStr) : 1;
        total += m * cnt;
        parts.push(`${el} × ${cnt} = ${fmtNum(m * cnt, 3)} g/mol`);
      }
      return {
        metrics: [{ label: "Molar Mass", value: `${fmtNum(total, 3)} g/mol`, highlight: true }],
        outputText: parts.join("\n"),
      };
    },
  }),

  // Privacy & Cybersecurity (10)
  interDef({
    slug: "password-entropy-crack-time",
    hub: "developer",
    title: "Password Entropy (Bits) & Brute-Force Crack Time Analyzer",
    description: "Measure password entropy in bits and brute-force resistance locally without ever sending your password over the network.",
    keywords: ["password entropy calculator", "password strength bits"],
    inputLabel: "Test Password / Passphrase (100% Local)",
    inputPlaceholder: "correct-horse-battery-staple",
    defaultInput: "Tr0ub4dor&3!2026",
    process({ input }) {
      let pool = 0;
      if (/[a-z]/.test(input)) pool += 26;
      if (/[A-Z]/.test(input)) pool += 26;
      if (/\d/.test(input)) pool += 10;
      if (/[^a-zA-Z0-9]/.test(input)) pool += 32;
      const bits = input.length * Math.log2(Math.max(1, pool));
      const tier = bits >= 80 ? "Very Strong" : bits >= 60 ? "Strong" : bits >= 40 ? "Moderate" : "Weak — Make Longer";
      return {
        metrics: [
          { label: "Shannon Pool Entropy", value: `${fmtNum(bits, 1)} bits`, highlight: true },
          { label: "Strength Rating", value: tier },
          { label: "Charset Pool Size", value: String(pool) },
        ],
        outputText: `Length: ${input.length} chars\nCharset Pool: ${pool}\nEntropy: ${fmtNum(bits, 1)} bits\nRating: ${tier}`,
      };
    },
  }),
  interDef({
    slug: "url-tracking-utm-stripper",
    hub: "developer",
    title: "Clean URL Privacy Sanitizer (Strip utm_, fbclid, gclid)",
    description: "Strip tracking parameters (utm_*, fbclid, gclid, igshid, mc_cid) from URLs before sharing.",
    keywords: ["strip tracking parameters url", "remove fbclid utm"],
    inputLabel: "Paste URL(s) to Sanitize (one per line)",
    inputPlaceholder: "https://example.com/article?utm_source=x&fbclid=12345&id=42",
    defaultInput: "https://example.com/post?id=42&utm_source=newsletter&utm_medium=email&fbclid=IwAR0xyz&gclid=Cj0KC",
    process({ input }) {
      const trackers = /^(utm_|fbclid$|gclid$|msclkid$|igshid$|mc_cid$|mc_eid$|ref_src$)/i;
      let stripped = 0;
      const cleanLines = input.split(/\r?\n/).filter(Boolean).map((line) => {
        try {
          const u = new URL(line.trim());
          for (const k of Array.from(u.searchParams.keys())) {
            if (trackers.test(k)) { u.searchParams.delete(k); stripped++; }
          }
          return u.toString();
        } catch {
          return line;
        }
      });
      return {
        metrics: [{ label: "Tracking Params Removed", value: String(stripped), highlight: true }],
        outputText: cleanLines.join("\n"),
      };
    },
  }),
  interDef({
    slug: "csp-content-security-policy-builder",
    hub: "developer",
    title: "Content-Security-Policy (CSP) Header Generator",
    description: "Build strict Content-Security-Policy headers (default-src, script-src, img-src, frame-ancestors) for Next.js/Nginx.",
    keywords: ["csp header generator", "content security policy builder"],
    inputLabel: "Trusted Script / CDN Domains (space-separated)",
    inputPlaceholder: "https://cdn.example.com",
    defaultInput: "https://www.googletagmanager.com",
    options: [{ id: "frameNone", label: "Block Framing (frame-ancestors 'none')", type: "checkbox", defaultValue: true }],
    process({ input, options }) {
      const extra = input.trim();
      const policy = [
        "default-src 'self'",
        `script-src 'self'${extra ? ` ${extra}` : ""}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "object-src 'none'",
        options.frameNone ? "frame-ancestors 'none'" : "frame-ancestors 'self'",
      ].join("; ");
      return { metrics: [{ label: "CSP Directives", value: "6 Rules", highlight: true }], outputText: `Content-Security-Policy: ${policy}` };
    },
  }),
  interDef({
    slug: "sri-subresource-integrity-hash",
    hub: "developer",
    title: "SRI (Subresource Integrity) SHA-384 / SHA-512 Hash Generator",
    description: "Compute integrity='sha384-...' attributes for CDN scripts and stylesheets using browser Web Crypto.",
    keywords: ["sri hash generator", "subresource integrity sha384"],
    inputLabel: "Paste Script or CSS Asset Content",
    inputPlaceholder: "console.log('hello');",
    defaultInput: "console.log('ContentVerse SRI check');",
    async process({ input }) {
      if (!globalThis.crypto?.subtle) return { error: "Web Crypto API unavailable." };
      const buf = await crypto.subtle.digest("SHA-384", new TextEncoder().encode(input));
      const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
      return {
        metrics: [{ label: "Algorithm", value: "SHA-384", highlight: true }],
        outputText: `integrity="sha384-${b64}" crossorigin="anonymous"`,
      };
    },
  }),
  interDef({
    slug: "cors-header-config-generator",
    hub: "developer",
    title: "CORS Headers Configurator (Express, Next.js, Nginx)",
    description: "Generate safe Access-Control-Allow-Origin, Methods, and Headers rules without wildcard credential pitfalls.",
    keywords: ["cors header generator", "nginx cors config"],
    inputLabel: "Allowed Origin URL",
    inputPlaceholder: "https://app.example.com",
    defaultInput: "https://contentverse.co.in",
    options: [{ id: "creds", label: "Allow Credentials (Cookies)", type: "checkbox", defaultValue: true }],
    process({ input, options }) {
      const origin = input.trim() || "https://example.com";
      const out = `Access-Control-Allow-Origin: ${origin}\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\nAccess-Control-Allow-Headers: Content-Type, Authorization${options.creds ? "\nAccess-Control-Allow-Credentials: true" : ""}`;
      return { metrics: [{ label: "Allowed Origin", value: origin, highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "passphrase-diceware-generator",
    hub: "developer",
    title: "Crypto-Random Diceware Passphrase Generator",
    description: "Generate memorable 4-to-8 word passphrases using window.crypto.getRandomValues() locally.",
    keywords: ["diceware passphrase generator", "memorable secure password"],
    inputLabel: "Separator Character",
    inputPlaceholder: "-",
    defaultInput: "-",
    options: [{ id: "words", label: "Word Count (4–8)", type: "number", defaultValue: 5, min: 4, max: 8 }],
    process({ input, options }) {
      const WORDS = ["amber", "anchor", "apple", "atlas", "badge", "bamboo", "beacon", "breeze", "cactus", "cedar", "cipher", "cloud", "cobalt", "comet", "coral", "cosmos", "delta", "desert", "dragon", "ember", "falcon", "forest", "galaxy", "glacier", "harbor", "horizon", "indigo", "island", "jasper", "jungle", "kinetic", "lantern", "lotus", "magnet", "marble", "meadow", "meteor", "monsoon", "nebula", "nectar", "oasis", "obsidian", "omega", "orbit", "orchid", "oxygen", "pebble", "phoenix", "planet", "prism", "quartz", "radar", "raven", "river", "rocket", "saffron", "saturn", "shadow", "silver", "solar", "spruce", "summit", "timber", "topaz", "tulip", "tundra", "umbra", "velvet", "vertex", "voyage", "walnut", "zenith"];
      const cnt = Math.min(8, Math.max(4, Math.round(n(options.words, 5))));
      const sep = input.trim() || "-";
      const arr = new Uint32Array(cnt);
      crypto.getRandomValues(arr);
      const picked = Array.from(arr, (x) => WORDS[x % WORDS.length]);
      return {
        metrics: [{ label: "Words", value: String(cnt), highlight: true }, { label: "Entropy (~6.1 bits/word)", value: `~${Math.round(cnt * 6.1)} bits` }],
        outputText: picked.join(sep),
      };
    },
  }),
  interDef({
    slug: "totp-backup-codes-generator",
    hub: "developer",
    title: "2FA Recovery / One-Time Backup Codes Generator",
    description: "Generate cryptographically random 2FA recovery codes locally in your browser for app testing or personal vaults.",
    keywords: ["2fa backup codes generator", "crypto random recovery codes"],
    inputLabel: "Prefix (Optional)",
    inputPlaceholder: "CV-",
    defaultInput: "",
    options: [{ id: "count", label: "Number of Codes", type: "number", defaultValue: 8, min: 4, max: 20 }],
    process({ input, options }) {
      const cnt = Math.min(20, Math.max(4, Math.round(n(options.count, 8))));
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const codes = Array.from({ length: cnt }, () => {
        const buf = new Uint8Array(8);
        crypto.getRandomValues(buf);
        const s8 = Array.from(buf, (b) => chars[b % chars.length]).join("");
        return `${input.trim()}${s8.slice(0, 4)}-${s8.slice(4)}`;
      });
      return { metrics: [{ label: "Codes Generated", value: String(cnt), highlight: true }], outputText: codes.join("\n") };
    },
  }),
  interDef({
    slug: "phishing-url-homograph-checker",
    hub: "developer",
    title: "URL Punycode / Homograph & Suspicious Subdomain Inspector",
    description: "Inspect pasted URLs for non-ASCII homograph characters, deceptive subdomains, @ redirects, or IP hosts.",
    keywords: ["phishing url inspector", "homograph punycode checker"],
    inputLabel: "Suspicious URL to Inspect",
    inputPlaceholder: "https://paypal.com.verify-login.example.com",
    defaultInput: "https://paypal.com.account-verify.example.com/login",
    process({ input }) {
      try {
        const u = new URL(input.trim());
        const flags: string[] = [];
        if (u.hostname.startsWith("xn--") || /[^\x00-\x7F]/.test(input)) flags.push("Contains Punycode / Non-ASCII homograph characters");
        if (u.username || input.includes("@")) flags.push("Contains '@' credential/redirect trick");
        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)) flags.push("Uses raw IPv4 address instead of domain");
        if (u.hostname.split(".").length > 3) flags.push(`Deep subdomain chain (${u.hostname.split(".").length} labels)`);
        return {
          metrics: [
            { label: "Actual Registrable Host", value: u.hostname, highlight: true },
            { label: "Risk Flags", value: String(flags.length) },
          ],
          outputText: flags.length ? `Warnings:\n- ${flags.join("\n- ")}` : "No obvious structural phishing red flags detected.",
        };
      } catch {
        return { error: "Enter a valid URL starting with http:// or https://" };
      }
    },
  }),
  interDef({
    slug: "spf-dmarc-dns-record-builder",
    hub: "developer",
    title: "Email SPF & DMARC DNS TXT Record Generator",
    description: "Generate valid v=spf1 and v=DMARC1 DNS TXT records to protect your domain from email spoofing.",
    keywords: ["dmarc spf record generator", "email spoofing dns txt"],
    inputLabel: "Authorized SPF Includes (space-separated)",
    inputPlaceholder: "include:_spf.google.com",
    defaultInput: "include:_spf.google.com include:amazonses.com",
    options: [
      { id: "policy", label: "DMARC Policy (p=)", type: "select", defaultValue: "quarantine", options: [{ label: "none (Monitor)", value: "none" }, { label: "quarantine", value: "quarantine" }, { label: "reject (Strict)", value: "reject" }] },
      { id: "rua", label: "DMARC Report Email", type: "text", defaultValue: "dmarc@example.com" },
    ],
    process({ input, options }) {
      const spf = `v=spf1 ${input.trim()} ~all`.replace(/\s+/g, " ");
      const dmarc = `v=DMARC1; p=${s(options.policy, "quarantine")}; rua=mailto:${s(options.rua, "dmarc@example.com")}; adkim=r; aspf=r`;
      return {
        metrics: [{ label: "DMARC Policy", value: s(options.policy, "quarantine"), highlight: true }],
        outputText: `TXT @ (SPF):\n${spf}\n\nTXT _dmarc (DMARC):\n${dmarc}`,
      };
    },
  }),
  interDef({
    slug: "data-breach-password-masker",
    hub: "developer",
    title: "Log & Config Secret Masker (API Key / Token Redactor)",
    description: "Automatically redact Bearer tokens, AWS keys, Stripe keys, and passwords from logs before pasting into tickets.",
    keywords: ["redact secrets from logs", "mask api keys text"],
    inputLabel: "Paste Raw Logs or Config Snippet",
    inputPlaceholder: "Authorization: Bearer eyJhbG...",
    defaultInput: "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.secret\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\npassword=mySecret123",
    process({ input }) {
      let count = 0;
      const masked = input
        .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, (_, p) => { count++; return `${p}[REDACTED_TOKEN]`; })
        .replace(/\bAKIA[0-9A-Z]{16}\b/g, () => { count++; return "[REDACTED_AWS_KEY]"; })
        .replace(/((?:password|secret|api_key|token)\s*[:=]\s*)([^\s"']+)/gi, (_, p) => { count++; return `${p}[REDACTED]`; });
      return {
        metrics: [{ label: "Secrets Redacted", value: String(count), highlight: true }],
        outputText: masked,
      };
    },
  }),
];
