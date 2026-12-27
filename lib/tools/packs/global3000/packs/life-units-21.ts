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
  // Data Storage & Transfer Cross-Steps
  { slug: "bytes-to-kilobits-converter", title: "Bytes to Kilobits (kb) Converter", from: "Bytes", to: "Kilobits (kb)", factor: 0.008, def: 1000, dec: 2, kw: ["bytes to kilobits", "network"] },
  { slug: "kilobytes-to-megabits-converter", title: "Kilobytes (KB) to Megabits (Mb) Converter", from: "Kilobytes (KB)", to: "Megabits (Mb)", factor: 0.008, def: 5000, dec: 2, kw: ["kb to megabits", "bandwidth"] },
  { slug: "megabytes-to-gigabits-converter", title: "Megabytes (MB) to Gigabits (Gb) Converter", from: "Megabytes (MB)", to: "Gigabits (Gb)", factor: 0.008, def: 1000, dec: 2, kw: ["mb to gigabits", "transfer"] },
  { slug: "gigabytes-to-terabits-converter", title: "Gigabytes (GB) to Terabits (Tb) Converter", from: "Gigabytes (GB)", to: "Terabits (Tb)", factor: 0.008, def: 500, dec: 3, kw: ["gb to terabits", "fiber"] },
  { slug: "exabyte-to-petabyte-converter", title: "Exabytes (EB) to Petabytes (PB) Converter", from: "Exabytes (EB)", to: "Petabytes (PB)", factor: 1000, def: 2, dec: 0, kw: ["eb to pb", "cloud scale"] },
  { slug: "petabyte-to-exabyte-converter", title: "Petabytes (PB) to Exabytes (EB) Converter", from: "Petabytes (PB)", to: "Exabytes (EB)", factor: 0.001, def: 2500, dec: 3, kw: ["pb to eb", "datacenter"] },
  { slug: "bits-per-sec-to-bytes-per-sec-converter", title: "bps (Bits/s) to Bytes/s (B/s) Converter", from: "bps", to: "Bytes/s", factor: 0.125, def: 9600, dec: 1, kw: ["bps to bytes/s", "serial uart"] },
  { slug: "bytes-per-sec-to-bits-per-sec-converter", title: "Bytes/s (B/s) to bps (Bits/s) Converter", from: "Bytes/s", to: "bps", factor: 8, def: 1200, dec: 0, kw: ["bytes/s to bps", "baud"] },
  { slug: "mbps-to-tb-per-year-converter", title: "Mbps Sustained Speed to TB/Year Transfer Converter", from: "Mbps", to: "TB/year (365d)", factor: 3.942, def: 100, dec: 1, kw: ["mbps to tb/year", "bandwidth"] },

  // Time & Calendar Cross-Steps
  { slug: "nanoseconds-to-seconds-converter", title: "Nanoseconds (ns) to Seconds (s) Converter", from: "ns", to: "Seconds (s)", factor: 1e-9, def: 50000000, dec: 5, kw: ["ns to seconds", "cpu"] },
  { slug: "microseconds-to-minutes-converter", title: "Microseconds (μs) to Minutes Converter", from: "μs", to: "Minutes", factor: 1 / 6e7, def: 30000000, dec: 4, kw: ["us to minutes", "timing"] },
  { slug: "milliseconds-to-days-converter", title: "Milliseconds (ms) to Days Converter", from: "ms", to: "Days", factor: 1 / 86400000, def: 86400000, dec: 3, kw: ["ms to days", "jwt ttl"] },
  { slug: "fortnights-to-minutes-converter", title: "Fortnights to Minutes Converter", from: "Fortnights", to: "Minutes", factor: 20160, def: 2, dec: 0, kw: ["fortnights to minutes", "time"] },
  { slug: "fortnights-to-seconds-converter", title: "Fortnights to Seconds Converter", from: "Fortnights", to: "Seconds", factor: 1209600, def: 1, dec: 0, kw: ["fortnights to seconds", "furlong fortnight"] },
  { slug: "decades-to-months-converter", title: "Decades to Months Converter", from: "Decades", to: "Months", factor: 120, def: 3, dec: 0, kw: ["decades to months", "age"] },
  { slug: "millennia-to-years-converter", title: "Millennia to Years Converter", from: "Millennia", to: "Years", factor: 1000, def: 2, dec: 0, kw: ["millennia to years", "history"] },

  // Energy, Power & Heat Cross-Steps
  { slug: "calories-th-to-kilojoules-converter", title: "Calories (cal) to Kilojoules (kJ) Converter", from: "Calories (cal)", to: "kJ", factor: 0.004184, def: 1000, dec: 4, kw: ["calories to kj", "chemistry"] },
  { slug: "kilojoules-to-calories-th-converter", title: "Kilojoules (kJ) to Calories (cal) Converter", from: "kJ", to: "Calories (cal)", factor: 239.0057, def: 10, dec: 1, kw: ["kj to calories", "thermochemistry"] },
  { slug: "kcal-to-megajoules-converter", title: "Kilocalories (kcal) to Megajoules (MJ) Converter", from: "kcal", to: "MJ", factor: 0.004184, def: 2000, dec: 3, kw: ["kcal to mj", "nutrition"] },
  { slug: "megajoules-to-kcal-converter", title: "Megajoules (MJ) to Kilocalories (kcal) Converter", from: "MJ", to: "kcal", factor: 239.0057, def: 8.4, dec: 1, kw: ["mj to kcal", "food energy"] },
  { slug: "mwh-to-btu-energy-converter", title: "Megawatt-Hours (MWh) to BTU Converter", from: "MWh", to: "BTU", factor: 3412141.6, def: 1, dec: 0, kw: ["mwh to btu", "power grid"] },
  { slug: "mwh-to-therms-us-converter", title: "Megawatt-Hours (MWh) to US Therms Converter", from: "MWh", to: "Therms (US)", factor: 34.1296, def: 5, dec: 2, kw: ["mwh to therms", "utility"] },
  { slug: "mmbtu-to-megajoules-converter", title: "MMBTU to Megajoules (MJ) Natural Gas Converter", from: "MMBTU", to: "MJ", factor: 1055.056, def: 10, dec: 1, kw: ["mmbtu to mj", "lng"] },
  { slug: "mmbtu-to-therms-us-converter", title: "MMBTU to US Therms Converter", from: "MMBTU", to: "Therms (US)", factor: 10.0024, def: 5, dec: 2, kw: ["mmbtu to therms", "gas bill"] },
  { slug: "therms-us-to-mmbtu-converter", title: "US Therms to MMBTU Converter", from: "Therms (US)", to: "MMBTU", factor: 0.099976, def: 50, dec: 3, kw: ["therms to mmbtu", "natural gas"] },
  { slug: "erg-to-microjoule-converter", title: "Erg to Microjoules (μJ) CGS Energy Converter", from: "Ergs", to: "μJ", factor: 0.1, def: 1000, dec: 2, kw: ["erg to uj", "cgs physics"] },
  { slug: "microjoule-to-erg-converter", title: "Microjoules (μJ) to Ergs CGS Energy Converter", from: "μJ", to: "Ergs", factor: 10, def: 100, dec: 1, kw: ["uj to erg", "astrophysics"] },
  { slug: "megawatt-to-btu-hr-converter", title: "Megawatts (MW) to BTU/hr Thermal Power Converter", from: "MW", to: "BTU/hr", factor: 3412141.6, def: 2, dec: 0, kw: ["mw to btu/hr", "chiller plant"] },
  { slug: "boiler-hp-to-watts-converter", title: "Boiler Horsepower (BHP) to Watts (W) Converter", from: "Boiler HP", to: "Watts (W)", factor: 9809.5, def: 10, dec: 0, kw: ["boiler hp to watts", "steam"] },

  // Length, Area & Volume Cross-Steps
  { slug: "decimeters-to-meters-converter", title: "Decimeters (dm) to Meters (m) Converter", from: "dm", to: "Meters (m)", factor: 0.1, def: 25, dec: 2, kw: ["dm to meters", "metric"] },
  { slug: "meters-to-decimeters-converter", title: "Meters (m) to Decimeters (dm) Converter", from: "Meters (m)", to: "dm", factor: 10, def: 3.5, dec: 1, kw: ["meters to dm", "school math"] },
  { slug: "hectometers-to-kilometers-converter", title: "Hectometers (hm) to Kilometers (km) Converter", from: "hm", to: "km", factor: 0.1, def: 15, dec: 2, kw: ["hm to km", "metric"] },
  { slug: "furlongs-to-kilometers-converter", title: "Furlongs to Kilometers (km) Converter", from: "Furlongs", to: "km", factor: 0.201168, def: 8, dec: 4, kw: ["furlongs to km", "horse racing"] },
  { slug: "kilometers-to-furlongs-converter", title: "Kilometers (km) to Furlongs Converter", from: "km", to: "Furlongs", factor: 4.9709695, def: 2, dec: 3, kw: ["km to furlongs", "distance"] },
  { slug: "cubic-yards-to-us-gallons-converter", title: "Cubic Yards (yd³) to US Gallons Converter", from: "yd³", to: "US Gallons", factor: 201.97403, def: 2, dec: 2, kw: ["cubic yards to gallons", "tank"] },
  { slug: "us-gallons-to-cubic-yards-converter", title: "US Gallons to Cubic Yards (yd³) Converter", from: "US Gallons", to: "yd³", factor: 0.00495113, def: 500, dec: 4, kw: ["gallons to cubic yards", "pool"] },
  { slug: "cubic-yards-to-liters-converter", title: "Cubic Yards (yd³) to Liters (L) Converter", from: "yd³", to: "Liters (L)", factor: 764.55486, def: 3, dec: 1, kw: ["cubic yards to liters", "volume"] },
  { slug: "liters-to-cubic-yards-converter", title: "Liters (L) to Cubic Yards (yd³) Converter", from: "Liters (L)", to: "yd³", factor: 0.00130795, def: 1000, dec: 4, kw: ["liters to cubic yards", "mulch"] },

  // Force, Pressure, Torque, Acceleration & Flow
  { slug: "kgf-to-lbf-force-converter", title: "Kilogram-Force (kgf) to Pound-Force (lbf) Converter", from: "kgf", to: "lbf", factor: 2.2046226, def: 50, dec: 2, kw: ["kgf to lbf", "thrust"] },
  { slug: "lbf-to-kgf-force-converter", title: "Pound-Force (lbf) to Kilogram-Force (kgf) Converter", from: "lbf", to: "kgf", factor: 0.45359237, def: 100, dec: 2, kw: ["lbf to kgf", "load cell"] },
  { slug: "kip-to-lbf-force-converter", title: "Kip (1,000 lbf) to Pound-Force (lbf) Converter", from: "Kip", to: "lbf", factor: 1000, def: 12, dec: 0, kw: ["kip to lbf", "structural"] },
  { slug: "lbf-to-kip-force-converter", title: "Pound-Force (lbf) to Kip (1,000 lbf) Converter", from: "lbf", to: "Kip", factor: 0.001, def: 25000, dec: 2, kw: ["lbf to kip", "beam load"] },
  { slug: "kgf-cm2-to-kpa-pressure-converter", title: "kgf/cm² to Kilopascals (kPa) Pressure Converter", from: "kgf/cm²", to: "kPa", factor: 98.0665, def: 4, dec: 2, kw: ["kgf/cm2 to kpa", "gauge"] },
  { slug: "kpa-to-kgf-cm2-pressure-converter", title: "Kilopascals (kPa) to kgf/cm² Pressure Converter", from: "kPa", to: "kgf/cm²", factor: 0.01019716, def: 300, dec: 4, kw: ["kpa to kgf/cm2", "tire"] },
  { slug: "mpa-to-atm-pressure-converter", title: "Megapascals (MPa) to Atmospheres (atm) Converter", from: "MPa", to: "atm", factor: 9.8692327, def: 20, dec: 2, kw: ["mpa to atm", "scuba"] },
  { slug: "atm-to-mpa-pressure-converter", title: "Atmospheres (atm) to Megapascals (MPa) Converter", from: "atm", to: "MPa", factor: 0.101325, def: 200, dec: 4, kw: ["atm to mpa", "cylinder"] },
  { slug: "gal-cm-s2-to-mps2-gravity-converter", title: "Gal (cm/s²) to m/s² Gravity Acceleration Converter", from: "Gal (cm/s²)", to: "m/s²", factor: 0.01, def: 980.665, dec: 4, kw: ["gal to m/s2", "gravimetry"] },
  { slug: "mps2-to-gal-cm-s2-gravity-converter", title: "m/s² to Gal (cm/s²) Gravity Acceleration Converter", from: "m/s²", to: "Gal (cm/s²)", factor: 100, def: 9.81, dec: 2, kw: ["m/s2 to gal", "geophysics"] },
  { slug: "liters-hr-to-us-gpm-flow-converter", title: "Liters/Hour (L/h) to US GPM Flow Converter", from: "Liters/Hour (L/h)", to: "US GPM", factor: 0.00440287, def: 1000, dec: 3, kw: ["l/h to gpm", "pump"] },
  { slug: "us-gpm-to-liters-hr-flow-converter", title: "US GPM to Liters/Hour (L/h) Flow Converter", from: "US GPM", to: "Liters/Hour (L/h)", factor: 227.1247, def: 5, dec: 1, kw: ["gpm to l/h", "irrigation"] },
  { slug: "m3-day-to-lpm-water-converter", title: "m³/Day to Liters/Min (L/min) Water Flow Converter", from: "m³/day", to: "L/min", factor: 1000 / 1440, def: 144, dec: 2, kw: ["m3/day to lpm", "water supply"] },
  { slug: "lpm-to-m3-day-water-converter", title: "Liters/Min (L/min) to m³/Day Water Flow Converter", from: "L/min", to: "m³/day", factor: 1.44, def: 50, dec: 2, kw: ["lpm to m3/day", "well yield"] },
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
