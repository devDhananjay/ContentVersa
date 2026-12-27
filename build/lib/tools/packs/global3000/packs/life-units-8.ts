import { unitPairTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

const PAIRS: Array<[string, string, string, string, number, number?]> = [
  // Cross-system Metric <-> Imperial Length
  ["mm-to-inches-cross", "Millimeters (mm)", "Inches (in)", "mm to inches", 0.0393701, 4],
  ["cm-to-inches-cross", "Centimeters (cm)", "Inches (in)", "cm to inches", 0.3937008, 4],
  ["cm-to-feet-cross", "Centimeters (cm)", "Feet (ft)", "cm to feet", 0.0328084, 4],
  ["meters-to-feet-cross", "Meters (m)", "Feet (ft)", "meters to feet", 3.28084, 4],
  ["meters-to-yards-cross", "Meters (m)", "Yards (yd)", "meters to yards", 1.093613, 4],
  ["km-to-miles-cross", "Kilometers (km)", "Miles (mi)", "km to miles", 0.621371, 4],
  ["km-to-nautical-miles-cross", "Kilometers (km)", "Nautical Miles (nmi)", "km to nautical miles", 0.539957, 4],
  // Cross-system Area
  ["sq-mm-to-sq-inch-cross", "Square Millimeters (mm²)", "Square Inches (in²)", "mm2 to sq in", 0.00155, 6],
  ["sq-cm-to-sq-inch-cross", "Square Centimeters (cm²)", "Square Inches (in²)", "cm2 to sq in", 0.1550003, 5],
  ["sq-meter-to-sq-foot-cross", "Square Meters (m²)", "Square Feet (ft²)", "m2 to sq ft", 10.76391, 3],
  ["sq-meter-to-sq-yard-cross", "Square Meters (m²)", "Square Yards (yd²)", "m2 to sq yd", 1.19599, 4],
  ["sq-km-to-acres-cross", "Square Kilometers (km²)", "Acres", "sq km to acres", 247.1054, 6],
  ["sq-miles-to-sq-km-cross", "Square Miles (mi²)", "Square Kilometers (km²)", "sq mi to sq km", 2.589988, 4],
  // Cross-system Volume
  ["ml-to-us-fl-oz-cross", "Milliliters (mL)", "US Fluid Ounces (fl oz)", "ml to fl oz", 0.033814, 4],
  ["ml-to-us-tsp-cross", "Milliliters (mL)", "US Teaspoons (tsp)", "ml to tsp", 0.202884, 3],
  ["ml-to-us-tbsp-cross", "Milliliters (mL)", "US Tablespoons (tbsp)", "ml to tbsp", 0.067628, 3],
  ["ml-to-us-cup-cross", "Milliliters (mL)", "US Cups", "ml to cups", 0.00422675, 4],
  ["liter-to-us-gallon-cross", "Liters (L)", "US Gallons", "liters to gallons", 0.264172, 4],
  ["liter-to-us-quart-cross", "Liters (L)", "US Quarts", "liters to quarts", 1.056688, 4],
  ["liter-to-us-pint-cross", "Liters (L)", "US Pints", "liters to pints", 2.113376, 4],
  ["liter-to-uk-gallon-cross", "Liters (L)", "UK Imperial Gallons", "liters to uk gallons", 0.219969, 4],
  ["cubic-meter-to-cubic-foot-cross", "Cubic Meters (m³)", "Cubic Feet (ft³)", "m3 to cubic feet", 35.31467, 3],
  ["cubic-meter-to-cubic-yard-cross", "Cubic Meters (m³)", "Cubic Yards (yd³)", "m3 to cubic yards", 1.307951, 4],
  // Cross-system Mass
  ["mg-to-grains-cross", "Milligrams (mg)", "Grains (gr)", "mg to grains", 0.0154324, 5],
  ["grams-to-pounds-cross", "Grams (g)", "Pounds (lb)", "grams to pounds", 0.00220462, 5],
  ["kg-to-ounces-cross", "Kilograms (kg)", "Ounces (oz)", "kg to ounces", 35.27396, 3],
  ["kg-to-stone-cross", "Kilograms (kg)", "Stone (st)", "kg to stone", 0.157473, 4],
  ["kg-to-us-short-ton-cross", "Kilograms (kg)", "US Short Tons", "kg to short tons", 0.00110231, 5],
  // Cross-system Pressure
  ["pascal-to-bar-cross", "Pascals (Pa)", "Bar", "pascal to bar", 0.00001, 6],
  ["pascal-to-atm-cross", "Pascals (Pa)", "Atmospheres (atm)", "pascal to atm", 0.0000098692, 7],
  ["kpa-to-psi-cross", "Kilopascals (kPa)", "PSI", "kpa to psi", 0.1450377, 4],
  ["kpa-to-bar-cross", "Kilopascals (kPa)", "Bar", "kpa to bar", 0.01, 4],
  ["psi-to-atm-cross", "PSI", "Atmospheres (atm)", "psi to atm", 0.068046, 5],
  ["psi-to-mmhg-cross", "PSI", "mmHg (Torr)", "psi to mmhg", 51.71493, 2],
  ["mmhg-to-inhg-cross", "mmHg", "Inches of Mercury (inHg)", "mmhg to inhg", 0.0393701, 4],
  ["hpa-to-inhg-cross", "hPa (mbar)", "inHg", "hpa to inhg barometer", 0.02953, 5],
  // Cross-system Energy & Power
  ["joule-to-wh-cross", "Joules (J)", "Watt-hours (Wh)", "joule to wh", 0.00027778, 6],
  ["joule-to-kcal-cross", "Joules (J)", "Kilocalories (kcal)", "joule to kcal", 0.00023901, 6],
  ["kj-to-btu-cross", "Kilojoules (kJ)", "BTU", "kj to btu", 0.947817, 4],
  ["btu-to-wh-cross", "BTU", "Watt-hours (Wh)", "btu to wh", 0.293071, 4],
  ["btu-to-kcal-cross", "BTU", "Kilocalories (kcal)", "btu to kcal", 0.251996, 4],
  ["watt-to-mech-hp-cross", "Watts (W)", "Mechanical HP", "watts to hp", 0.00134102, 5],
  ["btu-hr-to-watts-cross", "BTU/hour", "Watts (W)", "btu hr to watts", 0.293071, 4],
  ["kw-to-btu-hr-cross", "Kilowatts (kW)", "BTU/hour", "kw to btu hr", 3412.142, 1],
  // Cross-system Flow, Speed & Density
  ["lpm-to-m3-hr-cross", "Liters/min (LPM)", "m³/hour", "lpm to m3 hr", 0.06, 3],
  ["gpm-to-cfm-cross", "US GPM", "CFM (ft³/min)", "gpm to cfm", 0.133681, 4],
  ["m3-hr-to-cfm-cross", "m³/hour", "CFM", "m3 hr to cfm", 0.588578, 3],
  ["lb-ft3-to-kg-m3-cross", "lb/ft³", "kg/m³", "lb ft3 to kg m3", 16.01846, 3],
  ["g-cm3-to-kg-m3-cross", "g/cm³", "kg/m³", "g cm3 to kg m3", 1000, 1],
  ["kg-m3-to-lb-gal-cross", "kg/m³", "lb/US gal", "kg m3 to lb gal", 0.0083454, 5],
  // Data, Frequency & Optics Cross
  ["mb-to-mib-cross", "Megabytes (MB)", "Mebibytes (MiB)", "mb to mib", 0.953674, 4],
  ["gb-to-gib-cross", "Gigabytes (GB)", "Gibibytes (GiB)", "gb to gib", 0.931323, 4],
  ["tb-to-tib-cross", "Terabytes (TB)", "Tebibytes (TiB)", "tb to tib", 0.909495, 4],
  ["bytes-to-kb-cross", "Bytes (B)", "Kilobytes (KB)", "bytes to kb", 0.001, 4],
  ["bytes-to-mb-cross", "Bytes (B)", "Megabytes (MB)", "bytes to mb", 0.000001, 6],
  ["bits-to-kb-cross", "Bits (b)", "Kilobits (kb)", "bits to kb", 0.001, 4],
  ["hz-to-rpm-cross", "Hertz (Hz)", "RPM", "hz to rpm", 60, 1],
  ["rad-to-degrees-cross", "Radians (rad)", "Degrees (°)", "radians to degrees", 57.29578, 4],
  ["gradian-to-degrees-cross", "Gradians (gon)", "Degrees (°)", "gradian to degrees", 0.9, 3],
  ["lux-to-footcandle-cross", "Lux (lx)", "Foot-candles (fc)", "lux to footcandles", 0.092903, 4],
];

export const calc: CalcToolDef[] = PAIRS.map(([slug, fromUnit, toUnit, kw, factor, decimals]) =>
  unitPairTool({
    slug,
    hub: "lifestyle",
    title: `${fromUnit} ↔ ${toUnit} Converter`,
    description: `Convert ${fromUnit} to ${toUnit} and back accurately with standard factors.`,
    keywords: [...kw.split(" "), fromUnit.toLowerCase(), toUnit.toLowerCase()],
    fromUnit,
    toUnit,
    factor,
    decimals: decimals ?? 4,
  })
);
