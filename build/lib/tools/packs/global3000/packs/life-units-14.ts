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
  // Data Storage & Transfer (Decimal & Binary)
  { slug: "kb-to-mb-decimal-converter", title: "Kilobytes (KB) to Megabytes (MB) Converter", from: "KB", to: "MB", factor: 0.001, def: 5000, dec: 3, kw: ["kb to mb", "file size"] },
  { slug: "mb-to-gb-decimal-converter", title: "Megabytes (MB) to Gigabytes (GB) Converter", from: "MB", to: "GB", factor: 0.001, def: 4096, dec: 3, kw: ["mb to gb", "storage size"] },
  { slug: "gb-to-tb-decimal-converter", title: "Gigabytes (GB) to Terabytes (TB) Converter", from: "GB", to: "TB", factor: 0.001, def: 2000, dec: 3, kw: ["gb to tb", "drive capacity"] },
  { slug: "tb-to-gb-decimal-converter", title: "Terabytes (TB) to Gigabytes (GB) Converter", from: "TB", to: "GB", factor: 1000, def: 4, dec: 0, kw: ["tb to gb", "hard drive"] },
  { slug: "gb-to-mb-decimal-converter", title: "Gigabytes (GB) to Megabytes (MB) Converter", from: "GB", to: "MB", factor: 1000, def: 16, dec: 0, kw: ["gb to mb", "ram size"] },
  { slug: "mb-to-kb-decimal-converter", title: "Megabytes (MB) to Kilobytes (KB) Converter", from: "MB", to: "KB", factor: 1000, def: 5, dec: 0, kw: ["mb to kb", "upload limit"] },
  { slug: "kib-to-bytes-binary-converter", title: "Kibibytes (KiB) to Bytes Converter", from: "KiB", to: "Bytes", factor: 1024, def: 64, dec: 0, kw: ["kib to bytes", "binary memory"] },
  { slug: "mib-to-kib-binary-converter", title: "Mebibytes (MiB) to Kibibytes (KiB) Converter", from: "MiB", to: "KiB", factor: 1024, def: 16, dec: 0, kw: ["mib to kib", "binary ram"] },
  { slug: "gbps-to-mbps-network-converter", title: "Gbps to Mbps Network Speed Converter", from: "Gbps", to: "Mbps", factor: 1000, def: 2.5, dec: 0, kw: ["gbps to mbps", "ethernet speed"] },
  { slug: "mbps-to-kbps-network-converter", title: "Mbps to kbps Bandwidth Converter", from: "Mbps", to: "kbps", factor: 1000, def: 50, dec: 0, kw: ["mbps to kbps", "streaming bitrate"] },
  { slug: "kbps-to-bps-network-converter", title: "kbps to bps Bitrate Converter", from: "kbps", to: "bps", factor: 1000, def: 320, dec: 0, kw: ["kbps to bps", "audio bitrate"] },
  { slug: "bytes-to-bits-data-converter", title: "Bytes to Bits Converter", from: "Bytes", to: "Bits", factor: 8, def: 64, dec: 0, kw: ["bytes to bits", "8 bit"] },
  { slug: "bits-to-bytes-data-converter", title: "Bits to Bytes Converter", from: "Bits", to: "Bytes", factor: 0.125, def: 256, dec: 2, kw: ["bits to bytes", "aes 256"] },
  { slug: "kilobits-to-kilobytes-converter", title: "Kilobits (kb) to Kilobytes (KB) Converter", from: "Kilobits (kb)", to: "Kilobytes (KB)", factor: 0.125, def: 1024, dec: 2, kw: ["kb to kilobytes", "network"] },
  { slug: "megabits-to-megabytes-converter", title: "Megabits (Mb) to Megabytes (MB) Converter", from: "Megabits (Mb)", to: "Megabytes (MB)", factor: 0.125, def: 100, dec: 2, kw: ["megabits to megabytes", "download"] },
  { slug: "gigabits-to-gigabytes-converter", title: "Gigabits (Gb) to Gigabytes (GB) Converter", from: "Gigabits (Gb)", to: "Gigabytes (GB)", factor: 0.125, def: 10, dec: 3, kw: ["gigabits to gigabytes", "fiber"] },

  // Time & Calendar Scales
  { slug: "milliseconds-to-seconds-converter", title: "Milliseconds (ms) to Seconds (s) Converter", from: "Milliseconds (ms)", to: "Seconds (s)", factor: 0.001, def: 2500, dec: 3, kw: ["ms to seconds", "timing"] },
  { slug: "seconds-to-milliseconds-converter", title: "Seconds (s) to Milliseconds (ms) Converter", from: "Seconds (s)", to: "Milliseconds (ms)", factor: 1000, def: 1.5, dec: 0, kw: ["seconds to ms", "animation"] },
  { slug: "minutes-to-seconds-converter", title: "Minutes to Seconds Converter", from: "Minutes", to: "Seconds", factor: 60, def: 15, dec: 0, kw: ["minutes to seconds", "timer"] },
  { slug: "days-to-minutes-converter", title: "Days to Minutes Converter", from: "Days", to: "Minutes", factor: 1440, def: 30, dec: 0, kw: ["days to minutes", "uptime"] },
  { slug: "weeks-to-hours-converter", title: "Weeks to Hours Converter", from: "Weeks", to: "Hours", factor: 168, def: 4, dec: 0, kw: ["weeks to hours", "work schedule"] },
  { slug: "weeks-to-minutes-converter", title: "Weeks to Minutes Converter", from: "Weeks", to: "Minutes", factor: 10080, def: 2, dec: 0, kw: ["weeks to minutes", "time"] },
  { slug: "years-to-hours-365d-converter", title: "Years (365d) to Hours Converter", from: "Years", to: "Hours", factor: 8760, def: 1, dec: 0, kw: ["years to hours", "8760 hours"] },
  { slug: "years-to-minutes-365d-converter", title: "Years (365d) to Minutes Converter", from: "Years", to: "Minutes", factor: 525600, def: 1, dec: 0, kw: ["years to minutes", "525600"] },
  { slug: "centuries-to-months-converter", title: "Centuries to Months Converter", from: "Centuries", to: "Months", factor: 1200, def: 1, dec: 0, kw: ["centuries to months", "history"] },

  // SI Power, Energy, Pressure & Electrical Scales
  { slug: "terawatt-to-gigawatt-converter", title: "Terawatts (TW) to Gigawatts (GW) Converter", from: "Terawatts (TW)", to: "Gigawatts (GW)", factor: 1000, def: 2, dec: 0, kw: ["tw to gw", "grid capacity"] },
  { slug: "gigawatt-to-megawatt-converter", title: "Gigawatts (GW) to Megawatts (MW) Converter", from: "Gigawatts (GW)", to: "Megawatts (MW)", factor: 1000, def: 1.2, dec: 0, kw: ["gw to mw", "power plant"] },
  { slug: "megawatt-to-kilowatt-converter", title: "Megawatts (MW) to Kilowatts (kW) Converter", from: "Megawatts (MW)", to: "Kilowatts (kW)", factor: 1000, def: 5, dec: 0, kw: ["mw to kw", "solar farm"] },
  { slug: "kilowatt-to-milliwatt-converter", title: "Kilowatts (kW) to Milliwatts (mW) Converter", from: "Kilowatts (kW)", to: "Milliwatts (mW)", factor: 1e6, def: 0.5, dec: 0, kw: ["kw to mw", "power scale"] },
  { slug: "milliwatt-to-microwatt-converter", title: "Milliwatts (mW) to Microwatts (μW) Converter", from: "Milliwatts (mW)", to: "Microwatts (μW)", factor: 1000, def: 10, dec: 0, kw: ["mw to uw", "iot sensor"] },
  { slug: "terajoule-to-gigajoule-converter", title: "Terajoules (TJ) to Gigajoules (GJ) Converter", from: "Terajoules (TJ)", to: "Gigajoules (GJ)", factor: 1000, def: 3, dec: 0, kw: ["tj to gj", "energy"] },
  { slug: "gigajoule-to-megajoule-converter", title: "Gigajoules (GJ) to Megajoules (MJ) Converter", from: "Gigajoules (GJ)", to: "Megajoules (MJ)", factor: 1000, def: 4, dec: 0, kw: ["gj to mj", "gas heating"] },
  { slug: "megajoule-to-kilojoule-converter", title: "Megajoules (MJ) to Kilojoules (kJ) Converter", from: "Megajoules (MJ)", to: "Kilojoules (kJ)", factor: 1000, def: 10, dec: 0, kw: ["mj to kj", "energy"] },
  { slug: "kilojoule-to-joule-converter", title: "Kilojoules (kJ) to Joules (J) Converter", from: "Kilojoules (kJ)", to: "Joules (J)", factor: 1000, def: 25, dec: 0, kw: ["kj to joules", "physics"] },
  { slug: "megapascal-to-kilopascal-converter", title: "Megapascals (MPa) to Kilopascals (kPa) Converter", from: "MPa", to: "kPa", factor: 1000, def: 2.5, dec: 0, kw: ["mpa to kpa", "pressure"] },
  { slug: "kilopascal-to-pascal-converter", title: "Kilopascals (kPa) to Pascals (Pa) Converter", from: "kPa", to: "Pa", factor: 1000, def: 101.325, dec: 0, kw: ["kpa to pa", "pressure"] },
  { slug: "hectopascal-to-pascal-converter", title: "Hectopascals (hPa) to Pascals (Pa) Converter", from: "hPa", to: "Pa", factor: 100, def: 1013.25, dec: 0, kw: ["hpa to pa", "barometer"] },
  { slug: "millibar-to-pascal-converter", title: "Millibar (mbar) to Pascals (Pa) Converter", from: "mbar", to: "Pa", factor: 100, def: 1000, dec: 0, kw: ["mbar to pa", "weather"] },
  { slug: "kilohertz-to-hertz-converter", title: "Kilohertz (kHz) to Hertz (Hz) Converter", from: "kHz", to: "Hz", factor: 1000, def: 44.1, dec: 0, kw: ["khz to hz", "audio sample"] },
  { slug: "megaohm-to-ohm-converter", title: "Megaohms (MΩ) to Ohms (Ω) Resistance Converter", from: "MΩ", to: "Ω", factor: 1e6, def: 1.5, dec: 0, kw: ["megaohm to ohm", "resistor"] },
  { slug: "kiloohm-to-ohm-converter", title: "Kiloohms (kΩ) to Ohms (Ω) Resistance Converter", from: "kΩ", to: "Ω", factor: 1000, def: 4.7, dec: 0, kw: ["kohm to ohm", "electronics"] },

  // Force, Torque & Heat Power Cross-Pairs
  { slug: "kilonewton-to-newton-converter", title: "Kilonewtons (kN) to Newtons (N) Force Converter", from: "kN", to: "Newtons (N)", factor: 1000, def: 12, dec: 0, kw: ["kn to newtons", "force"] },
  { slug: "meganewton-to-kilonewton-converter", title: "Meganewtons (MN) to Kilonewtons (kN) Converter", from: "MN", to: "kN", factor: 1000, def: 3.5, dec: 0, kw: ["mn to kn", "rocket thrust"] },
  { slug: "dyne-to-millinewton-converter", title: "Dyne (dyn) to Millinewtons (mN) Converter", from: "Dynes", to: "mN", factor: 0.01, def: 500, dec: 3, kw: ["dyne to mn", "cgs force"] },
  { slug: "ounce-force-to-newton-converter", title: "Ounce-Force (ozf) to Newtons (N) Converter", from: "ozf", to: "Newtons (N)", factor: 0.2780139, def: 16, dec: 4, kw: ["ozf to newtons", "spring force"] },
  { slug: "short-ton-force-to-kn-converter", title: "US Short Ton-Force to Kilonewtons (kN) Converter", from: "Short Ton-Force", to: "kN", factor: 8.896443, def: 5, dec: 3, kw: ["tonf to kn", "hydraulic press"] },
  { slug: "metric-ton-force-to-kn-converter", title: "Metric Ton-Force (tf) to Kilonewtons (kN) Converter", from: "Metric Ton-Force", to: "kN", factor: 9.80665, def: 10, dec: 3, kw: ["tf to kn", "crane load"] },
  { slug: "kgf-cm-to-lbf-in-torque-converter", title: "kgf·cm to lbf·in Servo Torque Converter", from: "kgf·cm", to: "lbf·in", factor: 0.8679617, def: 20, dec: 3, kw: ["kgf cm to lb in", "rc servo torque"] },
  { slug: "btu-min-to-kw-power-converter", title: "BTU/min to Kilowatts (kW) Thermal Power Converter", from: "BTU/min", to: "kW", factor: 0.0175843, def: 500, dec: 3, kw: ["btu/min to kw", "burner power"] },
  { slug: "ft-lbf-sec-to-watt-power-converter", title: "ft·lbf/s to Watts (W) Mechanical Power Converter", from: "ft·lbf/s", to: "Watts (W)", factor: 1.3558179, def: 550, dec: 2, kw: ["ft lbf/s to watts", "horsepower"] },
  { slug: "kcal-hr-to-watt-power-converter", title: "kcal/hr to Watts (W) Heating Power Converter", from: "kcal/hr", to: "Watts (W)", factor: 1.162222, def: 2000, dec: 2, kw: ["kcal/hr to watts", "boiler"] },

  // Speed, Density & Volumetric Flow
  { slug: "ft-min-to-km-h-speed-converter", title: "Feet/Min (fpm) to km/h Speed Converter", from: "ft/min", to: "km/h", factor: 0.018288, def: 1000, dec: 2, kw: ["fpm to kmh", "conveyor speed"] },
  { slug: "yd-sec-to-m-sec-speed-converter", title: "Yards/Second (yd/s) to Meters/Second (m/s) Converter", from: "yd/s", to: "m/s", factor: 0.9144, def: 10, dec: 3, kw: ["yd/s to m/s", "sprint speed"] },
  { slug: "km-sec-to-mph-speed-converter", title: "km/s to mph Orbital & Rocket Speed Converter", from: "km/s", to: "mph", factor: 2236.93629, def: 7.8, dec: 0, kw: ["km/s to mph", "orbital velocity"] },
  { slug: "g-liter-to-lb-gal-us-density-converter", title: "g/L to lb/gal (US) Solution Density Converter", from: "g/L", to: "lb/gal (US)", factor: 0.0083454, def: 1000, dec: 4, kw: ["g/l to lb/gal", "mud weight"] },
  { slug: "oz-in3-to-g-cm3-density-converter", title: "oz/in³ to g/cm³ Metal Density Converter", from: "oz/in³", to: "g/cm³", factor: 1.729994, def: 4.5, dec: 3, kw: ["oz/in3 to g/cm3", "alloy density"] },
  { slug: "lpm-to-m3-hr-flow-converter", title: "Liters/Min (L/min) to m³/hr Flow Converter", from: "Liters/Min (L/min)", to: "m³/hr", factor: 0.06, def: 100, dec: 2, kw: ["lpm to m3/hr", "pump flow"] },
  { slug: "m3-min-to-cfm-airflow-converter", title: "m³/min (CMM) to CFM (ft³/min) Airflow Converter", from: "m³/min (CMM)", to: "CFM", factor: 35.314667, def: 10, dec: 2, kw: ["cmm to cfm", "fan airflow"] },
  { slug: "us-gpm-to-liters-per-sec-converter", title: "US GPM to Liters/Second (L/s) Converter", from: "US GPM", to: "Liters/Sec (L/s)", factor: 0.0630902, def: 100, dec: 3, kw: ["gpm to l/s", "fire hydrant"] },
  { slug: "liters-per-sec-to-us-gpm-converter", title: "Liters/Second (L/s) to US GPM Converter", from: "Liters/Sec (L/s)", to: "US GPM", factor: 15.850323, def: 10, dec: 2, kw: ["l/s to gpm", "plumbing"] },

  // Typography, Screen & Regional Land/Length
  { slug: "twip-to-millimeter-converter", title: "Twip (1/20 pt) to Millimeters (mm) Converter", from: "Twips", to: "mm", factor: 0.0176389, def: 1440, dec: 3, kw: ["twip to mm", "rtf word layout"] },
  { slug: "em-16px-to-px-css-converter", title: "CSS em / rem (16px Base) to Pixels (px) Converter", from: "em / rem (16px base)", to: "Pixels (px)", factor: 16, def: 1.5, dec: 1, kw: ["rem to px", "css font"] },
  { slug: "px-to-em-16px-css-converter", title: "Pixels (px) to CSS em / rem (16px Base) Converter", from: "Pixels (px)", to: "em / rem (16px base)", factor: 0.0625, def: 24, dec: 4, kw: ["px to rem", "tailwind css"] },
  { slug: "cm-to-pixels-96dpi-converter", title: "Centimeters (cm) to Screen Pixels (96 DPI) Converter", from: "cm", to: "Pixels (96 DPI)", factor: 37.7952756, def: 10, dec: 1, kw: ["cm to px", "web layout"] },
  { slug: "pixels-96dpi-to-cm-converter", title: "Screen Pixels (96 DPI) to Centimeters (cm) Converter", from: "Pixels (96 DPI)", to: "cm", factor: 0.02645833, def: 1080, dec: 2, kw: ["px to cm", "screen size"] },
  { slug: "dtex-to-denier-yarn-converter", title: "Decitex (dtex) to Denier (den) Textile Converter", from: "dtex", to: "Denier (den)", factor: 0.9, def: 110, dec: 2, kw: ["dtex to denier", "nylon fiber"] },
  { slug: "denier-to-dtex-yarn-converter", title: "Denier (den) to Decitex (dtex) Textile Converter", from: "Denier (den)", to: "dtex", factor: 1.1111111, def: 100, dec: 2, kw: ["denier to dtex", "polyester"] },
  { slug: "are-to-sq-ft-land-converter", title: "Metric Are (100 m²) to Square Feet Converter", from: "Ares (a)", to: "Square Feet (sq ft)", factor: 1076.39104, def: 5, dec: 1, kw: ["are to sq ft", "land area"] },
  { slug: "hectare-to-are-land-converter", title: "Hectares (ha) to Ares (a) Land Converter", from: "Hectares (ha)", to: "Ares (a)", factor: 100, def: 2.5, dec: 1, kw: ["hectare to are", "metric land"] },
  { slug: "chinese-li-to-km-converter", title: "Chinese Li (里, 500 m) to Kilometers (km) Converter", from: "Chinese Li (里)", to: "Kilometers (km)", factor: 0.5, def: 10, dec: 2, kw: ["chinese li to km", "historical china"] },
  { slug: "katha-bengal-to-sq-ft-converter", title: "Katha (West Bengal, 720 sq ft) to Sq Ft Converter", from: "Katha (WB)", to: "Square Feet (sq ft)", factor: 720, def: 3, dec: 1, kw: ["katha west bengal", "kolkata land"] },
  { slug: "bigha-west-bengal-to-sq-ft-converter", title: "Bigha (West Bengal, 14,400 sq ft) to Sq Ft", from: "Bigha (WB)", to: "Square Feet (sq ft)", factor: 14400, def: 1, dec: 0, kw: ["bigha west bengal", "land area"] },
  { slug: "bigha-rajasthan-pucca-to-sq-ft-converter", title: "Pucca Bigha (Rajasthan/UP, 27,225 sq ft) to Sq Ft", from: "Pucca Bigha", to: "Square Feet (sq ft)", factor: 27225, def: 1, dec: 0, kw: ["pucca bigha", "rajasthan land"] },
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
