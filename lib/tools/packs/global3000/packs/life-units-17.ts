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
  // Reverse pairs of Wave 14/15
  { slug: "bytes-to-kib-binary-converter", title: "Bytes to Kibibytes (KiB) Converter", from: "Bytes", to: "KiB", factor: 1 / 1024, def: 65536, dec: 3, kw: ["bytes to kib", "binary"] },
  { slug: "kib-to-mib-binary-converter", title: "Kibibytes (KiB) to Mebibytes (MiB) Converter", from: "KiB", to: "MiB", factor: 1 / 1024, def: 16384, dec: 3, kw: ["kib to mib", "binary"] },
  { slug: "mib-to-gib-binary-converter", title: "Mebibytes (MiB) to Gibibytes (GiB) Converter", from: "MiB", to: "GiB", factor: 1 / 1024, def: 8192, dec: 3, kw: ["mib to gib", "binary"] },
  { slug: "gib-to-tib-binary-converter", title: "Gibibytes (GiB) to Tebibytes (TiB) Converter", from: "GiB", to: "TiB", factor: 1 / 1024, def: 2048, dec: 3, kw: ["gib to tib", "nas"] },
  { slug: "seconds-to-minutes-converter", title: "Seconds to Minutes Converter", from: "Seconds", to: "Minutes", factor: 1 / 60, def: 900, dec: 2, kw: ["seconds to minutes", "time"] },
  { slug: "seconds-to-hours-converter", title: "Seconds to Hours Converter", from: "Seconds", to: "Hours", factor: 1 / 3600, def: 7200, dec: 3, kw: ["seconds to hours", "duration"] },
  { slug: "seconds-to-days-converter", title: "Seconds to Days Converter", from: "Seconds", to: "Days", factor: 1 / 86400, def: 604800, dec: 2, kw: ["seconds to days", "uptime"] },
  { slug: "minutes-to-days-converter", title: "Minutes to Days Converter", from: "Minutes", to: "Days", factor: 1 / 1440, def: 43200, dec: 2, kw: ["minutes to days", "calendar"] },
  { slug: "hours-to-weeks-converter", title: "Hours to Weeks Converter", from: "Hours", to: "Weeks", factor: 1 / 168, def: 672, dec: 2, kw: ["hours to weeks", "sprint"] },
  { slug: "hours-to-years-365d-converter", title: "Hours to Years (365d) Converter", from: "Hours", to: "Years", factor: 1 / 8760, def: 8760, dec: 3, kw: ["hours to years", "8760"] },
  { slug: "milliwatt-to-kilowatt-converter", title: "Milliwatts (mW) to Kilowatts (kW) Converter", from: "mW", to: "kW", factor: 1e-6, def: 500000, dec: 4, kw: ["mw to kw", "power"] },
  { slug: "microwatt-to-milliwatt-converter", title: "Microwatts (μW) to Milliwatts (mW) Converter", from: "μW", to: "mW", factor: 0.001, def: 10000, dec: 3, kw: ["uw to mw", "iot"] },
  { slug: "joule-to-kilojoule-converter", title: "Joules (J) to Kilojoules (kJ) Converter", from: "Joules (J)", to: "kJ", factor: 0.001, def: 25000, dec: 3, kw: ["joules to kj", "energy"] },
  { slug: "kilojoule-to-megajoule-converter", title: "Kilojoules (kJ) to Megajoules (MJ) Converter", from: "kJ", to: "MJ", factor: 0.001, def: 10000, dec: 3, kw: ["kj to mj", "energy"] },
  { slug: "megajoule-to-gigajoule-converter", title: "Megajoules (MJ) to Gigajoules (GJ) Converter", from: "MJ", to: "GJ", factor: 0.001, def: 4000, dec: 3, kw: ["mj to gj", "gas"] },
  { slug: "gigajoule-to-terajoule-converter", title: "Gigajoules (GJ) to Terajoules (TJ) Converter", from: "GJ", to: "TJ", factor: 0.001, def: 3000, dec: 3, kw: ["gj to tj", "energy"] },
  { slug: "pascal-to-hectopascal-converter", title: "Pascals (Pa) to Hectopascals (hPa) Converter", from: "Pa", to: "hPa", factor: 0.01, def: 101325, dec: 2, kw: ["pa to hpa", "barometer"] },
  { slug: "pascal-to-millibar-converter", title: "Pascals (Pa) to Millibar (mbar) Converter", from: "Pa", to: "mbar", factor: 0.01, def: 100000, dec: 2, kw: ["pa to mbar", "weather"] },
  { slug: "ohm-to-kiloohm-converter", title: "Ohms (Ω) to Kiloohms (kΩ) Converter", from: "Ω", to: "kΩ", factor: 0.001, def: 4700, dec: 3, kw: ["ohm to kohm", "resistor"] },
  { slug: "ohm-to-megaohm-converter", title: "Ohms (Ω) to Megaohms (MΩ) Converter", from: "Ω", to: "MΩ", factor: 1e-6, def: 1500000, dec: 3, kw: ["ohm to megaohm", "insulation"] },
  { slug: "millinewton-to-dyne-converter", title: "Millinewtons (mN) to Dynes (dyn) Converter", from: "mN", to: "Dynes", factor: 100, def: 5, dec: 1, kw: ["mn to dyne", "cgs"] },
  { slug: "newton-to-ounce-force-converter", title: "Newtons (N) to Ounce-Force (ozf) Converter", from: "Newtons (N)", to: "ozf", factor: 3.596943, def: 10, dec: 2, kw: ["newton to ozf", "force"] },
  { slug: "kn-to-meganewton-converter", title: "Kilonewtons (kN) to Meganewtons (MN) Converter", from: "kN", to: "MN", factor: 0.001, def: 3500, dec: 3, kw: ["kn to mn", "thrust"] },
  { slug: "kn-to-short-ton-force-converter", title: "Kilonewtons (kN) to US Short Ton-Force Converter", from: "kN", to: "Short Ton-Force", factor: 0.1124045, def: 50, dec: 3, kw: ["kn to tonf", "press"] },
  { slug: "kn-to-metric-ton-force-converter", title: "Kilonewtons (kN) to Metric Ton-Force (tf) Converter", from: "kN", to: "Metric Ton-Force", factor: 0.1019716, def: 100, dec: 3, kw: ["kn to tf", "crane"] },
  { slug: "kw-to-btu-min-power-converter", title: "Kilowatts (kW) to BTU/min Converter", from: "kW", to: "BTU/min", factor: 56.869027, def: 10, dec: 2, kw: ["kw to btu/min", "thermal"] },
  { slug: "watt-to-ft-lbf-sec-converter", title: "Watts (W) to ft·lbf/s Mechanical Power Converter", from: "Watts (W)", to: "ft·lbf/s", factor: 0.7375621, def: 745.7, dec: 2, kw: ["watts to ft lbf/s", "power"] },
  { slug: "watt-to-kcal-hr-converter", title: "Watts (W) to kcal/hr Heating Power Converter", from: "Watts (W)", to: "kcal/hr", factor: 0.8598452, def: 2000, dec: 1, kw: ["watts to kcal/hr", "hvac"] },
  { slug: "km-h-to-ft-min-speed-converter", title: "km/h to Feet/Min (fpm) Speed Converter", from: "km/h", to: "ft/min", factor: 54.680665, def: 18, dec: 1, kw: ["kmh to fpm", "speed"] },
  { slug: "m-sec-to-yd-sec-speed-converter", title: "Meters/Second (m/s) to Yards/Second (yd/s) Converter", from: "m/s", to: "yd/s", factor: 1.0936133, def: 10, dec: 3, kw: ["m/s to yd/s", "track"] },
  { slug: "mph-to-km-sec-speed-converter", title: "mph to km/s Orbital Speed Converter", from: "mph", to: "km/s", factor: 0.00044704, def: 17500, dec: 4, kw: ["mph to km/s", "orbit"] },
  { slug: "lb-gal-us-to-g-liter-density-converter", title: "lb/gal (US) to g/L Solution Density Converter", from: "lb/gal (US)", to: "g/L", factor: 119.82643, def: 8.34, dec: 2, kw: ["lb/gal to g/l", "fluid density"] },
  { slug: "g-cm3-to-oz-in3-density-converter", title: "g/cm³ to oz/in³ Metal Density Converter", from: "g/cm³", to: "oz/in³", factor: 0.5780367, def: 7.85, dec: 3, kw: ["g/cm3 to oz/in3", "alloy"] },
  { slug: "m3-hr-to-lpm-flow-converter", title: "m³/hr to Liters/Min (L/min) Flow Converter", from: "m³/hr", to: "Liters/Min (L/min)", factor: 16.666667, def: 6, dec: 2, kw: ["m3/hr to lpm", "pump"] },

  // Thermal, Insulation, Solar & Acoustics
  { slug: "btu-hr-ft2-f-to-w-m2k-u-value-converter", title: "BTU/(hr·ft²·°F) to W/(m²·K) U-Value Converter", from: "BTU/(hr·ft²·°F)", to: "W/(m²·K)", factor: 5.6782633, def: 0.3, dec: 3, kw: ["u factor to metric", "window insulation"] },
  { slug: "clo-to-m2kw-thermal-clothing-converter", title: "Clothing Clo Value to m²·K/W Thermal Resistance", from: "Clo", to: "m²·K/W", factor: 0.155, def: 1.5, dec: 4, kw: ["clo to thermal resistance", "winter gear"] },
  { slug: "tog-to-m2kw-duvet-converter", title: "Duvet Tog Rating to m²·K/W Thermal Resistance", from: "Tog", to: "m²·K/W", factor: 0.1, def: 10.5, dec: 3, kw: ["tog to m2k/w", "bedding duvet"] },
  { slug: "langley-to-kj-m2-solar-converter", title: "Langley (cal/cm²) to kJ/m² Solar Radiation Converter", from: "Langleys", to: "kJ/m²", factor: 41.84, def: 500, dec: 1, kw: ["langley to kj/m2", "solar insolation"] },
  { slug: "langley-to-wh-m2-solar-converter", title: "Langley (cal/cm²) to Wh/m² Solar Energy Converter", from: "Langleys", to: "Wh/m²", factor: 11.622222, def: 400, dec: 1, kw: ["langley to wh/m2", "pyranometer"] },
  { slug: "kwh-m2-to-mj-m2-solar-converter", title: "kWh/m² to MJ/m² Solar Insolation Converter", from: "kWh/m²", to: "MJ/m²", factor: 3.6, def: 5.5, dec: 2, kw: ["kwh/m2 to mj/m2", "pv solar"] },
  { slug: "mj-m2-to-kwh-m2-solar-converter", title: "MJ/m² to kWh/m² Solar Insolation Converter", from: "MJ/m²", to: "kWh/m²", factor: 1 / 3.6, def: 20, dec: 3, kw: ["mj/m2 to kwh/m2", "meteorology"] },

  // Flow, Mechanics, Inertia & Water Hardness
  { slug: "kg-hr-to-grams-per-sec-mass-flow-converter", title: "kg/hr to Grams/Second (g/s) Mass Flow Converter", from: "kg/hr", to: "g/s", factor: 1000 / 3600, def: 36, dec: 2, kw: ["kg/hr to g/s", "process flow"] },
  { slug: "grams-per-sec-to-kg-hr-mass-flow-converter", title: "Grams/Second (g/s) to kg/hr Mass Flow Converter", from: "g/s", to: "kg/hr", factor: 3.6, def: 10, dec: 2, kw: ["g/s to kg/hr", "mass flow"] },
  { slug: "n-mm2-to-psi-stress-converter", title: "N/mm² to PSI Material Stress Converter", from: "N/mm²", to: "PSI", factor: 145.037738, def: 250, dec: 1, kw: ["n/mm2 to psi", "steel strength"] },
  { slug: "kgf-mm2-to-mpa-stress-converter", title: "kgf/mm² to Megapascals (MPa) Stress Converter", from: "kgf/mm²", to: "MPa", factor: 9.80665, def: 40, dec: 2, kw: ["kgf/mm2 to mpa", "tensile"] },
  { slug: "kn-m-to-lbf-ft-line-load-converter", title: "kN/m to lbf/ft Structural Line Load Converter", from: "kN/m", to: "lbf/ft", factor: 68.521766, def: 10, dec: 2, kw: ["kn/m to plf", "beam line load"] },
  { slug: "kn-m2-to-psf-area-load-converter", title: "kN/m² (kPa) to PSF (lb/ft²) Floor Load Converter", from: "kN/m²", to: "PSF (lb/ft²)", factor: 20.885434, def: 5, dec: 2, kw: ["kn/m2 to psf", "live load"] },
  { slug: "kg-m2-to-lb-ft2-inertia-converter", title: "kg·m² to lb·ft² Moment of Inertia Converter", from: "kg·m²", to: "lb·ft²", factor: 23.73036, def: 2, dec: 3, kw: ["kg m2 to lb ft2", "rotational inertia"] },
  { slug: "lb-ft2-to-kg-m2-inertia-converter", title: "lb·ft² to kg·m² Moment of Inertia Converter", from: "lb·ft²", to: "kg·m²", factor: 0.0421401, def: 50, dec: 4, kw: ["lb ft2 to kg m2", "flywheel"] },
  { slug: "bq-m3-to-pci-l-radon-converter", title: "Bq/m³ to pCi/L Radon Gas Concentration Converter", from: "Bq/m³", to: "pCi/L", factor: 0.027027, def: 148, dec: 2, kw: ["bq/m3 to pci/l", "radon test"] },
  { slug: "pci-l-to-bq-m3-radon-converter", title: "pCi/L to Bq/m³ Radon Gas Concentration Converter", from: "pCi/L", to: "Bq/m³", factor: 37, def: 4, dec: 1, kw: ["pci/l to bq/m3", "epa radon"] },
  { slug: "dkh-to-ppm-caco3-alkalinity-converter", title: "dKH (Carbonate Hardness) to ppm CaCO₃ Converter", from: "dKH", to: "ppm CaCO₃", factor: 17.848, def: 8, dec: 1, kw: ["dkh to ppm", "reef aquarium kh"] },
  { slug: "french-degree-fh-to-ppm-hardness-converter", title: "French Hardness (°fH) to ppm CaCO₃ Converter", from: "°fH", to: "ppm CaCO₃", factor: 10, def: 15, dec: 1, kw: ["fh to ppm", "water hardness"] },

  // Regional & Historical Global Units
  { slug: "russian-verst-to-km-converter", title: "Russian Verst to Kilometers (km) Converter", from: "Versts", to: "km", factor: 1.0668, def: 10, dec: 3, kw: ["verst to km", "russian distance"] },
  { slug: "japanese-shaku-to-cm-converter", title: "Japanese Shaku (尺) to Centimeters (cm) Converter", from: "Shaku (尺)", to: "cm", factor: 30.303, def: 6, dec: 2, kw: ["shaku to cm", "japanese carpentry"] },
  { slug: "japanese-ken-to-meters-converter", title: "Japanese Ken (間) to Meters (m) Converter", from: "Ken (間)", to: "Meters (m)", factor: 1.81818, def: 5, dec: 3, kw: ["ken to meters", "japanese architecture"] },
  { slug: "taiwan-ping-to-sq-ft-converter", title: "Taiwanese Ping (坪) to Square Feet Converter", from: "Ping (坪)", to: "Square Feet (sq ft)", factor: 35.583175, def: 25, dec: 2, kw: ["ping to sq ft", "taiwan apartment"] },
  { slug: "korean-pyeong-to-sq-ft-converter", title: "Korean Pyeong (평) to Square Feet Converter", from: "Pyeong (평)", to: "Square Feet (sq ft)", factor: 35.583175, def: 30, dec: 2, kw: ["pyeong to sq ft", "korea real estate"] },
  { slug: "thai-rai-to-sq-meters-converter", title: "Thai Rai (ไร่) to Square Meters (m²) Converter", from: "Rai (ไร่)", to: "Square Meters (m²)", factor: 1600, def: 2, dec: 0, kw: ["rai to m2", "thailand land"] },
  { slug: "thai-ngan-to-sq-ft-converter", title: "Thai Ngan (งาน, 400 m²) to Square Feet Converter", from: "Ngan (งาน)", to: "Square Feet (sq ft)", factor: 4305.564, def: 2, dec: 1, kw: ["ngan to sq ft", "thai land"] },
  { slug: "egyptian-feddan-to-acres-converter", title: "Egyptian Feddan to Acres Converter", from: "Feddan", to: "Acres", factor: 1.03805, def: 5, dec: 3, kw: ["feddan to acres", "egypt land"] },
  { slug: "dunam-to-sq-ft-converter", title: "Metric Dunam (1,000 m²) to Square Feet Converter", from: "Dunams", to: "Square Feet (sq ft)", factor: 10763.91, def: 2, dec: 0, kw: ["dunam to sq ft", "levant land"] },
  { slug: "indian-kanal-to-sq-ft-converter", title: "Indian Kanal (5,445 sq ft) to Square Feet Converter", from: "Kanal", to: "Square Feet (sq ft)", factor: 5445, def: 1, dec: 0, kw: ["kanal to sq ft", "punjab haryana plot"] },
  { slug: "indian-marla-to-sq-yards-converter", title: "Indian Marla (272.25 sq ft) to Square Yards Converter", from: "Marla", to: "Square Yards (sq yd)", factor: 30.25, def: 5, dec: 2, kw: ["marla to sq yd", "gaj plot"] },
  { slug: "indian-guntha-to-acres-converter", title: "Indian Guntha to Acres Converter", from: "Guntha", to: "Acres", factor: 0.025, def: 20, dec: 3, kw: ["guntha to acres", "maharashtra farm"] },
  { slug: "indian-cent-to-acres-converter", title: "South Indian Cent to Acres Converter", from: "Cents", to: "Acres", factor: 0.01, def: 50, dec: 2, kw: ["cent to acre", "kerala land"] },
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
