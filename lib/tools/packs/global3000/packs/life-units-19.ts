import { unitPairTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

interface UnitSpec {
  slug: string;
  title: string;
  from: string;
  to: string;
  factor: number;
  offset?: number;
  def?: number;
  dec?: number;
  kw: string[];
}

const PAIRS: UnitSpec[] = [
  // Data Storage Decimal <-> Binary Cross-Pairs
  { slug: "kb-to-kib-binary-converter", title: "Kilobytes (KB) to Kibibytes (KiB) Converter", from: "KB (1,000 B)", to: "KiB (1,024 B)", factor: 1000 / 1024, def: 1024, dec: 3, kw: ["kb to kib", "storage"] },
  { slug: "kib-to-kb-decimal-converter", title: "Kibibytes (KiB) to Kilobytes (KB) Converter", from: "KiB (1,024 B)", to: "KB (1,000 B)", factor: 1.024, def: 100, dec: 3, kw: ["kib to kb", "memory"] },
  { slug: "mb-to-mib-binary-converter", title: "Megabytes (MB) to Mebibytes (MiB) Converter", from: "MB", to: "MiB", factor: 1e6 / 1048576, def: 1000, dec: 3, kw: ["mb to mib", "ram"] },
  { slug: "gb-to-gib-binary-converter", title: "Gigabytes (GB) to Gibibytes (GiB) Converter", from: "GB", to: "GiB", factor: 1e9 / 1073741824, def: 500, dec: 3, kw: ["gb to gib", "ssd actual size"] },
  { slug: "tb-to-tib-binary-converter", title: "Terabytes (TB) to Tebibytes (TiB) Converter", from: "TB", to: "TiB", factor: 1e12 / 1099511627776, def: 4, dec: 4, kw: ["tb to tib", "hard drive actual"] },
  { slug: "kilobits-to-bytes-converter", title: "Kilobits (kb) to Bytes Converter", from: "Kilobits (kb)", to: "Bytes", factor: 125, def: 8, dec: 0, kw: ["kilobits to bytes", "network"] },
  { slug: "megabits-to-kilobytes-converter", title: "Megabits (Mb) to Kilobytes (KB) Converter", from: "Megabits (Mb)", to: "Kilobytes (KB)", factor: 125, def: 10, dec: 0, kw: ["megabits to kb", "bandwidth"] },
  { slug: "gigabits-to-megabytes-converter", title: "Gigabits (Gb) to Megabytes (MB) Converter", from: "Gigabits (Gb)", to: "Megabytes (MB)", factor: 125, def: 4, dec: 0, kw: ["gigabits to mb", "network"] },

  // Network Speed Cross-Pairs
  { slug: "bps-to-kbps-network-converter", title: "Bits/Sec (bps) to kbps Converter", from: "bps", to: "kbps", factor: 0.001, def: 56000, dec: 2, kw: ["bps to kbps", "baud"] },
  { slug: "kbps-to-kb-sec-converter", title: "kbps (Kilobits/s) to KB/s (Kilobytes/s) Converter", from: "kbps", to: "KB/s", factor: 0.125, def: 1000, dec: 2, kw: ["kbps to kb/s", "download"] },
  { slug: "kb-sec-to-kbps-converter", title: "KB/s (Kilobytes/s) to kbps (Kilobits/s) Converter", from: "KB/s", to: "kbps", factor: 8, def: 125, dec: 0, kw: ["kb/s to kbps", "bitrate"] },
  { slug: "gbps-to-mb-sec-converter", title: "Gbps (Gigabits/s) to MB/s (Megabytes/s) Converter", from: "Gbps", to: "MB/s", factor: 125, def: 1, dec: 1, kw: ["gbps to mb/s", "fiber speed"] },
  { slug: "mb-sec-to-gbps-converter", title: "MB/s (Megabytes/s) to Gbps (Gigabits/s) Converter", from: "MB/s", to: "Gbps", factor: 0.008, def: 125, dec: 3, kw: ["mb/s to gbps", "ssd speed"] },

  // Length Cross-Steps
  { slug: "yards-to-inches-converter", title: "Yards (yd) to Inches (in) Converter", from: "Yards (yd)", to: "Inches (in)", factor: 36, def: 3, dec: 1, kw: ["yards to inches", "sewing"] },
  { slug: "nautical-miles-to-meters-converter", title: "Nautical Miles (NM) to Meters (m) Converter", from: "Nautical Miles (NM)", to: "Meters (m)", factor: 1852, def: 2, dec: 0, kw: ["nm to meters", "maritime"] },
  { slug: "meters-to-nautical-miles-converter", title: "Meters (m) to Nautical Miles (NM) Converter", from: "Meters (m)", to: "Nautical Miles (NM)", factor: 1 / 1852, def: 3704, dec: 4, kw: ["meters to nm", "aviation"] },
  { slug: "km-to-nautical-miles-converter", title: "Kilometers (km) to Nautical Miles (NM) Converter", from: "Kilometers (km)", to: "Nautical Miles (NM)", factor: 1 / 1.852, def: 100, dec: 3, kw: ["km to nautical miles", "flight"] },
  { slug: "nautical-miles-to-km-converter", title: "Nautical Miles (NM) to Kilometers (km) Converter", from: "Nautical Miles (NM)", to: "Kilometers (km)", factor: 1.852, def: 100, dec: 3, kw: ["nautical miles to km", "sailing"] },
  { slug: "micrometers-to-inches-converter", title: "Micrometers (μm) to Inches (in) Converter", from: "Micrometers (μm)", to: "Inches (in)", factor: 1 / 25400, def: 254, dec: 5, kw: ["um to inches", "machining"] },
  { slug: "inches-to-micrometers-converter", title: "Inches (in) to Micrometers (μm) Converter", from: "Inches (in)", to: "Micrometers (μm)", factor: 25400, def: 0.01, dec: 1, kw: ["inches to um", "tolerance"] },
  { slug: "nanometers-to-micrometers-converter", title: "Nanometers (nm) to Micrometers (μm) Converter", from: "Nanometers (nm)", to: "Micrometers (μm)", factor: 0.001, def: 1550, dec: 4, kw: ["nm to um", "fiber optics"] },
  { slug: "micrometers-to-nanometers-converter", title: "Micrometers (μm) to Nanometers (nm) Converter", from: "Micrometers (μm)", to: "Nanometers (nm)", factor: 1000, def: 1.55, dec: 1, kw: ["um to nm", "laser"] },

  // Mass Cross-Steps
  { slug: "kilograms-to-ounces-converter", title: "Kilograms (kg) to Ounces (oz) Converter", from: "Kilograms (kg)", to: "Ounces (oz)", factor: 35.273962, def: 2.5, dec: 2, kw: ["kg to oz", "shipping"] },
  { slug: "ounces-to-kilograms-converter", title: "Ounces (oz) to Kilograms (kg) Converter", from: "Ounces (oz)", to: "Kilograms (kg)", factor: 0.0283495, def: 32, dec: 4, kw: ["oz to kg", "parcel"] },
  { slug: "pounds-to-metric-tonnes-converter", title: "Pounds (lb) to Metric Tonnes (t) Converter", from: "Pounds (lb)", to: "Metric Tonnes (t)", factor: 0.000453592, def: 5000, dec: 4, kw: ["lbs to tonnes", "freight"] },
  { slug: "stones-to-pounds-converter", title: "UK Stones (st) to Pounds (lb) Converter", from: "Stones (st)", to: "Pounds (lb)", factor: 14, def: 11, dec: 1, kw: ["stones to lbs", "body weight"] },
  { slug: "pounds-to-stones-converter", title: "Pounds (lb) to UK Stones (st) Converter", from: "Pounds (lb)", to: "Stones (st)", factor: 1 / 14, def: 168, dec: 3, kw: ["lbs to stones", "uk weight"] },
  { slug: "carats-to-milligrams-converter", title: "Gemstone Carats (ct) to Milligrams (mg) Converter", from: "Carats (ct)", to: "Milligrams (mg)", factor: 200, def: 1.5, dec: 0, kw: ["carats to mg", "diamond"] },
  { slug: "milligrams-to-carats-converter", title: "Milligrams (mg) to Gemstone Carats (ct) Converter", from: "Milligrams (mg)", to: "Carats (ct)", factor: 0.005, def: 300, dec: 3, kw: ["mg to carats", "gemstone"] },

  // Volume Cross-Steps
  { slug: "cubic-meters-to-us-gallons-converter", title: "Cubic Meters (m³) to US Gallons Converter", from: "Cubic Meters (m³)", to: "US Gallons", factor: 264.17205, def: 2, dec: 2, kw: ["m3 to gallons", "tank"] },
  { slug: "us-gallons-to-cubic-meters-converter", title: "US Gallons to Cubic Meters (m³) Converter", from: "US Gallons", to: "Cubic Meters (m³)", factor: 0.00378541, def: 1000, dec: 4, kw: ["gallons to m3", "water"] },
  { slug: "cubic-inches-to-liters-converter", title: "Cubic Inches (in³) to Liters (L) Engine Converter", from: "Cubic Inches (in³)", to: "Liters (L)", factor: 0.01638706, def: 350, dec: 3, kw: ["cubic inches to liters", "v8 engine"] },
  { slug: "liters-to-cubic-inches-converter", title: "Liters (L) to Cubic Inches (in³) Engine Converter", from: "Liters (L)", to: "Cubic Inches (in³)", factor: 61.023744, def: 5.0, dec: 1, kw: ["liters to cubic inches", "displacement"] },
  { slug: "oil-barrels-to-liters-converter", title: "Oil Barrels (bbl, 42 gal) to Liters (L) Converter", from: "Barrels (bbl)", to: "Liters (L)", factor: 158.98729, def: 10, dec: 2, kw: ["barrels to liters", "crude oil"] },
  { slug: "liters-to-oil-barrels-converter", title: "Liters (L) to Oil Barrels (bbl, 42 gal) Converter", from: "Liters (L)", to: "Barrels (bbl)", factor: 1 / 158.98729, def: 1000, dec: 3, kw: ["liters to barrels", "petroleum"] },
  { slug: "oil-barrels-to-us-gallons-converter", title: "Oil Barrels (bbl) to US Gallons Converter", from: "Barrels (bbl)", to: "US Gallons", factor: 42, def: 5, dec: 1, kw: ["barrel to gallons", "42 gallons"] },

  // Area Cross-Steps
  { slug: "sq-meters-to-acres-converter", title: "Square Meters (m²) to Acres Converter", from: "m²", to: "Acres", factor: 0.0002471054, def: 10000, dec: 4, kw: ["m2 to acres", "land"] },
  { slug: "acres-to-sq-meters-converter", title: "Acres to Square Meters (m²) Converter", from: "Acres", to: "m²", factor: 4046.8564, def: 2, dec: 1, kw: ["acres to m2", "property"] },
  { slug: "sq-inches-to-sq-cm-converter", title: "Square Inches (in²) to Square Centimeters (cm²)", from: "in²", to: "cm²", factor: 6.4516, def: 10, dec: 3, kw: ["sq in to sq cm", "area"] },
  { slug: "sq-cm-to-sq-inches-converter", title: "Square Centimeters (cm²) to Square Inches (in²)", from: "cm²", to: "in²", factor: 0.1550003, def: 100, dec: 3, kw: ["sq cm to sq in", "surface"] },
  { slug: "sq-km-to-acres-converter", title: "Square Kilometers (km²) to Acres Converter", from: "km²", to: "Acres", factor: 247.10538, def: 5, dec: 2, kw: ["sq km to acres", "forest"] },
  { slug: "acres-to-sq-km-converter", title: "Acres to Square Kilometers (km²) Converter", from: "Acres", to: "km²", factor: 0.00404686, def: 1000, dec: 4, kw: ["acres to sq km", "land"] },
  { slug: "hectares-to-sq-miles-converter", title: "Hectares (ha) to Square Miles (mi²) Converter", from: "Hectares (ha)", to: "mi²", factor: 0.00386102, def: 500, dec: 4, kw: ["hectares to sq miles", "wildfire"] },

  // Temperature & Energy Cross-Steps
  { slug: "kelvin-to-fahrenheit-converter", title: "Kelvin (K) to Fahrenheit (°F) Converter", from: "Kelvin (K)", to: "Fahrenheit (°F)", factor: 1.8, offset: -459.67, def: 300, dec: 2, kw: ["kelvin to fahrenheit", "temperature"] },
  { slug: "fahrenheit-to-kelvin-converter", title: "Fahrenheit (°F) to Kelvin (K) Converter", from: "Fahrenheit (°F)", to: "Kelvin (K)", factor: 5 / 9, offset: 459.67 * (5 / 9), def: 77, dec: 2, kw: ["fahrenheit to kelvin", "science"] },
  { slug: "rankine-to-fahrenheit-converter", title: "Rankine (°R) to Fahrenheit (°F) Converter", from: "Rankine (°R)", to: "Fahrenheit (°F)", factor: 1, offset: -459.67, def: 520, dec: 2, kw: ["rankine to fahrenheit", "thermodynamics"] },
  { slug: "fahrenheit-to-rankine-converter", title: "Fahrenheit (°F) to Rankine (°R) Converter", from: "Fahrenheit (°F)", to: "Rankine (°R)", factor: 1, offset: 459.67, def: 70, dec: 2, kw: ["fahrenheit to rankine", "hvac"] },
  { slug: "kcal-to-btu-energy-converter", title: "Kilocalories (kcal) to BTU (IT) Converter", from: "kcal", to: "BTU", factor: 3.9656668, def: 500, dec: 2, kw: ["kcal to btu", "heat"] },
  { slug: "btu-to-kcal-energy-converter", title: "BTU (IT) to Kilocalories (kcal) Converter", from: "BTU", to: "kcal", factor: 0.2521644, def: 1000, dec: 2, kw: ["btu to kcal", "energy"] },
  { slug: "wh-to-kilojoules-converter", title: "Watt-Hours (Wh) to Kilojoules (kJ) Converter", from: "Wh", to: "kJ", factor: 3.6, def: 100, dec: 1, kw: ["wh to kj", "battery"] },
  { slug: "kilojoules-to-wh-converter", title: "Kilojoules (kJ) to Watt-Hours (Wh) Converter", from: "kJ", to: "Wh", factor: 1 / 3.6, def: 360, dec: 2, kw: ["kj to wh", "energy"] },
  { slug: "mwh-to-gigajoules-converter", title: "Megawatt-Hours (MWh) to Gigajoules (GJ) Converter", from: "MWh", to: "GJ", factor: 3.6, def: 10, dec: 1, kw: ["mwh to gj", "utility grid"] },
  { slug: "gigajoules-to-mwh-converter", title: "Gigajoules (GJ) to Megawatt-Hours (MWh) Converter", from: "GJ", to: "MWh", factor: 1 / 3.6, def: 36, dec: 3, kw: ["gj to mwh", "power plant"] },
  { slug: "mph-to-m-sec-speed-converter", title: "Miles/Hour (mph) to Meters/Second (m/s) Converter", from: "mph", to: "m/s", factor: 0.44704, def: 60, dec: 3, kw: ["mph to m/s", "physics"] },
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
    offset: p.offset ?? 0,
    defaultVal: p.def ?? 1,
    decimals: p.dec ?? 4,
  })
);
