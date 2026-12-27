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
  // Reverse & Cross SI Capacitance, Inductance, Conductance, Magnetism
  { slug: "picofarad-to-femtofarad-converter", title: "Picofarads (pF) to Femtofarads (fF) Converter", from: "pF", to: "fF", factor: 1000, def: 2.2, dec: 0, kw: ["pf to ff", "ic capacitance"] },
  { slug: "femtofarad-to-picofarad-converter", title: "Femtofarads (fF) to Picofarads (pF) Converter", from: "fF", to: "pF", factor: 0.001, def: 450, dec: 4, kw: ["ff to pf", "vlsi"] },
  { slug: "microfarad-to-millifarad-converter", title: "Microfarads (μF) to Millifarads (mF) Converter", from: "μF", to: "mF", factor: 0.001, def: 4700, dec: 4, kw: ["uf to mf", "power supply cap"] },
  { slug: "millifarad-to-farad-converter", title: "Millifarads (mF) to Farads (F) Converter", from: "mF", to: "F", factor: 0.001, def: 500, dec: 4, kw: ["mf to farad", "capacitor"] },
  { slug: "millihenry-to-henry-converter", title: "Millihenries (mH) to Henries (H) Converter", from: "mH", to: "H", factor: 0.001, def: 250, dec: 4, kw: ["mh to henry", "inductor"] },
  { slug: "microhenry-to-henry-converter", title: "Microhenries (μH) to Henries (H) Converter", from: "μH", to: "H", factor: 1e-6, def: 1000, dec: 6, kw: ["uh to henry", "coil"] },
  { slug: "microsiemens-to-millisiemens-converter", title: "Microsiemens (μS) to Millisiemens (mS) Converter", from: "μS", to: "mS", factor: 0.001, def: 1400, dec: 4, kw: ["us to ms", "tds conductivity"] },
  { slug: "millisiemens-to-siemens-converter", title: "Millisiemens (mS) to Siemens (S) Converter", from: "mS", to: "S", factor: 0.001, def: 50, dec: 4, kw: ["ms to siemens", "conductance"] },
  { slug: "milliweber-to-weber-converter", title: "Milliwebers (mWb) to Webers (Wb) Converter", from: "mWb", to: "Wb", factor: 0.001, def: 250, dec: 4, kw: ["mwb to wb", "magnetic flux"] },
  { slug: "millitesla-to-tesla-converter", title: "Millitesla (mT) to Tesla (T) Converter", from: "mT", to: "T", factor: 0.001, def: 1500, dec: 4, kw: ["mt to tesla", "magnet"] },
  { slug: "microtesla-to-millitesla-converter", title: "Microtesla (μT) to Millitesla (mT) Converter", from: "μT", to: "mT", factor: 0.001, def: 50, dec: 4, kw: ["ut to mt", "emf"] },
  { slug: "gauss-to-microtesla-converter", title: "Gauss (G) to Microtesla (μT) EMF Converter", from: "Gauss (G)", to: "μT", factor: 100, def: 0.5, dec: 1, kw: ["gauss to ut", "magnetic field"] },

  // Radiation & Chemistry Reverse Prefixes
  { slug: "kilobecquerel-to-megabecquerel-converter", title: "Kilobecquerel (kBq) to Megabecquerel (MBq) Converter", from: "kBq", to: "MBq", factor: 0.001, def: 15000, dec: 3, kw: ["kbq to mbq", "radioactivity"] },
  { slug: "megabecquerel-to-gigabecquerel-converter", title: "Megabecquerel (MBq) to Gigabecquerel (GBq) Converter", from: "MBq", to: "GBq", factor: 0.001, def: 2500, dec: 3, kw: ["mbq to gbq", "isotope"] },
  { slug: "millisievert-to-sievert-converter", title: "Millisieverts (mSv) to Sieverts (Sv) Converter", from: "mSv", to: "Sv", factor: 0.001, def: 50, dec: 4, kw: ["msv to sv", "radiation"] },
  { slug: "microsievert-to-millisievert-converter", title: "Microsieverts (μSv) to Millisieverts (mSv) Converter", from: "μSv", to: "mSv", factor: 0.001, def: 2400, dec: 4, kw: ["usv to msv", "dosimetry"] },
  { slug: "milligray-to-gray-converter", title: "Milligray (mGy) to Gray (Gy) Converter", from: "mGy", to: "Gy", factor: 0.001, def: 500, dec: 4, kw: ["mgy to gy", "radiology"] },
  { slug: "millimole-to-mole-converter", title: "Millimoles (mmol) to Moles (mol) Converter", from: "mmol", to: "mol", factor: 0.001, def: 250, dec: 4, kw: ["mmol to mol", "chemistry"] },
  { slug: "micromole-to-millimole-converter", title: "Micromoles (μmol) to Millimoles (mmol) Converter", from: "μmol", to: "mmol", factor: 0.001, def: 5000, dec: 4, kw: ["umol to mmol", "lab"] },
  { slug: "nanomole-to-micromole-converter", title: "Nanomoles (nmol) to Micromoles (μmol) Converter", from: "nmol", to: "μmol", factor: 0.001, def: 10000, dec: 4, kw: ["nmol to umol", "oligo"] },
  { slug: "millimolar-to-molar-converter", title: "Millimolar (mM) to Molar (M) Concentration Converter", from: "mM", to: "Molar (M)", factor: 0.001, def: 500, dec: 4, kw: ["mm to molar", "buffer"] },
  { slug: "micromolar-to-millimolar-converter", title: "Micromolar (μM) to Millimolar (mM) Converter", from: "μM", to: "mM", factor: 0.001, def: 2500, dec: 4, kw: ["um to mm", "biochem"] },
  { slug: "nanomolar-to-micromolar-converter", title: "Nanomolar (nM) to Micromolar (μM) Converter", from: "nM", to: "μM", factor: 0.001, def: 1500, dec: 4, kw: ["nm to um", "binding affinity"] },
  { slug: "nanogram-to-microgram-converter", title: "Nanograms (ng) to Micrograms (μg) Converter", from: "ng", to: "μg", factor: 0.001, def: 25000, dec: 4, kw: ["ng to ug", "qpcr"] },
  { slug: "picogram-to-nanogram-converter", title: "Picograms (pg) to Nanograms (ng) Converter", from: "pg", to: "ng", factor: 0.001, def: 10000, dec: 4, kw: ["pg to ng", "rna"] },

  // Engineering Specific Energy, Heat, Resistivity & Flux
  { slug: "w-cm2-to-w-m2-irradiance-converter", title: "W/cm² to W/m² Solar & Laser Irradiance Converter", from: "W/cm²", to: "W/m²", factor: 10000, def: 0.1, dec: 1, kw: ["w/cm2 to w/m2", "solar irradiance"] },
  { slug: "w-m2-to-w-cm2-irradiance-converter", title: "W/m² to W/cm² Irradiance Converter", from: "W/m²", to: "W/cm²", factor: 0.0001, def: 1000, dec: 5, kw: ["w/m2 to w/cm2", "laser power"] },
  { slug: "kj-kg-to-mj-kg-energy-converter", title: "kJ/kg to MJ/kg Specific Energy Converter", from: "kJ/kg", to: "MJ/kg", factor: 0.001, def: 44000, dec: 3, kw: ["kj/kg to mj/kg", "fuel calorific value"] },
  { slug: "mj-kg-to-kj-kg-energy-converter", title: "MJ/kg to kJ/kg Specific Energy Converter", from: "MJ/kg", to: "kJ/kg", factor: 1000, def: 42.5, dec: 1, kw: ["mj/kg to kj/kg", "diesel heating value"] },
  { slug: "kcal-kg-to-kj-kg-energy-converter", title: "kcal/kg to kJ/kg Specific Enthalpy Converter", from: "kcal/kg", to: "kJ/kg", factor: 4.184, def: 10000, dec: 1, kw: ["kcal/kg to kj/kg", "coal gcv"] },
  { slug: "kj-kg-to-kcal-kg-energy-converter", title: "kJ/kg to kcal/kg Specific Enthalpy Converter", from: "kJ/kg", to: "kcal/kg", factor: 0.2390057, def: 25000, dec: 1, kw: ["kj/kg to kcal/kg", "steam enthalpy"] },
  { slug: "j-kg-k-to-btu-lb-f-heat-cap-converter", title: "J/(kg·K) to BTU/(lb·°F) Specific Heat Converter", from: "J/(kg·K)", to: "BTU/(lb·°F)", factor: 0.000238846, def: 4184, dec: 4, kw: ["j/kg k to btu lb f", "specific heat"] },
  { slug: "btu-lb-f-to-j-kg-k-heat-cap-converter", title: "BTU/(lb·°F) to J/(kg·K) Specific Heat Converter", from: "BTU/(lb·°F)", to: "J/(kg·K)", factor: 4186.8, def: 1, dec: 1, kw: ["btu lb f to j/kg k", "water heat capacity"] },
  { slug: "ohm-m-to-ohm-cm-resistivity-converter", title: "Ω·m to Ω·cm Electrical Resistivity Converter", from: "Ω·m", to: "Ω·cm", factor: 100, def: 0.01, dec: 2, kw: ["ohm m to ohm cm", "semiconductor resistivity"] },
  { slug: "ohm-cm-to-ohm-m-resistivity-converter", title: "Ω·cm to Ω·m Electrical Resistivity Converter", from: "Ω·cm", to: "Ω·m", factor: 0.01, def: 10, dec: 4, kw: ["ohm cm to ohm m", "silicon wafer"] },
  { slug: "s-m-to-ms-cm-conductivity-converter", title: "S/m to mS/cm Electrical Conductivity Converter", from: "S/m", to: "mS/cm", factor: 10, def: 5, dec: 2, kw: ["s/m to ms/cm", "electrolyte"] },
  { slug: "v-m-to-kv-cm-electric-field-converter", title: "V/m to kV/cm Electric Field Strength Converter", from: "V/m", to: "kV/cm", factor: 1e-5, def: 3000000, dec: 3, kw: ["v/m to kv/cm", "dielectric breakdown"] },
  { slug: "kv-cm-to-v-m-electric-field-converter", title: "kV/cm to V/m Electric Field Strength Converter", from: "kV/cm", to: "V/m", factor: 100000, def: 30, dec: 0, kw: ["kv/cm to v/m", "air breakdown"] },
  { slug: "a-m2-to-ma-cm2-current-density-converter", title: "A/m² to mA/cm² Current Density Converter", from: "A/m²", to: "mA/cm²", factor: 0.1, def: 200, dec: 2, kw: ["a/m2 to ma/cm2", "electrochemistry"] },
  { slug: "ma-cm2-to-a-m2-current-density-converter", title: "mA/cm² to A/m² Current Density Converter", from: "mA/cm²", to: "A/m²", factor: 10, def: 25, dec: 1, kw: ["ma/cm2 to a/m2", "fuel cell"] },

  // Culinary, Area & Volume Reverse Pairs
  { slug: "centiliter-to-liter-converter", title: "Centiliters (cL) to Liters (L) Converter", from: "Centiliters (cL)", to: "Liters (L)", factor: 0.01, def: 75, dec: 3, kw: ["cl to liter", "wine volume"] },
  { slug: "milliliter-to-centiliter-converter", title: "Milliliters (mL) to Centiliters (cL) Converter", from: "Milliliters (mL)", to: "Centiliters (cL)", factor: 0.1, def: 750, dec: 2, kw: ["ml to cl", "drink"] },
  { slug: "milliliter-to-deciliter-converter", title: "Milliliters (mL) to Deciliters (dL) Converter", from: "Milliliters (mL)", to: "Deciliters (dL)", factor: 0.01, def: 250, dec: 2, kw: ["ml to dl", "baking"] },
  { slug: "liters-to-hectoliter-converter", title: "Liters (L) to Hectoliters (hL) Brewing Converter", from: "Liters (L)", to: "Hectoliters (hL)", factor: 0.01, def: 1500, dec: 2, kw: ["liters to hectoliters", "brewery"] },
  { slug: "us-tbsp-to-us-fl-oz-converter", title: "US Tablespoons (tbsp) to US Fluid Ounces (fl oz)", from: "US tbsp", to: "US fl oz", factor: 0.5, def: 8, dec: 2, kw: ["tbsp to fl oz", "cooking"] },
  { slug: "us-tbsp-to-us-cups-converter", title: "US Tablespoons (tbsp) to US Cups Converter", from: "US tbsp", to: "US Cups", factor: 0.0625, def: 8, dec: 3, kw: ["tbsp to cups", "recipe"] },
  { slug: "us-tsp-to-us-cups-converter", title: "US Teaspoons (tsp) to US Cups Converter", from: "US tsp", to: "US Cups", factor: 1 / 48, def: 12, dec: 3, kw: ["tsp to cups", "cooking"] },
  { slug: "us-cups-to-us-gallons-converter", title: "US Cups to US Gallons Converter", from: "US Cups", to: "US Gallons", factor: 0.0625, def: 32, dec: 3, kw: ["cups to gallons", "soup"] },
  { slug: "us-pints-to-us-gallons-converter", title: "US Pints to US Gallons Converter", from: "US Pints", to: "US Gallons", factor: 0.125, def: 16, dec: 3, kw: ["pints to gallons", "liquid"] },
  { slug: "us-cups-to-us-quarts-converter", title: "US Cups to US Quarts Converter", from: "US Cups", to: "US Quarts", factor: 0.25, def: 10, dec: 2, kw: ["cups to quarts", "stock"] },
  { slug: "uk-pints-to-uk-gallons-converter", title: "UK Imperial Pints to UK Gallons Converter", from: "UK Pints", to: "UK Gallons", factor: 0.125, def: 16, dec: 3, kw: ["uk pints to gallons", "imperial"] },
  { slug: "mil-thou-to-inches-converter", title: "Mils (0.001 in / thou) to Inches (in) Converter", from: "Mils (thou)", to: "Inches (in)", factor: 0.001, def: 62, dec: 4, kw: ["mils to inches", "pcb"] },
  { slug: "acres-to-sq-miles-converter", title: "Acres to Square Miles (mi²) Converter", from: "Acres", to: "Square Miles (mi²)", factor: 1 / 640, def: 1600, dec: 4, kw: ["acres to sq miles", "ranch"] },
  { slug: "sq-yards-to-acres-converter", title: "Square Yards (yd²) to Acres Converter", from: "Square Yards (yd²)", to: "Acres", factor: 1 / 4840, def: 4840, dec: 4, kw: ["sq yd to acres", "land"] },
  { slug: "sq-mm-to-sq-cm-converter", title: "Square Millimeters (mm²) to Square Centimeters (cm²)", from: "mm²", to: "cm²", factor: 0.01, def: 1500, dec: 2, kw: ["mm2 to cm2", "area"] },
  { slug: "cubic-inches-to-cubic-feet-converter", title: "Cubic Inches (in³) to Cubic Feet (ft³) Converter", from: "Cubic Inches (in³)", to: "Cubic Feet (ft³)", factor: 1 / 1728, def: 3456, dec: 3, kw: ["cu in to cu ft", "box volume"] },
  { slug: "us-gallons-to-cubic-feet-converter", title: "US Gallons to Cubic Feet (ft³) Converter", from: "US Gallons", to: "Cubic Feet (ft³)", factor: 0.1336806, def: 75, dec: 3, kw: ["gallons to cubic feet", "tank"] },
  { slug: "cubic-inches-to-us-gallons-converter", title: "Cubic Inches (in³) to US Gallons Converter", from: "Cubic Inches (in³)", to: "US Gallons", factor: 1 / 231, def: 1155, dec: 3, kw: ["cubic inches to gallons", "volume"] },
  { slug: "km-to-chinese-li-converter", title: "Kilometers (km) to Chinese Li (里, 500 m) Converter", from: "Kilometers (km)", to: "Chinese Li (里)", factor: 2, def: 5, dec: 1, kw: ["km to chinese li", "china distance"] },
  { slug: "sq-ft-to-ares-converter", title: "Square Feet (sq ft) to Metric Ares (100 m²) Converter", from: "Square Feet (sq ft)", to: "Ares (a)", factor: 0.00092903, def: 5382, dec: 3, kw: ["sq ft to ares", "land"] },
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
