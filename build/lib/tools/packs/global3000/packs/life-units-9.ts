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
  // Magnetism & Radiation
  { slug: "gauss-to-tesla-converter", title: "Gauss (G) to Tesla (T) Converter", from: "Gauss (G)", to: "Tesla (T)", factor: 0.0001, def: 5000, dec: 6, kw: ["gauss to tesla", "magnetic field"] },
  { slug: "weber-to-maxwell-converter", title: "Weber (Wb) to Maxwell (Mx) Converter", from: "Weber (Wb)", to: "Maxwell (Mx)", factor: 1e8, def: 0.05, dec: 0, kw: ["weber to maxwell", "magnetic flux"] },
  { slug: "oersted-to-ampere-per-meter-converter", title: "Oersted (Oe) to A/m Converter", from: "Oersted (Oe)", to: "A/m", factor: 79.5774715, def: 10, dec: 4, kw: ["oersted to a/m", "magnetic field strength"] },
  { slug: "rem-to-sievert-converter", title: "Rem to Sievert (Sv) Converter", from: "rem", to: "Sievert (Sv)", factor: 0.01, def: 5, dec: 4, kw: ["rem to sievert", "radiation safety"] },
  { slug: "rad-to-gray-converter", title: "Rad to Gray (Gy) Converter", from: "rad", to: "Gray (Gy)", factor: 0.01, def: 100, dec: 4, kw: ["rad to gray", "radiotherapy unit"] },
  { slug: "curie-to-becquerel-converter", title: "Curie (Ci) to Becquerel (Bq) Converter", from: "Curie (Ci)", to: "Becquerel (Bq)", factor: 3.7e10, def: 0.001, dec: 0, kw: ["curie to becquerel", "nuclear physics"] },

  // Illumination & Optics
  { slug: "lux-to-foot-candle-converter", title: "Lux (lx) to Foot-Candle (fc) Converter", from: "Lux (lx)", to: "Foot-Candle (fc)", factor: 0.09290304, def: 500, dec: 4, kw: ["lux to foot candle", "lighting illuminance"] },
  { slug: "foot-candle-to-lux-converter", title: "Foot-Candle (fc) to Lux (lx) Converter", from: "Foot-Candle (fc)", to: "Lux (lx)", factor: 10.7639104, def: 50, dec: 2, kw: ["foot candle to lux", "office lighting"] },
  { slug: "nit-to-foot-lambert-converter", title: "Nit (cd/m²) to Foot-Lambert (fL) Converter", from: "Nit (cd/m²)", to: "Foot-Lambert (fL)", factor: 0.2918635, def: 400, dec: 4, kw: ["nit to foot lambert", "display brightness"] },
  { slug: "foot-lambert-to-nit-converter", title: "Foot-Lambert (fL) to Nit (cd/m²) Converter", from: "Foot-Lambert (fL)", to: "Nit (cd/m²)", factor: 3.4262591, def: 100, dec: 3, kw: ["foot lambert to nit", "projector luminance"] },
  { slug: "nit-to-stilb-converter", title: "Nit (cd/m²) to Stilb (sb) Converter", from: "Nit (cd/m²)", to: "Stilb (sb)", factor: 0.0001, def: 1000, dec: 6, kw: ["nit to stilb", "luminance"] },

  // Viscosity, Permeability & Fluid Flow
  { slug: "poise-to-pascal-second-converter", title: "Poise (P) to Pascal-Second (Pa·s) Converter", from: "Poise (P)", to: "Pascal-Second (Pa·s)", factor: 0.1, def: 10, dec: 4, kw: ["poise to pascal second", "dynamic viscosity"] },
  { slug: "pascal-second-to-poise-converter", title: "Pascal-Second (Pa·s) to Poise (P) Converter", from: "Pascal-Second (Pa·s)", to: "Poise (P)", factor: 10, def: 1.5, dec: 3, kw: ["pascal second to poise", "fluid viscosity"] },
  { slug: "centipoise-to-millipascal-second-converter", title: "Centipoise (cP) to mPa·s Converter", from: "Centipoise (cP)", to: "mPa·s", factor: 1, def: 250, dec: 2, kw: ["centipoise to mpas", "oil viscosity"] },
  { slug: "stokes-to-square-meter-per-sec-converter", title: "Stokes (St) to m²/s Kinematic Viscosity Converter", from: "Stokes (St)", to: "m²/s", factor: 0.0001, def: 15, dec: 6, kw: ["stokes to m2/s", "kinematic viscosity"] },
  { slug: "centistokes-to-square-mm-per-sec-converter", title: "Centistokes (cSt) to mm²/s Converter", from: "Centistokes (cSt)", to: "mm²/s", factor: 1, def: 46, dec: 2, kw: ["centistokes to mm2/s", "hydraulic oil"] },
  { slug: "us-gpm-to-imperial-gpm-converter", title: "US GPM to UK Imperial GPM Converter", from: "US GPM", to: "Imperial GPM", factor: 0.8326742, def: 100, dec: 4, kw: ["us gpm to uk gpm", "pump flow rate"] },
  { slug: "imperial-gpm-to-us-gpm-converter", title: "UK Imperial GPM to US GPM Converter", from: "Imperial GPM", to: "US GPM", factor: 1.2009499, def: 100, dec: 4, kw: ["imperial gpm to us gpm", "flow converter"] },
  { slug: "barrel-per-day-to-liters-per-min-converter", title: "Barrels/Day (bbl/d) to Liters/Min Converter", from: "bbl/day", to: "L/min", factor: 0.1104076, def: 1000, dec: 3, kw: ["barrels per day to lpm", "oilfield flow"] },
  { slug: "acre-foot-to-cubic-meters-converter", title: "Acre-Foot to Cubic Meters (m³) Converter", from: "Acre-foot", to: "Cubic Meters (m³)", factor: 1233.48184, def: 10, dec: 2, kw: ["acre foot to m3", "reservoir water volume"] },
  { slug: "cubic-meters-to-acre-foot-converter", title: "Cubic Meters (m³) to Acre-Foot Converter", from: "Cubic Meters (m³)", to: "Acre-foot", factor: 0.000810713, def: 5000, dec: 4, kw: ["m3 to acre foot", "irrigation volume"] },

  // Thermal, HVAC & Energy Engineering
  { slug: "btu-hr-to-watt-converter", title: "BTU/hr to Watts (W) Cooling & Heating Converter", from: "BTU/hr", to: "Watts (W)", factor: 0.29307107, def: 12000, dec: 2, kw: ["btu per hour to watts", "ac capacity"] },
  { slug: "kw-to-ton-refrigeration-converter", title: "Kilowatts (kW) to Ton of Refrigeration (TR) Converter", from: "Kilowatts (kW)", to: "Ton of Refrigeration (TR)", factor: 0.2843451, def: 5, dec: 4, kw: ["kw to tr", "air conditioner ton"] },
  { slug: "r-value-us-to-rsi-metric-converter", title: "US R-Value to Metric RSI Insulation Converter", from: "R-Value (ft²·°F·h/BTU)", to: "RSI (m²·K/W)", factor: 0.1761102, def: 30, dec: 3, kw: ["r value to rsi", "insulation rating"] },
  { slug: "rsi-metric-to-r-value-us-converter", title: "Metric RSI to US R-Value Converter", from: "RSI (m²·K/W)", to: "R-Value (ft²·°F·h/BTU)", factor: 5.6782633, def: 5, dec: 2, kw: ["rsi to r value", "thermal resistance"] },
  { slug: "btu-lb-to-kj-kg-converter", title: "BTU/lb to kJ/kg Specific Enthalpy Converter", from: "BTU/lb", to: "kJ/kg", factor: 2.326, def: 100, dec: 3, kw: ["btu/lb to kj/kg", "specific energy"] },
  { slug: "kj-kg-to-btu-lb-converter", title: "kJ/kg to BTU/lb Specific Energy Converter", from: "kJ/kg", to: "BTU/lb", factor: 0.4299226, def: 250, dec: 3, kw: ["kj/kg to btu/lb", "heating value"] },
  { slug: "kwh-to-therm-us-converter", title: "kWh to US Therm Converter", from: "kWh", to: "Therm (US)", factor: 0.0341296, def: 1000, dec: 3, kw: ["kwh to therm", "energy comparison"] },

  // Paper, Textile, Jewelry & Materials
  { slug: "gsm-to-oz-sq-yd-converter", title: "GSM (g/m²) to oz/yd² Fabric & Paper Weight Converter", from: "g/m² (GSM)", to: "oz/yd²", factor: 0.0294935, def: 180, dec: 3, kw: ["gsm to oz yd2", "fabric weight"] },
  { slug: "oz-sq-yd-to-gsm-converter", title: "oz/yd² to GSM (g/m²) Fabric Weight Converter", from: "oz/yd²", to: "g/m² (GSM)", factor: 33.905747, def: 6, dec: 2, kw: ["oz to gsm", "tshirt fabric gsm"] },
  { slug: "denier-to-tex-converter", title: "Denier (den) to Tex Yarn Linear Density Converter", from: "Denier (den)", to: "Tex", factor: 0.1111111, def: 150, dec: 3, kw: ["denier to tex", "yarn count"] },
  { slug: "tex-to-denier-converter", title: "Tex to Denier (den) Yarn Converter", from: "Tex", to: "Denier (den)", factor: 9, def: 20, dec: 2, kw: ["tex to denier", "textile fiber"] },
  { slug: "micron-to-mil-thou-converter", title: "Micron (μm) to Mil (thou) Film Thickness Converter", from: "Micron (μm)", to: "Mil (0.001 in)", factor: 0.0393701, def: 100, dec: 4, kw: ["micron to mil", "plastic film thickness"] },
  { slug: "mil-thou-to-micron-converter", title: "Mil (thou) to Micron (μm) Converter", from: "Mil (0.001 in)", to: "Micron (μm)", factor: 25.4, def: 4, dec: 2, kw: ["mil to micron", "coating thickness"] },
  { slug: "troy-oz-to-pennyweight-converter", title: "Troy Ounce (ozt) to Pennyweight (dwt) Converter", from: "Troy Ounce (ozt)", to: "Pennyweight (dwt)", factor: 20, def: 2.5, dec: 2, kw: ["troy oz to dwt", "gold weight"] },
  { slug: "pennyweight-to-gram-converter", title: "Pennyweight (dwt) to Grams (g) Precious Metal Converter", from: "Pennyweight (dwt)", to: "Grams (g)", factor: 1.5551738, def: 10, dec: 4, kw: ["dwt to grams", "jewelry weight"] },
  { slug: "tola-to-gram-gold-converter", title: "Tola to Grams (g) South Asian Gold Converter", from: "Tola", to: "Grams (g)", factor: 11.6638038, def: 1, dec: 4, kw: ["tola to grams", "gold weight india pakistan"] },
  { slug: "gram-to-tola-gold-converter", title: "Grams (g) to Tola Gold Weight Converter", from: "Grams (g)", to: "Tola", factor: 0.0857353, def: 50, dec: 4, kw: ["grams to tola", "bullion weight"] },
  { slug: "thai-baht-gold-to-gram-converter", title: "Thai Baht (Gold Weight) to Grams Converter", from: "Thai Baht (Gold)", to: "Grams (g)", factor: 15.244, def: 2, dec: 3, kw: ["thai baht gold to gram", "bullion thailand"] },
  { slug: "momme-silk-to-gsm-converter", title: "Silk Momme (mm) to GSM (g/m²) Converter", from: "Momme (mm)", to: "g/m² (GSM)", factor: 4.3056, def: 19, dec: 2, kw: ["momme to gsm", "silk fabric density"] },

  // Maritime, Aviation & Astronomy
  { slug: "fathom-to-feet-converter", title: "Fathom to Feet (ft) Nautical Depth Converter", from: "Fathom", to: "Feet (ft)", factor: 6, def: 12, dec: 2, kw: ["fathom to feet", "ocean depth"] },
  { slug: "nautical-mile-to-statute-mile-converter", title: "Nautical Mile (NM) to Statute Mile (mi) Converter", from: "Nautical Mile (NM)", to: "Statute Mile (mi)", factor: 1.1507794, def: 100, dec: 3, kw: ["nautical mile to mile", "aviation distance"] },
  { slug: "statute-mile-to-nautical-mile-converter", title: "Statute Mile (mi) to Nautical Mile (NM) Converter", from: "Statute Mile (mi)", to: "Nautical Mile (NM)", factor: 0.8689762, def: 100, dec: 3, kw: ["mile to nautical mile", "flight distance"] },
  { slug: "fpm-climb-rate-to-mps-converter", title: "Feet/Min (fpm) Climb Rate to m/s Converter", from: "Feet/Min (fpm)", to: "Meters/Sec (m/s)", factor: 0.00508, def: 1500, dec: 3, kw: ["fpm to m/s", "aviation vertical speed"] },
  { slug: "mach-to-knots-isa-converter", title: "Mach Number (Sea Level ISA) to Knots Converter", from: "Mach (SL ISA)", to: "Knots (kt)", factor: 661.4708, def: 0.82, dec: 1, kw: ["mach to knots", "airspeed"] },
  { slug: "knots-to-mach-isa-converter", title: "Knots to Mach Number (Sea Level ISA) Converter", from: "Knots (kt)", to: "Mach (SL ISA)", factor: 0.00151178, def: 480, dec: 4, kw: ["knots to mach", "flight speed"] },
  { slug: "light-year-to-parsec-converter", title: "Light-Year (ly) to Parsec (pc) Converter", from: "Light-Year (ly)", to: "Parsec (pc)", factor: 0.3066014, def: 100, dec: 4, kw: ["light year to parsec", "astrophysics"] },
  { slug: "astronomical-unit-to-million-km-converter", title: "Astronomical Unit (AU) to Million km Converter", from: "AU", to: "Million km", factor: 149.59787, def: 1, dec: 4, kw: ["au to km", "solar system distance"] },

  // Regional Land & Area Units (Global + South Asia + East Asia + Middle East)
  { slug: "tsubo-to-sq-ft-japan-converter", title: "Japanese Tsubo (坪) to Square Feet Converter", from: "Tsubo (Japan)", to: "Square Feet (sq ft)", factor: 35.583175, def: 30, dec: 2, kw: ["tsubo to sq ft", "japan real estate"] },
  { slug: "sq-ft-to-tsubo-japan-converter", title: "Square Feet to Japanese Tsubo (坪) Converter", from: "Square Feet (sq ft)", to: "Tsubo (Japan)", factor: 0.0281032, def: 1000, dec: 2, kw: ["sq ft to tsubo", "tokyo apartment size"] },
  { slug: "pyeong-to-sq-m-korea-converter", title: "Korean Pyeong (평) to Square Meters (m²) Converter", from: "Pyeong (Korea)", to: "Square Meters (m²)", factor: 3.305785, def: 32, dec: 2, kw: ["pyeong to m2", "korea apartment size"] },
  { slug: "sq-m-to-pyeong-korea-converter", title: "Square Meters (m²) to Korean Pyeong (평) Converter", from: "Square Meters (m²)", to: "Pyeong (Korea)", factor: 0.3025, def: 84, dec: 2, kw: ["m2 to pyeong", "seoul housing"] },
  { slug: "mu-china-to-hectare-converter", title: "Chinese Mu (亩) to Hectare (ha) Converter", from: "Mu (China)", to: "Hectares (ha)", factor: 0.0666667, def: 15, dec: 4, kw: ["chinese mu to hectare", "china land area"] },
  { slug: "rai-thailand-to-acre-converter", title: "Thai Rai (ไร่) to Acres Converter", from: "Rai (Thailand)", to: "Acres", factor: 0.3953686, def: 5, dec: 4, kw: ["thai rai to acre", "thailand land"] },
  { slug: "dunam-to-acre-converter", title: "Metric Dunam (1,000 m²) to Acres Converter", from: "Dunam", to: "Acres", factor: 0.2471054, def: 10, dec: 4, kw: ["dunam to acre", "middle east land"] },
  { slug: "feddan-egypt-to-hectare-converter", title: "Egyptian Feddan to Hectares Converter", from: "Feddan", to: "Hectares (ha)", factor: 0.4200833, def: 5, dec: 4, kw: ["feddan to hectare", "egypt agriculture"] },
  { slug: "morgen-sa-to-hectare-converter", title: "South African Morgen to Hectares Converter", from: "Morgen", to: "Hectares (ha)", factor: 0.856532, def: 10, dec: 4, kw: ["morgen to hectare", "south africa farm"] },
  { slug: "bigha-standard-to-acre-converter", title: "Standard Bigha (2,529 m²) to Acres Converter", from: "Bigha (UP/Bihar std)", to: "Acres", factor: 0.625, def: 4, dec: 3, kw: ["bigha to acre", "indian land unit"] },
  { slug: "guntha-to-sq-ft-converter", title: "Guntha to Square Feet (sq ft) Converter", from: "Guntha", to: "Square Feet (sq ft)", factor: 1089, def: 2, dec: 1, kw: ["guntha to sq ft", "maharashtra karnataka land"] },
  { slug: "cent-to-sq-ft-converter", title: "Cent (South India) to Square Feet Converter", from: "Cent", to: "Square Feet (sq ft)", factor: 435.6, def: 5, dec: 1, kw: ["cent to sq ft", "kerala tamil nadu land"] },
  { slug: "marla-to-sq-ft-converter", title: "Marla (Standard 272.25 sq ft) to Sq Ft Converter", from: "Marla", to: "Square Feet (sq ft)", factor: 272.25, def: 5, dec: 2, kw: ["marla to sq ft", "punjab plot size"] },
  { slug: "kanal-to-sq-yd-converter", title: "Kanal (20 Marla) to Square Yards Converter", from: "Kanal", to: "Square Yards (sq yd)", factor: 605, def: 1, dec: 1, kw: ["kanal to sq yd", "north india plot"] },
  { slug: "tatami-mat-to-sq-m-converter", title: "Japanese Tatami Mat (Standard) to m² Converter", from: "Tatami Mats", to: "Square Meters (m²)", factor: 1.62, def: 6, dec: 2, kw: ["tatami to m2", "japanese room size"] },

  // Data Rate, Frequency & Computing Precision
  { slug: "mbps-to-megabytes-per-sec-converter", title: "Mbps (Megabits/s) to MB/s (Megabytes/s) Converter", from: "Mbps (Megabits/s)", to: "MB/s (Megabytes/s)", factor: 0.125, def: 100, dec: 3, kw: ["mbps to mb/s", "download speed"] },
  { slug: "gbps-to-gigabytes-per-sec-converter", title: "Gbps (Gigabits/s) to GB/s (Gigabytes/s) Converter", from: "Gbps (Gigabits/s)", to: "GB/s (Gigabytes/s)", factor: 0.125, def: 10, dec: 3, kw: ["gbps to gb/s", "fiber network speed"] },
  { slug: "mib-to-mb-decimal-converter", title: "MiB (Mebibytes) to MB (Megabytes) Converter", from: "MiB (Binary)", to: "MB (Decimal)", factor: 1.048576, def: 1024, dec: 2, kw: ["mib to mb", "binary storage size"] },
  { slug: "rpm-to-rad-per-sec-converter", title: "RPM to Radians/Second (rad/s) Converter", from: "RPM", to: "rad/s", factor: 0.104719755, def: 1800, dec: 3, kw: ["rpm to rad/s", "angular velocity"] },
  { slug: "rad-per-sec-to-rpm-converter", title: "Radians/Second (rad/s) to RPM Converter", from: "rad/s", to: "RPM", factor: 9.549296586, def: 100, dec: 2, kw: ["rad/s to rpm", "motor speed"] },
  { slug: "bpm-to-hz-tempo-converter", title: "Music BPM (Beats/Min) to Hertz (Hz) Converter", from: "BPM", to: "Hertz (Hz)", factor: 0.016666667, def: 120, dec: 4, kw: ["bpm to hz", "tempo frequency"] },

  // Chemistry, Concentration & Pressure Precision
  { slug: "ppm-to-percent-converter", title: "PPM (Parts Per Million) to Percent (%) Converter", from: "ppm", to: "Percent (%)", factor: 0.0001, def: 500, dec: 5, kw: ["ppm to percent", "chemical concentration"] },
  { slug: "percent-to-ppm-converter", title: "Percent (%) to PPM (Parts Per Million) Converter", from: "Percent (%)", to: "ppm", factor: 10000, def: 0.05, dec: 1, kw: ["percent to ppm", "solution strength"] },
  { slug: "ppb-to-ppm-converter", title: "PPB (Parts Per Billion) to PPM Converter", from: "ppb", to: "ppm", factor: 0.001, def: 250, dec: 4, kw: ["ppb to ppm", "water quality"] },
  { slug: "grain-per-gal-to-mg-l-hardness-converter", title: "Water Hardness GPG (gr/gal) to mg/L (ppm CaCO₃)", from: "Grains/Gallon (gpg)", to: "mg/L (ppm)", factor: 17.118, def: 10, dec: 2, kw: ["gpg to ppm", "water hardness"] },
  { slug: "torr-to-pascal-vacuum-converter", title: "Torr (mmHg) to Pascals (Pa) Vacuum Converter", from: "Torr", to: "Pascals (Pa)", factor: 133.322368, def: 760, dec: 2, kw: ["torr to pascal", "vacuum pressure"] },
  { slug: "mbar-to-inhg-barometric-converter", title: "Millibar (hPa) to Inches of Mercury (inHg) Converter", from: "mbar / hPa", to: "inHg", factor: 0.02952998, def: 1013.25, dec: 3, kw: ["mbar to inhg", "barometric pressure"] },
  { slug: "inhg-to-mbar-barometric-converter", title: "Inches of Mercury (inHg) to Millibar (hPa) Converter", from: "inHg", to: "mbar / hPa", factor: 33.863886, def: 29.92, dec: 2, kw: ["inhg to mbar", "aviation altimeter"] },
  { slug: "kpa-to-psi-tire-converter", title: "kPa to PSI Tire Pressure Converter", from: "Kilopascals (kPa)", to: "PSI", factor: 0.1450377, def: 220, dec: 2, kw: ["kpa to psi", "car tire pressure"] },
  { slug: "psi-to-kpa-tire-converter", title: "PSI to Kilopascals (kPa) Tire Converter", from: "PSI", to: "Kilopascals (kPa)", factor: 6.8947573, def: 32, dec: 2, kw: ["psi to kpa", "pressure gauge"] },
  { slug: "bar-to-psi-hydraulic-converter", title: "Bar to PSI Hydraulic & Compressor Converter", from: "Bar", to: "PSI", factor: 14.5037738, def: 8, dec: 2, kw: ["bar to psi", "air compressor"] },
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
