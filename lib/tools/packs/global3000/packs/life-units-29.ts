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
  // Final 70 distinct cross-unit conversions (Data, Time, Energy, Power, Mechanics, Flow, Area, Volume)
  { slug: "tb-to-kilobytes-converter", title: "Terabytes (TB) to Kilobytes (KB) Converter", from: "TB", to: "KB", factor: 1e9, def: 1, dec: 0, kw: ["tb to kb", "storage"] },
  { slug: "kb-to-tb-decimal-converter", title: "Kilobytes (KB) to Terabytes (TB) Converter", from: "KB", to: "TB", factor: 1e-9, def: 500000000, dec: 4, kw: ["kb to tb", "storage"] },
  { slug: "bytes-to-pb-decimal-converter", title: "Bytes to Petabytes (PB) Converter", from: "Bytes", to: "PB", factor: 1e-15, def: 1e15, dec: 4, kw: ["bytes to pb", "cloud"] },
  { slug: "pb-to-bytes-decimal-converter", title: "Petabytes (PB) to Bytes Converter", from: "PB", to: "Bytes", factor: 1e15, def: 1, dec: 0, kw: ["pb to bytes", "data"] },
  { slug: "gib-to-bits-binary-converter", title: "Gibibytes (GiB) to Bits Converter", from: "GiB", to: "Bits", factor: 8589934592, def: 1, dec: 0, kw: ["gib to bits", "memory"] },
  { slug: "mib-to-bits-binary-converter", title: "Mebibytes (MiB) to Bits Converter", from: "MiB", to: "Bits", factor: 8388608, def: 16, dec: 0, kw: ["mib to bits", "binary"] },
  { slug: "kib-to-bits-binary-converter", title: "Kibibytes (KiB) to Bits Converter", from: "KiB", to: "Bits", factor: 8192, def: 64, dec: 0, kw: ["kib to bits", "binary"] },
  { slug: "gigabits-to-kb-converter", title: "Gigabits (Gb) to Kilobytes (KB) Converter", from: "Gigabits (Gb)", to: "KB", factor: 125000, def: 1, dec: 0, kw: ["gigabits to kb", "network"] },
  { slug: "terabits-to-mb-converter", title: "Terabits (Tb) to Megabytes (MB) Converter", from: "Terabits (Tb)", to: "MB", factor: 125000, def: 1, dec: 0, kw: ["terabits to mb", "fiber"] },
  { slug: "mbps-to-tb-per-month-converter", title: "Mbps Sustained Speed to TB/Month (30d) Converter", from: "Mbps", to: "TB/month (30d)", factor: 0.324, def: 100, dec: 2, kw: ["mbps to tb/month", "egress"] },

  { slug: "years-to-microseconds-365d-converter", title: "Years (365d) to Microseconds (μs) Converter", from: "Years (365d)", to: "μs", factor: 3.1536e13, def: 1, dec: 0, kw: ["years to us", "time"] },
  { slug: "weeks-to-nanoseconds-converter", title: "Weeks to Nanoseconds (ns) Converter", from: "Weeks", to: "ns", factor: 6.048e14, def: 1, dec: 0, kw: ["weeks to ns", "time"] },
  { slug: "months-30d-to-minutes-converter", title: "Months (30d) to Minutes Converter", from: "Months (30d)", to: "Minutes", factor: 43200, def: 1, dec: 0, kw: ["months to minutes", "calendar"] },
  { slug: "minutes-to-months-30d-converter", title: "Minutes to Months (30d) Converter", from: "Minutes", to: "Months (30d)", factor: 1 / 43200, def: 86400, dec: 3, kw: ["minutes to months", "time"] },
  { slug: "months-30d-to-weeks-converter", title: "Months (30d) to Weeks Converter", from: "Months (30d)", to: "Weeks", factor: 30 / 7, def: 6, dec: 2, kw: ["months to weeks", "pregnancy"] },
  { slug: "weeks-to-months-30d-converter", title: "Weeks to Months (30d) Converter", from: "Weeks", to: "Months (30d)", factor: 7 / 30, def: 24, dec: 2, kw: ["weeks to months", "calendar"] },
  { slug: "millennia-to-months-converter", title: "Millennia to Months Converter", from: "Millennia", to: "Months", factor: 12000, def: 1, dec: 0, kw: ["millennia to months", "history"] },
  { slug: "hz-to-rad-per-sec-converter", title: "Hertz (Hz) to Radians/Second (rad/s) Converter", from: "Hertz (Hz)", to: "rad/s", factor: 2 * Math.PI, def: 50, dec: 3, kw: ["hz to rad/s", "angular frequency"] },
  { slug: "rad-per-sec-to-hz-converter", title: "Radians/Second (rad/s) to Hertz (Hz) Converter", from: "rad/s", to: "Hertz (Hz)", factor: 1 / (2 * Math.PI), def: 314.159, dec: 3, kw: ["rad/s to hz", "ac frequency"] },
  { slug: "khz-to-rad-per-sec-converter", title: "Kilohertz (kHz) to rad/s Angular Frequency Converter", from: "kHz", to: "rad/s", factor: 2000 * Math.PI, def: 1, dec: 1, kw: ["khz to rad/s", "signal processing"] },

  { slug: "tj-to-kwh-energy-converter", title: "Terajoules (TJ) to Kilowatt-Hours (kWh) Converter", from: "TJ", to: "kWh", factor: 277777.78, def: 1, dec: 0, kw: ["tj to kwh", "energy"] },
  { slug: "kwh-to-tj-energy-converter", title: "Kilowatt-Hours (kWh) to Terajoules (TJ) Converter", from: "kWh", to: "TJ", factor: 3.6e-6, def: 1000000, dec: 3, kw: ["kwh to tj", "utility"] },
  { slug: "gj-to-kcal-energy-converter", title: "Gigajoules (GJ) to Kilocalories (kcal) Converter", from: "GJ", to: "kcal", factor: 239005.74, def: 1, dec: 0, kw: ["gj to kcal", "energy"] },
  { slug: "kcal-to-gj-energy-converter", title: "Kilocalories (kcal) to Gigajoules (GJ) Converter", from: "kcal", to: "GJ", factor: 4.184e-6, def: 500000, dec: 4, kw: ["kcal to gj", "energy"] },
  { slug: "ft-lbf-to-mj-energy-converter", title: "Foot-Pound Force (ft·lbf) to Megajoules (MJ) Converter", from: "ft·lbf", to: "MJ", factor: 1.355818e-6, def: 1000000, dec: 4, kw: ["ft lbf to mj", "work"] },
  { slug: "mj-to-ft-lbf-energy-converter", title: "Megajoules (MJ) to Foot-Pound Force (ft·lbf) Converter", from: "MJ", to: "ft·lbf", factor: 737562.15, def: 1, dec: 0, kw: ["mj to ft lbf", "energy"] },
  { slug: "ton-tnt-to-kwh-converter", title: "Ton of TNT to Kilowatt-Hours (kWh) Converter", from: "Tons of TNT", to: "kWh", factor: 1162.2222, def: 1, dec: 1, kw: ["ton tnt to kwh", "energy"] },
  { slug: "kwh-to-ton-tnt-converter", title: "Kilowatt-Hours (kWh) to Tons of TNT Converter", from: "kWh", to: "Tons of TNT", factor: 0.00086042, def: 1000, dec: 4, kw: ["kwh to ton tnt", "energy"] },
  { slug: "ton-tnt-to-mj-converter", title: "Ton of TNT to Megajoules (MJ) Converter", from: "Tons of TNT", to: "MJ", factor: 4184, def: 2, dec: 0, kw: ["ton tnt to mj", "energy"] },
  { slug: "mj-to-ton-tnt-converter", title: "Megajoules (MJ) to Tons of TNT Converter", from: "MJ", to: "Tons of TNT", factor: 1 / 4184, def: 10000, dec: 4, kw: ["mj to ton tnt", "energy"] },

  { slug: "gw-to-kcal-hr-power-converter", title: "Gigawatts (GW) to kcal/hr Thermal Power Converter", from: "GW", to: "kcal/hr", factor: 8.598452e8, def: 1, dec: 0, kw: ["gw to kcal/hr", "power"] },
  { slug: "btu-sec-to-kw-power-converter", title: "BTU/Second to Kilowatts (kW) Power Converter", from: "BTU/s", to: "kW", factor: 1.0550559, def: 10, dec: 3, kw: ["btu/s to kw", "thermal"] },
  { slug: "kw-to-btu-sec-power-converter", title: "Kilowatts (kW) to BTU/Second Power Converter", from: "kW", to: "BTU/s", factor: 0.9478171, def: 10, dec: 3, kw: ["kw to btu/s", "power"] },
  { slug: "btu-sec-to-hp-mech-converter", title: "BTU/Second to Mechanical Horsepower (HP) Converter", from: "BTU/s", to: "HP (Mech)", factor: 1.414853, def: 10, dec: 3, kw: ["btu/s to hp", "engine"] },
  { slug: "hp-mech-to-btu-sec-converter", title: "Mechanical Horsepower (HP) to BTU/Second Converter", from: "HP (Mech)", to: "BTU/s", factor: 0.706787, def: 100, dec: 2, kw: ["hp to btu/s", "power"] },
  { slug: "mn-to-lbf-force-converter", title: "Meganewtons (MN) to Pound-Force (lbf) Converter", from: "MN", to: "lbf", factor: 224808.94, def: 1, dec: 0, kw: ["mn to lbf", "rocket"] },
  { slug: "lbf-to-mn-force-converter", title: "Pound-Force (lbf) to Meganewtons (MN) Converter", from: "lbf", to: "MN", factor: 4.44822e-6, def: 500000, dec: 4, kw: ["lbf to mn", "thrust"] },
  { slug: "dyne-to-lbf-force-converter", title: "Dynes (dyn) to Pound-Force (lbf) Converter", from: "Dynes", to: "lbf", factor: 2.248089e-6, def: 1000000, dec: 4, kw: ["dyne to lbf", "force"] },
  { slug: "ozf-to-kn-force-converter", title: "Ounce-Force (ozf) to Kilonewtons (kN) Converter", from: "ozf", to: "kN", factor: 0.000278014, def: 1000, dec: 4, kw: ["ozf to kn", "force"] },
  { slug: "kn-to-ozf-force-converter", title: "Kilonewtons (kN) to Ounce-Force (ozf) Converter", from: "kN", to: "ozf", factor: 3596.943, def: 1, dec: 1, kw: ["kn to ozf", "force"] },

  { slug: "gpa-to-mpa-vs-psi-ksi-converter", title: "Gigapascals (GPa) to ksi (kip/in²) Stress Converter", from: "GPa", to: "ksi", factor: 145.03774, def: 200, dec: 1, kw: ["gpa to ksi", "elastic modulus"] },
  { slug: "ksi-to-gpa-stress-converter", title: "ksi (kip/in²) to Gigapascals (GPa) Stress Converter", from: "ksi", to: "GPa", factor: 0.00689476, def: 29000, dec: 2, kw: ["ksi to gpa", "steel modulus"] },
  { slug: "ksi-to-kpa-pressure-converter", title: "ksi (kip/in²) to Kilopascals (kPa) Converter", from: "ksi", to: "kPa", factor: 6894.7573, def: 5, dec: 1, kw: ["ksi to kpa", "stress"] },
  { slug: "kpa-to-ksi-pressure-converter", title: "Kilopascals (kPa) to ksi (kip/in²) Converter", from: "kPa", to: "ksi", factor: 0.000145038, def: 10000, dec: 4, kw: ["kpa to ksi", "pressure"] },
  { slug: "mmh2o-to-bar-pressure-converter", title: "mmH₂O to Bar Pressure Converter", from: "mmH₂O", to: "Bar", factor: 0.0000980665, def: 10000, dec: 4, kw: ["mmh2o to bar", "pressure"] },
  { slug: "fth2o-to-atm-pressure-converter", title: "Feet of Water Head (ftH₂O) to atm Converter", from: "ftH₂O", to: "atm", factor: 0.0294998, def: 34, dec: 4, kw: ["feet of water to atm", "diving"] },
  { slug: "atm-to-fth2o-pressure-converter", title: "Atmospheres (atm) to Feet of Water Head (ftH₂O)", from: "atm", to: "ftH₂O", factor: 33.89854, def: 2, dec: 2, kw: ["atm to feet of water", "pump"] },
  { slug: "kgf-cm2-to-torr-pressure-converter", title: "kgf/cm² to Torr (mmHg) Pressure Converter", from: "kgf/cm²", to: "Torr (mmHg)", factor: 735.5592, def: 1, dec: 1, kw: ["kgf/cm2 to torr", "pressure"] },
  { slug: "torr-to-kgf-cm2-pressure-converter", title: "Torr (mmHg) to kgf/cm² Pressure Converter", from: "Torr (mmHg)", to: "kgf/cm²", factor: 0.00135951, def: 760, dec: 4, kw: ["torr to kgf/cm2", "vacuum"] },
  { slug: "nm-to-dyn-cm-torque-converter", title: "Newton-Meters (N·m) to dyne·cm Torque Converter", from: "N·m", to: "dyne·cm", factor: 1e7, def: 1, dec: 0, kw: ["nm to dyne cm", "cgs torque"] },

  { slug: "nautical-miles-to-cm-converter", title: "Nautical Miles (NM) to Centimeters (cm) Converter", from: "NM", to: "cm", factor: 185200, def: 1, dec: 0, kw: ["nm to cm", "length"] },
  { slug: "feet-to-nanometers-converter", title: "Feet (ft) to Nanometers (nm) Converter", from: "Feet (ft)", to: "nm", factor: 3.048e8, def: 1, dec: 0, kw: ["feet to nm", "length"] },
  { slug: "sq-yards-to-sq-mm-converter", title: "Square Yards (yd²) to Square Millimeters (mm²)", from: "yd²", to: "mm²", factor: 836127.36, def: 1, dec: 0, kw: ["sq yd to mm2", "area"] },
  { slug: "sq-km-to-sq-inches-converter", title: "Square Kilometers (km²) to Square Inches (in²)", from: "km²", to: "in²", factor: 1.5500031e9, def: 1, dec: 0, kw: ["sq km to in2", "area"] },
  { slug: "cubic-yards-to-ml-converter", title: "Cubic Yards (yd³) to Milliliters (mL) Converter", from: "yd³", to: "mL", factor: 764554.86, def: 1, dec: 0, kw: ["cubic yards to ml", "volume"] },
  { slug: "us-pints-to-cubic-meters-converter", title: "US Liquid Pints to Cubic Meters (m³) Converter", from: "US Pints", to: "m³", factor: 0.000473176, def: 1000, dec: 4, kw: ["pints to m3", "volume"] },
  { slug: "cubic-meters-to-us-pints-converter", title: "Cubic Meters (m³) to US Liquid Pints Converter", from: "m³", to: "US Pints", factor: 2113.3764, def: 1, dec: 1, kw: ["m3 to pints", "volume"] },
  { slug: "uk-pints-to-cubic-feet-converter", title: "UK Imperial Pints to Cubic Feet (ft³) Converter", from: "UK Pints", to: "ft³", factor: 0.020068, def: 50, dec: 4, kw: ["uk pints to cubic feet", "volume"] },
  { slug: "short-tons-us-to-stones-converter", title: "US Short Tons (2,000 lb) to UK Stones (st) Converter", from: "Short Tons (US)", to: "Stones (st)", factor: 142.85714, def: 1, dec: 2, kw: ["short tons to stones", "mass"] },
  { slug: "stones-to-short-tons-us-converter", title: "UK Stones (st) to US Short Tons (2,000 lb) Converter", from: "Stones (st)", to: "Short Tons (US)", factor: 0.007, def: 150, dec: 3, kw: ["stones to short tons", "mass"] },
  { slug: "carats-to-pounds-converter", title: "Gemstone Carats (ct) to Pounds (lb) Converter", from: "Carats (ct)", to: "Pounds (lb)", factor: 0.000440925, def: 1000, dec: 4, kw: ["carats to lbs", "gemstone"] },
  { slug: "pounds-to-carats-converter", title: "Pounds (lb) to Gemstone Carats (ct) Converter", from: "Pounds (lb)", to: "Carats (ct)", factor: 2267.96185, def: 1, dec: 1, kw: ["lbs to carats", "diamond"] },
  { slug: "troy-pounds-to-oz-converter", title: "Troy Pounds (lb t) to Avoirdupois Ounces (oz)", from: "Troy Pounds (lb t)", to: "Ounces (oz)", factor: 13.165714, def: 2, dec: 3, kw: ["troy pounds to oz", "precious metal"] },
  { slug: "oz-to-troy-pounds-converter", title: "Avoirdupois Ounces (oz) to Troy Pounds (lb t)", from: "Ounces (oz)", to: "Troy Pounds (lb t)", factor: 0.0759549, def: 16, dec: 4, kw: ["oz to troy pounds", "silver"] },
  { slug: "ah-to-megacoulombs-converter", title: "Ampere-Hours (Ah) to Megacoulombs (MC) Converter", from: "Ah", to: "Megacoulombs (MC)", factor: 0.0036, def: 1000, dec: 3, kw: ["ah to mc", "battery charge"] },
  { slug: "megacoulombs-to-ah-converter", title: "Megacoulombs (MC) to Ampere-Hours (Ah) Converter", from: "Megacoulombs (MC)", to: "Ah", factor: 277.77778, def: 1, dec: 2, kw: ["mc to ah", "electrochemistry"] },
  { slug: "mph-to-mm-sec-speed-converter", title: "mph to Millimeters/Second (mm/s) Converter", from: "mph", to: "mm/s", factor: 447.04, def: 5, dec: 1, kw: ["mph to mm/s", "speed"] },
  { slug: "mm-sec-to-mph-speed-converter", title: "Millimeters/Second (mm/s) to mph Converter", from: "mm/s", to: "mph", factor: 1 / 447.04, def: 1000, dec: 4, kw: ["mm/s to mph", "3d printer speed"] },
  { slug: "liters-to-cubic-mm-converter", title: "Liters (L) to Cubic Millimeters (mm³) Converter", from: "Liters (L)", to: "mm³", factor: 1e6, def: 0.5, dec: 0, kw: ["liters to mm3", "volume"] },
  { slug: "cubic-mm-to-liters-converter", title: "Cubic Millimeters (mm³) to Liters (L) Converter", from: "mm³", to: "Liters (L)", factor: 1e-6, def: 50000, dec: 4, kw: ["mm3 to liters", "volume"] },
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
