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
  // Capacitance & Inductance & Conductance
  { slug: "farad-to-millifarad-converter", title: "Farads (F) to Millifarads (mF) Converter", from: "Farads (F)", to: "Millifarads (mF)", factor: 1000, def: 0.5, dec: 1, kw: ["farad to mf", "supercapacitor"] },
  { slug: "millifarad-to-microfarad-converter", title: "Millifarads (mF) to Microfarads (μF) Converter", from: "Millifarads (mF)", to: "Microfarads (μF)", factor: 1000, def: 4.7, dec: 1, kw: ["mf to uf", "capacitor"] },
  { slug: "microfarad-to-nanofarad-converter", title: "Microfarads (μF) to Nanofarads (nF) Converter", from: "Microfarads (μF)", to: "Nanofarads (nF)", factor: 1000, def: 0.1, dec: 1, kw: ["uf to nf", "capacitor code"] },
  { slug: "nanofarad-to-picofarad-converter", title: "Nanofarads (nF) to Picofarads (pF) Converter", from: "Nanofarads (nF)", to: "Picofarads (pF)", factor: 1000, def: 2.2, dec: 1, kw: ["nf to pf", "ceramic cap"] },
  { slug: "microhenry-to-nanohenry-converter", title: "Microhenries (μH) to Nanohenries (nH) Converter", from: "μH", to: "nH", factor: 1000, def: 4.7, dec: 1, kw: ["uh to nh", "rf inductor"] },
  { slug: "nanohenry-to-microhenry-converter", title: "Nanohenries (nH) to Microhenries (μH) Converter", from: "nH", to: "μH", factor: 0.001, def: 470, dec: 4, kw: ["nh to uh", "inductor"] },
  { slug: "siemens-to-millisiemens-converter", title: "Siemens (S) to Millisiemens (mS) Conductivity Converter", from: "Siemens (S)", to: "Millisiemens (mS)", factor: 1000, def: 0.05, dec: 2, kw: ["siemens to ms", "water conductivity"] },
  { slug: "millisiemens-to-microsiemens-converter", title: "Millisiemens (mS) to Microsiemens (μS) Converter", from: "Millisiemens (mS)", to: "Microsiemens (μS)", factor: 1000, def: 1.4, dec: 1, kw: ["ms to us", "ec meter"] },

  // Magnetic Flux, Field & Radiation Prefixes
  { slug: "weber-to-milliweber-converter", title: "Webers (Wb) to Milliwebers (mWb) Converter", from: "Webers (Wb)", to: "Milliwebers (mWb)", factor: 1000, def: 0.25, dec: 2, kw: ["wb to mwb", "magnetic flux"] },
  { slug: "tesla-to-millitesla-converter", title: "Tesla (T) to Millitesla (mT) Converter", from: "Tesla (T)", to: "Millitesla (mT)", factor: 1000, def: 1.5, dec: 1, kw: ["tesla to mt", "mri magnet"] },
  { slug: "millitesla-to-microtesla-converter", title: "Millitesla (mT) to Microtesla (μT) Converter", from: "Millitesla (mT)", to: "Microtesla (μT)", factor: 1000, def: 0.05, dec: 2, kw: ["mt to ut", "emf meter"] },
  { slug: "microtesla-to-gauss-converter", title: "Microtesla (μT) to Gauss (G) EMF Converter", from: "Microtesla (μT)", to: "Gauss (G)", factor: 0.01, def: 50, dec: 4, kw: ["ut to gauss", "earth magnetic field"] },
  { slug: "gigabecquerel-to-megabecquerel-converter", title: "Gigabecquerel (GBq) to Megabecquerel (MBq) Converter", from: "GBq", to: "MBq", factor: 1000, def: 2.5, dec: 1, kw: ["gbq to mbq", "nuclear medicine"] },
  { slug: "megabecquerel-to-kilobecquerel-converter", title: "Megabecquerel (MBq) to Kilobecquerel (kBq) Converter", from: "MBq", to: "kBq", factor: 1000, def: 15, dec: 1, kw: ["mbq to kbq", "radioactivity"] },
  { slug: "sievert-to-millisievert-converter", title: "Sieverts (Sv) to Millisieverts (mSv) Converter", from: "Sieverts (Sv)", to: "Millisieverts (mSv)", factor: 1000, def: 0.05, dec: 2, kw: ["sv to msv", "radiation dose"] },
  { slug: "millisievert-to-microsievert-converter", title: "Millisieverts (mSv) to Microsieverts (μSv) Converter", from: "Millisieverts (mSv)", to: "Microsieverts (μSv)", factor: 1000, def: 2.4, dec: 1, kw: ["msv to usv", "xray ct scan"] },
  { slug: "gray-to-milligray-converter", title: "Gray (Gy) to Milligray (mGy) Converter", from: "Gray (Gy)", to: "Milligray (mGy)", factor: 1000, def: 0.5, dec: 1, kw: ["gy to mgy", "radiology"] },

  // Chemistry Mole & Mass Prefixes
  { slug: "kilomole-to-mole-converter", title: "Kilomoles (kmol) to Moles (mol) Converter", from: "kmol", to: "mol", factor: 1000, def: 2.5, dec: 1, kw: ["kmol to mol", "chemical engineering"] },
  { slug: "millimole-to-micromole-converter", title: "Millimoles (mmol) to Micromoles (μmol) Converter", from: "mmol", to: "μmol", factor: 1000, def: 5, dec: 1, kw: ["mmol to umol", "biochemistry"] },
  { slug: "micromole-to-nanomole-converter", title: "Micromoles (μmol) to Nanomoles (nmol) Converter", from: "μmol", to: "nmol", factor: 1000, def: 10, dec: 1, kw: ["umol to nmol", "pcr primer"] },
  { slug: "molar-to-millimolar-converter", title: "Molar (M) to Millimolar (mM) Concentration Converter", from: "Molar (M)", to: "Millimolar (mM)", factor: 1000, def: 0.5, dec: 1, kw: ["m to mm", "solution molarity"] },
  { slug: "millimolar-to-micromolar-converter", title: "Millimolar (mM) to Micromolar (μM) Converter", from: "mM", to: "μM", factor: 1000, def: 2.5, dec: 1, kw: ["mm to um", "assay concentration"] },
  { slug: "micromolar-to-nanomolar-converter", title: "Micromolar (μM) to Nanomolar (nM) Converter", from: "μM", to: "nM", factor: 1000, def: 1.5, dec: 1, kw: ["um to nm", "ic50 drug"] },
  { slug: "microgram-to-nanogram-converter", title: "Micrograms (μg) to Nanograms (ng) Converter", from: "μg", to: "ng", factor: 1000, def: 25, dec: 1, kw: ["ug to ng", "dna concentration"] },
  { slug: "nanogram-to-picogram-converter", title: "Nanograms (ng) to Picograms (pg) Converter", from: "ng", to: "pg", factor: 1000, def: 10, dec: 1, kw: ["ng to pg", "molecular biology"] },
  { slug: "milligram-to-microgram-converter", title: "Milligrams (mg) to Micrograms (μg / mcg) Converter", from: "mg", to: "μg (mcg)", factor: 1000, def: 0.4, dec: 1, kw: ["mg to mcg", "vitamin dosage"] },
  { slug: "microgram-to-milligram-converter", title: "Micrograms (μg / mcg) to Milligrams (mg) Converter", from: "μg (mcg)", to: "mg", factor: 0.001, def: 500, dec: 4, kw: ["mcg to mg", "supplement dose"] },

  // Culinary, Metric & Regional Volume Pairs
  { slug: "liter-to-centiliter-converter", title: "Liters (L) to Centiliters (cL) Beverage Converter", from: "Liters (L)", to: "Centiliters (cL)", factor: 100, def: 0.75, dec: 1, kw: ["liter to cl", "wine bottle cl"] },
  { slug: "centiliter-to-milliliter-converter", title: "Centiliters (cL) to Milliliters (mL) Converter", from: "Centiliters (cL)", to: "Milliliters (mL)", factor: 10, def: 75, dec: 1, kw: ["cl to ml", "european drink"] },
  { slug: "deciliter-to-milliliter-converter", title: "Deciliters (dL) to Milliliters (mL) Converter", from: "Deciliters (dL)", to: "Milliliters (mL)", factor: 100, def: 2.5, dec: 1, kw: ["dl to ml", "nordic recipe"] },
  { slug: "hectoliter-to-liters-converter", title: "Hectoliters (hL) to Liters (L) Brewing Converter", from: "Hectoliters (hL)", to: "Liters (L)", factor: 100, def: 15, dec: 1, kw: ["hectoliter to liter", "brewery tank"] },
  { slug: "us-fl-oz-to-us-tbsp-converter", title: "US Fluid Ounces (fl oz) to US Tablespoons Converter", from: "US fl oz", to: "US tbsp", factor: 2, def: 4, dec: 1, kw: ["fl oz to tbsp", "kitchen math"] },
  { slug: "us-cup-to-us-tbsp-converter", title: "US Cups to US Tablespoons (tbsp) Converter", from: "US Cups", to: "US tbsp", factor: 16, def: 0.5, dec: 1, kw: ["cup to tbsp", "baking"] },
  { slug: "us-cup-to-us-tsp-converter", title: "US Cups to US Teaspoons (tsp) Converter", from: "US Cups", to: "US tsp", factor: 48, def: 0.25, dec: 1, kw: ["cup to tsp", "spice cooking"] },
  { slug: "us-gallon-to-us-cups-converter", title: "US Gallons to US Cups Converter", from: "US Gallons", to: "US Cups", factor: 16, def: 2, dec: 1, kw: ["gallon to cups", "batch cooking"] },
  { slug: "us-gallon-to-us-pints-converter", title: "US Gallons to US Pints Converter", from: "US Gallons", to: "US Pints", factor: 8, def: 3, dec: 1, kw: ["gallon to pints", "milk volume"] },
  { slug: "us-quart-to-us-cups-converter", title: "US Quarts to US Cups Converter", from: "US Quarts", to: "US Cups", factor: 4, def: 2.5, dec: 1, kw: ["quart to cups", "soup stock"] },
  { slug: "uk-gallon-to-uk-pints-converter", title: "UK Imperial Gallons to UK Pints Converter", from: "UK Gallons", to: "UK Pints", factor: 8, def: 2, dec: 1, kw: ["uk gallon to pints", "imperial"] },

  // Geometric, Survey & Industrial Lengths/Areas/Volumes
  { slug: "nautical-mile-to-feet-converter", title: "Nautical Miles (NM) to Feet (ft) Aviation Converter", from: "Nautical Miles (NM)", to: "Feet (ft)", factor: 6076.1155, def: 1, dec: 1, kw: ["nm to feet", "aviation glide"] },
  { slug: "inch-to-mil-thou-converter", title: "Inches (in) to Mils (0.001 in / thou) Converter", from: "Inches (in)", to: "Mils (thou)", factor: 1000, def: 0.062, dec: 1, kw: ["inch to mil", "pcb thickness"] },
  { slug: "fathom-to-yards-converter", title: "Fathoms to Yards (yd) Nautical Converter", from: "Fathoms", to: "Yards (yd)", factor: 2, def: 15, dec: 1, kw: ["fathom to yards", "anchor chain"] },
  { slug: "sq-mile-to-acres-converter", title: "Square Miles (mi²) to Acres Converter", from: "Square Miles (mi²)", to: "Acres", factor: 640, def: 2.5, dec: 1, kw: ["sq mile to acres", "land area"] },
  { slug: "acre-to-sq-yards-converter", title: "Acres to Square Yards (yd²) Converter", from: "Acres", to: "Square Yards (yd²)", factor: 4840, def: 1, dec: 0, kw: ["acre to sq yd", "plot size"] },
  { slug: "sq-yard-to-sq-feet-converter", title: "Square Yards (yd²) to Square Feet (ft²) Converter", from: "Square Yards (yd²)", to: "Square Feet (ft²)", factor: 9, def: 100, dec: 0, kw: ["sq yd to sq ft", "carpet flooring"] },
  { slug: "sq-cm-to-sq-mm-converter", title: "Square Centimeters (cm²) to Square Millimeters (mm²)", from: "cm²", to: "mm²", factor: 100, def: 15, dec: 0, kw: ["cm2 to mm2", "cross section"] },
  { slug: "cubic-feet-to-cubic-inches-converter", title: "Cubic Feet (ft³) to Cubic Inches (in³) Converter", from: "Cubic Feet (ft³)", to: "Cubic Inches (in³)", factor: 1728, def: 2, dec: 0, kw: ["cu ft to cu in", "engine displacement"] },
  { slug: "cubic-feet-to-us-gallons-converter", title: "Cubic Feet (ft³) to US Gallons Converter", from: "Cubic Feet (ft³)", to: "US Gallons", factor: 7.4805195, def: 10, dec: 2, kw: ["cubic feet to gallons", "tank"] },
  { slug: "us-gallons-to-cubic-inches-converter", title: "US Gallons to Cubic Inches (in³) Converter", from: "US Gallons", to: "Cubic Inches (in³)", factor: 231, def: 5, dec: 0, kw: ["gallons to cubic inches", "volume"] },
  { slug: "ft-sec-to-m-sec-speed-converter", title: "Feet/Second (ft/s) to Meters/Second (m/s) Converter", from: "ft/s", to: "m/s", factor: 0.3048, def: 100, dec: 3, kw: ["ft/s to m/s", "ballistics"] },
  { slug: "candela-to-millicandela-converter", title: "Candela (cd) to Millicandela (mcd) LED Brightness", from: "Candela (cd)", to: "Millicandela (mcd)", factor: 1000, def: 2.5, dec: 0, kw: ["cd to mcd", "led brightness"] },
  { slug: "millicandela-to-candela-converter", title: "Millicandela (mcd) to Candela (cd) Converter", from: "Millicandela (mcd)", to: "Candela (cd)", factor: 0.001, def: 5000, dec: 3, kw: ["mcd to cd", "flashlight"] },
  { slug: "kilolux-to-lux-converter", title: "Kilolux (klx) to Lux (lx) Daylight Converter", from: "Kilolux (klx)", to: "Lux (lx)", factor: 1000, def: 50, dec: 0, kw: ["klx to lux", "sunlight"] },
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
