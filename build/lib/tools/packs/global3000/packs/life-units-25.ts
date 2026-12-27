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
  // Length, Area, Volume, Mass & Flow Cross-Pairs
  { slug: "km-to-inches-converter", title: "Kilometers (km) to Inches (in) Converter", from: "km", to: "Inches (in)", factor: 39370.0787, def: 1, dec: 1, kw: ["km to inches", "length"] },
  { slug: "inches-to-km-converter", title: "Inches (in) to Kilometers (km) Converter", from: "Inches (in)", to: "km", factor: 0.0000254, def: 50000, dec: 4, kw: ["inches to km", "length"] },
  { slug: "miles-to-cm-converter", title: "Miles (mi) to Centimeters (cm) Converter", from: "Miles (mi)", to: "cm", factor: 160934.4, def: 1, dec: 1, kw: ["miles to cm", "length"] },
  { slug: "nautical-miles-to-inches-converter", title: "Nautical Miles (NM) to Inches (in) Converter", from: "NM", to: "Inches (in)", factor: 72913.386, def: 1, dec: 1, kw: ["nm to inches", "aviation"] },
  { slug: "fathoms-to-km-converter", title: "Fathoms to Kilometers (km) Ocean Depth Converter", from: "Fathoms", to: "km", factor: 0.0018288, def: 1000, dec: 4, kw: ["fathoms to km", "ocean"] },
  { slug: "km-to-fathoms-converter", title: "Kilometers (km) to Fathoms Converter", from: "km", to: "Fathoms", factor: 546.80665, def: 5, dec: 1, kw: ["km to fathoms", "marine"] },
  { slug: "chains-to-yards-converter", title: "Gunter's Chains to Yards (yd) Converter", from: "Chains", to: "Yards (yd)", factor: 22, def: 5, dec: 0, kw: ["chains to yards", "cricket pitch"] },
  { slug: "yards-to-chains-converter", title: "Yards (yd) to Gunter's Chains Converter", from: "Yards (yd)", to: "Chains", factor: 1 / 22, def: 220, dec: 2, kw: ["yards to chains", "survey"] },
  { slug: "sq-miles-to-sq-feet-converter", title: "Square Miles (mi²) to Square Feet (ft²) Converter", from: "mi²", to: "ft²", factor: 27878400, def: 1, dec: 0, kw: ["sq miles to sq ft", "area"] },
  { slug: "sq-feet-to-sq-miles-converter", title: "Square Feet (ft²) to Square Miles (mi²) Converter", from: "ft²", to: "mi²", factor: 1 / 27878400, def: 1000000, dec: 6, kw: ["sq ft to sq miles", "area"] },
  { slug: "sq-km-to-sq-feet-converter", title: "Square Kilometers (km²) to Square Feet (ft²) Converter", from: "km²", to: "ft²", factor: 10763910.4, def: 1, dec: 0, kw: ["sq km to sq ft", "area"] },
  { slug: "sq-feet-to-sq-km-converter", title: "Square Feet (ft²) to Square Kilometers (km²) Converter", from: "ft²", to: "km²", factor: 9.290304e-8, def: 500000, dec: 6, kw: ["sq ft to sq km", "area"] },
  { slug: "cubic-meters-to-ml-converter", title: "Cubic Meters (m³) to Milliliters (mL) Converter", from: "m³", to: "mL", factor: 1e6, def: 0.5, dec: 0, kw: ["m3 to ml", "volume"] },
  { slug: "ml-to-cubic-meters-converter", title: "Milliliters (mL) to Cubic Meters (m³) Converter", from: "mL", to: "m³", factor: 1e-6, def: 50000, dec: 4, kw: ["ml to m3", "volume"] },
  { slug: "cubic-yards-to-uk-gallons-converter", title: "Cubic Yards (yd³) to UK Imperial Gallons Converter", from: "yd³", to: "UK Gallons", factor: 168.1786, def: 2, dec: 2, kw: ["cubic yards to uk gallons", "volume"] },
  { slug: "uk-gallons-to-cubic-yards-converter", title: "UK Imperial Gallons to Cubic Yards (yd³) Converter", from: "UK Gallons", to: "yd³", factor: 0.0059461, def: 500, dec: 4, kw: ["uk gallons to cubic yards", "tank"] },
  { slug: "cubic-feet-to-uk-gallons-converter", title: "Cubic Feet (ft³) to UK Imperial Gallons Converter", from: "ft³", to: "UK Gallons", factor: 6.228835, def: 10, dec: 3, kw: ["cubic feet to uk gallons", "volume"] },
  { slug: "uk-gallons-to-cubic-feet-converter", title: "UK Imperial Gallons to Cubic Feet (ft³) Converter", from: "UK Gallons", to: "ft³", factor: 0.1605437, def: 100, dec: 3, kw: ["uk gallons to cubic feet", "tank"] },
  { slug: "us-quarts-to-cubic-feet-converter", title: "US Quarts to Cubic Feet (ft³) Converter", from: "US Quarts", to: "ft³", factor: 0.0334201, def: 30, dec: 4, kw: ["quarts to cubic feet", "volume"] },
  { slug: "cubic-feet-to-us-quarts-converter", title: "Cubic Feet (ft³) to US Quarts Converter", from: "ft³", to: "US Quarts", factor: 29.92208, def: 2, dec: 2, kw: ["cubic feet to quarts", "volume"] },
  { slug: "metric-tonnes-to-grams-converter", title: "Metric Tonnes (t) to Grams (g) Converter", from: "Metric Tonnes (t)", to: "Grams (g)", factor: 1e6, def: 1.5, dec: 0, kw: ["tonnes to grams", "mass"] },
  { slug: "grams-to-metric-tonnes-converter", title: "Grams (g) to Metric Tonnes (t) Converter", from: "Grams (g)", to: "Metric Tonnes (t)", factor: 1e-6, def: 250000, dec: 4, kw: ["grams to tonnes", "mass"] },
  { slug: "carats-to-oz-converter", title: "Gemstone Carats (ct) to Ounces (oz) Converter", from: "Carats (ct)", to: "Ounces (oz)", factor: 0.00705479, def: 50, dec: 4, kw: ["carats to oz", "gem"] },
  { slug: "oz-to-carats-converter", title: "Ounces (oz) to Gemstone Carats (ct) Converter", from: "Ounces (oz)", to: "Carats (ct)", factor: 141.7476, def: 1, dec: 2, kw: ["oz to carats", "diamond"] },
  { slug: "liters-hr-to-m3-hr-converter", title: "Liters/Hour (L/h) to m³/hr Flow Converter", from: "Liters/Hour (L/h)", to: "m³/hr", factor: 0.001, def: 2500, dec: 3, kw: ["l/h to m3/hr", "pump"] },
  { slug: "m3-hr-to-liters-hr-converter", title: "m³/hr to Liters/Hour (L/h) Flow Converter", from: "m³/hr", to: "Liters/Hour (L/h)", factor: 1000, def: 5, dec: 0, kw: ["m3/hr to l/h", "filtration"] },
  { slug: "coulombs-to-faradays-converter", title: "Coulombs (C) to Faradays (F_const) Electrochem Converter", from: "Coulombs (C)", to: "Faradays", factor: 1 / 96485.332, def: 96485.33, dec: 4, kw: ["coulombs to faradays", "electrochemistry"] },
  { slug: "faradays-to-coulombs-converter", title: "Faradays (F_const) to Coulombs (C) Converter", from: "Faradays", to: "Coulombs (C)", factor: 96485.332, def: 2, dec: 1, kw: ["faradays to coulombs", "electrolysis"] },
  { slug: "lux-to-phot-converter", title: "Lux (lx) to Phot (ph) Illuminance Converter", from: "Lux (lx)", to: "Phot (ph)", factor: 0.0001, def: 5000, dec: 4, kw: ["lux to phot", "optics"] },
  { slug: "m-sec-to-cm-sec-speed-converter", title: "Meters/Second (m/s) to cm/s Speed Converter", from: "m/s", to: "cm/s", factor: 100, def: 2.5, dec: 1, kw: ["m/s to cm/s", "physics"] },
  { slug: "cm-sec-to-m-sec-speed-converter", title: "cm/s to Meters/Second (m/s) Speed Converter", from: "cm/s", to: "m/s", factor: 0.01, def: 250, dec: 3, kw: ["cm/s to m/s", "lab"] },
  { slug: "knots-to-cm-sec-speed-converter", title: "Knots (kt) to cm/s Ocean Current Converter", from: "Knots (kt)", to: "cm/s", factor: 51.44444, def: 2, dec: 2, kw: ["knots to cm/s", "ocean current"] },
  { slug: "us-bushels-to-cubic-feet-converter", title: "US Bushels (bu) to Cubic Feet (ft³) Grain Converter", from: "US Bushels", to: "ft³", factor: 1.244456, def: 100, dec: 2, kw: ["bushels to cubic feet", "grain bin"] },
  { slug: "cubic-feet-to-us-bushels-converter", title: "Cubic Feet (ft³) to US Bushels (bu) Grain Converter", from: "ft³", to: "US Bushels", factor: 0.803564, def: 500, dec: 2, kw: ["cubic feet to bushels", "silo"] },
  { slug: "us-pecks-to-liters-converter", title: "US Pecks (pk) to Liters (L) Dry Volume Converter", from: "US Pecks", to: "Liters (L)", factor: 8.809768, def: 4, dec: 2, kw: ["pecks to liters", "dry measure"] },
  { slug: "liters-to-us-pecks-converter", title: "Liters (L) to US Pecks (pk) Dry Volume Converter", from: "Liters (L)", to: "US Pecks", factor: 0.1135104, def: 20, dec: 3, kw: ["liters to pecks", "farm"] },
  { slug: "nautical-leagues-to-km-converter", title: "Nautical Leagues (3 NM) to Kilometers (km) Converter", from: "Nautical Leagues", to: "km", factor: 5.556, def: 10, dec: 2, kw: ["league to km", "maritime"] },
  { slug: "km-to-nautical-leagues-converter", title: "Kilometers (km) to Nautical Leagues (3 NM) Converter", from: "km", to: "Nautical Leagues", factor: 1 / 5.556, def: 100, dec: 3, kw: ["km to leagues", "nautical"] },
  { slug: "spanish-vara-to-feet-converter", title: "Spanish Vara (0.8359 m) to Feet (ft) Survey Converter", from: "Varas", to: "Feet (ft)", factor: 2.742454, def: 100, dec: 2, kw: ["vara to feet", "texas land survey"] },
  { slug: "feet-to-spanish-vara-converter", title: "Feet (ft) to Spanish Varas Survey Converter", from: "Feet (ft)", to: "Varas", factor: 0.364637, def: 1000, dec: 2, kw: ["feet to varas", "survey"] },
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
