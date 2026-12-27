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
  // Data Storage & Bandwidth
  { slug: "bytes-to-tib-binary-converter", title: "Bytes to Tebibytes (TiB) Converter", from: "Bytes", to: "TiB", factor: 1 / 1099511627776, def: 2199023255552, dec: 4, kw: ["bytes to tib", "storage"] },
  { slug: "kb-to-mib-binary-converter", title: "Kilobytes (KB) to Mebibytes (MiB) Converter", from: "KB", to: "MiB", factor: 1000 / 1048576, def: 2048, dec: 4, kw: ["kb to mib", "memory"] },
  { slug: "mb-to-gib-binary-converter", title: "Megabytes (MB) to Gibibytes (GiB) Converter", from: "MB", to: "GiB", factor: 1e6 / 1073741824, def: 4096, dec: 4, kw: ["mb to gib", "disk"] },
  { slug: "gb-to-mib-binary-converter", title: "Gigabytes (GB) to Mebibytes (MiB) Converter", from: "GB", to: "MiB", factor: 1e9 / 1048576, def: 4, dec: 1, kw: ["gb to mib", "ram"] },
  { slug: "tb-to-mib-binary-converter", title: "Terabytes (TB) to Mebibytes (MiB) Converter", from: "TB", to: "MiB", factor: 1e12 / 1048576, def: 1, dec: 0, kw: ["tb to mib", "storage"] },
  { slug: "pb-to-tib-binary-converter", title: "Petabytes (PB) to Tebibytes (TiB) Converter", from: "PB", to: "TiB", factor: 1e15 / 1099511627776, def: 1, dec: 2, kw: ["pb to tib", "nas"] },
  { slug: "tib-to-pb-decimal-converter", title: "Tebibytes (TiB) to Petabytes (PB) Converter", from: "TiB", to: "PB", factor: 1099511627776 / 1e15, def: 1000, dec: 4, kw: ["tib to pb", "cloud"] },
  { slug: "gigabits-to-gib-converter", title: "Gigabits (Gb) to Gibibytes (GiB) Converter", from: "Gigabits (Gb)", to: "GiB", factor: 1e9 / (8 * 1073741824), def: 16, dec: 4, kw: ["gigabits to gib", "network"] },
  { slug: "terabits-to-tib-converter", title: "Terabits (Tb) to Tebibytes (TiB) Converter", from: "Terabits (Tb)", to: "TiB", factor: 1e12 / (8 * 1099511627776), def: 10, dec: 4, kw: ["terabits to tib", "datacenter"] },
  { slug: "gbps-to-kb-sec-converter", title: "Gbps to KB/s Transfer Rate Converter", from: "Gbps", to: "KB/s", factor: 125000, def: 1, dec: 0, kw: ["gbps to kb/s", "speed"] },
  { slug: "kb-sec-to-gbps-converter", title: "KB/s to Gbps Transfer Rate Converter", from: "KB/s", to: "Gbps", factor: 8e-6, def: 125000, dec: 4, kw: ["kb/s to gbps", "network"] },
  { slug: "mbps-to-bytes-sec-converter", title: "Mbps to Bytes/Second (B/s) Converter", from: "Mbps", to: "Bytes/s", factor: 125000, def: 10, dec: 0, kw: ["mbps to bytes/s", "transfer"] },
  { slug: "bytes-sec-to-mbps-converter", title: "Bytes/Second (B/s) to Mbps Converter", from: "Bytes/s", to: "Mbps", factor: 8e-6, def: 1250000, dec: 3, kw: ["bytes/s to mbps", "speed"] },

  // Time & Frequency
  { slug: "milliseconds-to-weeks-converter", title: "Milliseconds (ms) to Weeks Converter", from: "ms", to: "Weeks", factor: 1 / 604800000, def: 604800000, dec: 4, kw: ["ms to weeks", "time"] },
  { slug: "weeks-to-milliseconds-converter", title: "Weeks to Milliseconds (ms) Converter", from: "Weeks", to: "ms", factor: 604800000, def: 2, dec: 0, kw: ["weeks to ms", "token ttl"] },
  { slug: "microseconds-to-hours-converter", title: "Microseconds (μs) to Hours Converter", from: "μs", to: "Hours", factor: 1 / 3.6e9, def: 3.6e9, dec: 4, kw: ["us to hours", "timing"] },
  { slug: "hours-to-microseconds-converter", title: "Hours to Microseconds (μs) Converter", from: "Hours", to: "μs", factor: 3.6e9, def: 1, dec: 0, kw: ["hours to us", "timer"] },
  { slug: "decades-to-weeks-converter", title: "Decades to Weeks (365.25d/yr) Converter", from: "Decades", to: "Weeks", factor: 521.7857, def: 2, dec: 1, kw: ["decades to weeks", "calendar"] },
  { slug: "centuries-to-weeks-converter", title: "Centuries to Weeks Converter", from: "Centuries", to: "Weeks", factor: 5217.857, def: 1, dec: 0, kw: ["centuries to weeks", "history"] },
  { slug: "thz-to-ghz-frequency-converter", title: "Terahertz (THz) to Gigahertz (GHz) Converter", from: "THz", to: "GHz", factor: 1000, def: 1.5, dec: 0, kw: ["thz to ghz", "spectroscopy"] },
  { slug: "rps-to-rpm-speed-converter", title: "Revolutions/Second (RPS) to RPM Converter", from: "RPS (Hz)", to: "RPM", factor: 60, def: 30, dec: 0, kw: ["rps to rpm", "motor"] },
  { slug: "rpm-to-rps-speed-converter", title: "RPM to Revolutions/Second (RPS) Converter", from: "RPM", to: "RPS (Hz)", factor: 1 / 60, def: 3600, dec: 2, kw: ["rpm to rps", "turbine"] },

  // Energy & Work
  { slug: "kwh-to-gigajoules-converter", title: "Kilowatt-Hours (kWh) to Gigajoules (GJ) Converter", from: "kWh", to: "GJ", factor: 0.0036, def: 1000, dec: 3, kw: ["kwh to gj", "energy"] },
  { slug: "gigajoules-to-btu-converter", title: "Gigajoules (GJ) to BTU (IT) Converter", from: "GJ", to: "BTU", factor: 947817.12, def: 1, dec: 0, kw: ["gj to btu", "heating"] },
  { slug: "btu-to-gigajoules-converter", title: "BTU (IT) to Gigajoules (GJ) Converter", from: "BTU", to: "GJ", factor: 1.055056e-6, def: 1000000, dec: 4, kw: ["btu to gj", "natural gas"] },
  { slug: "megajoules-to-therms-us-converter", title: "Megajoules (MJ) to US Therms Converter", from: "MJ", to: "Therms (US)", factor: 0.00948043, def: 500, dec: 3, kw: ["mj to therms", "gas"] },
  { slug: "gigajoules-to-therms-us-converter", title: "Gigajoules (GJ) to US Therms Converter", from: "GJ", to: "Therms (US)", factor: 9.480434, def: 10, dec: 3, kw: ["gj to therms", "utility"] },
  { slug: "therms-us-to-gigajoules-converter", title: "US Therms to Gigajoules (GJ) Converter", from: "Therms (US)", to: "GJ", factor: 0.1054804, def: 50, dec: 3, kw: ["therms to gj", "gas"] },
  { slug: "ev-to-kev-energy-converter", title: "Electronvolts (eV) to Kiloelectronvolts (keV) Converter", from: "eV", to: "keV", factor: 0.001, def: 5000, dec: 3, kw: ["ev to kev", "xray"] },
  { slug: "kev-to-ev-energy-converter", title: "Kiloelectronvolts (keV) to Electronvolts (eV) Converter", from: "keV", to: "eV", factor: 1000, def: 15, dec: 0, kw: ["kev to ev", "physics"] },
  { slug: "kev-to-mev-energy-converter", title: "Kiloelectronvolts (keV) to Megaelectronvolts (MeV)", from: "keV", to: "MeV", factor: 0.001, def: 511, dec: 4, kw: ["kev to mev", "nuclear"] },
  { slug: "mev-to-kev-energy-converter", title: "Megaelectronvolts (MeV) to Kiloelectronvolts (keV)", from: "MeV", to: "keV", factor: 1000, def: 1.022, dec: 1, kw: ["mev to kev", "gamma"] },
  { slug: "mev-to-gev-energy-converter", title: "Megaelectronvolts (MeV) to Gigaelectronvolts (GeV)", from: "MeV", to: "GeV", factor: 0.001, def: 938.27, dec: 5, kw: ["mev to gev", "cern"] },
  { slug: "gev-to-mev-energy-converter", title: "Gigaelectronvolts (GeV) to Megaelectronvolts (MeV)", from: "GeV", to: "MeV", factor: 1000, def: 125, dec: 0, kw: ["gev to mev", "particle physics"] },
  { slug: "erg-to-millijoules-converter", title: "Ergs to Millijoules (mJ) Converter", from: "Ergs", to: "mJ", factor: 0.0001, def: 10000, dec: 3, kw: ["erg to mj", "cgs"] },
  { slug: "millijoules-to-erg-converter", title: "Millijoules (mJ) to Ergs Converter", from: "mJ", to: "Ergs", factor: 10000, def: 5, dec: 0, kw: ["mj to erg", "physics"] },

  // Force, Pressure, Torque & Power
  { slug: "mn-to-newton-force-converter", title: "Meganewtons (MN) to Newtons (N) Force Converter", from: "MN", to: "Newtons (N)", factor: 1e6, def: 2.5, dec: 0, kw: ["mn to newtons", "rocket thrust"] },
  { slug: "newton-to-mn-force-converter", title: "Newtons (N) to Meganewtons (MN) Force Converter", from: "Newtons (N)", to: "MN", factor: 1e-6, def: 5000000, dec: 3, kw: ["newtons to mn", "force"] },
  { slug: "dyne-to-newton-force-converter", title: "Dynes (dyn) to Newtons (N) Force Converter", from: "Dynes", to: "Newtons (N)", factor: 1e-5, def: 100000, dec: 4, kw: ["dyne to newton", "cgs"] },
  { slug: "newton-to-dyne-force-converter", title: "Newtons (N) to Dynes (dyn) Force Converter", from: "Newtons (N)", to: "Dynes", factor: 100000, def: 2, dec: 0, kw: ["newton to dyne", "physics"] },
  { slug: "gpa-to-psi-stress-converter", title: "Gigapascals (GPa) to PSI Stress Converter", from: "GPa", to: "PSI", factor: 145037.74, def: 200, dec: 0, kw: ["gpa to psi", "modulus"] },
  { slug: "psi-to-gpa-stress-converter", title: "PSI to Gigapascals (GPa) Stress Converter", from: "PSI", to: "GPa", factor: 6.894757e-6, def: 29000000, dec: 3, kw: ["psi to gpa", "steel"] },
  { slug: "gpa-to-bar-pressure-converter", title: "Gigapascals (GPa) to Bar Pressure Converter", from: "GPa", to: "Bar", factor: 10000, def: 5, dec: 0, kw: ["gpa to bar", "diamond anvil"] },
  { slug: "bar-to-gpa-pressure-converter", title: "Bar to Gigapascals (GPa) Pressure Converter", from: "Bar", to: "GPa", factor: 0.0001, def: 50000, dec: 3, kw: ["bar to gpa", "high pressure"] },
  { slug: "mpa-to-torr-pressure-converter", title: "Megapascals (MPa) to Torr (mmHg) Converter", from: "MPa", to: "Torr (mmHg)", factor: 7500.6168, def: 1, dec: 1, kw: ["mpa to torr", "pressure"] },
  { slug: "hpa-to-bar-pressure-converter", title: "Hectopascals (hPa) to Bar Pressure Converter", from: "hPa", to: "Bar", factor: 0.001, def: 1013.25, dec: 4, kw: ["hpa to bar", "weather"] },
  { slug: "bar-to-hpa-pressure-converter", title: "Bar to Hectopascals (hPa) Pressure Converter", from: "Bar", to: "hPa", factor: 1000, def: 1.01325, dec: 2, kw: ["bar to hpa", "meteorology"] },
  { slug: "mbar-to-kpa-pressure-converter", title: "Millibar (mbar) to Kilopascals (kPa) Converter", from: "mbar", to: "kPa", factor: 0.1, def: 1013.25, dec: 3, kw: ["mbar to kpa", "pressure"] },
  { slug: "kpa-to-mbar-pressure-converter", title: "Kilopascals (kPa) to Millibar (mbar) Converter", from: "kPa", to: "mbar", factor: 10, def: 101.325, dec: 2, kw: ["kpa to mbar", "vacuum"] },
  { slug: "inhg-to-bar-pressure-converter", title: "Inches of Mercury (inHg) to Bar Converter", from: "inHg", to: "Bar", factor: 0.03386389, def: 29.92, dec: 4, kw: ["inhg to bar", "barometer"] },
  { slug: "bar-to-inhg-pressure-converter", title: "Bar to Inches of Mercury (inHg) Converter", from: "Bar", to: "inHg", factor: 29.52998, def: 1, dec: 2, kw: ["bar to inhg", "vacuum"] },
  { slug: "nm-to-kn-m-torque-converter", title: "Newton-Meters (N·m) to kN·m Bending Moment Converter", from: "N·m", to: "kN·m", factor: 0.001, def: 4500, dec: 3, kw: ["nm to kn m", "structural"] },
  { slug: "kn-m-to-nm-torque-converter", title: "kN·m to Newton-Meters (N·m) Moment Converter", from: "kN·m", to: "N·m", factor: 1000, def: 12, dec: 0, kw: ["kn m to nm", "beam"] },
  { slug: "kn-m-to-lbf-ft-moment-converter", title: "kN·m to lbf·ft Structural Moment Converter", from: "kN·m", to: "lbf·ft", factor: 737.56215, def: 10, dec: 1, kw: ["kn m to lb ft", "moment"] },
  { slug: "lbf-ft-to-kn-m-moment-converter", title: "lbf·ft to kN·m Structural Moment Converter", from: "lbf·ft", to: "kN·m", factor: 0.00135582, def: 5000, dec: 4, kw: ["lb ft to kn m", "torque"] },
  { slug: "mw-to-hp-mech-power-converter", title: "Megawatts (MW) to Mechanical HP Converter", from: "MW", to: "HP (Mech)", factor: 1341.0221, def: 2, dec: 1, kw: ["mw to hp", "generator"] },
  { slug: "hp-mech-to-mw-power-converter", title: "Mechanical HP to Megawatts (MW) Converter", from: "HP (Mech)", to: "MW", factor: 0.0007457, def: 2000, dec: 4, kw: ["hp to mw", "power"] },

  // Electrical, Magnetic & Light Prefixes
  { slug: "kv-to-mv-voltage-converter", title: "Kilovolts (kV) to Millivolts (mV) Converter", from: "kV", to: "mV", factor: 1e6, def: 1, dec: 0, kw: ["kv to mv", "voltage"] },
  { slug: "mv-to-kv-voltage-converter", title: "Millivolts (mV) to Kilovolts (kV) Converter", from: "mV", to: "kV", factor: 1e-6, def: 500000, dec: 4, kw: ["mv to kv", "voltage"] },
  { slug: "milliamps-to-amps-converter", title: "Milliamperes (mA) to Amperes (A) Converter", from: "mA", to: "Amperes (A)", factor: 0.001, def: 2400, dec: 3, kw: ["ma to amps", "current"] },
  { slug: "ka-to-amps-current-converter", title: "Kiloamperes (kA) to Amperes (A) Converter", from: "kA", to: "Amperes (A)", factor: 1000, def: 10, dec: 0, kw: ["ka to amps", "fault current"] },
  { slug: "amps-to-ka-current-converter", title: "Amperes (A) to Kiloamperes (kA) Converter", from: "Amperes (A)", to: "kA", factor: 0.001, def: 5000, dec: 3, kw: ["amps to ka", "breaker"] },
  { slug: "megaohm-to-kiloohm-converter", title: "Megaohms (MΩ) to Kiloohms (kΩ) Converter", from: "MΩ", to: "kΩ", factor: 1000, def: 2.2, dec: 0, kw: ["megaohm to kohm", "resistor"] },
  { slug: "kiloohm-to-megaohm-converter", title: "Kiloohms (kΩ) to Megaohms (MΩ) Converter", from: "kΩ", to: "MΩ", factor: 0.001, def: 4700, dec: 3, kw: ["kohm to megaohm", "resistance"] },
  { slug: "ah-to-mah-battery-converter", title: "Amp-Hours (Ah) to Milliamp-Hours (mAh) Converter", from: "Ah", to: "mAh", factor: 1000, def: 5, dec: 0, kw: ["ah to mah", "battery"] },
  { slug: "tesla-to-nanotesla-converter", title: "Tesla (T) to Nanotesla (nT) Magnetometer Converter", from: "Tesla (T)", to: "nT", factor: 1e9, def: 0.00005, dec: 0, kw: ["tesla to nt", "geomagnetic"] },
  { slug: "nanotesla-to-tesla-converter", title: "Nanotesla (nT) to Tesla (T) Magnetometer Converter", from: "nT", to: "Tesla (T)", factor: 1e-9, def: 50000, dec: 7, kw: ["nt to tesla", "earth field"] },
  { slug: "lumen-to-kilolumen-converter", title: "Lumens (lm) to Kilolumens (klm) Lighting Converter", from: "Lumens (lm)", to: "klm", factor: 0.001, def: 4500, dec: 3, kw: ["lumens to klm", "led floodlight"] },
  { slug: "kilolumen-to-lumen-converter", title: "Kilolumens (klm) to Lumens (lm) Lighting Converter", from: "klm", to: "Lumens (lm)", factor: 1000, def: 12, dec: 0, kw: ["klm to lumens", "projector"] },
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
