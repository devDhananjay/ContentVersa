import { unitPairTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

interface UnitSpec {
  slug: string;
  title: string;
  from: string;
  to: string;
  factor: number;
  def?: number;
  dec?: number;
  kw: string[];
}

const PAIRS: UnitSpec[] = [
  // Time, Data & Mass Cross-Pairs
  { slug: "weeks-to-seconds-converter", title: "Weeks to Seconds Converter", from: "Weeks", to: "Seconds", factor: 604800, def: 2, dec: 0, kw: ["weeks to seconds", "cache ttl"] },
  { slug: "seconds-to-weeks-converter", title: "Seconds to Weeks Converter", from: "Seconds", to: "Weeks", factor: 1 / 604800, def: 1209600, dec: 3, kw: ["seconds to weeks", "uptime"] },
  { slug: "years-to-seconds-365d-converter", title: "Years (365d) to Seconds Converter", from: "Years (365d)", to: "Seconds", factor: 31536000, def: 1, dec: 0, kw: ["years to seconds", "31536000"] },
  { slug: "seconds-to-years-365d-converter", title: "Seconds to Years (365d) Converter", from: "Seconds", to: "Years (365d)", factor: 1 / 31536000, def: 1e8, dec: 4, kw: ["seconds to years", "time"] },
  { slug: "centuries-to-days-converter", title: "Centuries to Days (365.25d/yr) Converter", from: "Centuries", to: "Days", factor: 36525, def: 1, dec: 0, kw: ["centuries to days", "calendar"] },
  { slug: "kb-to-bits-data-converter", title: "Kilobytes (KB) to Bits Converter", from: "KB", to: "Bits", factor: 8000, def: 10, dec: 0, kw: ["kb to bits", "network"] },
  { slug: "mb-to-bits-data-converter", title: "Megabytes (MB) to Bits Converter", from: "MB", to: "Bits", factor: 8e6, def: 5, dec: 0, kw: ["mb to bits", "data"] },
  { slug: "tib-to-bytes-binary-converter", title: "Tebibytes (TiB) to Bytes Converter", from: "TiB", to: "Bytes", factor: 1099511627776, def: 1, dec: 0, kw: ["tib to bytes", "storage"] },
  { slug: "milligrams-to-oz-converter", title: "Milligrams (mg) to Ounces (oz) Converter", from: "Milligrams (mg)", to: "Ounces (oz)", factor: 1 / 28349.523, def: 5000, dec: 5, kw: ["mg to oz", "nutrition"] },
  { slug: "pounds-to-milligrams-converter", title: "Pounds (lb) to Milligrams (mg) Converter", from: "Pounds (lb)", to: "Milligrams (mg)", factor: 453592.37, def: 0.5, dec: 0, kw: ["lbs to mg", "dosage"] },
  { slug: "stones-to-grams-converter", title: "UK Stones (st) to Grams (g) Converter", from: "Stones (st)", to: "Grams (g)", factor: 6350.2932, def: 10, dec: 0, kw: ["stones to grams", "weight"] },
  { slug: "troy-oz-to-pounds-converter", title: "Troy Ounces (ozt) to Avoirdupois Pounds (lb)", from: "Troy Ounces (ozt)", to: "Pounds (lb)", factor: 0.0685714, def: 100, dec: 3, kw: ["troy oz to lbs", "silver bullion"] },
  { slug: "pounds-to-troy-oz-converter", title: "Avoirdupois Pounds (lb) to Troy Ounces (ozt)", from: "Pounds (lb)", to: "Troy Ounces (ozt)", factor: 14.583333, def: 10, dec: 3, kw: ["lbs to troy oz", "gold"] },

  // Speed, Flow, Density & Mechanics
  { slug: "km-h-to-yd-sec-speed-converter", title: "km/h to Yards/Second (yd/s) Speed Converter", from: "km/h", to: "yd/s", factor: 0.303813, def: 100, dec: 2, kw: ["kmh to yd/s", "speed"] },
  { slug: "yd-sec-to-km-h-speed-converter", title: "Yards/Second (yd/s) to km/h Speed Converter", from: "yd/s", to: "km/h", factor: 3.29184, def: 10, dec: 2, kw: ["yd/s to kmh", "sprint"] },
  { slug: "mph-to-cm-sec-speed-converter", title: "mph to Centimeters/Second (cm/s) Converter", from: "mph", to: "cm/s", factor: 44.704, def: 10, dec: 1, kw: ["mph to cm/s", "speed"] },
  { slug: "ft-min-to-m-sec-speed-converter", title: "Feet/Min (fpm) to Meters/Second (m/s) Converter", from: "ft/min", to: "m/s", factor: 0.00508, def: 600, dec: 3, kw: ["fpm to m/s", "airflow"] },
  { slug: "m-sec-to-ft-min-speed-converter", title: "Meters/Second (m/s) to Feet/Min (fpm) Converter", from: "m/s", to: "ft/min", factor: 196.8504, def: 5, dec: 1, kw: ["m/s to fpm", "duct velocity"] },
  { slug: "knots-to-ft-sec-speed-converter", title: "Knots (kt) to Feet/Second (ft/s) Converter", from: "Knots (kt)", to: "ft/s", factor: 1.6878099, def: 20, dec: 2, kw: ["knots to ft/s", "aviation"] },
  { slug: "ft-sec-to-knots-speed-converter", title: "Feet/Second (ft/s) to Knots (kt) Converter", from: "ft/s", to: "Knots (kt)", factor: 0.5924838, def: 100, dec: 2, kw: ["ft/s to knots", "marine"] },
  { slug: "lb-ft3-to-g-cm3-density-converter", title: "lb/ft³ to g/cm³ Material Density Converter", from: "lb/ft³", to: "g/cm³", factor: 0.01601846, def: 62.4, dec: 4, kw: ["lb/ft3 to g/cm3", "density"] },
  { slug: "g-cm3-to-lb-ft3-density-converter", title: "g/cm³ to lb/ft³ Material Density Converter", from: "g/cm³", to: "lb/ft³", factor: 62.42796, def: 1.0, dec: 2, kw: ["g/cm3 to lb/ft3", "specific gravity"] },
  { slug: "lbf-ft-to-kgf-m-torque-converter", title: "lbf·ft to kgf·m Torque Converter", from: "lbf·ft", to: "kgf·m", factor: 0.138255, def: 100, dec: 3, kw: ["lb ft to kgf m", "torque"] },
  { slug: "kgf-m-to-lbf-ft-torque-converter", title: "kgf·m to lbf·ft Torque Converter", from: "kgf·m", to: "lbf·ft", factor: 7.233014, def: 10, dec: 2, kw: ["kgf m to lb ft", "wrench"] },
  { slug: "nm-to-ozf-in-torque-converter", title: "Newton-Meters (N·m) to ozf·in Stepper Torque Converter", from: "N·m", to: "ozf·in", factor: 141.61193, def: 0.5, dec: 1, kw: ["nm to oz in", "nema17 stepper"] },
  { slug: "ozf-in-to-nm-torque-converter", title: "ozf·in to Newton-Meters (N·m) Stepper Torque Converter", from: "ozf·in", to: "N·m", factor: 0.00706155, def: 70, dec: 4, kw: ["oz in to nm", "cnc motor"] },
  { slug: "ft-sec2-to-g-force-converter", title: "ft/s² Acceleration to G-Force (g) Converter", from: "ft/s²", to: "g (Gravity)", factor: 0.03108095, def: 64.35, dec: 3, kw: ["ft/s2 to g", "acceleration"] },
  { slug: "g-force-to-ft-sec2-converter", title: "G-Force (g) to ft/s² Acceleration Converter", from: "g (Gravity)", to: "ft/s²", factor: 32.17405, def: 2, dec: 2, kw: ["g to ft/s2", "physics"] },
  { slug: "lpm-to-ml-sec-flow-converter", title: "Liters/Min (L/min) to mL/Second Converter", from: "L/min", to: "mL/s", factor: 1000 / 60, def: 3, dec: 2, kw: ["lpm to ml/s", "flow"] },
  { slug: "ml-sec-to-lpm-flow-converter", title: "mL/Second to Liters/Min (L/min) Converter", from: "mL/s", to: "L/min", factor: 0.06, def: 50, dec: 2, kw: ["ml/s to lpm", "dispensing"] },
  { slug: "gph-us-to-lpm-flow-converter", title: "US Gallons/Hour (GPH) to Liters/Min (L/min) Converter", from: "US GPH", to: "L/min", factor: 0.0630902, def: 60, dec: 3, kw: ["gph to lpm", "fuel flow"] },
  { slug: "lpm-to-gph-us-flow-converter", title: "Liters/Min (L/min) to US Gallons/Hour (GPH) Converter", from: "L/min", to: "US GPH", factor: 15.850323, def: 10, dec: 2, kw: ["lpm to gph", "pump"] },
  { slug: "m3-hr-to-cfm-airflow-converter", title: "m³/hr to CFM (ft³/min) Ventilation Converter", from: "m³/hr", to: "CFM", factor: 0.5885778, def: 500, dec: 1, kw: ["m3/hr to cfm", "exhaust fan"] },
  { slug: "cfm-to-m3-hr-airflow-converter", title: "CFM (ft³/min) to m³/hr Ventilation Converter", from: "CFM", to: "m³/hr", factor: 1.6990108, def: 300, dec: 1, kw: ["cfm to m3/hr", "hvac"] },
];

export const calc: CalcToolDef[] = PAIRS.map((p) =>
  unitPairTool({
    slug: p.slug,
    hub: "lifestyle",
    title: p.title,
    description: `Convert ${p.from} to ${p.to} accurately with instant precision.`,
    keywords: p.kw,
    fromUnit: p.from,
    toUnit: p.to,
    factor: p.factor,
    offset: 0,
    defaultVal: p.def ?? 1,
    decimals: p.dec ?? 4,
  })
);
