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
  // Torque & Mechanics
  { slug: "newton-meter-to-lb-ft-converter", title: "Newton-Meter (N·m) to Pound-Foot (lbf·ft) Torque Converter", from: "N·m", to: "lbf·ft", factor: 0.73756215, def: 100, dec: 3, kw: ["nm to lb ft", "torque converter"] },
  { slug: "lb-ft-to-newton-meter-converter", title: "Pound-Foot (lbf·ft) to Newton-Meter (N·m) Torque Converter", from: "lbf·ft", to: "N·m", factor: 1.35581795, def: 75, dec: 3, kw: ["lb ft to nm", "lug nut torque"] },
  { slug: "newton-meter-to-lb-in-converter", title: "Newton-Meter (N·m) to Pound-Inch (lbf·in) Converter", from: "N·m", to: "lbf·in", factor: 8.8507458, def: 20, dec: 2, kw: ["nm to lb in", "small torque"] },
  { slug: "lb-in-to-newton-meter-converter", title: "Pound-Inch (lbf·in) to Newton-Meter (N·m) Converter", from: "lbf·in", to: "N·m", factor: 0.11298483, def: 150, dec: 3, kw: ["lb in to nm", "torque wrench"] },
  { slug: "kgf-m-to-newton-meter-converter", title: "kgf·m to Newton-Meter (N·m) Torque Converter", from: "kgf·m", to: "N·m", factor: 9.80665, def: 10, dec: 3, kw: ["kgf m to nm", "metric torque"] },
  { slug: "ksi-to-mpa-stress-converter", title: "ksi (kip/in²) to Megapascals (MPa) Stress Converter", from: "ksi", to: "MPa", factor: 6.8947573, def: 36, dec: 2, kw: ["ksi to mpa", "steel yield strength"] },
  { slug: "mpa-to-ksi-stress-converter", title: "Megapascals (MPa) to ksi Stress Converter", from: "MPa", to: "ksi", factor: 0.1450377, def: 250, dec: 3, kw: ["mpa to ksi", "tensile strength"] },
  { slug: "mpa-to-psi-stress-converter", title: "Megapascals (MPa) to PSI Converter", from: "MPa", to: "PSI", factor: 145.037738, def: 30, dec: 1, kw: ["mpa to psi", "concrete compressive strength"] },
  { slug: "psi-to-mpa-stress-converter", title: "PSI to Megapascals (MPa) Converter", from: "PSI", to: "MPa", factor: 0.00689476, def: 4000, dec: 3, kw: ["psi to mpa", "concrete grade"] },
  { slug: "psf-to-pascal-load-converter", title: "PSF (lb/ft²) to Pascals (Pa) Floor Load Converter", from: "PSF (lb/ft²)", to: "Pascals (Pa)", factor: 47.880259, def: 40, dec: 2, kw: ["psf to pa", "structural floor load"] },
  { slug: "mps2-to-g-force-converter", title: "m/s² Acceleration to G-Force (g) Converter", from: "m/s²", to: "g (Standard Gravity)", factor: 0.1019716, def: 9.81, dec: 4, kw: ["m/s2 to g", "g force acceleration"] },
  { slug: "g-force-to-mps2-converter", title: "G-Force (g) to m/s² Acceleration Converter", from: "g (Standard Gravity)", to: "m/s²", factor: 9.80665, def: 3, dec: 3, kw: ["g to m/s2", "centrifuge acceleration"] },

  // Density & Surface Tension
  { slug: "kg-m3-to-lb-ft3-density-converter", title: "kg/m³ to lb/ft³ Material Density Converter", from: "kg/m³", to: "lb/ft³", factor: 0.06242796, def: 1000, dec: 3, kw: ["kg/m3 to lb/ft3", "density converter"] },
  { slug: "lb-ft3-to-kg-m3-density-converter", title: "lb/ft³ to kg/m³ Material Density Converter", from: "lb/ft³", to: "kg/m³", factor: 16.018463, def: 62.4, dec: 2, kw: ["lb/ft3 to kg/m3", "bulk density"] },
  { slug: "g-cm3-to-lb-in3-density-converter", title: "g/cm³ to lb/in³ Metal Density Converter", from: "g/cm³", to: "lb/in³", factor: 0.03612729, def: 7.85, dec: 4, kw: ["g/cm3 to lb/in3", "steel density"] },
  { slug: "n-m-to-dyne-cm-surface-tension-converter", title: "N/m to dyne/cm Surface Tension Converter", from: "N/m", to: "dyne/cm (mN/m)", factor: 1000, def: 0.0728, dec: 2, kw: ["n/m to dyne/cm", "surface tension water"] },

  // Thermal Conductivity & Heat Transfer
  { slug: "w-mk-to-btu-hr-ft-f-converter", title: "W/(m·K) to BTU/(hr·ft·°F) Thermal Conductivity Converter", from: "W/(m·K)", to: "BTU/(hr·ft·°F)", factor: 0.577789, def: 50, dec: 4, kw: ["w/mk to btu", "thermal conductivity"] },
  { slug: "btu-hr-ft-f-to-w-mk-converter", title: "BTU/(hr·ft·°F) to W/(m·K) Thermal Conductivity Converter", from: "BTU/(hr·ft·°F)", to: "W/(m·K)", factor: 1.730735, def: 25, dec: 3, kw: ["btu to w/mk", "heat transfer"] },
  { slug: "w-m2k-to-btu-hr-ft2-f-u-value-converter", title: "W/(m²·K) U-Value to BTU/(hr·ft²·°F) Converter", from: "W/(m²·K)", to: "BTU/(hr·ft²·°F)", factor: 0.1761102, def: 1.8, dec: 4, kw: ["u value converter", "window thermal transmittance"] },

  // Electrical Charge, Capacitance & Inductance
  { slug: "amp-hour-to-coulomb-converter", title: "Ampere-Hour (Ah) to Coulombs (C) Charge Converter", from: "Ah", to: "Coulombs (C)", factor: 3600, def: 100, dec: 0, kw: ["ah to coulombs", "battery charge"] },
  { slug: "coulomb-to-mah-converter", title: "Coulombs (C) to Milliamp-Hours (mAh) Converter", from: "Coulombs (C)", to: "mAh", factor: 0.2777778, def: 10800, dec: 2, kw: ["coulombs to mah", "capacitor charge"] },
  { slug: "farad-to-microfarad-converter", title: "Farad (F) to Microfarad (μF) Converter", from: "Farad (F)", to: "Microfarad (μF)", factor: 1e6, def: 0.0022, dec: 2, kw: ["farad to uf", "capacitor unit"] },
  { slug: "microfarad-to-picofarad-converter", title: "Microfarad (μF) to Picofarad (pF) Converter", from: "Microfarad (μF)", to: "Picofarad (pF)", factor: 1e6, def: 0.01, dec: 0, kw: ["uf to pf", "ceramic capacitor"] },
  { slug: "henry-to-millihenry-converter", title: "Henry (H) to Millihenry (mH) Inductance Converter", from: "Henry (H)", to: "Millihenry (mH)", factor: 1000, def: 0.25, dec: 2, kw: ["henry to mh", "inductor value"] },
  { slug: "kv-mm-to-v-mil-dielectric-converter", title: "kV/mm to V/mil Dielectric Strength Converter", from: "kV/mm", to: "V/mil", factor: 25.4, def: 20, dec: 2, kw: ["kv/mm to v/mil", "insulation breakdown"] },

  // Culinary & Kitchen Precision
  { slug: "us-cup-to-milliliter-converter", title: "US Cup to Milliliters (mL) Cooking Converter", from: "US Cups", to: "Milliliters (mL)", factor: 236.5882365, def: 2, dec: 1, kw: ["us cup to ml", "baking measurement"] },
  { slug: "milliliter-to-us-cup-converter", title: "Milliliters (mL) to US Cups Converter", from: "Milliliters (mL)", to: "US Cups", factor: 0.00422675, def: 500, dec: 3, kw: ["ml to us cups", "recipe converter"] },
  { slug: "metric-cup-to-milliliter-converter", title: "Metric Cup (250 mL) to mL Converter", from: "Metric Cups", to: "Milliliters (mL)", factor: 250, def: 1.5, dec: 1, kw: ["metric cup to ml", "australian recipe"] },
  { slug: "us-fl-oz-to-ml-converter", title: "US Fluid Ounce (fl oz) to mL Converter", from: "US fl oz", to: "Milliliters (mL)", factor: 29.5735296, def: 8, dec: 2, kw: ["fl oz to ml", "drink volume"] },
  { slug: "ml-to-us-fl-oz-converter", title: "Milliliters (mL) to US Fluid Ounces (fl oz) Converter", from: "Milliliters (mL)", to: "US fl oz", factor: 0.03381402, def: 355, dec: 2, kw: ["ml to fl oz", "can size"] },
  { slug: "uk-fl-oz-to-ml-converter", title: "UK Imperial Fluid Ounce to mL Converter", from: "UK fl oz", to: "Milliliters (mL)", factor: 28.4130625, def: 10, dec: 2, kw: ["uk fl oz to ml", "british recipe"] },
  { slug: "us-tbsp-to-ml-converter", title: "US Tablespoon (tbsp) to mL Converter", from: "US tbsp", to: "Milliliters (mL)", factor: 14.7867648, def: 3, dec: 2, kw: ["tbsp to ml", "spoon measurement"] },
  { slug: "us-tsp-to-ml-converter", title: "US Teaspoon (tsp) to mL Converter", from: "US tsp", to: "Milliliters (mL)", factor: 4.9289216, def: 2, dec: 2, kw: ["tsp to ml", "teaspoon ml"] },
  { slug: "butter-stick-to-grams-converter", title: "US Butter Stick to Grams (g) Converter", from: "Sticks of Butter (US)", to: "Grams (g)", factor: 113.398, def: 1.5, dec: 1, kw: ["butter stick to grams", "baking butter"] },
  { slug: "grams-to-butter-sticks-converter", title: "Grams (g) to US Butter Sticks Converter", from: "Grams (g)", to: "Sticks of Butter (US)", factor: 0.00881849, def: 227, dec: 2, kw: ["grams to butter sticks", "uk to us baking"] },
  { slug: "us-gallon-to-uk-imperial-gallon-converter", title: "US Gallon to UK Imperial Gallon Converter", from: "US Gallons", to: "UK Imperial Gallons", factor: 0.8326742, def: 10, dec: 3, kw: ["us gallon to uk gallon", "mpg fuel"] },
  { slug: "uk-imperial-gallon-to-us-gallon-converter", title: "UK Imperial Gallon to US Gallon Converter", from: "UK Imperial Gallons", to: "US Gallons", factor: 1.2009499, def: 10, dec: 3, kw: ["uk gallon to us gallon", "imperial gallon"] },
  { slug: "us-bushel-to-liters-converter", title: "US Bushel (bu) to Liters (L) Grain Volume Converter", from: "US Bushels", to: "Liters (L)", factor: 35.23907, def: 5, dec: 2, kw: ["bushel to liters", "grain farming"] },

  // Medical & Clinical Lab Units
  { slug: "blood-glucose-mmol-to-mgdl-converter", title: "Blood Glucose mmol/L to mg/dL Converter", from: "mmol/L", to: "mg/dL", factor: 18.0182, def: 5.5, dec: 1, kw: ["blood sugar mmol to mg/dl", "diabetes glucose"] },
  { slug: "blood-glucose-mgdl-to-mmol-converter", title: "Blood Glucose mg/dL to mmol/L Converter", from: "mg/dL", to: "mmol/L", factor: 0.0555, def: 110, dec: 2, kw: ["mg/dl to mmol/l", "fasting glucose"] },
  { slug: "cholesterol-mmol-to-mgdl-converter", title: "Cholesterol (LDL/HDL/Total) mmol/L to mg/dL Converter", from: "mmol/L", to: "mg/dL", factor: 38.665, def: 5.2, dec: 1, kw: ["cholesterol mmol to mg/dl", "lipid panel"] },
  { slug: "cholesterol-mgdl-to-mmol-converter", title: "Cholesterol mg/dL to mmol/L Converter", from: "mg/dL", to: "mmol/L", factor: 0.02586, def: 200, dec: 2, kw: ["cholesterol mg/dl to mmol", "ldl hdl"] },
  { slug: "triglycerides-mmol-to-mgdl-converter", title: "Triglycerides mmol/L to mg/dL Converter", from: "mmol/L", to: "mg/dL", factor: 88.57, def: 1.7, dec: 1, kw: ["triglycerides mmol to mg/dl", "blood test"] },
  { slug: "triglycerides-mgdl-to-mmol-converter", title: "Triglycerides mg/dL to mmol/L Converter", from: "mg/dL", to: "mmol/L", factor: 0.01129, def: 150, dec: 2, kw: ["triglycerides mg/dl to mmol", "lipid test"] },
  { slug: "creatinine-umol-to-mgdl-converter", title: "Serum Creatinine μmol/L to mg/dL Converter", from: "μmol/L", to: "mg/dL", factor: 0.011312, def: 88, dec: 2, kw: ["creatinine umol to mg/dl", "kidney function"] },
  { slug: "creatinine-mgdl-to-umol-converter", title: "Serum Creatinine mg/dL to μmol/L Converter", from: "mg/dL", to: "μmol/L", factor: 88.402, def: 1.0, dec: 1, kw: ["creatinine mg/dl to umol", "egfr lab"] },
  { slug: "hba1c-percent-to-eag-mgdl-converter", title: "HbA1c (%) to Estimated Average Glucose (mg/dL)", from: "HbA1c (%)", to: "eAG (mg/dL)", factor: 28.7, offset: -46.7, def: 6.5, dec: 0, kw: ["hba1c to average glucose", "a1c eag chart"] },
  { slug: "hba1c-percent-to-ifcc-mmol-converter", title: "HbA1c DCCT (%) to IFCC (mmol/mol) Converter", from: "HbA1c (%)", to: "IFCC (mmol/mol)", factor: 10.929, offset: -23.5, def: 7.0, dec: 1, kw: ["hba1c percent to mmol mol", "ifcc a1c"] },
  { slug: "uric-acid-umol-to-mgdl-converter", title: "Uric Acid μmol/L to mg/dL Converter", from: "μmol/L", to: "mg/dL", factor: 0.01681, def: 360, dec: 2, kw: ["uric acid umol to mg/dl", "gout lab"] },
  { slug: "bilirubin-umol-to-mgdl-converter", title: "Bilirubin μmol/L to mg/dL Converter", from: "μmol/L", to: "mg/dL", factor: 0.05848, def: 17, dec: 2, kw: ["bilirubin umol to mg/dl", "liver function"] },

  // Typography, Print & Display
  { slug: "dtp-point-to-mm-converter", title: "Typography Point (pt) to Millimeters (mm) Converter", from: "Points (pt)", to: "Millimeters (mm)", factor: 0.3527778, def: 12, dec: 3, kw: ["pt to mm", "font size print"] },
  { slug: "pica-to-mm-converter", title: "Typography Pica (pc) to Millimeters (mm) Converter", from: "Picas (pc)", to: "Millimeters (mm)", factor: 4.2333333, def: 6, dec: 2, kw: ["pica to mm", "print layout"] },
  { slug: "point-to-pixel-96dpi-converter", title: "CSS Point (pt) to Pixel (px at 96 DPI) Converter", from: "Points (pt)", to: "Pixels (px)", factor: 1.3333333, def: 12, dec: 2, kw: ["pt to px", "css font size"] },
  { slug: "pixel-to-point-96dpi-converter", title: "CSS Pixel (px) to Point (pt at 96 DPI) Converter", from: "Pixels (px)", to: "Points (pt)", factor: 0.75, def: 16, dec: 2, kw: ["px to pt", "web typography"] },
  { slug: "pixels-300dpi-to-inches-converter", title: "Print Pixels (at 300 DPI) to Inches Converter", from: "Pixels (300 DPI)", to: "Inches (in)", factor: 0.00333333, def: 3000, dec: 2, kw: ["pixels to inches 300 dpi", "photo print size"] },
  { slug: "inches-to-pixels-300dpi-converter", title: "Inches to Print Pixels (at 300 DPI) Converter", from: "Inches (in)", to: "Pixels (300 DPI)", factor: 300, def: 8, dec: 0, kw: ["inches to pixels 300 dpi", "poster print resolution"] },

  // Flow & Industrial Mass/Gas Flow
  { slug: "kg-sec-to-lb-hr-mass-flow-converter", title: "kg/s to lb/hr Mass Flow Rate Converter", from: "kg/s", to: "lb/hr", factor: 7936.6414, def: 1, dec: 1, kw: ["kg/s to lb/hr", "steam mass flow"] },
  { slug: "scfm-to-nm3-hr-airflow-converter", title: "SCFM to Nm³/hr Compressed Air Flow Converter", from: "SCFM", to: "Nm³/hr", factor: 1.608, def: 100, dec: 2, kw: ["scfm to nm3 hr", "compressed air"] },
  { slug: "nm3-hr-to-scfm-airflow-converter", title: "Nm³/hr to SCFM Compressed Air Flow Converter", from: "Nm³/hr", to: "SCFM", factor: 0.6219, def: 100, dec: 2, kw: ["nm3 hr to scfm", "air compressor"] },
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
