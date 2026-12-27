import { calcDef, numField, selField, n, s, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  // Geometry & 3D Volumes
  calcDef({
    slug: "geometry-spherical-cap-volume-calc",
    hub: "education",
    title: "Spherical Cap Volume & Dome Surface Area Calculator",
    description: "Calculate volume and curved dome surface area of a spherical cap from sphere radius R and cap height h.",
    keywords: ["spherical cap volume", "dome surface area", "geometry cap"],
    fields: [
      numField("R", "Sphere Radius (R)", 10, { min: 0.1, max: 1e6 }),
      numField("h", "Cap Height (h ≤ 2R)", 4, { min: 0.01, max: 2e6 }),
    ],
    compute(v) {
      const R = Math.max(0.1, n(v.R, 10));
      const h = Math.min(2 * R, Math.max(0.01, n(v.h, 4)));
      const vol = (Math.PI * h * h * (3 * R - h)) / 3;
      const curved = 2 * Math.PI * R * h;
      return {
        primary: { label: "Spherical Cap Volume", value: fmtNum(vol, 4) },
        metrics: [{ label: "Curved Dome Area", value: fmtNum(curved, 4) }],
      };
    },
  }),
  calcDef({
    slug: "geometry-cone-volume-slant-calc",
    hub: "education",
    title: "Right Circular Cone Volume & Slant Height Calculator",
    description: "Calculate cone volume, slant height, lateral area, and total surface area.",
    keywords: ["cone volume calculator", "cone slant height", "cone surface area"],
    fields: [
      numField("r", "Base Radius (r)", 4, { min: 0.01, max: 1e6 }),
      numField("h", "Height (h)", 9, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const r = Math.max(0.01, n(v.r, 4)), h = Math.max(0.01, n(v.h, 9));
      const slant = Math.hypot(r, h);
      const vol = (Math.PI * r * r * h) / 3;
      const area = Math.PI * r * (r + slant);
      return {
        primary: { label: "Cone Volume", value: fmtNum(vol, 4) },
        metrics: [
          { label: "Slant Height", value: fmtNum(slant, 4) },
          { label: "Total Surface Area", value: fmtNum(area, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "geometry-hollow-cylinder-pipe-volume-calc",
    hub: "education",
    title: "Hollow Cylinder / Pipe Wall Volume Calculator",
    description: "Calculate solid wall volume π(R² − r²)h of a hollow pipe or tube from outer and inner radii.",
    keywords: ["hollow cylinder volume", "pipe wall volume", "annular cylinder"],
    fields: [
      numField("R", "Outer Radius (R)", 5, { min: 0.02, max: 1e6 }),
      numField("r", "Inner Radius (r)", 3, { min: 0.01, max: 1e6 }),
      numField("h", "Length / Height (h)", 12, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const R = Math.max(0.02, n(v.R, 5)), r = Math.min(R - 0.01, Math.max(0.01, n(v.r, 3))), h = Math.max(0.01, n(v.h, 12));
      const wallVol = Math.PI * (R * R - r * r) * h;
      return {
        primary: { label: "Pipe Wall Volume", value: fmtNum(wallVol, 4) },
        metrics: [{ label: "Inner Bore Volume", value: fmtNum(Math.PI * r * r * h, 4) }],
      };
    },
  }),
  calcDef({
    slug: "geometry-torus-volume-area-calc",
    hub: "education",
    title: "Torus (Donut Ring) Volume & Surface Area Calculator",
    description: "Calculate torus volume (2π²Rr²) and surface area (4π²Rr) from major and minor radii.",
    keywords: ["torus volume calculator", "torus surface area", "ring geometry"],
    fields: [
      numField("R", "Major Radius (R)", 10, { min: 0.1, max: 1e6 }),
      numField("r", "Tube Minor Radius (r)", 3, { min: 0.01, max: 1e5 }),
    ],
    compute(v) {
      const R = Math.max(0.1, n(v.R, 10)), r = Math.max(0.01, n(v.r, 3));
      return {
        primary: { label: "Torus Volume", value: fmtNum(2 * Math.PI ** 2 * R * r * r, 4) },
        metrics: [{ label: "Surface Area", value: fmtNum(4 * Math.PI ** 2 * R * r, 4) }],
      };
    },
  }),
  calcDef({
    slug: "geometry-frustum-cone-volume-calc",
    hub: "education",
    title: "Conical Frustum (Bucket) Volume & Area Calculator",
    description: "Calculate volume and lateral surface area of a truncated cone (bucket/lamp shade) from top and bottom radii.",
    keywords: ["frustum volume calculator", "truncated cone", "bucket volume"],
    fields: [
      numField("r1", "Bottom Radius (r₁)", 5, { min: 0.01, max: 1e6 }),
      numField("r2", "Top Radius (r₂)", 3, { min: 0.01, max: 1e6 }),
      numField("h", "Height (h)", 8, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const r1 = Math.max(0.01, n(v.r1, 5)), r2 = Math.max(0.01, n(v.r2, 3)), h = Math.max(0.01, n(v.h, 8));
      const vol = (Math.PI * h * (r1 * r1 + r1 * r2 + r2 * r2)) / 3;
      const slant = Math.hypot(r1 - r2, h);
      return {
        primary: { label: "Frustum Volume", value: fmtNum(vol, 4) },
        metrics: [{ label: "Lateral Surface Area", value: fmtNum(Math.PI * (r1 + r2) * slant, 4) }],
      };
    },
  }),
  calcDef({
    slug: "geometry-tetrahedron-octahedron-calc",
    hub: "education",
    title: "Regular Tetrahedron & Octahedron Volume Calculator",
    description: "Calculate volume and surface area of Platonic regular tetrahedron and octahedron from edge length a.",
    keywords: ["tetrahedron volume calculator", "octahedron volume", "platonic solids"],
    fields: [numField("edge", "Edge Length (a)", 6, { min: 0.01, max: 1e6 })],
    compute(v) {
      const a = Math.max(0.01, n(v.edge, 6));
      return {
        primary: { label: "Tetrahedron Volume", value: fmtNum(a ** 3 / (6 * Math.SQRT2), 4) },
        metrics: [
          { label: "Tetrahedron Surface Area", value: fmtNum(Math.sqrt(3) * a * a, 4) },
          { label: "Octahedron Volume", value: fmtNum((Math.SQRT2 / 3) * a ** 3, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "geometry-regular-polygon-area-calc",
    hub: "education",
    title: "Regular N-Gon Polygon Area, Perimeter & Interior Angle Calculator",
    description: "Calculate area, perimeter, apothem, and interior angle for any regular n-sided polygon.",
    keywords: ["regular polygon calculator", "interior angle n gon", "polygon area"],
    fields: [
      numField("sides", "Number of Sides (n ≥ 3)", 6, { min: 3, max: 1000 }),
      numField("sideLen", "Side Length (s)", 8, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const N = Math.max(3, Math.round(n(v.sides, 6)));
      const sLen = Math.max(0.01, n(v.sideLen, 8));
      const area = (N * sLen * sLen) / (4 * Math.tan(Math.PI / N));
      const interior = ((N - 2) * 180) / N;
      return {
        primary: { label: "Polygon Area", value: fmtNum(area, 4) },
        metrics: [
          { label: "Perimeter", value: fmtNum(N * sLen, 3) },
          { label: "Each Interior Angle", value: `${fmtNum(interior, 2)}°` },
        ],
      };
    },
  }),
  calcDef({
    slug: "geometry-heron-triangle-area-calc",
    hub: "education",
    title: "Heron's Formula Triangle Area & Inradius Calculator",
    description: "Compute triangle area, perimeter, semi-perimeter, and inradius from three side lengths a, b, c.",
    keywords: ["herons formula calculator", "triangle area 3 sides", "inradius"],
    fields: [
      numField("a", "Side a", 5, { min: 0.01, max: 1e6 }),
      numField("b", "Side b", 6, { min: 0.01, max: 1e6 }),
      numField("c", "Side c", 7, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 5)), b = Math.max(0.01, n(v.b, 6)), c = Math.max(0.01, n(v.c, 7));
      if (a + b <= c || a + c <= b || b + c <= a) {
        return { primary: { label: "Validity", value: "Invalid triangle (violates triangle inequality)" }, metrics: [] };
      }
      const sp = (a + b + c) / 2;
      const area = Math.sqrt(sp * (sp - a) * (sp - b) * (sp - c));
      return {
        primary: { label: "Triangle Area", value: fmtNum(area, 4) },
        metrics: [
          { label: "Perimeter", value: fmtNum(a + b + c, 3) },
          { label: "Inradius (r)", value: fmtNum(area / sp, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "geometry-law-of-cosines-solver",
    hub: "education",
    title: "Law of Cosines Third Side Solver (SAS Triangle)",
    description: "Find the third side c of a triangle from sides a, b and included angle C using c² = a² + b² − 2ab cos(C).",
    keywords: ["law of cosines calculator", "sas triangle solver", "trigonometry"],
    fields: [
      numField("a", "Side a", 7, { min: 0.01, max: 1e6 }),
      numField("b", "Side b", 9, { min: 0.01, max: 1e6 }),
      numField("angleC", "Included Angle C (°)", 60, { min: 0.1, max: 179.9 }),
    ],
    compute(v) {
      const a = Math.max(0.01, n(v.a, 7)), b = Math.max(0.01, n(v.b, 9));
      const rad = (Math.min(179.9, Math.max(0.1, n(v.angleC, 60))) * Math.PI) / 180;
      const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));
      return {
        primary: { label: "Third Side (c)", value: fmtNum(c, 4) },
        metrics: [{ label: "Triangle Area (½ab sinC)", value: fmtNum(0.5 * a * b * Math.sin(rad), 4) }],
      };
    },
  }),
  calcDef({
    slug: "math-3d-distance-midpoint-calc",
    hub: "education",
    title: "3D Euclidean Distance & Midpoint Calculator",
    description: "Compute Euclidean distance and midpoint between two points (x₁,y₁,z₁) and (x₂,y₂,z₂).",
    keywords: ["3d distance calculator", "midpoint 3d", "euclidean distance"],
    fields: [
      numField("x1", "x₁", 1, { min: -1e6, max: 1e6 }),
      numField("y1", "y₁", 2, { min: -1e6, max: 1e6 }),
      numField("z1", "z₁", 3, { min: -1e6, max: 1e6 }),
      numField("x2", "x₂", 4, { min: -1e6, max: 1e6 }),
      numField("y2", "y₂", 6, { min: -1e6, max: 1e6 }),
      numField("z2", "z₂", 9, { min: -1e6, max: 1e6 }),
    ],
    compute(v) {
      const dx = n(v.x2, 4) - n(v.x1, 1);
      const dy = n(v.y2, 6) - n(v.y1, 2);
      const dz = n(v.z2, 9) - n(v.z1, 3);
      const d = Math.hypot(dx, dy, dz);
      return {
        primary: { label: "3D Distance", value: fmtNum(d, 4) },
        metrics: [
          {
            label: "Midpoint",
            value: `(${fmtNum((n(v.x1, 1) + n(v.x2, 4)) / 2, 2)}, ${fmtNum((n(v.y1, 2) + n(v.y2, 6)) / 2, 2)}, ${fmtNum((n(v.z1, 3) + n(v.z2, 9)) / 2, 2)})`,
          },
        ],
      };
    },
  }),
  calcDef({
    slug: "math-parallelepiped-triple-product-calc",
    hub: "education",
    title: "3D Scalar Triple Product & Parallelepiped Volume Calculator",
    description: "Compute |A · (B × C)| parallelepiped volume and coplanarity check for three 3D vectors.",
    keywords: ["scalar triple product", "parallelepiped volume", "3d vector determinant"],
    fields: [
      numField("ax", "A.x", 2), numField("ay", "A.y", 0), numField("az", "A.z", 0),
      numField("bx", "B.x", 0), numField("by", "B.y", 3), numField("bz", "B.z", 0),
      numField("cx", "C.x", 0), numField("cy", "C.y", 0), numField("cz", "C.z", 4),
    ],
    compute(v) {
      const ax = n(v.ax, 2), ay = n(v.ay, 0), az = n(v.az, 0);
      const bx = n(v.bx, 0), by = n(v.by, 3), bz = n(v.bz, 0);
      const cx = n(v.cx, 0), cy = n(v.cy, 0), cz = n(v.cz, 4);
      const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      return {
        primary: { label: "Parallelepiped Volume", value: fmtNum(Math.abs(det), 4) },
        metrics: [
          { label: "Signed Scalar Triple Product", value: fmtNum(det, 4) },
          { label: "Tetrahedron Volume (1/6)", value: fmtNum(Math.abs(det) / 6, 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "math-2x2-matrix-determinant-inverse-calc",
    hub: "education",
    title: "2×2 Matrix Determinant, Trace & Inverse Calculator",
    description: "Compute determinant, trace, and inverse matrix of a 2×2 matrix [[a,b],[c,d]].",
    keywords: ["2x2 matrix inverse", "determinant calculator", "linear algebra"],
    fields: [numField("a", "a (row1,col1)", 4), numField("b", "b (row1,col2)", 7), numField("c", "c (row2,col1)", 2), numField("d", "d (row2,col2)", 6)],
    compute(v) {
      const a = n(v.a, 4), b = n(v.b, 7), c = n(v.c, 2), d = n(v.d, 6);
      const det = a * d - b * c;
      const inv = det !== 0
        ? `[[${fmtNum(d / det, 3)}, ${fmtNum(-b / det, 3)}], [${fmtNum(-c / det, 3)}, ${fmtNum(a / det, 3)}]]`
        : "Singular (no inverse)";
      return {
        primary: { label: "Determinant (ad − bc)", value: fmtNum(det, 4) },
        metrics: [
          { label: "Trace (a + d)", value: fmtNum(a + d, 3) },
          { label: "Inverse Matrix A⁻¹", value: inv },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-snells-law-refraction-calc",
    hub: "education",
    title: "Optics Snell's Law Refraction & Critical Angle Calculator",
    description: "Calculate refracted angle θ₂ and total internal reflection critical angle using n₁ sin(θ₁) = n₂ sin(θ₂).",
    keywords: ["snells law calculator", "refraction angle", "critical angle optics"],
    fields: [
      numField("n1", "Medium 1 Index (n₁, Air=1.0)", 1.0, { min: 1, max: 4, step: 0.01 }),
      numField("n2", "Medium 2 Index (n₂, Glass=1.5)", 1.5, { min: 1, max: 4, step: 0.01 }),
      numField("theta1", "Incident Angle θ₁ (°)", 35, { min: 0, max: 89.9 }),
    ],
    compute(v) {
      const n1 = Math.max(1, n(v.n1, 1)), n2 = Math.max(1, n(v.n2, 1.5));
      const sin1 = Math.sin((Math.min(89.9, Math.max(0, n(v.theta1, 35))) * Math.PI) / 180);
      const sin2 = (n1 / n2) * sin1;
      const theta2 = sin2 <= 1 ? (Math.asin(sin2) * 180) / Math.PI : null;
      const crit = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;
      return {
        primary: { label: "Refracted Angle (θ₂)", value: theta2 !== null ? `${fmtNum(theta2, 2)}°` : "Total Internal Reflection" },
        metrics: [{ label: "Critical Angle", value: crit !== null ? `${fmtNum(crit, 2)}°` : "N/A (n₁ ≤ n₂)" }],
      };
    },
  }),
  calcDef({
    slug: "physics-thin-lens-equation-calc",
    hub: "education",
    title: "Optics Thin Lens Equation & Magnification Calculator",
    description: "Solve 1/f = 1/d₀ + 1/dᵢ for image distance and lateral magnification of converging/diverging lenses.",
    keywords: ["thin lens equation", "focal length magnification", "optics calculator"],
    fields: [
      numField("f", "Focal Length f (cm)", 15, { min: -1000, max: 1000 }),
      numField("doDist", "Object Distance d₀ (cm)", 40, { min: 0.1, max: 10000 }),
    ],
    compute(v) {
      const f = n(v.f, 15) === 0 ? 15 : n(v.f, 15);
      const doVal = Math.max(0.1, n(v.doDist, 40));
      const invDi = 1 / f - 1 / doVal;
      const di = Math.abs(invDi) > 1e-6 ? 1 / invDi : Infinity;
      const mag = Number.isFinite(di) ? -di / doVal : 0;
      return {
        primary: { label: "Image Distance (dᵢ)", value: Number.isFinite(di) ? `${fmtNum(di, 2)} cm` : "At Infinity" },
        metrics: [
          { label: "Magnification (M)", value: `${fmtNum(mag, 2)}×` },
          { label: "Image Type", value: Number.isFinite(di) ? (di > 0 ? "Real & Inverted" : "Virtual & Upright") : "Collimated" },
        ],
      };
    },
  }),
  calcDef({
    slug: "astronomy-orbital-velocity-escape-calc",
    hub: "education",
    title: "Orbital & Escape Velocity Calculator (GM/r)",
    description: "Calculate circular orbital speed, escape velocity, and orbital period around Earth or any body.",
    keywords: ["orbital velocity calculator", "escape velocity", "astrophysics"],
    fields: [
      numField("altKm", "Orbital Altitude Above Earth (km)", 400, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const GM = 3.986004418e14; // Earth m^3/s^2
      const r = (6371 + Math.max(0, n(v.altKm, 400))) * 1000;
      const vOrb = Math.sqrt(GM / r) / 1000;
      const vEsc = Math.sqrt((2 * GM) / r) / 1000;
      const periodMin = (2 * Math.PI * r) / (vOrb * 1000) / 60;
      return {
        primary: { label: "Orbital Velocity", value: `${fmtNum(vOrb, 3)} km/s` },
        metrics: [
          { label: "Escape Velocity", value: `${fmtNum(vEsc, 3)} km/s` },
          { label: "Orbital Period", value: `${fmtNum(periodMin, 1)} min` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-reynolds-number-fluid-calc",
    hub: "education",
    title: "Fluid Dynamics Reynolds Number (Re) Flow Regime Calculator",
    description: "Compute Reynolds number to classify pipe or external flow as Laminar (Re < 2300), Transitional, or Turbulent.",
    keywords: ["reynolds number calculator", "laminar turbulent flow", "fluid mechanics"],
    fields: [
      numField("density", "Fluid Density ρ (kg/m³, Water=998)", 998, { min: 0.01, max: 25000 }),
      numField("vel", "Flow Velocity v (m/s)", 1.5, { min: 0, max: 1000 }),
      numField("diamM", "Pipe Diameter D (m)", 0.05, { min: 0.0001, max: 100 }),
      numField("visc", "Dynamic Viscosity μ (Pa·s, Water=0.001)", 0.001, { min: 1e-6, max: 100, step: 0.0001 }),
    ],
    compute(v) {
      const re = (Math.max(0.01, n(v.density, 998)) * Math.max(0, n(v.vel, 1.5)) * Math.max(0.0001, n(v.diamM, 0.05))) / Math.max(1e-6, n(v.visc, 0.001));
      const regime = re < 2300 ? "Laminar" : re <= 4000 ? "Transitional" : "Turbulent";
      return {
        primary: { label: "Reynolds Number (Re)", value: fmtNum(re, 0) },
        metrics: [{ label: "Flow Regime", value: regime }],
      };
    },
  }),
  calcDef({
    slug: "physics-bernoulli-dynamic-pressure-calc",
    hub: "education",
    title: "Aerodynamics Dynamic Pressure (q = ½ρv²) Calculator",
    description: "Calculate fluid dynamic pressure in Pascals and kPa from air/fluid density and speed.",
    keywords: ["dynamic pressure calculator", "bernoulli equation", "aerodynamics"],
    fields: [
      numField("rho", "Fluid Density ρ (kg/m³, Air=1.225)", 1.225, { min: 0.01, max: 25000 }),
      numField("vel", "Velocity v (m/s)", 35, { min: 0, max: 5000 }),
    ],
    compute(v) {
      const q = 0.5 * Math.max(0.01, n(v.rho, 1.225)) * Math.max(0, n(v.vel, 35)) ** 2;
      return {
        primary: { label: "Dynamic Pressure (q)", value: `${fmtNum(q, 2)} Pa` },
        metrics: [{ label: "In kPa", value: `${fmtNum(q / 1000, 3)} kPa` }],
      };
    },
  }),
];
