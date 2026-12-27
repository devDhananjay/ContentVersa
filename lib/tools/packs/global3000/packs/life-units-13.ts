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
  // Culinary, Beverage & Alcohol
  { slug: "uk-imperial-pint-to-ml-converter", title: "UK Imperial Pint (568 mL) to Milliliters (mL) Converter", from: "Imperial Pints", to: "Milliliters (mL)", factor: 568.26125, def: 2, dec: 1, kw: ["imperial pint to ml", "uk pint"] },
  { slug: "us-liquid-pint-to-ml-converter", title: "US Liquid Pint (473 mL) to Milliliters (mL) Converter", from: "US Pints", to: "Milliliters (mL)", factor: 473.176473, def: 2, dec: 1, kw: ["us pint to ml", "beer pint"] },
  { slug: "uk-imperial-quart-to-liters-converter", title: "UK Imperial Quart to Liters (L) Converter", from: "Imperial Quarts", to: "Liters (L)", factor: 1.1365225, def: 4, dec: 3, kw: ["imperial quart to liter", "uk volume"] },
  { slug: "us-liquid-quart-to-liters-converter", title: "US Liquid Quart to Liters (L) Converter", from: "US Quarts", to: "Liters (L)", factor: 0.94635295, def: 4, dec: 3, kw: ["us quart to liter", "cooking quart"] },
  { slug: "au-tablespoon-20ml-to-us-tbsp-converter", title: "Australian Tablespoon (20 mL) to US Tablespoon Converter", from: "AU tbsp (20 mL)", to: "US tbsp (14.79 mL)", factor: 1.3525609, def: 2, dec: 2, kw: ["au tbsp to us tbsp", "australian baking"] },
  { slug: "us-proof-to-abv-alcohol-converter", title: "US Alcohol Proof to ABV (%) Converter", from: "US Proof", to: "ABV (%)", factor: 0.5, def: 80, dec: 1, kw: ["proof to abv", "whiskey alcohol percent"] },
  { slug: "abv-to-us-proof-alcohol-converter", title: "Alcohol ABV (%) to US Proof Converter", from: "ABV (%)", to: "US Proof", factor: 2, def: 40, dec: 1, kw: ["abv to proof", "spirits strength"] },
  { slug: "uk-proof-to-abv-alcohol-converter", title: "Historic UK Alcohol Proof to ABV (%) Converter", from: "UK Proof", to: "ABV (%)", factor: 0.571, def: 100, dec: 2, kw: ["uk proof to abv", "navy strength"] },

  // Gemology & Precious Metals
  { slug: "gem-carat-to-grams-converter", title: "Gemstone Carats (ct) to Grams (g) Converter", from: "Carats (ct)", to: "Grams (g)", factor: 0.2, def: 2.5, dec: 3, kw: ["carat to grams", "diamond weight"] },
  { slug: "grams-to-gem-carat-converter", title: "Grams (g) to Gemstone Carats (ct) Converter", from: "Grams (g)", to: "Carats (ct)", factor: 5, def: 1.2, dec: 2, kw: ["grams to carats", "gemstone"] },
  { slug: "diamond-point-to-mg-converter", title: "Diamond Points (0.01 ct) to Milligrams (mg) Converter", from: "Diamond Points (pt)", to: "Milligrams (mg)", factor: 2, def: 25, dec: 1, kw: ["diamond points to mg", "jewelry"] },

  // Hydrology, Water & Flow
  { slug: "cfs-to-liters-per-sec-converter", title: "CFS (ft³/s) to Liters/Second (L/s) River Flow Converter", from: "CFS (ft³/s)", to: "Liters/Sec (L/s)", factor: 28.3168466, def: 10, dec: 2, kw: ["cfs to l/s", "river discharge"] },
  { slug: "cfs-to-acre-feet-per-day-converter", title: "CFS (ft³/s) to Acre-Feet/Day Water Rights Converter", from: "CFS (ft³/s)", to: "Acre-Feet/Day", factor: 1.983471, def: 50, dec: 3, kw: ["cfs to acre feet day", "irrigation water"] },
  { slug: "mgd-to-m3-hr-water-converter", title: "Million Gallons/Day (MGD) to m³/hr Water Plant Converter", from: "MGD (US)", to: "m³/hr", factor: 157.72549, def: 2, dec: 2, kw: ["mgd to m3/hr", "wastewater flow"] },

  // Maritime, Wind & Speed
  { slug: "knots-to-mph-speed-converter", title: "Knots (kt) to Miles/Hour (mph) Speed Converter", from: "Knots (kt)", to: "mph", factor: 1.1507794, def: 20, dec: 2, kw: ["knots to mph", "wind boat speed"] },
  { slug: "mph-to-knots-speed-converter", title: "Miles/Hour (mph) to Knots (kt) Speed Converter", from: "mph", to: "Knots (kt)", factor: 0.8689762, def: 30, dec: 2, kw: ["mph to knots", "sailing wind"] },
  { slug: "knots-to-mps-wind-converter", title: "Knots (kt) to Meters/Second (m/s) Wind Converter", from: "Knots (kt)", to: "m/s", factor: 0.5144444, def: 25, dec: 3, kw: ["knots to m/s", "meteorology wind"] },
  { slug: "mps-to-knots-wind-converter", title: "Meters/Second (m/s) to Knots (kt) Wind Converter", from: "m/s", to: "Knots (kt)", factor: 1.9438445, def: 12, dec: 2, kw: ["m/s to knots", "wind speed"] },

  // Pressure Pairs (Distinct)
  { slug: "atm-to-bar-pressure-converter", title: "Standard Atmospheres (atm) to Bar Converter", from: "atm", to: "Bar", factor: 1.01325, def: 10, dec: 4, kw: ["atm to bar", "diving pressure"] },
  { slug: "mmhg-to-kpa-pressure-converter", title: "mmHg (Torr) to Kilopascals (kPa) Blood/Gas Converter", from: "mmHg", to: "kPa", factor: 0.1333224, def: 120, dec: 3, kw: ["mmhg to kpa", "blood pressure"] },
  { slug: "psi-to-atm-pressure-converter", title: "PSI to Standard Atmospheres (atm) Converter", from: "PSI", to: "atm", factor: 0.068046, def: 147, dec: 4, kw: ["psi to atm", "compressed gas"] },
  { slug: "atm-to-psi-pressure-converter", title: "Standard Atmospheres (atm) to PSI Converter", from: "atm", to: "PSI", factor: 14.6959488, def: 3, dec: 2, kw: ["atm to psi", "pressure vessel"] },

  // Natural Gas & Radiation
  { slug: "ccf-natural-gas-to-therms-converter", title: "Natural Gas CCF (100 ft³) to Therms Converter", from: "CCF (100 ft³)", to: "Therms (approx 1.037)", factor: 1.037, def: 45, dec: 2, kw: ["ccf to therms", "gas utility bill"] },
  { slug: "mcf-natural-gas-to-mmbtu-converter", title: "Natural Gas MCF (1,000 ft³) to MMBTU Converter", from: "MCF (1,000 ft³)", to: "MMBTU", factor: 1.037, def: 100, dec: 2, kw: ["mcf to mmbtu", "natural gas trading"] },
  { slug: "microcurie-to-megabecquerel-converter", title: "Microcurie (μCi) to Megabecquerel (MBq) Converter", from: "μCi", to: "MBq", factor: 0.037, def: 100, dec: 4, kw: ["uci to mbq", "nuclear medicine"] },
  { slug: "millicurie-to-megabecquerel-converter", title: "Millicurie (mCi) to Megabecquerel (MBq) Converter", from: "mCi", to: "MBq", factor: 37, def: 10, dec: 1, kw: ["mci to mbq", "pet scan isotope"] },

  // Astronomy & Subatomic Distances
  { slug: "parsec-to-au-astronomy-converter", title: "Parsec (pc) to Astronomical Units (AU) Converter", from: "Parsec (pc)", to: "AU", factor: 206264.806, def: 1, dec: 1, kw: ["parsec to au", "parallax distance"] },
  { slug: "light-year-to-au-astronomy-converter", title: "Light-Year (ly) to Astronomical Units (AU) Converter", from: "Light-Year (ly)", to: "AU", factor: 63241.077, def: 4.24, dec: 1, kw: ["light year to au", "proxima centauri"] },
  { slug: "solar-radius-to-km-converter", title: "Solar Radii (R☉) to Kilometers (km) Converter", from: "Solar Radii (R☉)", to: "Kilometers (km)", factor: 695700, def: 1, dec: 0, kw: ["solar radius to km", "star size"] },
  { slug: "lunar-distance-to-km-converter", title: "Lunar Distance (LD) to Kilometers (km) Asteroid Converter", from: "Lunar Distances (LD)", to: "Kilometers (km)", factor: 384400, def: 2.5, dec: 0, kw: ["lunar distance to km", "neo asteroid"] },

  // Micro-Length & Storage Prefixes
  { slug: "picometer-to-nanometer-converter", title: "Picometers (pm) to Nanometers (nm) Converter", from: "Picometers (pm)", to: "Nanometers (nm)", factor: 0.001, def: 154, dec: 4, kw: ["pm to nm", "atomic radius"] },
  { slug: "micrometer-to-millimeter-converter", title: "Micrometers (μm) to Millimeters (mm) Converter", from: "Micrometers (μm)", to: "Millimeters (mm)", factor: 0.001, def: 250, dec: 4, kw: ["um to mm", "machining tolerance"] },
  { slug: "millimeter-to-micrometer-converter", title: "Millimeters (mm) to Micrometers (μm) Converter", from: "Millimeters (mm)", to: "Micrometers (μm)", factor: 1000, def: 0.25, dec: 1, kw: ["mm to um", "3d print layer"] },
  { slug: "petabyte-to-terabyte-converter", title: "Petabytes (PB) to Terabytes (TB) Decimal Converter", from: "Petabytes (PB)", to: "Terabytes (TB)", factor: 1000, def: 2.5, dec: 0, kw: ["pb to tb", "data center storage"] },
  { slug: "megabytes-sec-to-mbps-converter", title: "MB/s (Megabytes/s) to Mbps (Megabits/s) Converter", from: "MB/s", to: "Mbps", factor: 8, def: 25, dec: 1, kw: ["mb/s to mbps", "file transfer speed"] },
  { slug: "rpm-to-degrees-per-sec-converter", title: "RPM to Degrees/Second (°/s) Servo Speed Converter", from: "RPM", to: "Degrees/Sec (°/s)", factor: 6, def: 60, dec: 1, kw: ["rpm to deg/s", "robotics servo"] },
  { slug: "degrees-per-sec-to-rpm-converter", title: "Degrees/Second (°/s) to RPM Converter", from: "Degrees/Sec (°/s)", to: "RPM", factor: 1 / 6, def: 360, dec: 2, kw: ["deg/s to rpm", "gyroscope rate"] },
  { slug: "phot-to-lux-illuminance-converter", title: "Phot (ph) to Lux (lx) Illuminance Converter", from: "Phot (ph)", to: "Lux (lx)", factor: 10000, def: 0.5, dec: 1, kw: ["phot to lux", "cgs illuminance"] },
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
