import { calcDef, numField, n, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function edu2(
  slug: string,
  title: string,
  description: string,
  keywords: string[],
  aLabel: string,
  aDef: number,
  bLabel: string,
  bDef: number,
  outLabel: string,
  unit: string,
  fn: (a: number, b: number) => number
): CalcToolDef {
  return calcDef({
    slug,
    hub: "education",
    title,
    description,
    keywords,
    fields: [
      numField("a", aLabel, aDef, { min: -1e9, max: 1e9, step: 0.01 }),
      numField("b", bLabel, bDef, { min: -1e9, max: 1e9, step: 0.01 }),
    ],
    compute(v) {
      const res = fn(n(v.a, aDef), n(v.b, bDef));
      return {
        primary: { label: outLabel, value: `${fmtNum(Number.isFinite(res) ? res : 0, 4)}${unit ? ` ${unit}` : ""}` },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  edu2("physics-impulse-force-time-calc", "Impulse (J = F·Δt) Calculator", "Calculate mechanical impulse in N·s from average force and impact duration.", ["impulse calculator", "force time", "momentum change"], "Average Force F (N)", 250, "Contact Time Δt (s)", 0.12, "Impulse (J)", "N·s", (f, t) => f * Math.max(0, t)),
  edu2("physics-mechanical-power-work-time-calc", "Mechanical Power (P = W / t) Calculator", "Calculate power output in Watts from work done in Joules and elapsed time in seconds.", ["mechanical power", "work over time", "watts"], "Work W (J)", 4500, "Time t (s)", 15, "Power (P)", "W", (w, t) => w / Math.max(0.001, t)),
  edu2("physics-angular-momentum-l-iw-calc", "Angular Momentum (L = I·ω) Calculator", "Compute angular momentum from moment of inertia and angular velocity.", ["angular momentum", "rotational physics", "i omega"], "Moment of Inertia I (kg·m²)", 4.2, "Angular Velocity ω (rad/s)", 10, "Angular Momentum (L)", "kg·m²/s", (i, w) => i * w),
  edu2("physics-spring-oscillation-period-calc", "Mass-Spring Oscillation Period (T = 2π√(m/k)) Calculator", "Calculate simple harmonic period in seconds for a mass on a spring.", ["spring period calculator", "harmonic oscillator", "mass spring"], "Mass m (kg)", 2.5, "Spring Constant k (N/m)", 100, "Period (T)", "s", (m, k) => 2 * Math.PI * Math.sqrt(Math.max(0, m) / Math.max(0.001, k))),
  edu2("physics-elastic-strain-energy-density-calc", "Elastic Strain Energy Density (u = ½σε) Calculator", "Compute elastic strain energy per unit volume in kJ/m³ from stress and strain.", ["strain energy density", "mechanics of materials", "stress strain"], "Stress σ (MPa)", 120, "Strain ε (dimensionless, e.g. 0.001)", 0.001, "Energy Density", "kJ/m³", (s, e) => 0.5 * s * 1000 * e),
  edu2("physics-youngs-modulus-stress-strain-calc", "Young's Modulus (E = σ / ε) Calculator", "Calculate material Young's modulus in GPa from tensile stress and strain.", ["youngs modulus calculator", "stress over strain", "elastic modulus"], "Tensile Stress σ (MPa)", 210, "Strain ε (e.g. 0.001)", 0.001, "Young's Modulus (E)", "GPa", (s, e) => s / Math.max(1e-7, Math.abs(e)) / 1000),
  edu2("physics-poissons-ratio-lateral-strain-calc", "Poisson's Ratio (ν = −ε_lat / ε_axial) Calculator", "Compute Poisson's ratio from lateral contraction strain and axial tensile strain.", ["poissons ratio", "material elasticity", "lateral strain"], "Lateral Contraction Strain (|ε_lat|)", 0.0003, "Axial Strain (ε_axial)", 0.001, "Poisson's Ratio (ν)", "", (l, a) => Math.abs(l) / Math.max(1e-7, Math.abs(a))),
  edu2("physics-sensible-heat-q-mc-dt-calc", "Sensible Heat Transfer (Q = m·c·ΔT) Calculator", "Calculate thermal energy in kJ to heat or cool a mass by ΔT °C.", ["sensible heat calculator", "q mc delta t", "thermodynamics"], "Mass m (kg)", 5, "c·ΔT (kJ/kg, Water 4.184 × ΔT)", 209.2, "Heat Energy (Q)", "kJ", (m, cdt) => Math.max(0, m) * cdt),
  edu2("physics-latent-heat-phase-change-calc", "Latent Heat Phase Change (Q = m·L) Calculator", "Calculate heat absorbed or released during melting/vaporization (Water L_v = 2260 kJ/kg).", ["latent heat calculator", "phase change enthalpy", "q ml"], "Mass m (kg)", 2, "Latent Heat L (kJ/kg, Ice=334)", 334, "Latent Heat (Q)", "kJ", (m, l) => Math.max(0, m) * Math.max(0, l)),
  edu2("physics-thermal-conduction-fourier-calc", "Fourier Thermal Conduction Rate (q = k·A·ΔT/L) Calculator", "Calculate conductive heat flow in Watts through a wall/plate.", ["fourier conduction", "heat transfer watts", "thermal conductivity"], "k·A (W·m/K, e.g. 0.5×10=5)", 5, "ΔT / Thickness L (K/m, e.g. 20/0.2=100)", 100, "Heat Flow Rate", "W", (ka, dtl) => Math.max(0, ka) * dtl),
  edu2("fluid-torricelli-efflux-velocity-calc", "Torricelli Tank Efflux Speed (v = √(2gh)) Calculator", "Calculate theoretical fluid exit jet speed from an orifice at depth h.", ["torricelli efflux", "tank drain speed", "fluid mechanics"], "Fluid Depth h (m)", 4.5, "Discharge Coeff C_d (0.6–1.0)", 0.98, "Jet Velocity", "m/s", (h, cd) => Math.min(1, Math.max(0.1, cd)) * Math.sqrt(2 * 9.80665 * Math.max(0, h))),
  edu2("fluid-continuity-flow-velocity-calc", "Pipe Continuity Equation (v₂ = v₁·A₁/A₂) Calculator", "Calculate downstream fluid speed when pipe cross-sectional area changes.", ["continuity equation", "pipe velocity", "incompressible flow"], "Upstream Velocity v₁ (m/s)", 2.5, "Area Ratio (A₁ / A₂)", 4, "Downstream Velocity (v₂)", "m/s", (v1, ratio) => Math.max(0, v1) * Math.max(0, ratio)),
  edu2("fluid-froude-number-open-channel-calc", "Open-Channel Froude Number (Fr = v / √(gD)) Calculator", "Classify open-channel flow as Subcritical (Fr < 1), Critical, or Supercritical (Fr > 1).", ["froude number calculator", "open channel hydraulics", "civil fluid"], "Flow Velocity v (m/s)", 2.2, "Hydraulic Depth D (m)", 1.2, "Froude Number (Fr)", "", (v, d) => Math.max(0, v) / Math.sqrt(9.80665 * Math.max(0.001, d))),
  edu2("fluid-mach-number-speed-calc", "Aerodynamic Mach Number (M = v / c) Calculator", "Compute Mach number from object speed and local speed of sound.", ["mach number calculator", "supersonic ratio", "aerodynamics"], "Object Speed v (m/s)", 300, "Local Sound Speed c (m/s)", 340, "Mach Number", "M", (v, c) => Math.max(0, v) / Math.max(1, c)),
  edu2("rf-free-space-path-loss-fspl-calc", "RF Free-Space Path Loss (FSPL dB) Calculator", "Calculate wireless signal path loss in dB from distance (km) and frequency (MHz).", ["fspl calculator", "free space path loss", "wireless link budget"], "Distance d (km)", 5, "Frequency f (MHz, WiFi=2400)", 2400, "Path Loss (FSPL)", "dB", (d, f) => 20 * Math.log10(Math.max(0.001, d)) + 20 * Math.log10(Math.max(0.1, f)) + 32.44),
  edu2("rf-quarter-wave-antenna-length-calc", "Quarter-Wave Monopole Antenna Length (λ/4) Calculator", "Calculate physical quarter-wave antenna element length in cm from RF frequency in MHz.", ["antenna length calculator", "quarter wave monopole", "rf antenna"], "Frequency (MHz)", 145, "Velocity Factor (0.95–1.0)", 0.96, "Element Length (λ/4)", "cm", (f, vf) => ((299.792 / Math.max(0.1, f)) / 4) * Math.min(1, Math.max(0.5, vf)) * 100),
  edu2("rf-vswr-reflection-coeff-calc", "RF VSWR to Reflection Coefficient (|Γ|) & Return Loss Calculator", "Convert Voltage Standing Wave Ratio (VSWR ≥ 1) to Return Loss in dB.", ["vswr return loss", "reflection coefficient", "antenna swr"], "VSWR (≥ 1.0)", 1.5, "Reference Scale (1)", 1, "Return Loss", "dB", (swr) => { const s = Math.max(1.001, swr); const g = (s - 1) / (s + 1); return -20 * Math.log10(g); }),
  edu2("electronics-rc-highpass-cutoff-calc", "RC High-Pass Filter -3dB Cutoff Frequency Calculator", "Calculate -3dB corner frequency f_c = 1 / (2πRC) for an RC high-pass coupling filter.", ["rc high pass filter", "cutoff frequency", "audio coupling cap"], "Resistance R (Ω)", 10000, "Capacitance C (µF)", 0.1, "Cutoff Frequency (f_c)", "Hz", (r, c) => 1 / (2 * Math.PI * Math.max(1, r) * Math.max(1e-6, c) * 1e-6)),
  edu2("electronics-rl-time-constant-calc", "RL Circuit Time Constant (τ = L / R) Calculator", "Calculate inductive RL circuit time constant in milliseconds.", ["rl time constant", "inductor l over r", "circuit transient"], "Inductance L (mH)", 50, "Resistance R (Ω)", 10, "Time Constant (τ)", "ms", (l, r) => (Math.max(0, l) / Math.max(0.01, r))),
  edu2("electronics-quality-factor-q-bw-calc", "Bandpass Filter Quality Factor (Q = f₀ / BW) Calculator", "Calculate resonant filter Q-factor from center frequency f₀ and -3dB bandwidth BW.", ["filter q factor", "bandpass resonance", "rf bandwidth"], "Center Frequency f₀ (kHz)", 455, "-3dB Bandwidth BW (kHz)", 10, "Quality Factor (Q)", "", (f0, bw) => Math.max(0, f0) / Math.max(0.001, bw)),
  edu2("chemistry-q10-reaction-rate-temp-calc", "Q₁₀ Temperature Coefficient Reaction Rate Multiplier", "Calculate biochemical/chemical reaction speed-up factor Q₁₀^(ΔT/10) across a temperature rise.", ["q10 temperature coefficient", "reaction rate speed", "biochemistry kinetics"], "Temperature Rise ΔT (°C)", 15, "Q₁₀ Factor (typically 2.0)", 2.0, "Rate Multiplier", "×", (dt, q10) => Math.max(0.1, q10) ** (dt / 10)),
  edu2("chemistry-percent-error-lab-calc", "Experimental Percent Error (|Exp − True| / True) Calculator", "Compute absolute percentage error between measured lab value and accepted reference value.", ["percent error calculator", "experimental error", "lab accuracy"], "Measured Value", 9.72, "Accepted True Value", 9.81, "Percent Error", "%", (exp, tru) => (Math.abs(exp - tru) / Math.max(1e-9, Math.abs(tru))) * 100),
  edu2("chemistry-grahams-law-effusion-ratio-calc", "Graham's Law Gas Effusion Rate Ratio √(M₂/M₁) Calculator", "Compare relative effusion/diffusion speeds of two gases from their molar masses.", ["grahams law calculator", "gas effusion ratio", "molar mass"], "Molar Mass Gas 1 (g/mol, H₂=2.016)", 2.016, "Molar Mass Gas 2 (g/mol, O₂=32)", 32, "Rate₁ / Rate₂ Ratio", "×", (m1, m2) => Math.sqrt(Math.max(0.1, m2) / Math.max(0.1, m1))),
  edu2("math-rhombus-area-diagonals-calc", "Rhombus Area (½·d₁·d₂) Calculator", "Calculate rhombus or kite area from the lengths of its two diagonals.", ["rhombus area diagonals", "kite area", "2d geometry"], "Diagonal d₁", 12, "Diagonal d₂", 16, "Area", "sq units", (d1, d2) => 0.5 * Math.max(0, d1) * Math.max(0, d2)),
  edu2("math-trapezoid-area-height-calc", "Trapezoid Area (½(a+b)h) Calculator", "Calculate trapezoid area from the sum of parallel bases (a + b) and perpendicular height h.", ["trapezoid area calculator", "trapezium area", "geometry"], "Sum of Parallel Bases (a + b)", 22, "Height (h)", 8, "Trapezoid Area", "sq units", (ab, h) => 0.5 * Math.max(0, ab) * Math.max(0, h)),
  edu2("math-circle-chord-length-calc", "Circle Chord Length (2r sin(θ/2)) Calculator", "Calculate chord length of a circle from radius r and central angle θ in degrees.", ["circle chord length", "arc chord geometry", "trigonometry"], "Radius (r)", 10, "Central Angle θ (°)", 60, "Chord Length", "", (r, deg) => 2 * Math.max(0, r) * Math.sin(((Math.min(360, Math.max(0, deg)) / 2) * Math.PI) / 180)),
  edu2("math-circle-tangent-length-calc", "External Point to Circle Tangent Length √(d² − r²) Calculator", "Calculate tangent segment length from an external point at center-distance d to a circle of radius r.", ["circle tangent length", "external point tangent", "geometry"], "Center Distance (d > r)", 13, "Circle Radius (r)", 5, "Tangent Length", "", (d, r) => Math.sqrt(Math.max(0, d * d - r * r))),
  edu2("math-quadratic-vertex-axis-calc", "Quadratic Parabola Vertex x = −b/(2a) Calculator", "Find the x-coordinate of the vertex (axis of symmetry) of y = ax² + bx + c.", ["parabola vertex calculator", "axis of symmetry", "quadratic"], "Coefficient a (≠ 0)", 2, "Coefficient b", -8, "Vertex x-Coordinate", "", (a, b) => -b / (2 * (a === 0 ? 1 : a))),
  edu2("stats-binomial-expected-mean-calc", "Binomial Distribution Mean (μ = n·p) Calculator", "Calculate expected successes E[X] = n·p for n independent Bernoulli trials.", ["binomial mean calculator", "expected value np", "probability"], "Trials (n)", 100, "Success Probability p (0–1)", 0.25, "Expected Mean (μ)", "", (nVal, p) => Math.max(0, nVal) * Math.min(1, Math.max(0, p))),
  edu2("stats-binomial-std-dev-calc", "Binomial Distribution Std Dev √(np(1−p)) Calculator", "Calculate standard deviation σ of a Binomial(n, p) distribution.", ["binomial standard deviation", "probability variance", "statistics"], "Trials (n)", 100, "Success Probability p (0–1)", 0.25, "Standard Deviation (σ)", "", (nVal, pRaw) => { const p = Math.min(1, Math.max(0, pRaw)); return Math.sqrt(Math.max(0, nVal) * p * (1 - p)); }),
];
