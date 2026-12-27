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
  // Energy Cross-Pairs
  { slug: "wh-to-btu-energy-converter", title: "Watt-Hours (Wh) to BTU (IT) Converter", from: "Wh", to: "BTU", factor: 3.4121416, def: 100, dec: 2, kw: ["wh to btu", "battery"] },
  { slug: "wh-to-kcal-energy-converter", title: "Watt-Hours (Wh) to Kilocalories (kcal) Converter", from: "Wh", to: "kcal", factor: 0.86042065, def: 500, dec: 2, kw: ["wh to kcal", "energy"] },
  { slug: "wh-to-mwh-energy-converter", title: "Watt-Hours (Wh) to Megawatt-Hours (MWh) Converter", from: "Wh", to: "MWh", factor: 1e-6, def: 500000, dec: 4, kw: ["wh to mwh", "grid"] },
  { slug: "mwh-to-wh-energy-converter", title: "Megawatt-Hours (MWh) to Watt-Hours (Wh) Converter", from: "MWh", to: "Wh", factor: 1e6, def: 1.5, dec: 0, kw: ["mwh to wh", "utility"] },
  { slug: "mwh-to-kwh-energy-converter", title: "Megawatt-Hours (MWh) to Kilowatt-Hours (kWh) Converter", from: "MWh", to: "kWh", factor: 1000, def: 5, dec: 0, kw: ["mwh to kwh", "solar plant"] },
  { slug: "kwh-to-mwh-energy-converter", title: "Kilowatt-Hours (kWh) to Megawatt-Hours (MWh) Converter", from: "kWh", to: "MWh", factor: 0.001, def: 2500, dec: 3, kw: ["kwh to mwh", "factory"] },
  { slug: "therm-us-to-kcal-converter", title: "US Therms to Kilocalories (kcal) Converter", from: "Therms (US)", to: "kcal", factor: 25210.42, def: 5, dec: 0, kw: ["therm to kcal", "heating"] },
  { slug: "therm-us-to-btu-converter", title: "US Therms to BTU Converter", from: "Therms (US)", to: "BTU", factor: 99976.1, def: 10, dec: 0, kw: ["therm to btu", "gas"] },
  { slug: "mmbtu-to-btu-converter", title: "MMBTU to BTU Converter", from: "MMBTU", to: "BTU", factor: 1e6, def: 2, dec: 0, kw: ["mmbtu to btu", "gas"] },
  { slug: "btu-to-mmbtu-converter", title: "BTU to MMBTU Converter", from: "BTU", to: "MMBTU", factor: 1e-6, def: 500000, dec: 4, kw: ["btu to mmbtu", "boiler"] },
  { slug: "ft-lbf-to-kj-converter", title: "Foot-Pound Force (ft·lbf) to Kilojoules (kJ) Converter", from: "ft·lbf", to: "kJ", factor: 0.00135582, def: 1000, dec: 4, kw: ["ft lbf to kj", "work"] },
  { slug: "kj-to-ft-lbf-converter", title: "Kilojoules (kJ) to Foot-Pound Force (ft·lbf) Converter", from: "kJ", to: "ft·lbf", factor: 737.56215, def: 5, dec: 1, kw: ["kj to ft lbf", "energy"] },
  { slug: "ft-lbf-to-btu-converter", title: "Foot-Pound Force (ft·lbf) to BTU Converter", from: "ft·lbf", to: "BTU", factor: 0.00128507, def: 778, dec: 4, kw: ["ft lbf to btu", "thermodynamics"] },
  { slug: "btu-to-ft-lbf-converter", title: "BTU to Foot-Pound Force (ft·lbf) Converter", from: "BTU", to: "ft·lbf", factor: 778.1693, def: 10, dec: 1, kw: ["btu to ft lbf", "mechanical equivalent"] },

  // Power Cross-Pairs
  { slug: "gw-to-btu-hr-power-converter", title: "Gigawatts (GW) to BTU/hr Thermal Power Converter", from: "GW", to: "BTU/hr", factor: 3.4121416e9, def: 1, dec: 0, kw: ["gw to btu/hr", "power plant"] },
  { slug: "hp-mech-to-kcal-hr-converter", title: "Mechanical HP to kcal/hr Power Converter", from: "HP (Mech)", to: "kcal/hr", factor: 641.1865, def: 10, dec: 1, kw: ["hp to kcal/hr", "engine"] },
  { slug: "kcal-hr-to-hp-mech-converter", title: "kcal/hr to Mechanical HP Power Converter", from: "kcal/hr", to: "HP (Mech)", factor: 0.0015596, def: 5000, dec: 3, kw: ["kcal/hr to hp", "chiller"] },
  { slug: "hp-mech-to-ft-lbf-sec-converter", title: "Mechanical HP to ft·lbf/s Converter", from: "HP (Mech)", to: "ft·lbf/s", factor: 550, def: 3, dec: 0, kw: ["hp to ft lbf/s", "550 ft lb/s"] },
  { slug: "ft-lbf-sec-to-hp-mech-converter", title: "ft·lbf/s to Mechanical HP Converter", from: "ft·lbf/s", to: "HP (Mech)", factor: 1 / 550, def: 1100, dec: 3, kw: ["ft lbf/s to hp", "power"] },
  { slug: "tr-to-kcal-hr-cooling-converter", title: "Ton of Refrigeration (TR) to kcal/hr Converter", from: "TR", to: "kcal/hr", factor: 3023.949, def: 2, dec: 0, kw: ["tr to kcal/hr", "hvac"] },
  { slug: "kcal-hr-to-tr-cooling-converter", title: "kcal/hr to Ton of Refrigeration (TR) Converter", from: "kcal/hr", to: "TR", factor: 1 / 3023.949, def: 6000, dec: 3, kw: ["kcal/hr to tr", "ac"] },
  { slug: "kw-to-kcal-sec-power-converter", title: "Kilowatts (kW) to kcal/s Thermal Power Converter", from: "kW", to: "kcal/s", factor: 0.2390057, def: 100, dec: 3, kw: ["kw to kcal/s", "heat"] },
  { slug: "kcal-sec-to-kw-power-converter", title: "kcal/s to Kilowatts (kW) Thermal Power Converter", from: "kcal/s", to: "kW", factor: 4.184, def: 10, dec: 2, kw: ["kcal/s to kw", "burner"] },

  // Pressure Cross-Pairs
  { slug: "hpa-to-psi-pressure-converter", title: "Hectopascals (hPa) to PSI Pressure Converter", from: "hPa", to: "PSI", factor: 0.01450377, def: 1013.25, dec: 4, kw: ["hpa to psi", "barometer"] },
  { slug: "psi-to-hpa-pressure-converter", title: "PSI to Hectopascals (hPa) Pressure Converter", from: "PSI", to: "hPa", factor: 68.94757, def: 14.7, dec: 1, kw: ["psi to hpa", "weather"] },
  { slug: "hpa-to-atm-pressure-converter", title: "Hectopascals (hPa) to Atmospheres (atm) Converter", from: "hPa", to: "atm", factor: 1 / 1013.25, def: 1013.25, dec: 4, kw: ["hpa to atm", "weather"] },
  { slug: "atm-to-hpa-pressure-converter", title: "Atmospheres (atm) to Hectopascals (hPa) Converter", from: "atm", to: "hPa", factor: 1013.25, def: 1, dec: 2, kw: ["atm to hpa", "barometric"] },
  { slug: "mbar-to-psi-pressure-converter", title: "Millibar (mbar) to PSI Pressure Converter", from: "mbar", to: "PSI", factor: 0.01450377, def: 1000, dec: 4, kw: ["mbar to psi", "vacuum"] },
  { slug: "psi-to-mbar-pressure-converter", title: "PSI to Millibar (mbar) Pressure Converter", from: "PSI", to: "mbar", factor: 68.94757, def: 15, dec: 1, kw: ["psi to mbar", "gauge"] },
  { slug: "ksi-to-bar-stress-converter", title: "ksi (kip/in²) to Bar Pressure Converter", from: "ksi", to: "Bar", factor: 68.94757, def: 10, dec: 1, kw: ["ksi to bar", "hydraulic"] },
  { slug: "bar-to-ksi-stress-converter", title: "Bar to ksi (kip/in²) Pressure Converter", from: "Bar", to: "ksi", factor: 0.01450377, def: 700, dec: 3, kw: ["bar to ksi", "stress"] },
  { slug: "inh2o-to-kpa-pressure-converter", title: "Inches of Water (inH₂O) to kPa Pressure Converter", from: "inH₂O", to: "kPa", factor: 0.2490889, def: 12, dec: 4, kw: ["inh2o to kpa", "hvac"] },
  { slug: "kpa-to-inh2o-pressure-converter", title: "Kilopascals (kPa) to Inches of Water (inH₂O) Converter", from: "kPa", to: "inH₂O", factor: 4.01463, def: 5, dec: 3, kw: ["kpa to inh2o", "fan static"] },
  { slug: "fth2o-to-bar-head-converter", title: "Feet of Water Head (ftH₂O) to Bar Converter", from: "ftH₂O", to: "Bar", factor: 0.0298907, def: 100, dec: 4, kw: ["feet of water to bar", "pump"] },
  { slug: "bar-to-fth2o-head-converter", title: "Bar to Feet of Water Head (ftH₂O) Converter", from: "Bar", to: "ftH₂O", factor: 33.45526, def: 3, dec: 2, kw: ["bar to feet of head", "pump"] },
  { slug: "kgf-cm2-to-atm-pressure-converter", title: "kgf/cm² to Atmospheres (atm) Converter", from: "kgf/cm²", to: "atm", factor: 0.9678411, def: 10, dec: 4, kw: ["kgf/cm2 to atm", "pressure"] },
  { slug: "atm-to-kgf-cm2-pressure-converter", title: "Atmospheres (atm) to kgf/cm² Converter", from: "atm", to: "kgf/cm²", factor: 1.033227, def: 10, dec: 4, kw: ["atm to kgf/cm2", "pressure"] },

  // Length, Area & Volume Cross-Pairs
  { slug: "dm-to-cm-length-converter", title: "Decimeters (dm) to Centimeters (cm) Converter", from: "dm", to: "cm", factor: 10, def: 5, dec: 1, kw: ["dm to cm", "metric"] },
  { slug: "cm-to-dm-length-converter", title: "Centimeters (cm) to Decimeters (dm) Converter", from: "cm", to: "dm", factor: 0.1, def: 50, dec: 2, kw: ["cm to dm", "school"] },
  { slug: "dm-to-inches-converter", title: "Decimeters (dm) to Inches (in) Converter", from: "dm", to: "Inches (in)", factor: 3.9370079, def: 4, dec: 3, kw: ["dm to inches", "length"] },
  { slug: "inches-to-dm-converter", title: "Inches (in) to Decimeters (dm) Converter", from: "Inches (in)", to: "dm", factor: 0.254, def: 12, dec: 3, kw: ["inches to dm", "length"] },
  { slug: "yards-to-km-converter", title: "Yards (yd) to Kilometers (km) Converter", from: "Yards (yd)", to: "km", factor: 0.0009144, def: 2000, dec: 4, kw: ["yards to km", "track"] },
  { slug: "cm-to-yards-converter", title: "Centimeters (cm) to Yards (yd) Converter", from: "cm", to: "Yards (yd)", factor: 1 / 91.44, def: 300, dec: 4, kw: ["cm to yards", "sewing"] },
  { slug: "furlongs-to-feet-converter", title: "Furlongs to Feet (ft) Converter", from: "Furlongs", to: "Feet (ft)", factor: 660, def: 3, dec: 0, kw: ["furlongs to feet", "survey"] },
  { slug: "feet-to-furlongs-converter", title: "Feet (ft) to Furlongs Converter", from: "Feet (ft)", to: "Furlongs", factor: 1 / 660, def: 1320, dec: 3, kw: ["feet to furlongs", "racing"] },
  { slug: "sq-mm-to-sq-inches-converter", title: "Square Millimeters (mm²) to Square Inches (in²)", from: "mm²", to: "in²", factor: 0.001550003, def: 1000, dec: 4, kw: ["mm2 to in2", "cross section"] },
  { slug: "sq-inches-to-sq-mm-converter", title: "Square Inches (in²) to Square Millimeters (mm²)", from: "in²", to: "mm²", factor: 645.16, def: 4, dec: 1, kw: ["in2 to mm2", "area"] },
  { slug: "sq-meters-to-sq-inches-converter", title: "Square Meters (m²) to Square Inches (in²) Converter", from: "m²", to: "in²", factor: 1550.0031, def: 2, dec: 1, kw: ["m2 to in2", "area"] },
  { slug: "sq-inches-to-sq-meters-converter", title: "Square Inches (in²) to Square Meters (m²) Converter", from: "in²", to: "m²", factor: 0.00064516, def: 1000, dec: 4, kw: ["in2 to m2", "area"] },
  { slug: "ml-to-cubic-inches-converter", title: "Milliliters (mL) to Cubic Inches (in³) Converter", from: "mL", to: "in³", factor: 0.06102374, def: 500, dec: 3, kw: ["ml to cubic inches", "engine"] },
  { slug: "us-quarts-to-ml-converter", title: "US Quarts to Milliliters (mL) Converter", from: "US Quarts", to: "mL", factor: 946.35295, def: 2, dec: 1, kw: ["quarts to ml", "cooking"] },
  { slug: "ml-to-us-quarts-converter", title: "Milliliters (mL) to US Quarts Converter", from: "mL", to: "US Quarts", factor: 1 / 946.35295, def: 2000, dec: 3, kw: ["ml to quarts", "liquid"] },
  { slug: "oil-barrels-to-cubic-feet-converter", title: "Oil Barrels (bbl) to Cubic Feet (ft³) Converter", from: "Barrels (bbl)", to: "ft³", factor: 5.614583, def: 10, dec: 2, kw: ["barrels to cubic feet", "oil"] },
  { slug: "cubic-feet-to-oil-barrels-converter", title: "Cubic Feet (ft³) to Oil Barrels (bbl) Converter", from: "ft³", to: "Barrels (bbl)", factor: 0.1781076, def: 100, dec: 3, kw: ["cubic feet to barrels", "tank"] },
  { slug: "oil-barrels-to-cubic-meters-converter", title: "Oil Barrels (bbl) to Cubic Meters (m³) Converter", from: "Barrels (bbl)", to: "m³", factor: 0.1589873, def: 100, dec: 3, kw: ["barrels to m3", "crude"] },
  { slug: "cubic-meters-to-oil-barrels-converter", title: "Cubic Meters (m³) to Oil Barrels (bbl) Converter", from: "m³", to: "Barrels (bbl)", factor: 6.2898108, def: 10, dec: 3, kw: ["m3 to barrels", "petroleum"] },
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
