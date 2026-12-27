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
  // Data Transfer & Bandwidth
  { slug: "kb-sec-to-mb-sec-converter", title: "KB/s to MB/s Data Transfer Speed Converter", from: "KB/s", to: "MB/s", factor: 0.001, def: 5000, dec: 3, kw: ["kb/s to mb/s", "download speed"] },
  { slug: "mb-sec-to-kb-sec-converter", title: "MB/s to KB/s Data Transfer Speed Converter", from: "MB/s", to: "KB/s", factor: 1000, def: 12.5, dec: 0, kw: ["mb/s to kb/s", "transfer rate"] },
  { slug: "gb-sec-to-mb-sec-converter", title: "GB/s to MB/s SSD & PCIe Speed Converter", from: "GB/s", to: "MB/s", factor: 1000, def: 3.5, dec: 0, kw: ["gb/s to mb/s", "nvme ssd"] },
  { slug: "mb-sec-to-gb-sec-converter", title: "MB/s to GB/s SSD & PCIe Speed Converter", from: "MB/s", to: "GB/s", factor: 0.001, def: 7000, dec: 3, kw: ["mb/s to gb/s", "pcie gen4"] },
  { slug: "kib-sec-to-mib-sec-converter", title: "KiB/s to MiB/s Binary Transfer Rate Converter", from: "KiB/s", to: "MiB/s", factor: 1 / 1024, def: 4096, dec: 3, kw: ["kib/s to mib/s", "binary"] },
  { slug: "mib-sec-to-kib-sec-converter", title: "MiB/s to KiB/s Binary Transfer Rate Converter", from: "MiB/s", to: "KiB/s", factor: 1024, def: 10, dec: 0, kw: ["mib/s to kib/s", "binary"] },
  { slug: "gib-sec-to-mib-sec-converter", title: "GiB/s to MiB/s Memory Bandwidth Converter", from: "GiB/s", to: "MiB/s", factor: 1024, def: 2, dec: 0, kw: ["gib/s to mib/s", "ram"] },
  { slug: "mib-sec-to-gib-sec-converter", title: "MiB/s to GiB/s Memory Bandwidth Converter", from: "MiB/s", to: "GiB/s", factor: 1 / 1024, def: 5120, dec: 3, kw: ["mib/s to gib/s", "bandwidth"] },
  { slug: "gbps-to-tb-per-day-converter", title: "Gbps Sustained Speed to TB/Day Transfer Converter", from: "Gbps", to: "TB/day", factor: 10.8, def: 1, dec: 2, kw: ["gbps to tb/day", "datacenter"] },
  { slug: "mbps-to-gb-per-day-converter", title: "Mbps Sustained Speed to GB/Day Transfer Converter", from: "Mbps", to: "GB/day", factor: 10.8, def: 50, dec: 1, kw: ["mbps to gb/day", "cloud egress"] },

  // Specialized Length & Astronomy
  { slug: "survey-foot-us-to-meters-converter", title: "US Survey Foot to Meters (m) Converter", from: "US Survey Feet", to: "Meters (m)", factor: 1200 / 3937, def: 1000, dec: 4, kw: ["us survey foot to meters", "geodesy"] },
  { slug: "link-gunters-to-cm-converter", title: "Surveyor's Link (0.66 ft) to Centimeters (cm) Converter", from: "Links", to: "cm", factor: 20.1168, def: 50, dec: 2, kw: ["link to cm", "gunters chain"] },
  { slug: "rod-to-feet-survey-converter", title: "Survey Rod / Pole to Feet (ft) Converter", from: "Rods", to: "Feet (ft)", factor: 16.5, def: 4, dec: 1, kw: ["rod to feet", "land survey"] },
  { slug: "chain-to-feet-survey-converter", title: "Gunter's Chain to Feet (ft) Converter", from: "Chains", to: "Feet (ft)", factor: 66, def: 10, dec: 0, kw: ["chain to feet", "cricket pitch 22 yards"] },
  { slug: "furlong-to-yards-converter", title: "Furlongs to Yards (yd) Racing Converter", from: "Furlongs", to: "Yards (yd)", factor: 220, def: 6, dec: 0, kw: ["furlong to yards", "horse racing"] },
  { slug: "au-to-light-minutes-converter", title: "Astronomical Units (AU) to Light-Minutes Converter", from: "AU", to: "Light-Minutes", factor: 8.316746, def: 1, dec: 3, kw: ["au to light minutes", "sunlight travel time"] },
  { slug: "light-second-to-km-converter", title: "Light-Seconds to Kilometers (km) Converter", from: "Light-Seconds", to: "km", factor: 299792.458, def: 1.28, dec: 1, kw: ["light second to km", "moon distance"] },

  // Specialized Mass
  { slug: "troy-oz-to-grams-converter", title: "Troy Ounces (ozt) to Grams (g) Bullion Converter", from: "Troy Ounces (ozt)", to: "Grams (g)", factor: 31.1034768, def: 1, dec: 4, kw: ["troy oz to grams", "gold silver"] },
  { slug: "grams-to-troy-oz-converter", title: "Grams (g) to Troy Ounces (ozt) Bullion Converter", from: "Grams (g)", to: "Troy Ounces (ozt)", factor: 1 / 31.1034768, def: 100, dec: 4, kw: ["grams to troy oz", "bullion"] },
  { slug: "grams-to-grain-converter", title: "Grams (g) to Grains (gr) Converter", from: "Grams (g)", to: "Grains (gr)", factor: 15.4323584, def: 10, dec: 2, kw: ["grams to grains", "weight"] },
  { slug: "slug-to-pounds-converter", title: "Slugs to Pounds-Mass (lbm) Converter", from: "Slugs", to: "Pounds (lb)", factor: 32.17405, def: 2, dec: 3, kw: ["slug to lbs", "aerospace"] },
  { slug: "pounds-to-slug-converter", title: "Pounds-Mass (lbm) to Slugs Converter", from: "Pounds (lb)", to: "Slugs", factor: 1 / 32.17405, def: 100, dec: 4, kw: ["lbs to slug", "imperial mass"] },
  { slug: "troy-pound-to-kg-converter", title: "Troy Pounds (lb t) to Kilograms (kg) Converter", from: "Troy Pounds (lb t)", to: "Kilograms (kg)", factor: 0.3732417, def: 5, dec: 4, kw: ["troy pound to kg", "gold"] },

  // Specialized Area & Volume
  { slug: "sq-meters-to-sq-yards-converter", title: "Square Meters (m²) to Square Yards (yd²) Converter", from: "m²", to: "yd²", factor: 1.19599005, def: 100, dec: 3, kw: ["m2 to sq yd", "gaj plot"] },
  { slug: "acres-to-hectares-converter", title: "Acres to Hectares (ha) Land Converter", from: "Acres", to: "Hectares (ha)", factor: 0.40468564, def: 10, dec: 4, kw: ["acres to hectares", "farm land"] },
  { slug: "hectares-to-sq-km-converter", title: "Hectares (ha) to Square Kilometers (km²) Converter", from: "Hectares (ha)", to: "km²", factor: 0.01, def: 500, dec: 3, kw: ["hectares to sq km", "forest"] },
  { slug: "us-cups-to-liters-converter", title: "US Cups to Liters (L) Cooking Converter", from: "US Cups", to: "Liters (L)", factor: 0.23658824, def: 8, dec: 3, kw: ["cups to liters", "recipe"] },
  { slug: "liters-to-us-cups-converter", title: "Liters (L) to US Cups Cooking Converter", from: "Liters (L)", to: "US Cups", factor: 4.2267528, def: 2, dec: 2, kw: ["liters to cups", "hydration"] },
  { slug: "us-pints-to-liters-converter", title: "US Liquid Pints to Liters (L) Converter", from: "US Pints", to: "Liters (L)", factor: 0.47317647, def: 4, dec: 3, kw: ["pints to liters", "beverage"] },
  { slug: "liters-to-us-pints-converter", title: "Liters (L) to US Liquid Pints Converter", from: "Liters (L)", to: "US Pints", factor: 2.1133764, def: 3, dec: 3, kw: ["liters to pints", "cooking"] },
  { slug: "liters-to-uk-gallons-converter", title: "Liters (L) to UK Imperial Gallons Converter", from: "Liters (L)", to: "UK Gallons", factor: 1 / 4.54609, def: 50, dec: 3, kw: ["liters to uk gallons", "imperial"] },
  { slug: "board-foot-to-liters-converter", title: "Lumber Board Foot (bf) to Liters (L) Converter", from: "Board Feet", to: "Liters (L)", factor: 2.3597372, def: 10, dec: 2, kw: ["board foot to liters", "wood"] },
  { slug: "cord-to-cubic-feet-firewood-converter", title: "Firewood Cord to Cubic Feet (ft³) Converter", from: "Cords", to: "ft³", factor: 128, def: 1.5, dec: 1, kw: ["cord to cubic feet", "firewood"] },

  // Engineering & Physics Reverse/Cross Pairs
  { slug: "poise-to-centipoise-converter", title: "Poise (P) to Centipoise (cP) Viscosity Converter", from: "Poise (P)", to: "Centipoise (cP)", factor: 100, def: 2.5, dec: 1, kw: ["poise to cp", "viscosity"] },
  { slug: "centipoise-to-poise-converter", title: "Centipoise (cP) to Poise (P) Viscosity Converter", from: "Centipoise (cP)", to: "Poise (P)", factor: 0.01, def: 250, dec: 3, kw: ["cp to poise", "fluid"] },
  { slug: "centipoise-to-pascal-second-converter", title: "Centipoise (cP) to Pascal-Second (Pa·s) Converter", from: "Centipoise (cP)", to: "Pa·s", factor: 0.001, def: 500, dec: 4, kw: ["cp to pa s", "oil"] },
  { slug: "pascal-second-to-centipoise-converter", title: "Pascal-Second (Pa·s) to Centipoise (cP) Converter", from: "Pa·s", to: "Centipoise (cP)", factor: 1000, def: 0.8, dec: 1, kw: ["pa s to cp", "viscosity"] },
  { slug: "stokes-to-centistokes-converter", title: "Stokes (St) to Centistokes (cSt) Converter", from: "Stokes (St)", to: "Centistokes (cSt)", factor: 100, def: 1.5, dec: 1, kw: ["stokes to cst", "kinematic"] },
  { slug: "centistokes-to-stokes-converter", title: "Centistokes (cSt) to Stokes (St) Converter", from: "Centistokes (cSt)", to: "Stokes (St)", factor: 0.01, def: 100, dec: 3, kw: ["cst to stokes", "lubricant"] },
  { slug: "gauss-to-millitesla-converter", title: "Gauss (G) to Millitesla (mT) Converter", from: "Gauss (G)", to: "mT", factor: 0.1, def: 500, dec: 2, kw: ["gauss to mt", "magnet"] },
  { slug: "millitesla-to-gauss-converter", title: "Millitesla (mT) to Gauss (G) Converter", from: "mT", to: "Gauss (G)", factor: 10, def: 50, dec: 1, kw: ["mt to gauss", "magnetic"] },
  { slug: "curie-to-gigabecquerel-converter", title: "Curie (Ci) to Gigabecquerel (GBq) Converter", from: "Curie (Ci)", to: "GBq", factor: 37, def: 1, dec: 2, kw: ["curie to gbq", "radiation"] },
  { slug: "gigabecquerel-to-curie-converter", title: "Gigabecquerel (GBq) to Curie (Ci) Converter", from: "GBq", to: "Curie (Ci)", factor: 1 / 37, def: 370, dec: 3, kw: ["gbq to curie", "isotope"] },
  { slug: "millisievert-to-rem-converter", title: "Millisieverts (mSv) to Rem Converter", from: "mSv", to: "rem", factor: 0.1, def: 20, dec: 2, kw: ["msv to rem", "radiation"] },
  { slug: "rad-to-milligray-converter", title: "Rad to Milligray (mGy) Converter", from: "rad", to: "mGy", factor: 10, def: 2, dec: 1, kw: ["rad to mgy", "xray"] },
  { slug: "milligray-to-rad-converter", title: "Milligray (mGy) to Rad Converter", from: "mGy", to: "rad", factor: 0.1, def: 50, dec: 2, kw: ["mgy to rad", "radiology"] },
  { slug: "hp-mech-to-watts-converter", title: "Mechanical Horsepower (HP) to Watts (W) Converter", from: "HP (Mech)", to: "Watts (W)", factor: 745.69987, def: 2, dec: 1, kw: ["hp to watts", "motor"] },
  { slug: "watts-to-hp-mech-converter", title: "Watts (W) to Mechanical Horsepower (HP) Converter", from: "Watts (W)", to: "HP (Mech)", factor: 1 / 745.69987, def: 1500, dec: 3, kw: ["watts to hp", "motor"] },
  { slug: "kpa-to-torr-mmhg-converter", title: "Kilopascals (kPa) to Torr (mmHg) Vacuum Converter", from: "kPa", to: "Torr (mmHg)", factor: 7.5006168, def: 101.325, dec: 2, kw: ["kpa to torr", "vacuum"] },
  { slug: "torr-to-kpa-vacuum-converter", title: "Torr (mmHg) to Kilopascals (kPa) Vacuum Converter", from: "Torr (mmHg)", to: "kPa", factor: 0.1333224, def: 760, dec: 3, kw: ["torr to kpa", "vacuum"] },
  { slug: "bar-to-torr-mmhg-converter", title: "Bar to Torr (mmHg) Pressure Converter", from: "Bar", to: "Torr (mmHg)", factor: 750.06168, def: 1, dec: 2, kw: ["bar to torr", "pressure"] },
  { slug: "kgf-cm2-to-bar-converter", title: "kgf/cm² to Bar Pressure Converter", from: "kgf/cm²", to: "Bar", factor: 0.980665, def: 10, dec: 4, kw: ["kgf/cm2 to bar", "gauge"] },
  { slug: "bar-to-kgf-cm2-converter", title: "Bar to kgf/cm² Pressure Converter", from: "Bar", to: "kgf/cm²", factor: 1.0197162, def: 10, dec: 4, kw: ["bar to kgf/cm2", "pressure"] },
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
