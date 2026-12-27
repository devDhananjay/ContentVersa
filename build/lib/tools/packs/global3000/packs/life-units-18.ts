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
  // Data Storage & Bandwidth Cross-Steps
  { slug: "bytes-to-megabytes-converter", title: "Bytes to Megabytes (MB) Converter", from: "Bytes", to: "MB", factor: 1e-6, def: 5242880, dec: 4, kw: ["bytes to mb", "file size"] },
  { slug: "bytes-to-gigabytes-converter", title: "Bytes to Gigabytes (GB) Converter", from: "Bytes", to: "GB", factor: 1e-9, def: 4294967296, dec: 4, kw: ["bytes to gb", "memory"] },
  { slug: "kb-to-gb-decimal-converter", title: "Kilobytes (KB) to Gigabytes (GB) Converter", from: "KB", to: "GB", factor: 1e-6, def: 500000, dec: 4, kw: ["kb to gb", "storage"] },
  { slug: "mb-to-tb-decimal-converter", title: "Megabytes (MB) to Terabytes (TB) Converter", from: "MB", to: "TB", factor: 1e-6, def: 250000, dec: 4, kw: ["mb to tb", "backup"] },
  { slug: "tb-to-mb-decimal-converter", title: "Terabytes (TB) to Megabytes (MB) Converter", from: "TB", to: "MB", factor: 1e6, def: 2, dec: 0, kw: ["tb to mb", "storage"] },
  { slug: "gb-to-kb-decimal-converter", title: "Gigabytes (GB) to Kilobytes (KB) Converter", from: "GB", to: "KB", factor: 1e6, def: 1.5, dec: 0, kw: ["gb to kb", "data"] },
  { slug: "petabyte-to-gb-converter", title: "Petabytes (PB) to Gigabytes (GB) Converter", from: "PB", to: "GB", factor: 1e6, def: 1, dec: 0, kw: ["pb to gb", "cloud"] },
  { slug: "gb-to-petabyte-converter", title: "Gigabytes (GB) to Petabytes (PB) Converter", from: "GB", to: "PB", factor: 1e-6, def: 500000, dec: 4, kw: ["gb to pb", "data lake"] },
  { slug: "gib-to-kib-binary-converter", title: "Gibibytes (GiB) to Kibibytes (KiB) Converter", from: "GiB", to: "KiB", factor: 1048576, def: 4, dec: 0, kw: ["gib to kib", "binary"] },
  { slug: "tib-to-mib-binary-converter", title: "Tebibytes (TiB) to Mebibytes (MiB) Converter", from: "TiB", to: "MiB", factor: 1048576, def: 1, dec: 0, kw: ["tib to mib", "binary"] },
  { slug: "mbps-to-gb-per-hour-converter", title: "Mbps Speed to GB/Hour Data Transfer Converter", from: "Mbps", to: "GB/hour", factor: 0.45, def: 100, dec: 2, kw: ["mbps to gb per hour", "streaming data"] },
  { slug: "gb-per-hour-to-mbps-converter", title: "GB/Hour Transfer Rate to Mbps Converter", from: "GB/hour", to: "Mbps", factor: 1 / 0.45, def: 45, dec: 2, kw: ["gb per hour to mbps", "bandwidth"] },
  { slug: "mb-sec-to-gb-per-hour-converter", title: "MB/s to GB/Hour Transfer Rate Converter", from: "MB/s", to: "GB/hour", factor: 3.6, def: 25, dec: 1, kw: ["mb/s to gb/hr", "copy speed"] },
  { slug: "gbps-to-gb-per-min-converter", title: "Gbps to GB/Minute Transfer Rate Converter", from: "Gbps", to: "GB/min", factor: 7.5, def: 10, dec: 2, kw: ["gbps to gb/min", "fiber transfer"] },

  // Time Cross-Steps
  { slug: "milliseconds-to-minutes-converter", title: "Milliseconds (ms) to Minutes Converter", from: "ms", to: "Minutes", factor: 1 / 60000, def: 180000, dec: 3, kw: ["ms to minutes", "timeout"] },
  { slug: "milliseconds-to-hours-converter", title: "Milliseconds (ms) to Hours Converter", from: "ms", to: "Hours", factor: 1 / 3600000, def: 7200000, dec: 4, kw: ["ms to hours", "uptime"] },
  { slug: "microseconds-to-seconds-converter", title: "Microseconds (μs) to Seconds (s) Converter", from: "μs", to: "Seconds (s)", factor: 1e-6, def: 250000, dec: 4, kw: ["us to seconds", "timing"] },
  { slug: "nanoseconds-to-milliseconds-converter", title: "Nanoseconds (ns) to Milliseconds (ms) Converter", from: "ns", to: "ms", factor: 1e-6, def: 500000, dec: 4, kw: ["ns to ms", "latency"] },
  { slug: "minutes-to-weeks-converter", title: "Minutes to Weeks Converter", from: "Minutes", to: "Weeks", factor: 1 / 10080, def: 20160, dec: 2, kw: ["minutes to weeks", "time"] },
  { slug: "days-to-years-365d-converter", title: "Days to Years (365d) Converter", from: "Days", to: "Years", factor: 1 / 365, def: 1000, dec: 3, kw: ["days to years", "age"] },
  { slug: "weeks-to-years-converter", title: "Weeks to Years (52.18 wk/yr) Converter", from: "Weeks", to: "Years", factor: 7 / 365.25, def: 104, dec: 2, kw: ["weeks to years", "pregnancy timeline"] },
  { slug: "years-to-weeks-converter", title: "Years to Weeks (365.25d/yr) Converter", from: "Years", to: "Weeks", factor: 365.25 / 7, def: 5, dec: 1, kw: ["years to weeks", "calendar"] },
  { slug: "fortnights-to-hours-converter", title: "Fortnights to Hours Converter", from: "Fortnights", to: "Hours", factor: 336, def: 2, dec: 0, kw: ["fortnights to hours", "payroll"] },
  { slug: "work-weeks-40h-to-hours-converter", title: "Standard Work Weeks (40h) to Hours Converter", from: "Work Weeks (40h)", to: "Hours", factor: 40, def: 12, dec: 0, kw: ["work weeks to hours", "project"] },

  // Energy & Heat Cross-Steps
  { slug: "btu-to-kilojoules-converter", title: "BTU (IT) to Kilojoules (kJ) Converter", from: "BTU", to: "kJ", factor: 1.0550559, def: 100, dec: 3, kw: ["btu to kj", "heat"] },
  { slug: "kilojoules-to-btu-converter", title: "Kilojoules (kJ) to BTU (IT) Converter", from: "kJ", to: "BTU", factor: 0.9478171, def: 100, dec: 3, kw: ["kj to btu", "hvac"] },
  { slug: "btu-to-kwh-converter", title: "BTU (IT) to kWh Energy Converter", from: "BTU", to: "kWh", factor: 0.000293071, def: 10000, dec: 3, kw: ["btu to kwh", "heating"] },
  { slug: "kwh-to-kcal-converter", title: "kWh to Kilocalories (kcal) Converter", from: "kWh", to: "kcal", factor: 860.42065, def: 2, dec: 1, kw: ["kwh to kcal", "energy"] },
  { slug: "therm-us-to-megajoules-converter", title: "US Therms to Megajoules (MJ) Converter", from: "Therms (US)", to: "MJ", factor: 105.4804, def: 10, dec: 2, kw: ["therm to mj", "gas"] },
  { slug: "mmbtu-to-kwh-converter", title: "MMBTU to kWh Natural Gas Energy Converter", from: "MMBTU", to: "kWh", factor: 293.07107, def: 5, dec: 1, kw: ["mmbtu to kwh", "lng gas"] },
  { slug: "kwh-to-mmbtu-converter", title: "kWh to MMBTU Energy Converter", from: "kWh", to: "MMBTU", factor: 0.00341214, def: 1000, dec: 3, kw: ["kwh to mmbtu", "power"] },
  { slug: "ev-to-kj-mol-chemistry-converter", title: "Electronvolts (eV) to kJ/mol Chemical Bond Converter", from: "eV", to: "kJ/mol", factor: 96.48533, def: 1.5, dec: 2, kw: ["ev to kj/mol", "bond energy"] },
  { slug: "kj-mol-to-ev-chemistry-converter", title: "kJ/mol to Electronvolts (eV) Converter", from: "kJ/mol", to: "eV", factor: 0.01036427, def: 100, dec: 4, kw: ["kj/mol to ev", "bandgap"] },
  { slug: "kcal-mol-to-kj-mol-converter", title: "kcal/mol to kJ/mol Reaction Energy Converter", from: "kcal/mol", to: "kJ/mol", factor: 4.184, def: 25, dec: 2, kw: ["kcal/mol to kj/mol", "chemistry"] },
  { slug: "kj-mol-to-kcal-mol-converter", title: "kJ/mol to kcal/mol Reaction Energy Converter", from: "kJ/mol", to: "kcal/mol", factor: 0.2390057, def: 100, dec: 2, kw: ["kj/mol to kcal/mol", "thermochemistry"] },
  { slug: "hp-mech-to-btu-hr-converter", title: "Mechanical Horsepower (HP) to BTU/hr Converter", from: "HP (Mech)", to: "BTU/hr", factor: 2544.4336, def: 5, dec: 1, kw: ["hp to btu/hr", "engine heat"] },
  { slug: "ton-refrigeration-to-btu-hr-converter", title: "Ton of Refrigeration (TR) to BTU/hr (12,000) Converter", from: "Ton of Refrigeration", to: "BTU/hr", factor: 12000, def: 2.5, dec: 0, kw: ["tr to btu/hr", "ac tonnage"] },
  { slug: "btu-hr-to-ton-refrigeration-converter", title: "BTU/hr to Ton of Refrigeration (TR) Converter", from: "BTU/hr", to: "Ton of Refrigeration", factor: 1 / 12000, def: 24000, dec: 2, kw: ["btu/hr to tons ac", "hvac"] },

  // Pressure, Torque, Force & Speed Cross-Steps
  { slug: "bar-to-kilopascal-converter", title: "Bar to Kilopascals (kPa) Pressure Converter", from: "Bar", to: "kPa", factor: 100, def: 2.5, dec: 1, kw: ["bar to kpa", "tire"] },
  { slug: "kilopascal-to-bar-converter", title: "Kilopascals (kPa) to Bar Pressure Converter", from: "kPa", to: "Bar", factor: 0.01, def: 220, dec: 3, kw: ["kpa to bar", "pressure"] },
  { slug: "bar-to-megapascal-converter", title: "Bar to Megapascals (MPa) Pressure Converter", from: "Bar", to: "MPa", factor: 0.1, def: 150, dec: 2, kw: ["bar to mpa", "hydraulics"] },
  { slug: "megapascal-to-bar-converter", title: "Megapascals (MPa) to Bar Pressure Converter", from: "MPa", to: "Bar", factor: 10, def: 20, dec: 1, kw: ["mpa to bar", "hydraulic"] },
  { slug: "psi-to-torr-mmhg-converter", title: "PSI to Torr (mmHg) Pressure Converter", from: "PSI", to: "Torr (mmHg)", factor: 51.714932, def: 14.7, dec: 1, kw: ["psi to mmhg", "vacuum"] },
  { slug: "torr-mmhg-to-psi-converter", title: "Torr (mmHg) to PSI Pressure Converter", from: "Torr (mmHg)", to: "PSI", factor: 0.01933677, def: 760, dec: 3, kw: ["mmhg to psi", "pressure"] },
  { slug: "atm-to-torr-mmhg-converter", title: "Atmospheres (atm) to Torr (mmHg) Converter", from: "atm", to: "Torr (mmHg)", factor: 760, def: 2, dec: 1, kw: ["atm to mmhg", "760 torr"] },
  { slug: "torr-mmhg-to-atm-converter", title: "Torr (mmHg) to Atmospheres (atm) Converter", from: "Torr (mmHg)", to: "atm", factor: 1 / 760, def: 380, dec: 4, kw: ["mmhg to atm", "chemistry"] },
  { slug: "inhg-to-psi-pressure-converter", title: "Inches of Mercury (inHg) to PSI Converter", from: "inHg", to: "PSI", factor: 0.4911541, def: 29.92, dec: 3, kw: ["inhg to psi", "boost vacuum"] },
  { slug: "psi-to-inhg-pressure-converter", title: "PSI to Inches of Mercury (inHg) Converter", from: "PSI", to: "inHg", factor: 2.036021, def: 10, dec: 3, kw: ["psi to inhg", "gauge"] },
  { slug: "fth2o-to-psi-head-converter", title: "Feet of Water Head (ftH₂O) to PSI Converter", from: "ftH₂O", to: "PSI", factor: 0.4335275, def: 50, dec: 2, kw: ["feet of water to psi", "pump head"] },
  { slug: "psi-to-fth2o-head-converter", title: "PSI to Feet of Water Head (ftH₂O) Converter", from: "PSI", to: "ftH₂O", factor: 2.3066587, def: 40, dec: 2, kw: ["psi to feet of head", "plumbing"] },
  { slug: "newton-meter-to-kgf-cm-converter", title: "Newton-Meters (N·m) to kgf·cm Torque Converter", from: "N·m", to: "kgf·cm", factor: 10.197162, def: 2, dec: 2, kw: ["nm to kgf cm", "servo"] },
  { slug: "kgf-cm-to-newton-meter-converter", title: "kgf·cm to Newton-Meters (N·m) Torque Converter", from: "kgf·cm", to: "N·m", factor: 0.0980665, def: 25, dec: 3, kw: ["kgf cm to nm", "robotics"] },
  { slug: "kilonewton-to-lbf-force-converter", title: "Kilonewtons (kN) to Pound-Force (lbf) Converter", from: "kN", to: "lbf", factor: 224.80894, def: 10, dec: 1, kw: ["kn to lbf", "load"] },
  { slug: "lbf-to-kilonewton-force-converter", title: "Pound-Force (lbf) to Kilonewtons (kN) Converter", from: "lbf", to: "kN", factor: 0.00444822, def: 1000, dec: 3, kw: ["lbf to kn", "force"] },
  { slug: "newton-to-lbf-force-converter", title: "Newtons (N) to Pound-Force (lbf) Converter", from: "Newtons (N)", to: "lbf", factor: 0.2248089, def: 100, dec: 3, kw: ["newton to lbf", "force"] },
  { slug: "lbf-to-newton-force-converter", title: "Pound-Force (lbf) to Newtons (N) Converter", from: "lbf", to: "Newtons (N)", factor: 4.4482216, def: 50, dec: 2, kw: ["lbf to newton", "physics"] },
  { slug: "mach-to-mps-isa-converter", title: "Mach Number (Sea Level ISA) to m/s Converter", from: "Mach (SL ISA)", to: "m/s", factor: 340.29, def: 1.5, dec: 1, kw: ["mach to m/s", "supersonic"] },
  { slug: "mps-to-mach-isa-converter", title: "Meters/Second (m/s) to Mach Number (SL ISA)", from: "m/s", to: "Mach (SL ISA)", factor: 1 / 340.29, def: 500, dec: 3, kw: ["m/s to mach", "aerodynamics"] },
  { slug: "ft-sec-to-km-h-speed-converter", title: "Feet/Second (ft/s) to km/h Speed Converter", from: "ft/s", to: "km/h", factor: 1.09728, def: 100, dec: 2, kw: ["ft/s to kmh", "speed"] },
  { slug: "km-h-to-ft-sec-speed-converter", title: "km/h to Feet/Second (ft/s) Speed Converter", from: "km/h", to: "ft/s", factor: 0.9113444, def: 100, dec: 2, kw: ["kmh to ft/s", "braking"] },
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
