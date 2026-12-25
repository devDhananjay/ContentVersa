import type { CalcToolDef, VerseHubSlug } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type UnitSpec = {
  slug: string;
  hub: VerseHubSlug;
  title: string;
  description: string;
  keywords: string[];
  defaultVal: number;
  units: Array<{ id: string; label: string; toBase: number }>;
};

function makeLinearUnitTool(spec: UnitSpec): CalcToolDef {
  return {
    slug: spec.slug,
    hub: spec.hub,
    title: spec.title,
    description: spec.description,
    keywords: spec.keywords,
    lastUpdated: UPDATED,
    fields: [
      { id: "val", label: "Value to Convert", type: "number", defaultValue: spec.defaultVal, min: 0, step: 0.1 },
      {
        id: "from",
        label: "From Unit",
        type: "select",
        defaultValue: spec.units[0].id,
        options: spec.units.map((u) => ({ label: u.label, value: u.id })),
      },
      {
        id: "to",
        label: "To Unit",
        type: "select",
        defaultValue: spec.units[1]?.id ?? spec.units[0].id,
        options: spec.units.map((u) => ({ label: u.label, value: u.id })),
      },
    ],
    compute(v) {
      const val = num(v.val, spec.defaultVal);
      const fromU = spec.units.find((u) => u.id === String(v.from)) ?? spec.units[0];
      const toU = spec.units.find((u) => u.id === String(v.to)) ?? spec.units[1] ?? spec.units[0];
      const base = val * fromU.toBase;
      const converted = base / toU.toBase;
      return {
        metrics: [
          { label: `Converted (${toU.label})`, value: `${converted.toLocaleString("en-IN", { maximumFractionDigits: 6 })}`, highlight: true },
          { label: "Input Value", value: `${val.toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${fromU.label}` },
        ],
        breakdown: spec.units.map((u) => ({
          label: u.label,
          value: (base / u.toBase).toLocaleString("en-IN", { maximumFractionDigits: 5 }),
        })),
      };
    },
  };
}

type FormulaToolSpec = {
  slug: string;
  hub: VerseHubSlug;
  title: string;
  description: string;
  keywords: string[];
  formula?: string;
  fields: CalcToolDef["fields"];
  compute: CalcToolDef["compute"];
};

function makeFormulaTool(spec: FormulaToolSpec): CalcToolDef {
  return {
    ...spec,
    lastUpdated: UPDATED,
  };
}

const UNIT_SPECS: UnitSpec[] = [
  {
    slug: "length-distance-converter",
    hub: "lifestyle",
    title: "Length & Distance Converter (mm, cm, m, km, inch, ft, yard, mile)",
    description: "Convert metric and imperial length or distance units accurately in one click.",
    keywords: ["length converter", "cm to feet", "km to miles", "inch to mm"],
    defaultVal: 100,
    units: [
      { id: "m", label: "Meters (m)", toBase: 1 },
      { id: "ft", label: "Feet (ft)", toBase: 0.3048 },
      { id: "cm", label: "Centimeters (cm)", toBase: 0.01 },
      { id: "mm", label: "Millimeters (mm)", toBase: 0.001 },
      { id: "km", label: "Kilometers (km)", toBase: 1000 },
      { id: "in", label: "Inches (in)", toBase: 0.0254 },
      { id: "yd", label: "Yards (yd)", toBase: 0.9144 },
      { id: "mi", label: "Miles (mi)", toBase: 1609.344 },
    ],
  },
  {
    slug: "weight-mass-converter",
    hub: "lifestyle",
    title: "Weight & Mass Converter (mg, g, kg, quintal, tonne, lb, oz)",
    description: "Convert kilograms, grams, quintals, metric tonnes, pounds and ounces.",
    keywords: ["weight converter", "kg to lbs", "quintal to kg", "grams to ounces"],
    defaultVal: 50,
    units: [
      { id: "kg", label: "Kilograms (kg)", toBase: 1 },
      { id: "lb", label: "Pounds (lb)", toBase: 0.45359237 },
      { id: "g", label: "Grams (g)", toBase: 0.001 },
      { id: "mg", label: "Milligrams (mg)", toBase: 0.000001 },
      { id: "q", label: "Quintal (100 kg)", toBase: 100 },
      { id: "t", label: "Metric Tonne", toBase: 1000 },
      { id: "oz", label: "Ounces (oz)", toBase: 0.0283495 },
    ],
  },
  {
    slug: "volume-capacity-converter",
    hub: "lifestyle",
    title: "Volume & Liquid Converter (mL, Litre, Gallon, Cup, Tbsp, Cu Ft)",
    description: "Convert litres, millilitres, US/UK gallons, cubic feet, cups and tablespoons.",
    keywords: ["volume converter", "litres to gallons", "ml to cups", "cubic feet to litres"],
    defaultVal: 10,
    units: [
      { id: "l", label: "Litres (L)", toBase: 1 },
      { id: "ml", label: "Millilitres (mL)", toBase: 0.001 },
      { id: "gal", label: "US Gallons", toBase: 3.78541 },
      { id: "ukgal", label: "Imperial (UK) Gallons", toBase: 4.54609 },
      { id: "cuft", label: "Cubic Feet (cu ft)", toBase: 28.3168 },
      { id: "cup", label: "Metric Cups (250 mL)", toBase: 0.25 },
      { id: "tbsp", label: "Tablespoons (15 mL)", toBase: 0.015 },
    ],
  },
  {
    slug: "speed-velocity-converter",
    hub: "lifestyle",
    title: "Speed Converter (km/h, mph, m/s, knots, Mach)",
    description: "Convert vehicle, wind and aviation speeds across km/h, mph, m/s and knots.",
    keywords: ["speed converter", "kmh to mph", "ms to kmh", "knots converter"],
    defaultVal: 80,
    units: [
      { id: "kmh", label: "km/h", toBase: 1 / 3.6 },
      { id: "mph", label: "mph", toBase: 0.44704 },
      { id: "ms", label: "m/s", toBase: 1 },
      { id: "kn", label: "Knots", toBase: 0.514444 },
      { id: "mach", label: "Mach (Sea Level)", toBase: 340.29 },
    ],
  },
  {
    slug: "pressure-bar-psi-converter",
    hub: "lifestyle",
    title: "Pressure Converter (PSI, Bar, kPa, atm, mmHg) — Tyre & Engineering",
    description: "Convert tyre pressure (PSI ↔ Bar) and engineering pressure units (Pa, kPa, MPa, atm).",
    keywords: ["psi to bar", "tyre pressure converter", "kpa to psi", "bar to psi"],
    defaultVal: 33,
    units: [
      { id: "psi", label: "PSI", toBase: 6894.757 },
      { id: "bar", label: "Bar", toBase: 100000 },
      { id: "kpa", label: "Kilopascal (kPa)", toBase: 1000 },
      { id: "atm", label: "Atmosphere (atm)", toBase: 101325 },
      { id: "mmhg", label: "mmHg (Torr)", toBase: 133.322 },
    ],
  },
  {
    slug: "energy-calories-joules-converter",
    hub: "lifestyle",
    title: "Energy & Work Converter (Joule, kJ, kcal, kWh, BTU)",
    description: "Convert food calories (kcal), electrical kWh, Joules, kilojoules and BTU.",
    keywords: ["energy converter", "kcal to kj", "kwh to joules", "btu converter"],
    defaultVal: 500,
    units: [
      { id: "kcal", label: "Calories (kcal)", toBase: 4184 },
      { id: "kj", label: "Kilojoules (kJ)", toBase: 1000 },
      { id: "j", label: "Joules (J)", toBase: 1 },
      { id: "kwh", label: "Kilowatt-hour (kWh)", toBase: 3600000 },
      { id: "btu", label: "BTU", toBase: 1055.06 },
    ],
  },
  {
    slug: "power-watts-hp-converter",
    hub: "lifestyle",
    title: "Power Converter (Watts, kW, MW, Horsepower HP, BTU/hr)",
    description: "Convert electrical Watts and kW to mechanical/pump Horsepower (HP) and AC BTU/hr.",
    keywords: ["watts to hp", "kw to hp", "power converter", "hp to watts"],
    defaultVal: 1.5,
    units: [
      { id: "hp", label: "Horsepower (HP)", toBase: 745.7 },
      { id: "kw", label: "Kilowatts (kW)", toBase: 1000 },
      { id: "w", label: "Watts (W)", toBase: 1 },
      { id: "btuh", label: "BTU/hour", toBase: 0.293071 },
    ],
  },
  {
    slug: "data-storage-size-converter",
    hub: "lifestyle",
    title: "Digital Storage Converter (KB, MB, GB, TB, PB, MiB, GiB)",
    description: "Convert file and drive sizes across decimal (KB/MB/GB/TB) and binary (KiB/MiB/GiB) units.",
    keywords: ["mb to gb", "kb to mb", "tb to gb", "data storage converter"],
    defaultVal: 10,
    units: [
      { id: "gb", label: "Gigabytes (GB)", toBase: 1e9 },
      { id: "mb", label: "Megabytes (MB)", toBase: 1e6 },
      { id: "kb", label: "Kilobytes (KB)", toBase: 1e3 },
      { id: "tb", label: "Terabytes (TB)", toBase: 1e12 },
      { id: "gib", label: "Gibibytes (GiB)", toBase: 1024 ** 3 },
      { id: "mib", label: "Mebibytes (MiB)", toBase: 1024 ** 2 },
    ],
  },
  {
    slug: "network-bandwidth-converter",
    hub: "lifestyle",
    title: "Internet Speed Converter (Mbps, MB/s, Gbps, Kbps)",
    description: "Convert broadband Mbps into actual download MB/s and Gbps.",
    keywords: ["mbps to mb/s", "internet speed converter", "bandwidth converter"],
    defaultVal: 100,
    units: [
      { id: "mbps", label: "Megabits/sec (Mbps)", toBase: 1e6 },
      { id: "mbs", label: "Megabytes/sec (MB/s)", toBase: 8e6 },
      { id: "gbps", label: "Gigabits/sec (Gbps)", toBase: 1e9 },
      { id: "kbps", label: "Kilobits/sec (Kbps)", toBase: 1e3 },
    ],
  },
  {
    slug: "angle-degree-radian-converter",
    hub: "education",
    title: "Angle Converter (Degrees, Radians, Gradians, Arcminutes)",
    description: "Convert trigonometry and navigation angles between degrees, radians and gradians.",
    keywords: ["degrees to radians", "radians to degrees", "angle converter"],
    defaultVal: 45,
    units: [
      { id: "deg", label: "Degrees (°)", toBase: 1 },
      { id: "rad", label: "Radians (rad)", toBase: 180 / Math.PI },
      { id: "grad", label: "Gradians (gon)", toBase: 0.9 },
      { id: "arcmin", label: "Arcminutes (′)", toBase: 1 / 60 },
    ],
  },
  {
    slug: "frequency-hz-converter",
    hub: "education",
    title: "Frequency Converter (Hz, kHz, MHz, GHz, RPM)",
    description: "Convert signal, CPU clock and motor rotation frequencies across Hz, MHz, GHz and RPM.",
    keywords: ["hz to mhz", "ghz to mhz", "rpm to hz", "frequency converter"],
    defaultVal: 2.4,
    units: [
      { id: "ghz", label: "Gigahertz (GHz)", toBase: 1e9 },
      { id: "mhz", label: "Megahertz (MHz)", toBase: 1e6 },
      { id: "khz", label: "Kilohertz (kHz)", toBase: 1e3 },
      { id: "hz", label: "Hertz (Hz)", toBase: 1 },
      { id: "rpm", label: "RPM (rev/min)", toBase: 1 / 60 },
    ],
  },
  {
    slug: "css-typography-px-rem-converter",
    hub: "lifestyle",
    title: "CSS Typography Converter (px, rem, em, pt)",
    description: "Convert web design font sizes and spacing across px, rem, em and print pt.",
    keywords: ["px to rem", "rem to px", "pt to px", "css unit converter"],
    defaultVal: 16,
    units: [
      { id: "px", label: "Pixels (px)", toBase: 1 },
      { id: "rem", label: "REM (16px base)", toBase: 16 },
      { id: "pt", label: "Points (pt)", toBase: 96 / 72 },
    ],
  },
  {
    slug: "torque-unit-converter",
    hub: "education",
    title: "Torque Converter (Nm, lb-ft, kgf-m)",
    description: "Convert automotive and mechanical torque values across Newton-meters, lb-ft and kgf-m.",
    keywords: ["nm to lb ft", "torque converter", "kgf m to nm"],
    defaultVal: 120,
    units: [
      { id: "nm", label: "Newton-meter (N·m)", toBase: 1 },
      { id: "lbft", label: "Pound-foot (lb·ft)", toBase: 1.355818 },
      { id: "kgfm", label: "kgf·m", toBase: 9.80665 },
    ],
  },
  {
    slug: "density-unit-converter",
    hub: "education",
    title: "Density Converter (kg/m³, g/cm³, lb/ft³)",
    description: "Convert material density across kg/m³, g/cm³ and lb/ft³.",
    keywords: ["density converter", "kg/m3 to g/cm3"],
    defaultVal: 1000,
    units: [
      { id: "kgm3", label: "kg/m³", toBase: 1 },
      { id: "gcm3", label: "g/cm³", toBase: 1000 },
      { id: "lbft3", label: "lb/ft³", toBase: 16.0185 },
    ],
  },
  {
    slug: "luminance-illuminance-converter",
    hub: "lifestyle",
    title: "Lighting Illuminance Converter (Lux ↔ Foot-Candles)",
    description: "Convert room and photography lighting levels between Lux and Foot-Candles.",
    keywords: ["lux to foot candles", "lighting calculator"],
    defaultVal: 300,
    units: [
      { id: "lux", label: "Lux (lx)", toBase: 1 },
      { id: "fc", label: "Foot-candles (fc)", toBase: 10.7639 },
    ],
  },
  {
    slug: "area-sq-units-converter",
    hub: "lifestyle",
    title: "Area Converter (sq ft, sq m, sq yd, sq km, acre, hectare)",
    description: "Convert standard metric and imperial area units for plots, rooms and maps.",
    keywords: ["sq ft to sq m", "sq yard to sq ft", "acre to sq ft", "area converter"],
    defaultVal: 1200,
    units: [
      { id: "sqft", label: "Square Feet (sq ft)", toBase: 0.092903 },
      { id: "sqm", label: "Square Meters (sq m)", toBase: 1 },
      { id: "sqyd", label: "Square Yards (Gaj / sq yd)", toBase: 0.836127 },
      { id: "acre", label: "Acres", toBase: 4046.856 },
      { id: "ha", label: "Hectares", toBase: 10000 },
      { id: "sqkm", label: "Square Kilometers", toBase: 1000000 },
    ],
  },
  {
    slug: "time-duration-unit-converter",
    hub: "lifestyle",
    title: "Time Unit Converter (ms, sec, min, hour, day, week, year)",
    description: "Convert durations across milliseconds, seconds, minutes, hours, days and weeks.",
    keywords: ["seconds to hours", "days to minutes", "time unit converter"],
    defaultVal: 24,
    units: [
      { id: "hr", label: "Hours", toBase: 3600 },
      { id: "min", label: "Minutes", toBase: 60 },
      { id: "sec", label: "Seconds", toBase: 1 },
      { id: "ms", label: "Milliseconds", toBase: 0.001 },
      { id: "day", label: "Days", toBase: 86400 },
      { id: "wk", label: "Weeks", toBase: 604800 },
    ],
  },
  {
    slug: "flow-rate-converter",
    hub: "education",
    title: "Fluid Flow Rate Converter (LPM, LPH, GPM, m³/hr, CFM)",
    description: "Convert pump and HVAC flow rates across Litres/min, Litres/hr, GPM and CFM.",
    keywords: ["lpm to gpm", "flow rate converter", "pump flow calculator"],
    defaultVal: 50,
    units: [
      { id: "lpm", label: "Litres/min (LPM)", toBase: 1 },
      { id: "lph", label: "Litres/hour (LPH)", toBase: 1 / 60 },
      { id: "gpm", label: "US Gallons/min (GPM)", toBase: 3.78541 },
      { id: "m3h", label: "m³/hour", toBase: 1000 / 60 },
      { id: "cfm", label: "Cubic Feet/min (CFM)", toBase: 28.3168 },
    ],
  },
  {
    slug: "electric-charge-converter",
    hub: "education",
    title: "Battery & Electric Charge Converter (mAh, Ah, Coulomb, Wh@3.7V)",
    description: "Convert phone/powerbank mAh, Ah and Coulombs for battery capacity comparisons.",
    keywords: ["mah to ah", "coulomb converter", "battery capacity converter"],
    defaultVal: 5000,
    units: [
      { id: "mah", label: "Milliamp-hours (mAh)", toBase: 3.6 },
      { id: "ah", label: "Amp-hours (Ah)", toBase: 3600 },
      { id: "c", label: "Coulombs (C)", toBase: 1 },
    ],
  },
  {
    slug: "sound-decibel-ratio-calculator",
    hub: "education",
    title: "Audio & RF Decibel (dB) Power & Voltage Ratio Calculator",
    description: "Convert dB gain/loss to linear power and voltage ratios for audio and electronics.",
    keywords: ["decibel ratio calculator", "db to power ratio", "gain calculator"],
    defaultVal: 6,
    units: [
      { id: "db", label: "Decibels (dB) — 10*log10 step", toBase: 1 },
      { id: "bel", label: "Bels (B)", toBase: 10 },
    ],
  },
];

const GEOMETRY_PHYSICS_TOOLS: CalcToolDef[] = [
  makeFormulaTool({
    slug: "temperature-scale-converter",
    hub: "lifestyle",
    title: "Temperature Converter (Celsius, Fahrenheit, Kelvin)",
    description: "Convert weather, cooking, fever and lab temperatures across °C, °F and K.",
    keywords: ["celsius to fahrenheit", "fahrenheit to celsius", "kelvin converter"],
    fields: [
      { id: "val", label: "Temperature Value", type: "number", defaultValue: 98.6, step: 0.1 },
      {
        id: "scale",
        label: "Input Scale",
        type: "select",
        defaultValue: "f",
        options: [
          { label: "Fahrenheit (°F)", value: "f" },
          { label: "Celsius (°C)", value: "c" },
          { label: "Kelvin (K)", value: "k" },
        ],
      },
    ],
    compute(v) {
      const val = num(v.val, 98.6);
      const s = String(v.scale);
      const c = s === "c" ? val : s === "f" ? ((val - 32) * 5) / 9 : val - 273.15;
      const f = (c * 9) / 5 + 32;
      const k = c + 273.15;
      return {
        metrics: [
          { label: "Celsius (°C)", value: `${c.toFixed(2)} °C`, highlight: true },
          { label: "Fahrenheit (°F)", value: `${f.toFixed(2)} °F` },
          { label: "Kelvin (K)", value: `${k.toFixed(2)} K` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "circle-area-circumference",
    hub: "education",
    title: "Circle Area, Circumference & Diameter Calculator",
    description: "Calculate circle area, circumference and diameter from radius.",
    keywords: ["circle area calculator", "circumference calculator", "radius to area"],
    formula: "Area = πr²; Circumference = 2πr",
    fields: [{ id: "r", label: "Radius (r)", type: "number", defaultValue: 7, min: 0.001, step: 0.5 }],
    compute(v) {
      const r = Math.max(0.0001, num(v.r, 7));
      return {
        metrics: [
          { label: "Area", value: (Math.PI * r * r).toFixed(4), highlight: true },
          { label: "Circumference", value: (2 * Math.PI * r).toFixed(4) },
          { label: "Diameter", value: (2 * r).toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "triangle-area-heron",
    hub: "education",
    title: "Triangle Area, Perimeter & Angles Calculator (Heron's Formula)",
    description: "Calculate triangle area, perimeter and validity from three side lengths a, b, c.",
    keywords: ["triangle area calculator", "heron formula calculator", "triangle perimeter"],
    fields: [
      { id: "a", label: "Side A", type: "number", defaultValue: 5, min: 0.01, step: 0.5 },
      { id: "b", label: "Side B", type: "number", defaultValue: 6, min: 0.01, step: 0.5 },
      { id: "c", label: "Side C", type: "number", defaultValue: 7, min: 0.01, step: 0.5 },
    ],
    compute(v) {
      const a = num(v.a, 5), b = num(v.b, 6), c = num(v.c, 7);
      if (a + b <= c || a + c <= b || b + c <= a) return { metrics: [], error: "Invalid triangle: sum of any two sides must exceed the third." };
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      return {
        metrics: [
          { label: "Area", value: area.toFixed(4), highlight: true },
          { label: "Perimeter", value: (a + b + c).toFixed(4) },
          { label: "Semi-Perimeter (s)", value: s.toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "pythagoras-hypotenuse-calculator",
    hub: "education",
    title: "Right Triangle & Pythagoras Theorem Calculator",
    description: "Find hypotenuse, area and angles of a right-angled triangle from base and height.",
    keywords: ["pythagoras calculator", "hypotenuse calculator", "right triangle calculator"],
    fields: [
      { id: "base", label: "Base (a)", type: "number", defaultValue: 3, min: 0.01, step: 0.5 },
      { id: "height", label: "Height (b)", type: "number", defaultValue: 4, min: 0.01, step: 0.5 },
    ],
    compute(v) {
      const a = Math.max(0.001, num(v.base, 3));
      const b = Math.max(0.001, num(v.height, 4));
      const c = Math.hypot(a, b);
      const angleA = (Math.atan2(b, a) * 180) / Math.PI;
      return {
        metrics: [
          { label: "Hypotenuse (c)", value: c.toFixed(4), highlight: true },
          { label: "Triangle Area", value: ((a * b) / 2).toFixed(4) },
          { label: "Angles", value: `${angleA.toFixed(2)}° / ${(90 - angleA).toFixed(2)}° / 90°` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "cylinder-volume-surface-area",
    hub: "education",
    title: "Cylinder Volume & Surface Area Calculator",
    description: "Calculate cylinder volume, curved surface area and total surface area.",
    keywords: ["cylinder volume calculator", "surface area of cylinder"],
    fields: [
      { id: "r", label: "Radius (r)", type: "number", defaultValue: 5, min: 0.01, step: 0.5 },
      { id: "h", label: "Height (h)", type: "number", defaultValue: 12, min: 0.01, step: 0.5 },
    ],
    compute(v) {
      const r = Math.max(0.001, num(v.r, 5)), h = Math.max(0.001, num(v.h, 12));
      const vol = Math.PI * r * r * h;
      const csa = 2 * Math.PI * r * h;
      const tsa = csa + 2 * Math.PI * r * r;
      return {
        metrics: [
          { label: "Volume", value: vol.toFixed(4), highlight: true },
          { label: "Curved Surface Area", value: csa.toFixed(4) },
          { label: "Total Surface Area", value: tsa.toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "sphere-volume-surface-area",
    hub: "education",
    title: "Sphere Volume & Surface Area Calculator",
    description: "Calculate sphere volume and surface area from radius.",
    keywords: ["sphere volume calculator", "surface area of sphere"],
    fields: [{ id: "r", label: "Radius (r)", type: "number", defaultValue: 6, min: 0.01, step: 0.5 }],
    compute(v) {
      const r = Math.max(0.001, num(v.r, 6));
      return {
        metrics: [
          { label: "Volume (4/3 πr³)", value: ((4 / 3) * Math.PI * r ** 3).toFixed(4), highlight: true },
          { label: "Surface Area (4πr²)", value: (4 * Math.PI * r * r).toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "cone-volume-slant-height",
    hub: "education",
    title: "Cone Volume, Slant Height & Surface Area Calculator",
    description: "Compute right circular cone volume, slant height and total surface area.",
    keywords: ["cone volume calculator", "cone slant height"],
    fields: [
      { id: "r", label: "Base Radius (r)", type: "number", defaultValue: 4, min: 0.01, step: 0.5 },
      { id: "h", label: "Vertical Height (h)", type: "number", defaultValue: 9, min: 0.01, step: 0.5 },
    ],
    compute(v) {
      const r = Math.max(0.001, num(v.r, 4)), h = Math.max(0.001, num(v.h, 9));
      const l = Math.hypot(r, h);
      const vol = (Math.PI * r * r * h) / 3;
      const tsa = Math.PI * r * (r + l);
      return {
        metrics: [
          { label: "Volume", value: vol.toFixed(4), highlight: true },
          { label: "Slant Height (l)", value: l.toFixed(4) },
          { label: "Total Surface Area", value: tsa.toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "quadratic-equation-solver",
    hub: "education",
    title: "Quadratic Equation Solver (ax² + bx + c = 0)",
    description: "Solve quadratic equations for real or complex roots and discriminant.",
    keywords: ["quadratic equation solver", "roots calculator", "discriminant calculator"],
    fields: [
      { id: "a", label: "Coefficient a", type: "number", defaultValue: 1, step: 0.5 },
      { id: "b", label: "Coefficient b", type: "number", defaultValue: -5, step: 0.5 },
      { id: "c", label: "Constant c", type: "number", defaultValue: 6, step: 0.5 },
    ],
    compute(v) {
      const a = num(v.a, 1), b = num(v.b, -5), c = num(v.c, 6);
      if (a === 0) return { metrics: [], error: "Coefficient 'a' cannot be 0 for a quadratic equation." };
      const d = b * b - 4 * a * c;
      const roots = d >= 0
        ? `${((-b + Math.sqrt(d)) / (2 * a)).toFixed(4)} and ${((-b - Math.sqrt(d)) / (2 * a)).toFixed(4)}`
        : `${(-b / (2 * a)).toFixed(3)} ± ${(Math.sqrt(-d) / (2 * a)).toFixed(3)}i`;
      return {
        metrics: [
          { label: "Roots (x₁, x₂)", value: roots, highlight: true },
          { label: "Discriminant (b² − 4ac)", value: d.toFixed(4) },
          { label: "Root Nature", value: d > 0 ? "Two distinct real roots" : d === 0 ? "One repeated real root" : "Complex conjugate roots" },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "lcm-gcd-hcf-calculator",
    hub: "education",
    title: "LCM & HCF (GCD) Calculator for Two Numbers",
    description: "Find Least Common Multiple (LCM) and Highest Common Factor (HCF/GCD) instantly.",
    keywords: ["lcm calculator", "hcf calculator", "gcd calculator"],
    fields: [
      { id: "a", label: "First Integer", type: "number", defaultValue: 24, min: 1, step: 1 },
      { id: "b", label: "Second Integer", type: "number", defaultValue: 36, min: 1, step: 1 },
    ],
    compute(v) {
      let a = Math.abs(Math.round(num(v.a, 24)));
      let b = Math.abs(Math.round(num(v.b, 36)));
      if (!a || !b) return { metrics: [], error: "Enter two non-zero integers." };
      const origA = a, origB = b;
      while (b !== 0) { const t = b; b = a % b; a = t; }
      const gcd = a;
      const lcm = (origA * origB) / gcd;
      return {
        metrics: [
          { label: "LCM", value: lcm.toLocaleString("en-IN"), highlight: true },
          { label: "HCF / GCD", value: gcd.toLocaleString("en-IN"), highlight: true },
          { label: "Co-prime?", value: gcd === 1 ? "Yes" : "No" },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "prime-factorization-checker",
    hub: "education",
    title: "Prime Number Checker & Prime Factorization",
    description: "Check if an integer is prime and get its complete prime factor breakdown.",
    keywords: ["prime number checker", "prime factorization calculator"],
    fields: [{ id: "n", label: "Positive Integer (up to 10⁹)", type: "number", defaultValue: 360, min: 2, max: 1000000000, step: 1 }],
    compute(v) {
      let n = Math.floor(num(v.n, 360));
      if (n < 2) return { metrics: [], error: "Enter an integer >= 2." };
      const orig = n;
      const factors: number[] = [];
      for (let d = 2; d * d <= n; d++) {
        while (n % d === 0) { factors.push(d); n /= d; }
      }
      if (n > 1) factors.push(n);
      const isPrime = factors.length === 1;
      return {
        metrics: [
          { label: "Is Prime?", value: isPrime ? "Yes (Prime)" : "No (Composite)", highlight: true },
          { label: "Prime Factors", value: factors.join(" × ") },
          { label: "Number Checked", value: orig.toLocaleString("en-IN") },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "permutation-combination-ncr-npr",
    hub: "education",
    title: "Permutation (nPr) & Combination (nCr) Calculator",
    description: "Compute nCr combinations and nPr permutations for probability and exam problems.",
    keywords: ["ncr calculator", "npr calculator", "permutation combination calculator"],
    fields: [
      { id: "n", label: "Total Items (n)", type: "number", defaultValue: 10, min: 0, max: 170, step: 1 },
      { id: "r", label: "Selected Items (r)", type: "number", defaultValue: 3, min: 0, max: 170, step: 1 },
    ],
    compute(v) {
      const n = Math.floor(num(v.n, 10)), r = Math.floor(num(v.r, 3));
      if (n < 0 || r < 0 || r > n) return { metrics: [], error: "Ensure 0 ≤ r ≤ n." };
      let npr = 1;
      for (let i = 0; i < r; i++) npr *= n - i;
      let rFact = 1;
      for (let i = 2; i <= r; i++) rFact *= i;
      const ncr = npr / rFact;
      return {
        metrics: [
          { label: "Combinations (nCr)", value: Math.round(ncr).toLocaleString("en-IN"), highlight: true },
          { label: "Permutations (nPr)", value: Math.round(npr).toLocaleString("en-IN") },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "statistics-mean-median-stddev",
    hub: "education",
    title: "Statistics Calculator (Mean, Median, Mode, Variance & Std Dev)",
    description: "Paste comma-separated numbers to compute mean, median, range, variance and standard deviation.",
    keywords: ["standard deviation calculator", "mean median calculator", "variance calculator"],
    fields: [{ id: "data", label: "Comma-Separated Numbers", type: "text", defaultValue: "12, 15, 18, 22, 25, 30, 30" }],
    compute(v) {
      const nums = String(v.data || "").split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n));
      if (!nums.length) return { metrics: [], error: "Enter at least one valid number." };
      const sorted = [...nums].sort((a, b) => a - b);
      const mean = nums.reduce((s, x) => s + x, 0) / nums.length;
      const mid = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const variance = nums.reduce((s, x) => s + (x - mean) ** 2, 0) / nums.length;
      return {
        metrics: [
          { label: "Mean (Average)", value: mean.toFixed(4), highlight: true },
          { label: "Median", value: median.toFixed(4) },
          { label: "Std Deviation (σ)", value: Math.sqrt(variance).toFixed(4) },
        ],
        breakdown: [
          { label: "Count", value: String(nums.length) },
          { label: "Min / Max", value: `${sorted[0]} / ${sorted[sorted.length - 1]}` },
          { label: "Variance (σ²)", value: variance.toFixed(4) },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "aspect-ratio-resolution-calculator",
    hub: "lifestyle",
    title: "Aspect Ratio & Image/Video Resolution Scaler",
    description: "Calculate simplified aspect ratio (16:9, 4:3, 1:1) and proportional scaled dimensions.",
    keywords: ["aspect ratio calculator", "image resize ratio", "16:9 dimensions calculator"],
    fields: [
      { id: "w", label: "Original Width (px)", type: "number", defaultValue: 1920, min: 1, step: 10 },
      { id: "h", label: "Original Height (px)", type: "number", defaultValue: 1080, min: 1, step: 10 },
      { id: "targetW", label: "Target Width (px)", type: "number", defaultValue: 1280, min: 1, step: 10 },
    ],
    compute(v) {
      let a = Math.max(1, Math.round(num(v.w, 1920))), b = Math.max(1, Math.round(num(v.h, 1080)));
      const tw = Math.max(1, Math.round(num(v.targetW, 1280)));
      let x = a, y = b;
      while (y !== 0) { const t = y; y = x % y; x = t; }
      const scaledH = Math.round((tw * b) / a);
      return {
        metrics: [
          { label: "Aspect Ratio", value: `${a / x}:${b / x}`, highlight: true },
          { label: "Scaled Dimensions", value: `${tw} × ${scaledH} px`, highlight: true },
          { label: "Megapixels", value: `${((a * b) / 1e6).toFixed(2)} MP` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "ohms-law-power-calculator",
    hub: "education",
    title: "Ohm's Law & DC Electrical Power Calculator (V, I, R, P)",
    description: "Calculate Voltage, Current, Resistance and Power in Watts from Voltage and Resistance.",
    keywords: ["ohms law calculator", "voltage current resistance calculator"],
    fields: [
      { id: "volts", label: "Voltage (V)", type: "number", defaultValue: 12, min: 0.01, step: 1 },
      { id: "ohms", label: "Resistance (Ω)", type: "number", defaultValue: 4, min: 0.01, step: 0.5 },
    ],
    compute(v) {
      const V = Math.max(0.001, num(v.volts, 12)), R = Math.max(0.001, num(v.ohms, 4));
      const I = V / R;
      const P = V * I;
      return {
        metrics: [
          { label: "Current (I = V/R)", value: `${I.toFixed(3)} A`, highlight: true },
          { label: "Power (P = V×I)", value: `${P.toFixed(3)} W`, highlight: true },
          { label: "Voltage / Resistance", value: `${V} V / ${R} Ω` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "voltage-divider-calculator",
    hub: "education",
    title: "Resistor Voltage Divider Calculator (Vout)",
    description: "Calculate output voltage Vout from Vin, R1 and R2 resistor values.",
    keywords: ["voltage divider calculator", "vout resistor calculator"],
    fields: [
      { id: "vin", label: "Input Voltage Vin (V)", type: "number", defaultValue: 12, min: 0.1, step: 0.5 },
      { id: "r1", label: "R1 (Ω)", type: "number", defaultValue: 10000, min: 1, step: 100 },
      { id: "r2", label: "R2 (Ω)", type: "number", defaultValue: 10000, min: 1, step: 100 },
    ],
    compute(v) {
      const vin = num(v.vin, 12), r1 = Math.max(1, num(v.r1, 10000)), r2 = Math.max(1, num(v.r2, 10000));
      const vout = vin * (r2 / (r1 + r2));
      return {
        metrics: [
          { label: "Output Voltage (Vout)", value: `${vout.toFixed(3)} V`, highlight: true },
          { label: "Divider Current", value: `${((vin / (r1 + r2)) * 1000).toFixed(3)} mA` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "three-phase-power-kva-kw",
    hub: "education",
    title: "kVA to kW & 3-Phase Electrical Load Calculator",
    description: "Convert kVA generator/transformer rating to usable kW and 3-phase current (Amps).",
    keywords: ["kva to kw calculator", "3 phase current calculator", "generator load calculator"],
    fields: [
      { id: "kva", label: "Apparent Power (kVA)", type: "number", defaultValue: 25, min: 0.5, step: 1 },
      { id: "pf", label: "Power Factor (cos φ)", type: "number", defaultValue: 0.8, min: 0.1, max: 1, step: 0.05 },
      { id: "volts", label: "Line Voltage (V)", type: "number", defaultValue: 415, min: 110, step: 5 },
    ],
    compute(v) {
      const kva = num(v.kva, 25), pf = Math.min(1, Math.max(0.1, num(v.pf, 0.8))), V = Math.max(1, num(v.volts, 415));
      const kw = kva * pf;
      const amps = (kva * 1000) / (Math.sqrt(3) * V);
      return {
        metrics: [
          { label: "Real Power (kW)", value: `${kw.toFixed(2)} kW`, highlight: true },
          { label: "3-Phase Line Current", value: `${amps.toFixed(2)} A` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "download-time-estimator",
    hub: "lifestyle",
    title: "File Download & Upload Time Calculator",
    description: "Estimate how long a file (MB/GB) takes to download or upload at your internet speed (Mbps).",
    keywords: ["download time calculator", "upload time calculator", "file transfer time"],
    fields: [
      { id: "gb", label: "File Size (GB)", type: "number", defaultValue: 4.5, min: 0.01, step: 0.5 },
      { id: "mbps", label: "Connection Speed (Mbps)", type: "number", defaultValue: 50, min: 0.5, step: 5 },
    ],
    compute(v) {
      const bits = num(v.gb, 4.5) * 8 * 1000; // Megabits
      const sec = bits / Math.max(0.1, num(v.mbps, 50));
      const mins = Math.floor(sec / 60);
      const rem = Math.round(sec % 60);
      return {
        metrics: [
          { label: "Estimated Transfer Time", value: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m ${rem}s`, highlight: true },
          { label: "Effective Speed", value: `${(num(v.mbps, 50) / 8).toFixed(2)} MB/s` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "kinematics-speed-distance-time",
    hub: "education",
    title: "Speed, Distance & Time Calculator (Physics & Aptitude)",
    description: "Calculate travel time, average speed in km/h and m/s from distance and duration.",
    keywords: ["speed distance time calculator", "average speed calculator"],
    fields: [
      { id: "km", label: "Distance (km)", type: "number", defaultValue: 180, min: 0.1, step: 5 },
      { id: "hours", label: "Time Taken (Hours)", type: "number", defaultValue: 3, min: 0.05, step: 0.25 },
    ],
    compute(v) {
      const km = num(v.km, 180), h = Math.max(0.01, num(v.hours, 3));
      const kmh = km / h;
      return {
        metrics: [
          { label: "Average Speed (km/h)", value: `${kmh.toFixed(2)} km/h`, highlight: true },
          { label: "Speed in m/s", value: `${(kmh / 3.6).toFixed(2)} m/s` },
          { label: "Pace (min/km)", value: kmh > 0 ? `${(60 / kmh).toFixed(2)} min/km` : "—" },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "kinetic-potential-energy-calculator",
    hub: "education",
    title: "Kinetic & Gravitational Potential Energy Calculator",
    description: "Compute Kinetic Energy (½mv²) and Potential Energy (mgh) in Joules.",
    keywords: ["kinetic energy calculator", "potential energy calculator"],
    fields: [
      { id: "mass", label: "Mass (kg)", type: "number", defaultValue: 10, min: 0.01, step: 1 },
      { id: "vel", label: "Velocity (m/s)", type: "number", defaultValue: 15, min: 0, step: 1 },
      { id: "height", label: "Height (m)", type: "number", defaultValue: 20, min: 0, step: 1 },
    ],
    compute(v) {
      const m = num(v.mass, 10), vel = num(v.vel, 15), h = num(v.height, 20);
      const ke = 0.5 * m * vel * vel;
      const pe = m * 9.80665 * h;
      return {
        metrics: [
          { label: "Kinetic Energy (KE)", value: `${ke.toFixed(2)} J`, highlight: true },
          { label: "Potential Energy (PE)", value: `${pe.toFixed(2)} J` },
          { label: "Total Mechanical Energy", value: `${(ke + pe).toFixed(2)} J` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "wavelength-frequency-calculator",
    hub: "education",
    title: "Wave Speed, Frequency & Wavelength Calculator (v = fλ)",
    description: "Calculate electromagnetic or sound wavelength from speed and frequency.",
    keywords: ["wavelength calculator", "frequency to wavelength"],
    fields: [
      { id: "speed", label: "Wave Speed (m/s, Light = 299792458)", type: "number", defaultValue: 299792458, min: 1 },
      { id: "freqMhz", label: "Frequency (MHz)", type: "number", defaultValue: 100, min: 0.001, step: 1 },
    ],
    compute(v) {
      const c = num(v.speed, 299792458), f = Math.max(1e-6, num(v.freqMhz, 100)) * 1e6;
      const lambda = c / f;
      return {
        metrics: [
          { label: "Wavelength (λ)", value: `${lambda.toFixed(4)} m`, highlight: true },
          { label: "Period (T = 1/f)", value: `${(1e9 / f).toFixed(3)} ns` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "percentage-change-difference",
    hub: "education",
    title: "Percentage Change, Increase & Decrease Calculator",
    description: "Calculate exact percentage increase, decrease and absolute difference between two numbers.",
    keywords: ["percentage change calculator", "percentage increase calculator", "percentage decrease"],
    fields: [
      { id: "oldVal", label: "Initial Value", type: "number", defaultValue: 1200, step: 10 },
      { id: "newVal", label: "New Value", type: "number", defaultValue: 1500, step: 10 },
    ],
    compute(v) {
      const o = num(v.oldVal, 1200), n = num(v.newVal, 1500);
      if (o === 0) return { metrics: [], error: "Initial value cannot be 0." };
      const diff = n - o;
      const pct = (diff / Math.abs(o)) * 100;
      return {
        metrics: [
          { label: "Percentage Change", value: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`, highlight: true },
          { label: "Absolute Difference", value: `${diff >= 0 ? "+" : ""}${diff.toLocaleString("en-IN")}` },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "ratio-proportion-simplifier",
    hub: "education",
    title: "Ratio Simplifier & Proportion Solver (A : B = C : X)",
    description: "Simplify any two-number ratio A:B and solve proportional value X.",
    keywords: ["ratio calculator", "ratio simplifier", "proportion solver"],
    fields: [
      { id: "a", label: "Ratio Part A", type: "number", defaultValue: 16, min: 1, step: 1 },
      { id: "b", label: "Ratio Part B", type: "number", defaultValue: 24, min: 1, step: 1 },
      { id: "c", label: "Scale A to C", type: "number", defaultValue: 40, min: 1, step: 1 },
    ],
    compute(v) {
      const a = Math.max(1, Math.round(num(v.a, 16))), b = Math.max(1, Math.round(num(v.b, 24))), c = num(v.c, 40);
      let x = a, y = b;
      while (y !== 0) { const t = y; y = x % y; x = t; }
      const solved = (c * b) / a;
      return {
        metrics: [
          { label: "Simplified Ratio", value: `${a / x} : ${b / x}`, highlight: true },
          { label: "Proportional Value (X)", value: solved.toFixed(3), highlight: true },
        ],
      };
    },
  }),
  makeFormulaTool({
    slug: "logarithm-exponent-calculator",
    hub: "education",
    title: "Logarithm (log10, ln, custom base) & Power Calculator",
    description: "Calculate log10, natural log (ln), custom base logarithm and x^y exponent.",
    keywords: ["log calculator", "natural log ln calculator", "exponent calculator"],
    fields: [
      { id: "x", label: "Number (x > 0)", type: "number", defaultValue: 100, min: 0.0001, step: 1 },
      { id: "base", label: "Custom Log Base (b > 0, b ≠ 1)", type: "number", defaultValue: 2, min: 0.01, step: 1 },
    ],
    compute(v) {
      const x = num(v.x, 100), base = num(v.base, 2);
      if (x <= 0 || base <= 0 || base === 1) return { metrics: [], error: "Ensure x > 0, base > 0 and base ≠ 1." };
      return {
        metrics: [
          { label: `log_${base}(${x})`, value: (Math.log(x) / Math.log(base)).toFixed(6), highlight: true },
          { label: "log₁₀(x)", value: Math.log10(x).toFixed(6) },
          { label: "ln(x) (Base e)", value: Math.log(x).toFixed(6) },
        ],
      };
    },
  }),
];

export const unitMathPackLifestyle: CalcToolDef[] = [
  ...UNIT_SPECS.filter((s) => s.hub === "lifestyle").map(makeLinearUnitTool),
  ...GEOMETRY_PHYSICS_TOOLS.filter((t) => t.hub === "lifestyle"),
];

export const unitMathPackEducation: CalcToolDef[] = [
  ...UNIT_SPECS.filter((s) => s.hub === "education").map(makeLinearUnitTool),
  ...GEOMETRY_PHYSICS_TOOLS.filter((t) => t.hub === "education"),
];
