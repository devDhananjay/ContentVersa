import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

interface UnitSpec3 {
  slug: string;
  from: string;
  to: string;
  factor: number;
  cat: string;
}

const UNITS_3: UnitSpec3[] = [
  // Baking & Cooking Ingredient Weight-Volume (exact USDA/King Arthur densities) (20)
  { slug: "all-purpose-flour-cups-to-grams", from: "All-Purpose Flour (US Cups)", to: "Grams (g)", factor: 120, cat: "Cooking" },
  { slug: "bread-flour-cups-to-grams", from: "Bread Flour (US Cups)", to: "Grams (g)", factor: 127, cat: "Cooking" },
  { slug: "whole-wheat-flour-cups-to-grams", from: "Whole Wheat Flour (US Cups)", to: "Grams (g)", factor: 113, cat: "Cooking" },
  { slug: "granulated-sugar-cups-to-grams", from: "Granulated Sugar (US Cups)", to: "Grams (g)", factor: 200, cat: "Cooking" },
  { slug: "brown-sugar-packed-cups-to-grams", from: "Packed Brown Sugar (US Cups)", to: "Grams (g)", factor: 213, cat: "Cooking" },
  { slug: "powdered-sugar-cups-to-grams", from: "Powdered Sugar (US Cups)", to: "Grams (g)", factor: 113, cat: "Cooking" },
  { slug: "butter-tablespoons-to-grams", from: "Butter (Tablespoons)", to: "Grams (g)", factor: 14.175, cat: "Cooking" },
  { slug: "butter-sticks-us-to-grams", from: "US Butter Sticks", to: "Grams (g)", factor: 113.4, cat: "Cooking" },
  { slug: "honey-cups-to-grams", from: "Honey / Maple Syrup (Cups)", to: "Grams (g)", factor: 340, cat: "Cooking" },
  { slug: "rolled-oats-cups-to-grams", from: "Rolled Oats (US Cups)", to: "Grams (g)", factor: 90, cat: "Cooking" },
  { slug: "uncooked-white-rice-cups-grams", from: "Uncooked White Rice (Cups)", to: "Grams (g)", factor: 185, cat: "Cooking" },
  { slug: "olive-oil-tablespoons-to-grams", from: "Olive Oil (Tablespoons)", to: "Grams (g)", factor: 13.5, cat: "Cooking" },
  { slug: "cocoa-powder-tbsp-to-grams", from: "Cocoa Powder (Tablespoons)", to: "Grams (g)", factor: 5.3, cat: "Cooking" },
  { slug: "table-salt-teaspoons-to-grams", from: "Fine Table Salt (Teaspoons)", to: "Grams (g)", factor: 6, cat: "Cooking" },
  { slug: "kosher-salt-teaspoons-to-grams", from: "Kosher Salt (Teaspoons)", to: "Grams (g)", factor: 4.8, cat: "Cooking" },
  { slug: "baking-powder-tsp-to-grams", from: "Baking Powder (Teaspoons)", to: "Grams (g)", factor: 4.6, cat: "Cooking" },
  { slug: "instant-yeast-tsp-to-grams", from: "Instant Yeast (Teaspoons)", to: "Grams (g)", factor: 3.1, cat: "Cooking" },
  { slug: "whole-milk-cups-to-grams", from: "Whole Milk (US Cups)", to: "Grams (g)", factor: 244, cat: "Cooking" },
  { slug: "heavy-cream-cups-to-grams", from: "Heavy Cream (US Cups)", to: "Grams (g)", factor: 238, cat: "Cooking" },
  { slug: "peanut-butter-tbsp-to-grams", from: "Peanut Butter (Tablespoons)", to: "Grams (g)", factor: 16, cat: "Cooking" },

  // Engineering, Thermal, Acoustics, Radiation & Chemistry Units (60)
  { slug: "w-mk-to-btu-hr-ft-f-thermal", from: "W/(m·K) Thermal Cond.", to: "BTU/(hr·ft·°F)", factor: 0.577789, cat: "Thermal" },
  { slug: "j-kgk-to-cal-gc-specific-heat", from: "J/(kg·K) Specific Heat", to: "cal/(g·°C)", factor: 0.000238846, cat: "Thermal" },
  { slug: "w-m2-to-btu-hr-ft2-heat-flux", from: "W/m² Heat Flux", to: "BTU/(hr·ft²)", factor: 0.31699833, cat: "Thermal" },
  { slug: "r-value-us-to-rsi-metric", from: "US R-Value (ft²·°F·h/BTU)", to: "Metric RSI (m²·K/W)", factor: 0.17611018, cat: "Thermal" },
  { slug: "u-value-metric-to-us", from: "Metric U-Value W/(m²·K)", to: "BTU/(hr·ft²·°F)", factor: 0.17611018, cat: "Thermal" },
  { slug: "kelvin-rankine-scale-factor", from: "Kelvin ΔK", to: "Rankine Δ°R", factor: 1.8, cat: "Thermal" },
  { slug: "n-m-to-oz-in-micro-torque", from: "Millinewton-Meters (mN·m)", to: "Ounce-Inches (oz·in)", factor: 0.14161193, cat: "Torque" },
  { slug: "kg-cm-to-nm-servo-torque", from: "kgf·cm (Servo Torque)", to: "Newton-Meters (N·m)", factor: 0.0980665, cat: "Torque" },
  { slug: "kg-cm-to-oz-in-servo-torque", from: "kgf·cm (Servo Torque)", to: "Ounce-Inches (oz·in)", factor: 13.8873866, cat: "Torque" },
  { slug: "kg-hr-to-lb-hr-mass-flow", from: "kg/Hour Mass Flow", to: "lb/Hour", factor: 2.204622622, cat: "Flow" },
  { slug: "kg-s-to-lb-min-mass-flow", from: "kg/Second Mass Flow", to: "lb/Minute", factor: 132.2773573, cat: "Flow" },
  { slug: "ton-hr-steam-to-kw", from: "Metric Ton/Hr Steam", to: "kg/Second", factor: 0.277777778, cat: "Flow" },
  { slug: "a-m-to-oersted-magnetic", from: "Amperes/Meter (A/m)", to: "Oersteds (Oe)", factor: 0.012566371, cat: "Magnetic" },
  { slug: "tesla-to-milligauss-emf", from: "Microteslas (µT)", to: "Milligauss (mG)", factor: 10, cat: "Magnetic" },
  { slug: "maxwell-to-nanoweber-flux", from: "Maxwells (Mx)", to: "Nanowebers (nWb)", factor: 10, cat: "Magnetic" },
  { slug: "candela-m2-to-stilb-lum", from: "Candela/m² (nits)", to: "Millilamberts (mL)", factor: 0.314159265, cat: "Light" },
  { slug: "lumens-m2-to-phot-illum", from: "Lux (lm/m²)", to: "Milliphots (mph)", factor: 0.1, cat: "Light" },
  { slug: "w-m2-to-mw-cm2-irradiance", from: "W/m² Solar Irradiance", to: "mW/cm²", factor: 0.1, cat: "Light" },
  { slug: "dyn-cm-to-mn-m-surface-tension", from: "dyn/cm Surface Tension", to: "mN/m", factor: 1, cat: "Physics" },
  { slug: "darcy-to-md-permeability", from: "Darcys (D)", to: "Millidarcys (mD)", factor: 1000, cat: "Physics" },
  { slug: "mj-kg-to-btu-lb-fuel", from: "MJ/kg Heating Value", to: "BTU/lb", factor: 429.922614, cat: "Energy" },
  { slug: "kcal-kg-to-btu-lb-fuel", from: "kcal/kg Heating Value", to: "BTU/lb", factor: 1.8, cat: "Energy" },
  { slug: "ergs-to-microjoules", from: "Ergs", to: "Microjoules (µJ)", factor: 0.1, cat: "Energy" },
  { slug: "hartree-to-ev-quantum", from: "Hartrees (Eh)", to: "Electronvolts (eV)", factor: 27.2113862, cat: "Energy" },
  { slug: "rydberg-to-ev-quantum", from: "Rydbergs (Ry)", to: "Electronvolts (eV)", factor: 13.6056931, cat: "Energy" },
  { slug: "wavenumbers-cm1-to-ghz", from: "Wavenumbers (cm⁻¹)", to: "Gigahertz (GHz)", factor: 29.9792458, cat: "Frequency" },
  { slug: "angstrom-to-picometers", from: "Angstroms (Å)", to: "Picometers (pm)", factor: 100, cat: "Length" },
  { slug: "fermi-fm-to-picometers", from: "Femtometers / Fermi (fm)", to: "Picometers (pm)", factor: 0.001, cat: "Length" },
  { slug: "bohr-radius-to-angstroms", from: "Bohr Radii (a₀)", to: "Angstroms (Å)", factor: 0.529177211, cat: "Length" },
  { slug: "barns-to-fm2-nuclear", from: "Barns (b)", to: "Femtometers² (fm²)", factor: 100, cat: "Area" },
  { slug: "poise-to-pa-s-viscosity", from: "Poise (P)", to: "Pascal-Seconds (Pa·s)", factor: 0.1, cat: "Viscosity" },
  { slug: "reyn-to-pa-s-viscosity", from: "Reyns (lbf·s/in²)", to: "Pascal-Seconds (Pa·s)", factor: 6894.75729, cat: "Viscosity" },
  { slug: "roentgen-to-mgy-air", from: "Roentgens (R)", to: "Milligrays (mGy in air)", factor: 8.76, cat: "Radiation" },
  { slug: "bq-to-dpm-radioactivity", from: "Becquerels (Bq)", to: "Disintegrations/Min (dpm)", factor: 60, cat: "Radiation" },
  { slug: "uci-ml-to-kbq-ml-activity", from: "µCi/mL", to: "kBq/mL", factor: 37, cat: "Radiation" },
  { slug: "debye-to-coulomb-m-dipole", from: "Debye (D ×10³⁰)", to: "C·m (×10⁻³⁰)", factor: 3.33564095, cat: "Chemistry" },
  { slug: "atmosphere-l-to-joules", from: "Liter-Atmospheres (L·atm)", to: "Joules (J)", factor: 101.325, cat: "Energy" },
  { slug: "torr-l-sec-to-mbar-l-s", from: "Torr·L/s (Vacuum Leak)", to: "mbar·L/s", factor: 1.33322368, cat: "Flow" },
  { slug: "sccm-to-slpm-gas-flow", from: "SCCM (cm³/min)", to: "SLPM (L/min)", factor: 0.001, cat: "Flow" },
  { slug: "mmh2o-to-pascals-draft", from: "mmH₂O (Water Column)", to: "Pascals (Pa)", factor: 9.80665, cat: "Pressure" },
  { slug: "inh2o-to-pascals-hvac", from: "Inches H₂O (inWC)", to: "Pascals (Pa)", factor: 249.08891, cat: "Pressure" },
  { slug: "inh2o-to-mbar-hvac", from: "Inches H₂O (inWC)", to: "Millibars (mbar)", factor: 2.4908891, cat: "Pressure" },
  { slug: "ksi-to-mpa-tensile", from: "KSI (1000 psi)", to: "Megapascals (MPa)", factor: 6.89475729, cat: "Pressure" },
  { slug: "gpa-to-ksi-elastic-modulus", from: "Gigapascals (GPa)", to: "KSI (1000 psi)", factor: 145.037738, cat: "Pressure" },
  { slug: "n-mm2-to-mpa-stress", from: "N/mm² Stress", to: "Megapascals (MPa)", factor: 1, cat: "Pressure" },
  { slug: "ton-force-us-to-kn", from: "US Tons-Force (tonf)", to: "Kilonewtons (kN)", factor: 8.89644323, cat: "Force" },
  { slug: "poundal-to-newtons", from: "Poundals (pdl)", to: "Newtons (N)", factor: 0.138254954, cat: "Force" },
  { slug: "dynes-to-millinewtons", from: "Dynes (dyn)", to: "Millinewtons (mN)", factor: 0.01, cat: "Force" },
  { slug: "g-force-to-m-s2", from: "Standard Gravity (g₀)", to: "m/s² Acceleration", factor: 9.80665, cat: "Physics" },
  { slug: "gal-to-m-s2-geophysics", from: "Gals (cm/s²)", to: "m/s²", factor: 0.01, cat: "Physics" },
  { slug: "rad-s2-to-rpm-s", from: "rad/s² Angular Accel", to: "RPM/Second", factor: 9.54929659, cat: "Physics" },
  { slug: "kg-m2-to-lb-ft2-inertia", from: "kg·m² Moment of Inertia", to: "lb·ft²", factor: 23.7303604, cat: "Physics" },
  { slug: "gsm-to-oz-yd2-fabric", from: "GSM (g/m² Fabric)", to: "oz/yd²", factor: 0.029493525, cat: "Textiles" },
  { slug: "gsm-to-lb-ream-paper", from: "GSM (g/m² Bond Paper)", to: "US Bond Basis (lb)", factor: 0.265957, cat: "Print" },
  { slug: "pt-font-to-mm-print", from: "Typography Points (pt)", to: "Millimeters (mm)", factor: 0.352777778, cat: "Typography" },
  { slug: "twips-to-points-document", from: "Twips (1/20 pt)", to: "Points (pt)", factor: 0.05, cat: "Typography" },
  { slug: "pixels-96dpi-to-mm", from: "CSS Pixels (96 DPI)", to: "Millimeters (mm)", factor: 0.264583333, cat: "Typography" },
  { slug: "tex-to-denier-yarn", from: "Tex (g/1000m Yarn)", to: "Denier (g/9000m)", factor: 9, cat: "Textiles" },
  { slug: "dtex-to-denier-yarn", from: "Decitex (dtex)", to: "Denier (den)", factor: 0.9, cat: "Textiles" },
  { slug: "brix-approx-to-sg-wort", from: "Specific Gravity Points (e.g. 40 for 1.040)", to: "Approx °Plato / °Brix", factor: 0.25, cat: "Brewing" },
];

export const global1000LifestyleUnits3: CalcToolDef[] = UNITS_3.map((u) =>
  calcDef({
    slug: u.slug,
    hub: "lifestyle",
    title: `${u.from} to ${u.to} Converter`,
    description: `Convert ${u.from} to ${u.to} and reverse using standard ${u.cat.toLowerCase()} conversion factors.`,
    keywords: [u.slug.replaceAll("-", " "), `${u.cat.toLowerCase()} converter`],
    fields: [
      numField("val", "Input Value", 1, { step: 0.1 }),
      selField("dir", "Direction", "fwd", [
        { label: `${u.from} → ${u.to}`, value: "fwd" },
        { label: `${u.to} → ${u.from}`, value: "rev" },
      ]),
    ],
    compute: (v) => {
      const val = n(v.val, 1);
      const fwd = s(v.dir, "fwd") === "fwd";
      const out = fwd ? val * u.factor : val / u.factor;
      return {
        primary: {
          label: fwd ? u.to : u.from,
          value: fmtNum(out, Math.abs(out) < 0.01 && out !== 0 ? 6 : 4),
          hint: `1 ${u.from} = ${fmtNum(u.factor, 6)} ${u.to}`,
        },
      };
    },
  })
);
