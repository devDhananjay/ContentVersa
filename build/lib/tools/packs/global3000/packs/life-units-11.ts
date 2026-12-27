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
  // Energy & Power
  { slug: "wh-to-joules-converter", title: "Watt-Hours (Wh) to Joules (J) Energy Converter", from: "Watt-Hours (Wh)", to: "Joules (J)", factor: 3600, def: 10, dec: 0, kw: ["wh to joules", "battery energy"] },
  { slug: "kwh-to-megajoules-converter", title: "kWh to Megajoules (MJ) Converter", from: "kWh", to: "Megajoules (MJ)", factor: 3.6, def: 100, dec: 2, kw: ["kwh to mj", "electricity energy"] },
  { slug: "megajoules-to-kwh-converter", title: "Megajoules (MJ) to kWh Converter", from: "Megajoules (MJ)", to: "kWh", factor: 1 / 3.6, def: 360, dec: 3, kw: ["mj to kwh", "heat energy"] },
  { slug: "ev-to-joules-converter", title: "Electronvolt (eV) to Joules (J) Physics Converter", from: "eV", to: "Joules (J)", factor: 1.602176634e-19, def: 1000, dec: 24, kw: ["ev to joules", "quantum energy"] },
  { slug: "ft-lbf-to-joules-converter", title: "Foot-Pound Force (ft·lbf) to Joules (J) Converter", from: "ft·lbf", to: "Joules (J)", factor: 1.35581795, def: 500, dec: 2, kw: ["ft lbf to joules", "ballistic energy"] },
  { slug: "joules-to-ft-lbf-converter", title: "Joules (J) to Foot-Pound Force (ft·lbf) Converter", from: "Joules (J)", to: "ft·lbf", factor: 0.73756215, def: 1000, dec: 2, kw: ["joules to ft lbf", "impact energy"] },
  { slug: "hp-metric-ps-to-kw-converter", title: "Metric Horsepower (PS / CV) to Kilowatts (kW) Converter", from: "Metric HP (PS)", to: "Kilowatts (kW)", factor: 0.73549875, def: 150, dec: 3, kw: ["ps to kw", "car horsepower"] },
  { slug: "kw-to-hp-metric-ps-converter", title: "Kilowatts (kW) to Metric Horsepower (PS / CV) Converter", from: "Kilowatts (kW)", to: "Metric HP (PS)", factor: 1.3596216, def: 110, dec: 2, kw: ["kw to ps", "european horsepower"] },
  { slug: "boiler-hp-to-kw-converter", title: "Boiler Horsepower (BHP) to Kilowatts (kW) Converter", from: "Boiler HP", to: "Kilowatts (kW)", factor: 9.8095, def: 50, dec: 2, kw: ["boiler hp to kw", "steam boiler"] },

  // Angles & Solid Angles
  { slug: "arcminute-to-degrees-converter", title: "Arcminutes (′) to Decimal Degrees (°) Converter", from: "Arcminutes (′)", to: "Degrees (°)", factor: 1 / 60, def: 30, dec: 5, kw: ["arcminute to degree", "astronomy angle"] },
  { slug: "degrees-to-arcminute-converter", title: "Decimal Degrees (°) to Arcminutes (′) Converter", from: "Degrees (°)", to: "Arcminutes (′)", factor: 60, def: 1.5, dec: 2, kw: ["degrees to arcminutes", "navigation"] },
  { slug: "arcsecond-to-degrees-converter", title: "Arcseconds (″) to Decimal Degrees (°) Converter", from: "Arcseconds (″)", to: "Degrees (°)", factor: 1 / 3600, def: 180, dec: 6, kw: ["arcsecond to degree", "optics resolution"] },
  { slug: "moa-to-mrad-ballistics-converter", title: "MOA (Minute of Angle) to MRAD (Mil) Converter", from: "MOA", to: "MRAD (Mil)", factor: 0.2908882, def: 10, dec: 3, kw: ["moa to mrad", "scope adjustment"] },
  { slug: "mrad-to-moa-ballistics-converter", title: "MRAD (Mil) to MOA (Minute of Angle) Converter", from: "MRAD (Mil)", to: "MOA", factor: 3.4377468, def: 3, dec: 3, kw: ["mrad to moa", "milliradian"] },
  { slug: "gradian-to-degrees-converter", title: "Gradians (gon) to Degrees (°) Surveying Converter", from: "Gradians (gon)", to: "Degrees (°)", factor: 0.9, def: 100, dec: 3, kw: ["gradian to degree", "surveying angle"] },

  // Force, Mass & Specialized Weight
  { slug: "kip-to-kilonewton-converter", title: "Kip (1,000 lbf) to Kilonewtons (kN) Force Converter", from: "Kip (kip)", to: "Kilonewtons (kN)", factor: 4.4482216, def: 25, dec: 3, kw: ["kip to kn", "structural load"] },
  { slug: "kilonewton-to-kip-converter", title: "Kilonewtons (kN) to Kip (1,000 lbf) Converter", from: "Kilonewtons (kN)", to: "Kip (kip)", factor: 0.2248089, def: 100, dec: 3, kw: ["kn to kip", "beam reaction"] },
  { slug: "kgf-to-newton-converter", title: "Kilogram-Force (kgf) to Newtons (N) Converter", from: "kgf (kp)", to: "Newtons (N)", factor: 9.80665, def: 50, dec: 3, kw: ["kgf to newton", "force converter"] },
  { slug: "newton-to-kgf-converter", title: "Newtons (N) to Kilogram-Force (kgf) Converter", from: "Newtons (N)", to: "kgf (kp)", factor: 0.1019716, def: 500, dec: 3, kw: ["newton to kgf", "weight force"] },
  { slug: "poundal-to-newton-converter", title: "Poundal (pdl) to Newtons (N) Force Converter", from: "Poundals (pdl)", to: "Newtons (N)", factor: 0.138255, def: 32.17, dec: 4, kw: ["poundal to newton", "physics force"] },
  { slug: "slug-to-kilogram-converter", title: "Slug (Imperial Mass) to Kilograms (kg) Converter", from: "Slugs", to: "Kilograms (kg)", factor: 14.593903, def: 5, dec: 3, kw: ["slug to kg", "imperial mass"] },
  { slug: "kilogram-to-slug-converter", title: "Kilograms (kg) to Slugs (Imperial Mass) Converter", from: "Kilograms (kg)", to: "Slugs", factor: 0.0685218, def: 70, dec: 4, kw: ["kg to slug", "aerospace mass"] },
  { slug: "quintal-to-pounds-converter", title: "Metric Quintal (100 kg) to Pounds (lb) Converter", from: "Quintals (q)", to: "Pounds (lb)", factor: 220.46226, def: 10, dec: 2, kw: ["quintal to lbs", "grain harvest weight"] },
  { slug: "milligram-to-grain-converter", title: "Milligrams (mg) to Grains (gr) Converter", from: "Milligrams (mg)", to: "Grains (gr)", factor: 0.01543236, def: 325, dec: 3, kw: ["mg to grains", "aspirin grain"] },
  { slug: "dram-to-gram-converter", title: "Avoirdupois Dram (dr) to Grams (g) Converter", from: "Drams (dr)", to: "Grams (g)", factor: 1.7718452, def: 16, dec: 3, kw: ["dram to grams", "ounce fraction"] },
  { slug: "amu-dalton-to-picogram-converter", title: "Dalton / AMU (u) to Yoctograms (10⁻²⁴ g) Converter", from: "Dalton (u)", to: "Yoctograms (yg)", factor: 1.660539067, def: 12, dec: 5, kw: ["dalton to yg", "atomic mass unit"] },

  // Specialized Micro, Macro & Survey Lengths
  { slug: "hand-horse-height-to-cm-converter", title: "Equine Hand (4 in) to Centimeters (cm) Converter", from: "Hands (hh)", to: "Centimeters (cm)", factor: 10.16, def: 16, dec: 1, kw: ["hands to cm", "horse height"] },
  { slug: "survey-chain-to-meters-converter", title: "Gunter's Chain (66 ft) to Meters (m) Surveying Converter", from: "Chains", to: "Meters (m)", factor: 20.1168, def: 10, dec: 3, kw: ["chain to meters", "land survey"] },
  { slug: "furlong-to-meters-converter", title: "Furlong (660 ft) to Meters (m) Racing Converter", from: "Furlongs", to: "Meters (m)", factor: 201.168, def: 6, dec: 2, kw: ["furlong to meters", "horse racing distance"] },
  { slug: "rod-perch-to-meters-converter", title: "Survey Rod / Pole (16.5 ft) to Meters (m) Converter", from: "Rods", to: "Meters (m)", factor: 5.0292, def: 4, dec: 3, kw: ["rod to meters", "surveyor perch"] },

  // Flow, Vacuum & Environmental
  { slug: "sccm-to-lpm-gas-flow-converter", title: "SCCM to LPM (Liters/Min) Mass Gas Flow Converter", from: "SCCM", to: "Liters/Min (SLPM)", factor: 0.001, def: 500, dec: 3, kw: ["sccm to lpm", "mass flow controller"] },
  { slug: "cfm-to-liters-per-sec-converter", title: "CFM (ft³/min) to Liters/Second (L/s) Airflow Converter", from: "CFM", to: "Liters/Sec (L/s)", factor: 0.4719474, def: 400, dec: 2, kw: ["cfm to l/s", "ventilation fan"] },
  { slug: "liters-per-sec-to-cfm-converter", title: "Liters/Second (L/s) to CFM Airflow Converter", from: "Liters/Sec (L/s)", to: "CFM", factor: 2.11888, def: 100, dec: 2, kw: ["l/s to cfm", "hvac airflow"] },
  { slug: "gph-to-liters-per-hour-converter", title: "US Gallons/Hour (GPH) to Liters/Hour (L/h) Converter", from: "US GPH", to: "Liters/Hour (L/h)", factor: 3.7854118, def: 20, dec: 2, kw: ["gph to l/h", "aquarium pump fuel burn"] },
  { slug: "m3-hr-to-us-gpm-converter", title: "m³/hr to US GPM (Gallons/Min) Pump Flow Converter", from: "m³/hr", to: "US GPM", factor: 4.4028675, def: 10, dec: 3, kw: ["m3/hr to gpm", "water pump"] },
  { slug: "us-gpm-to-m3-hr-converter", title: "US GPM to m³/hr Pump Flow Converter", from: "US GPM", to: "m³/hr", factor: 0.2271247, def: 50, dec: 3, kw: ["gpm to m3/hr", "flow rate"] },
  { slug: "torr-l-s-to-pa-m3-s-leak-converter", title: "Torr·L/s to Pa·m³/s Vacuum Leak Rate Converter", from: "Torr·L/s", to: "Pa·m³/s", factor: 0.1333224, def: 1e-4, dec: 7, kw: ["torr l/s to pa m3/s", "helium leak test"] },
  { slug: "dgh-to-ppm-water-hardness-converter", title: "German dGH (°dH) to ppm CaCO₃ Aquarium Hardness", from: "°dGH", to: "ppm CaCO₃", factor: 17.848, def: 8, dec: 1, kw: ["dgh to ppm", "aquarium water hardness"] },
  { slug: "ppm-to-dgh-water-hardness-converter", title: "ppm CaCO₃ to German dGH (°dH) Water Hardness", from: "ppm CaCO₃", to: "°dGH", factor: 0.056028, def: 150, dec: 2, kw: ["ppm to dgh", "gh kh aquarium"] },

  // EV Efficiency & Emissions
  { slug: "wh-km-to-wh-mile-ev-converter", title: "Wh/km to Wh/mile EV Energy Consumption Converter", from: "Wh/km", to: "Wh/mile", factor: 1.609344, def: 165, dec: 1, kw: ["wh/km to wh/mi", "ev efficiency"] },
  { slug: "wh-mile-to-wh-km-ev-converter", title: "Wh/mile to Wh/km EV Energy Consumption Converter", from: "Wh/mile", to: "Wh/km", factor: 0.6213712, def: 260, dec: 1, kw: ["wh/mi to wh/km", "tesla efficiency"] },
  { slug: "gco2-km-to-gco2-mile-converter", title: "g CO₂/km to g CO₂/mile Vehicle Emissions Converter", from: "g CO₂/km", to: "g CO₂/mile", factor: 1.609344, def: 120, dec: 1, kw: ["co2 per km to mile", "car emissions"] },

  // Data Bandwidth & Cloud Transfer
  { slug: "mib-sec-to-mbps-converter", title: "MiB/s (Download Rate) to Mbps (Network Speed) Converter", from: "MiB/s", to: "Mbps", factor: 8.388608, def: 12.5, dec: 2, kw: ["mib/s to mbps", "steam download speed"] },
  { slug: "mbps-to-mib-sec-converter", title: "Mbps (Network Speed) to MiB/s (Download Rate) Converter", from: "Mbps", to: "MiB/s", factor: 0.1192093, def: 300, dec: 2, kw: ["mbps to mib/s", "internet speed actual"] },
  { slug: "tb-month-to-mbps-avg-converter", title: "TB/Month Data Transfer to Average Sustained Mbps", from: "TB/Month (30d)", to: "Avg Mbps", factor: 3.0864198, def: 10, dec: 2, kw: ["tb per month to mbps", "server bandwidth"] },
  { slug: "usv-hr-to-mrem-hr-radiation-converter", title: "μSv/hr to mrem/hr Radiation Dose Rate Converter", from: "μSv/hr", to: "mrem/hr", factor: 0.1, def: 0.5, dec: 3, kw: ["usv/hr to mrem/hr", "geiger counter"] },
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
