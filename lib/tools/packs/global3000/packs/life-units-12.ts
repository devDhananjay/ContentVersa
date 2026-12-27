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
  // Precision Time & Frequency
  { slug: "nanosecond-to-microsecond-converter", title: "Nanoseconds (ns) to Microseconds (μs) Converter", from: "Nanoseconds (ns)", to: "Microseconds (μs)", factor: 0.001, def: 5000, dec: 4, kw: ["ns to us", "latency time"] },
  { slug: "microsecond-to-nanosecond-converter", title: "Microseconds (μs) to Nanoseconds (ns) Converter", from: "Microseconds (μs)", to: "Nanoseconds (ns)", factor: 1000, def: 2.5, dec: 1, kw: ["us to ns", "cpu timing"] },
  { slug: "microsecond-to-millisecond-converter", title: "Microseconds (μs) to Milliseconds (ms) Converter", from: "Microseconds (μs)", to: "Milliseconds (ms)", factor: 0.001, def: 1500, dec: 4, kw: ["us to ms", "audio latency"] },
  { slug: "sidereal-day-to-solar-hours-converter", title: "Sidereal Days to Solar Hours Converter", from: "Sidereal Days", to: "Solar Hours", factor: 23.9344696, def: 1, dec: 5, kw: ["sidereal day hours", "astronomy time"] },
  { slug: "mhz-to-khz-frequency-converter", title: "Megahertz (MHz) to Kilohertz (kHz) Converter", from: "MHz", to: "kHz", factor: 1000, def: 101.5, dec: 1, kw: ["mhz to khz", "radio frequency"] },
  { slug: "ghz-to-mhz-frequency-converter", title: "Gigahertz (GHz) to Megahertz (MHz) Converter", from: "GHz", to: "MHz", factor: 1000, def: 2.4, dec: 1, kw: ["ghz to mhz", "wifi cpu clock"] },

  // Specialized Pressure & Vacuum
  { slug: "kilopascal-to-atm-converter", title: "Kilopascals (kPa) to Atmospheres (atm) Converter", from: "kPa", to: "atm", factor: 1 / 101.325, def: 202.65, dec: 4, kw: ["kpa to atm", "gas pressure"] },
  { slug: "kgf-cm2-to-psi-converter", title: "kgf/cm² (Technical atm) to PSI Pressure Converter", from: "kgf/cm²", to: "PSI", factor: 14.223343, def: 5, dec: 2, kw: ["kg/cm2 to psi", "gauge pressure"] },
  { slug: "psi-to-kgf-cm2-converter", title: "PSI to kgf/cm² Pressure Converter", from: "PSI", to: "kgf/cm²", factor: 0.07030696, def: 100, dec: 3, kw: ["psi to kg/cm2", "industrial gauge"] },
  { slug: "inh2o-to-pascal-converter", title: "Inches of Water (inH₂O) to Pascals (Pa) Converter", from: "inH₂O (4°C)", to: "Pascals (Pa)", factor: 249.0889, def: 4, dec: 2, kw: ["inh2o to pa", "hvac static pressure"] },
  { slug: "pascal-to-inh2o-converter", title: "Pascals (Pa) to Inches of Water (inH₂O) Converter", from: "Pascals (Pa)", to: "inH₂O", factor: 0.00401463, def: 500, dec: 4, kw: ["pa to inh2o", "duct pressure"] },
  { slug: "inh2o-to-mbar-converter", title: "Inches of Water (inH₂O) to Millibar (mbar) Converter", from: "inH₂O", to: "mbar", factor: 2.490889, def: 10, dec: 3, kw: ["inh2o to mbar", "gas manifold"] },
  { slug: "mmh2o-to-pascal-converter", title: "mmH₂O to Pascals (Pa) Pressure Converter", from: "mmH₂O", to: "Pascals (Pa)", factor: 9.80665, def: 25, dec: 2, kw: ["mmh2o to pa", "cleanroom pressure"] },
  { slug: "gpa-to-mpa-stress-converter", title: "Gigapascals (GPa) to Megapascals (MPa) Converter", from: "GPa", to: "MPa", factor: 1000, def: 200, dec: 1, kw: ["gpa to mpa", "youngs modulus"] },

  // Energy, Food & Physics
  { slug: "kcal-to-kilojoules-converter", title: "Kilocalories (kcal / Food Cal) to Kilojoules (kJ)", from: "kcal", to: "Kilojoules (kJ)", factor: 4.184, def: 500, dec: 2, kw: ["kcal to kj", "nutrition calories"] },
  { slug: "kilojoules-to-kcal-converter", title: "Kilojoules (kJ) to Kilocalories (kcal / Food Cal)", from: "Kilojoules (kJ)", to: "kcal", factor: 0.2390057, def: 2000, dec: 1, kw: ["kj to kcal", "australian nutrition"] },
  { slug: "kcal-to-watt-hours-converter", title: "Kilocalories (kcal) to Watt-Hours (Wh) Converter", from: "kcal", to: "Watt-Hours (Wh)", factor: 1.162222, def: 1000, dec: 2, kw: ["kcal to wh", "thermal energy"] },
  { slug: "ton-tnt-to-gigajoules-converter", title: "Ton of TNT to Gigajoules (GJ) Energy Converter", from: "Tons of TNT", to: "Gigajoules (GJ)", factor: 4.184, def: 10, dec: 3, kw: ["ton tnt to gj", "blast energy"] },
  { slug: "w-m2-to-btu-hr-ft2-flux-converter", title: "W/m² to BTU/(hr·ft²) Heat Flux Converter", from: "W/m²", to: "BTU/(hr·ft²)", factor: 0.3169983, def: 1000, dec: 2, kw: ["w/m2 to btu hr ft2", "solar irradiance"] },

  // Specialized Speeds
  { slug: "in-s-to-m-s-velocity-converter", title: "Inches/Second (in/s) to Meters/Second (m/s) Converter", from: "in/s", to: "m/s", factor: 0.0254, def: 120, dec: 3, kw: ["in/s to m/s", "actuator speed"] },
  { slug: "cm-s-to-km-h-velocity-converter", title: "cm/s to km/h Velocity Converter", from: "cm/s", to: "km/h", factor: 0.036, def: 250, dec: 3, kw: ["cm/s to km/h", "lab speed"] },
  { slug: "pct-speed-of-light-to-km-s-converter", title: "Percent Speed of Light (% c) to km/s Converter", from: "% of c", to: "km/s", factor: 2997.92458, def: 10, dec: 1, kw: ["speed of light km/s", "relativity speed"] },

  // Specialized Volume, Wood & Culinary
  { slug: "microliter-to-milliliter-converter", title: "Microliters (μL) to Milliliters (mL) Lab Converter", from: "Microliters (μL)", to: "Milliliters (mL)", factor: 0.001, def: 500, dec: 4, kw: ["ul to ml", "pipette volume"] },
  { slug: "milliliter-to-microliter-converter", title: "Milliliters (mL) to Microliters (μL) Lab Converter", from: "Milliliters (mL)", to: "Microliters (μL)", factor: 1000, def: 1.5, dec: 1, kw: ["ml to ul", "pcr volume"] },
  { slug: "metric-drop-to-ml-converter", title: "Metric Drops (0.05 mL) to Milliliters (mL) Converter", from: "Metric Drops", to: "Milliliters (mL)", factor: 0.05, def: 20, dec: 2, kw: ["drops to ml", "essential oil dropper"] },
  { slug: "us-shot-jigger-to-ml-converter", title: "US Shot / Jigger (1.5 fl oz) to Milliliters (mL)", from: "US Shots (1.5 oz)", to: "Milliliters (mL)", factor: 44.36029, def: 2, dec: 1, kw: ["shot to ml", "bartender jigger"] },
  { slug: "board-foot-to-cubic-meters-converter", title: "Lumber Board Foot (bf) to Cubic Meters (m³) Converter", from: "Board Feet (bf)", to: "Cubic Meters (m³)", factor: 0.00235974, def: 1000, dec: 4, kw: ["board foot to m3", "lumber timber"] },
  { slug: "cubic-meters-to-board-foot-converter", title: "Cubic Meters (m³) to Lumber Board Feet (bf) Converter", from: "Cubic Meters (m³)", to: "Board Feet (bf)", factor: 423.776001, def: 2, dec: 1, kw: ["m3 to board feet", "hardwood volume"] },
  { slug: "firewood-cord-to-cubic-meters-converter", title: "Firewood Cord (128 ft³) to Cubic Meters (m³) Converter", from: "Cords", to: "Cubic Meters (m³)", factor: 3.624556, def: 2, dec: 3, kw: ["cord to m3", "firewood stere"] },

  // Specialized Area & Land
  { slug: "circular-mil-to-sq-mm-wire-converter", title: "Circular Mil (cmil) to mm² Wire Cross-Section Converter", from: "Circular Mils (cmil)", to: "mm²", factor: 0.0005067075, def: 4110, dec: 4, kw: ["circular mil to mm2", "awg wire area"] },
  { slug: "sq-mm-to-circular-mil-wire-converter", title: "mm² to Circular Mils (cmil) Wire Area Converter", from: "mm²", to: "Circular Mils (cmil)", factor: 1973.52524, def: 2.5, dec: 1, kw: ["mm2 to circular mils", "electrical cable"] },
  { slug: "section-sq-mi-to-acres-converter", title: "US Land Section (sq mi) to Acres Converter", from: "Sections", to: "Acres", factor: 640, def: 2, dec: 0, kw: ["section to acres", "plss survey"] },
  { slug: "rood-to-sq-meters-converter", title: "Rood (¼ Acre) to Square Meters (m²) Converter", from: "Roods", to: "Square Meters (m²)", factor: 1011.7141, def: 3, dec: 2, kw: ["rood to m2", "historic land area"] },

  // Specialized Mass & Commodities
  { slug: "uk-long-ton-to-kg-converter", title: "UK Long Ton (2,240 lb) to Kilograms (kg) Converter", from: "Long Tons (UK)", to: "Kilograms (kg)", factor: 1016.04691, def: 5, dec: 2, kw: ["long ton to kg", "maritime cargo"] },
  { slug: "us-short-ton-to-kg-converter", title: "US Short Ton (2,000 lb) to Kilograms (kg) Converter", from: "Short Tons (US)", to: "Kilograms (kg)", factor: 907.18474, def: 5, dec: 2, kw: ["short ton to kg", "us freight weight"] },
  { slug: "metric-tonne-to-short-ton-converter", title: "Metric Tonne (t) to US Short Tons Converter", from: "Metric Tonnes (t)", to: "Short Tons (US)", factor: 1.1023113, def: 10, dec: 3, kw: ["tonne to short ton", "shipping conversion"] },
  { slug: "metric-tonne-to-long-ton-converter", title: "Metric Tonne (t) to UK Long Tons Converter", from: "Metric Tonnes (t)", to: "Long Tons (UK)", factor: 0.9842065, def: 10, dec: 3, kw: ["tonne to long ton", "shipping tonnage"] },
  { slug: "troy-pound-to-grams-converter", title: "Troy Pound (12 ozt) to Grams (g) Converter", from: "Troy Pounds (lb t)", to: "Grams (g)", factor: 373.24172, def: 2, dec: 2, kw: ["troy pound to grams", "precious metal"] },

  // Electrical Unit Scaling
  { slug: "kilovolt-to-volt-converter", title: "Kilovolts (kV) to Volts (V) Converter", from: "Kilovolts (kV)", to: "Volts (V)", factor: 1000, def: 11, dec: 0, kw: ["kv to volts", "high voltage"] },
  { slug: "millivolt-to-volt-converter", title: "Millivolts (mV) to Volts (V) Converter", from: "Millivolts (mV)", to: "Volts (V)", factor: 0.001, def: 3300, dec: 3, kw: ["mv to volts", "sensor voltage"] },
  { slug: "microamp-to-milliamp-converter", title: "Microamperes (μA) to Milliamperes (mA) Converter", from: "μA", to: "mA", factor: 0.001, def: 450, dec: 4, kw: ["ua to ma", "sleep current"] },
  { slug: "picofarad-to-nanofarad-converter", title: "Picofarads (pF) to Nanofarads (nF) Converter", from: "Picofarads (pF)", to: "Nanofarads (nF)", factor: 0.001, def: 4700, dec: 4, kw: ["pf to nf", "capacitor code"] },
  { slug: "nanofarad-to-microfarad-converter", title: "Nanofarads (nF) to Microfarads (μF) Converter", from: "Nanofarads (nF)", to: "Microfarads (μF)", factor: 0.001, def: 100, dec: 4, kw: ["nf to uf", "decoupling cap"] },
  { slug: "millihenry-to-microhenry-converter", title: "Millihenries (mH) to Microhenries (μH) Converter", from: "mH", to: "μH", factor: 1000, def: 4.7, dec: 1, kw: ["mh to uh", "inductor choke"] },
  { slug: "megawatt-to-mechanical-hp-converter", title: "Megawatts (MW) to Mechanical Horsepower (HP)", from: "Megawatts (MW)", to: "Horsepower (HP)", factor: 1341.02209, def: 5, dec: 1, kw: ["mw to hp", "turbine power"] },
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
