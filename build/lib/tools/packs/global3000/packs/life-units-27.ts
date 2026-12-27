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
  // Astronomy, Angles & Temperature
  { slug: "solar-mass-to-earth-mass-converter", title: "Solar Masses (M☉) to Earth Masses (M⊕) Converter", from: "Solar Masses (M☉)", to: "Earth Masses (M⊕)", factor: 332946, def: 1, dec: 0, kw: ["solar mass to earth mass", "exoplanet"] },
  { slug: "earth-mass-to-solar-mass-converter", title: "Earth Masses (M⊕) to Solar Masses (M☉) Converter", from: "Earth Masses (M⊕)", to: "Solar Masses (M☉)", factor: 1 / 332946, def: 1000, dec: 6, kw: ["earth mass to solar mass", "astronomy"] },
  { slug: "jupiter-mass-to-earth-mass-converter", title: "Jupiter Masses (M_J) to Earth Masses (M⊕) Converter", from: "Jupiter Masses", to: "Earth Masses (M⊕)", factor: 317.828, def: 1.5, dec: 1, kw: ["jupiter mass to earth mass", "exoplanet"] },
  { slug: "radians-to-arcminutes-converter", title: "Radians (rad) to Arcminutes (′) Converter", from: "Radians (rad)", to: "Arcminutes (′)", factor: 3437.7468, def: 0.01, dec: 3, kw: ["radians to arcminutes", "optics"] },
  { slug: "arcminutes-to-radians-converter", title: "Arcminutes (′) to Radians (rad) Converter", from: "Arcminutes (′)", to: "Radians (rad)", factor: 0.000290888, def: 60, dec: 6, kw: ["arcminutes to radians", "astronomy"] },
  { slug: "milliradians-to-degrees-converter", title: "Milliradians (mrad) to Degrees (°) Converter", from: "mrad", to: "Degrees (°)", factor: 0.05729578, def: 10, dec: 4, kw: ["mrad to degrees", "laser divergence"] },
  { slug: "degrees-to-milliradians-converter", title: "Degrees (°) to Milliradians (mrad) Converter", from: "Degrees (°)", to: "mrad", factor: 17.4532925, def: 1, dec: 3, kw: ["degrees to mrad", "optics"] },
  { slug: "kelvin-to-rankine-converter", title: "Kelvin (K) to Rankine (°R) Temperature Converter", from: "Kelvin (K)", to: "Rankine (°R)", factor: 1.8, def: 300, dec: 2, kw: ["kelvin to rankine", "absolute temp"] },
  { slug: "celsius-to-rankine-converter", title: "Celsius (°C) to Rankine (°R) Temperature Converter", from: "Celsius (°C)", to: "Rankine (°R)", factor: 1.8, offset: 491.67, def: 25, dec: 2, kw: ["celsius to rankine", "temperature"] },
  { slug: "rankine-to-celsius-converter", title: "Rankine (°R) to Celsius (°C) Temperature Converter", from: "Rankine (°R)", to: "Celsius (°C)", factor: 5 / 9, offset: -273.15, def: 536.67, dec: 2, kw: ["rankine to celsius", "temperature"] },

  // Lab, Textile, Lumber, Maritime & Regional Units
  { slug: "mg-dl-to-g-liter-lab-converter", title: "mg/dL to g/L Clinical Lab Concentration Converter", from: "mg/dL", to: "g/L", factor: 0.01, def: 150, dec: 3, kw: ["mg/dl to g/l", "blood lab"] },
  { slug: "g-liter-to-mg-dl-lab-converter", title: "g/L to mg/dL Clinical Lab Concentration Converter", from: "g/L", to: "mg/dL", factor: 100, def: 1.2, dec: 1, kw: ["g/l to mg/dl", "protein"] },
  { slug: "gsm-to-lb-per-1000-sq-ft-converter", title: "GSM (g/m²) to lb / 1,000 sq ft Paper/Film Converter", from: "g/m² (GSM)", to: "lb / 1,000 ft²", factor: 0.2048161, def: 150, dec: 2, kw: ["gsm to lb per 1000 sq ft", "packaging"] },
  { slug: "lb-per-1000-sq-ft-to-gsm-converter", title: "lb / 1,000 sq ft to GSM (g/m²) Paper Converter", from: "lb / 1,000 ft²", to: "g/m² (GSM)", factor: 4.8824276, def: 42, dec: 2, kw: ["lb msf to gsm", "corrugated cardboard"] },
  { slug: "board-foot-to-cubic-inches-converter", title: "Lumber Board Foot (bf) to Cubic Inches (in³) Converter", from: "Board Feet", to: "Cubic Inches (in³)", factor: 144, def: 5, dec: 0, kw: ["board foot to cubic inches", "144 cu in"] },
  { slug: "board-foot-to-cubic-feet-converter", title: "Lumber Board Foot (bf) to Cubic Feet (ft³) Converter", from: "Board Feet", to: "Cubic Feet (ft³)", factor: 1 / 12, def: 120, dec: 2, kw: ["board foot to cubic feet", "timber"] },
  { slug: "cubic-feet-to-board-foot-converter", title: "Cubic Feet (ft³) to Lumber Board Feet (bf) Converter", from: "Cubic Feet (ft³)", to: "Board Feet", factor: 12, def: 10, dec: 0, kw: ["cubic feet to board feet", "sawmill"] },
  { slug: "uk-bushel-to-liters-converter", title: "UK Imperial Bushel (36.37 L) to Liters (L) Converter", from: "UK Bushels", to: "Liters (L)", factor: 36.36872, def: 5, dec: 2, kw: ["uk bushel to liters", "grain"] },
  { slug: "uk-gill-to-ml-converter", title: "UK Imperial Gill (142.1 mL) to Milliliters (mL)", from: "UK Gills", to: "Milliliters (mL)", factor: 142.06531, def: 2, dec: 2, kw: ["uk gill to ml", "spirits"] },
  { slug: "us-gill-to-ml-converter", title: "US Gill (118.3 mL) to Milliliters (mL) Converter", from: "US Gills", to: "Milliliters (mL)", factor: 118.29412, def: 2, dec: 2, kw: ["us gill to ml", "cooking"] },
  { slug: "cable-length-intl-to-meters-converter", title: "International Cable Length (185.2 m) to Meters Converter", from: "Cable Lengths", to: "Meters (m)", factor: 185.2, def: 3, dec: 1, kw: ["cable length to meters", "nautical"] },
  { slug: "indian-biswa-up-to-sq-ft-converter", title: "Indian Biswa (UP, 1,361.25 sq ft) to Sq Ft Converter", from: "Biswa (UP)", to: "Square Feet (sq ft)", factor: 1361.25, def: 2, dec: 2, kw: ["biswa to sq ft", "uttar pradesh land"] },
  { slug: "sq-ft-to-indian-biswa-up-converter", title: "Square Feet to Indian Biswa (UP) Converter", from: "Square Feet (sq ft)", to: "Biswa (UP)", factor: 1 / 1361.25, def: 2722.5, dec: 3, kw: ["sq ft to biswa", "up land"] },
  { slug: "japanese-tatami-to-sq-ft-converter", title: "Japanese Tatami Mat to Square Feet Converter", from: "Tatami Mats", to: "Square Feet (sq ft)", factor: 17.43753, def: 8, dec: 2, kw: ["tatami to sq ft", "japan apartment"] },
  { slug: "thai-wah2-to-sq-ft-converter", title: "Thai Square Wah (ตร.ว., 4 m²) to Sq Ft Converter", from: "Square Wah", to: "Square Feet (sq ft)", factor: 43.05564, def: 50, dec: 1, kw: ["square wah to sq ft", "thailand land"] },
  { slug: "chinese-mu-to-acres-converter", title: "Chinese Mu (亩, 666.67 m²) to Acres Converter", from: "Mu (China)", to: "Acres", factor: 0.1647369, def: 10, dec: 4, kw: ["mu to acres", "china farm"] },
  { slug: "sa-morgen-to-acres-converter", title: "South African Morgen to Acres Converter", from: "Morgen", to: "Acres", factor: 2.116535, def: 10, dec: 3, kw: ["morgen to acres", "south africa"] },
  { slug: "dobson-unit-to-mm-ozone-converter", title: "Dobson Units (DU) to mm Ozone Column Thickness", from: "Dobson Units (DU)", to: "mm Ozone (STP)", factor: 0.01, def: 300, dec: 2, kw: ["dobson unit to mm", "ozone layer"] },
  { slug: "au-to-light-years-converter", title: "Astronomical Units (AU) to Light-Years (ly) Converter", from: "AU", to: "Light-Years (ly)", factor: 1 / 63241.077, def: 100000, dec: 4, kw: ["au to light years", "astrophysics"] },
  { slug: "au-to-parsec-converter", title: "Astronomical Units (AU) to Parsecs (pc) Converter", from: "AU", to: "Parsecs (pc)", factor: 1 / 206264.806, def: 206265, dec: 4, kw: ["au to parsec", "parallax"] },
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
