import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

interface UnitSpec2 {
  slug: string;
  from: string;
  to: string;
  factor: number;
  cat: string;
}

const UNITS_2: UnitSpec2[] = [
  // Length (18)
  { slug: "km-to-meters-converter", from: "Kilometers (km)", to: "Meters (m)", factor: 1000, cat: "Length" },
  { slug: "meters-to-cm-converter", from: "Meters (m)", to: "Centimeters (cm)", factor: 100, cat: "Length" },
  { slug: "cm-to-mm-converter", from: "Centimeters (cm)", to: "Millimeters (mm)", factor: 10, cat: "Length" },
  { slug: "inches-to-feet-converter", from: "Inches (in)", to: "Feet (ft)", factor: 0.083333333, cat: "Length" },
  { slug: "feet-to-miles-converter", from: "Feet (ft)", to: "Miles (mi)", factor: 0.000189394, cat: "Length" },
  { slug: "yards-to-miles-converter", from: "Yards (yd)", to: "Miles (mi)", factor: 0.000568182, cat: "Length" },
  { slug: "km-to-yards-converter", from: "Kilometers (km)", to: "Yards (yd)", factor: 1093.613298, cat: "Length" },
  { slug: "km-to-feet-converter", from: "Kilometers (km)", to: "Feet (ft)", factor: 3280.839895, cat: "Length" },
  { slug: "inches-to-yards-converter", from: "Inches (in)", to: "Yards (yd)", factor: 0.027777778, cat: "Length" },
  { slug: "meters-to-mm-converter", from: "Meters (m)", to: "Millimeters (mm)", factor: 1000, cat: "Length" },
  { slug: "cm-to-inches-converter", from: "Centimeters (cm)", to: "Inches (in)", factor: 0.393700787, cat: "Length" },
  { slug: "cm-to-feet-converter", from: "Centimeters (cm)", to: "Feet (ft)", factor: 0.032808399, cat: "Length" },
  { slug: "mm-to-microns-converter", from: "Millimeters (mm)", to: "Micrometers (µm)", factor: 1000, cat: "Length" },
  { slug: "microns-to-nanometers", from: "Micrometers (µm)", to: "Nanometers (nm)", factor: 1000, cat: "Length" },
  { slug: "miles-to-meters-converter", from: "Miles (mi)", to: "Meters (m)", factor: 1609.344, cat: "Length" },
  { slug: "nautical-miles-to-feet", from: "Nautical Miles (nmi)", to: "Feet (ft)", factor: 6076.115486, cat: "Length" },
  { slug: "parsecs-to-km-astronomy", from: "Parsecs (pc)", to: "Trillion km", factor: 30.85677581, cat: "Length" },
  { slug: "px-to-em-16px-base", from: "CSS Pixels (px)", to: "em / rem (16px base)", factor: 0.0625, cat: "Typography" },

  // Mass & Weight (15)
  { slug: "kg-to-grams-converter", from: "Kilograms (kg)", to: "Grams (g)", factor: 1000, cat: "Mass" },
  { slug: "grams-to-mg-converter", from: "Grams (g)", to: "Milligrams (mg)", factor: 1000, cat: "Mass" },
  { slug: "ounces-to-pounds-converter", from: "Ounces (oz)", to: "Pounds (lb)", factor: 0.0625, cat: "Mass" },
  { slug: "pounds-to-grams-converter", from: "Pounds (lb)", to: "Grams (g)", factor: 453.59237, cat: "Mass" },
  { slug: "pounds-to-tons-us", from: "Pounds (lb)", to: "US Short Tons", factor: 0.0005, cat: "Mass" },
  { slug: "kg-to-metric-tonnes", from: "Kilograms (kg)", to: "Metric Tonnes (t)", factor: 0.001, cat: "Mass" },
  { slug: "stone-to-kg-uk", from: "UK Stone (st)", to: "Kilograms (kg)", factor: 6.35029318, cat: "Mass" },
  { slug: "carats-to-milligrams-gem", from: "Carats (ct)", to: "Milligrams (mg)", factor: 200, cat: "Mass" },
  { slug: "troy-ounces-to-ounces-av", from: "Troy Ounces (ozt)", to: "Avoirdupois Ounces (oz)", factor: 1.097142857, cat: "Mass" },
  { slug: "grams-to-carats-gem", from: "Grams (g)", to: "Carats (ct)", factor: 5, cat: "Mass" },
  { slug: "tonnes-to-pounds-converter", from: "Metric Tonnes (t)", to: "Pounds (lb)", factor: 2204.622622, cat: "Mass" },
  { slug: "quintal-to-pounds-grain", from: "Quintals (100 kg)", to: "Pounds (lb)", factor: 220.4622622, cat: "Mass" },
  { slug: "micrograms-to-nanograms", from: "Micrograms (µg)", to: "Nanograms (ng)", factor: 1000, cat: "Mass" },
  { slug: "grains-to-ounces-weight", from: "Grains (gr)", to: "Ounces (oz)", factor: 0.002285714, cat: "Mass" },
  { slug: "tola-to-ounces-gold", from: "Tola (11.664 g)", to: "Troy Ounces (ozt)", factor: 0.375, cat: "Mass" },

  // Volume & Capacity (18)
  { slug: "liters-to-ml-converter", from: "Liters (L)", to: "Milliliters (mL)", factor: 1000, cat: "Volume" },
  { slug: "liters-to-cubic-meters", from: "Liters (L)", to: "Cubic Meters (m³)", factor: 0.001, cat: "Volume" },
  { slug: "liters-to-cubic-feet", from: "Liters (L)", to: "Cubic Feet (ft³)", factor: 0.035314667, cat: "Volume" },
  { slug: "us-gallons-to-quarts", from: "US Gallons (gal)", to: "US Quarts (qt)", factor: 4, cat: "Volume" },
  { slug: "us-gallons-to-pints", from: "US Gallons (gal)", to: "US Pints (pt)", factor: 8, cat: "Volume" },
  { slug: "us-gallons-to-fl-oz", from: "US Gallons (gal)", to: "US Fluid Ounces (fl oz)", factor: 128, cat: "Volume" },
  { slug: "us-cups-to-fl-oz", from: "US Cups", to: "US Fluid Ounces (fl oz)", factor: 8, cat: "Volume" },
  { slug: "us-cups-to-tablespoons", from: "US Cups", to: "Tablespoons (tbsp)", factor: 16, cat: "Volume" },
  { slug: "tablespoons-to-teaspoons", from: "Tablespoons (tbsp)", to: "Teaspoons (tsp)", factor: 3, cat: "Volume" },
  { slug: "cubic-feet-to-us-gallons", from: "Cubic Feet (ft³)", to: "US Gallons (gal)", factor: 7.48051948, cat: "Volume" },
  { slug: "cubic-meters-to-us-gallons", from: "Cubic Meters (m³)", to: "US Gallons (gal)", factor: 264.172052, cat: "Volume" },
  { slug: "uk-pints-to-ml-imperial", from: "UK Imperial Pints", to: "Milliliters (mL)", factor: 568.26125, cat: "Volume" },
  { slug: "uk-gallons-to-liters", from: "UK Imperial Gallons", to: "Liters (L)", factor: 4.54609, cat: "Volume" },
  { slug: "ml-to-cubic-cm-cc", from: "Milliliters (mL)", to: "Cubic Centimeters (cc)", factor: 1, cat: "Volume" },
  { slug: "liters-to-us-cups", from: "Liters (L)", to: "US Cups", factor: 4.226752838, cat: "Volume" },
  { slug: "cubic-yards-to-cubic-feet", from: "Cubic Yards (yd³)", to: "Cubic Feet (ft³)", factor: 27, cat: "Volume" },
  { slug: "cubic-inches-to-ml", from: "Cubic Inches (in³)", to: "Milliliters (mL)", factor: 16.387064, cat: "Volume" },
  { slug: "acre-feet-to-us-gallons", from: "Acre-Feet", to: "Million US Gallons", factor: 0.325851427, cat: "Volume" },

  // Area (12)
  { slug: "sq-meters-to-sq-cm", from: "Square Meters (m²)", to: "Square Centimeters (cm²)", factor: 10000, cat: "Area" },
  { slug: "sq-km-to-hectares", from: "Square Kilometers (km²)", to: "Hectares (ha)", factor: 100, cat: "Area" },
  { slug: "sq-miles-to-acres", from: "Square Miles (mi²)", to: "Acres (ac)", factor: 640, cat: "Area" },
  { slug: "acres-to-sq-feet", from: "Acres (ac)", to: "Square Feet (ft²)", factor: 43560, cat: "Area" },
  { slug: "acres-to-sq-yards", from: "Acres (ac)", to: "Square Yards (yd²)", factor: 4840, cat: "Area" },
  { slug: "hectares-to-sq-meters", from: "Hectares (ha)", to: "Square Meters (m²)", factor: 10000, cat: "Area" },
  { slug: "sq-feet-to-sq-inches", from: "Square Feet (ft²)", to: "Square Inches (in²)", factor: 144, cat: "Area" },
  { slug: "sq-yards-to-sq-meters", from: "Square Yards (yd²)", to: "Square Meters (m²)", factor: 0.83612736, cat: "Area" },
  { slug: "sq-mm-to-sq-inches", from: "Square Millimeters (mm²)", to: "Square Inches (in²)", factor: 0.001550003, cat: "Area" },
  { slug: "circular-mils-to-mm2-wire", from: "Circular Mils (kcmil)", to: "mm² Wire Cross-Section", factor: 0.506707479, cat: "Area" },
  { slug: "guntha-to-acres-india", from: "Guntha (1,089 sq.ft)", to: "Acres (ac)", factor: 0.025, cat: "Area" },
  { slug: "bigha-pucca-to-acres", from: "Pucca Bigha (27,225 sq.ft)", to: "Acres (ac)", factor: 0.625, cat: "Area" },

  // Speed, Time, Energy, Power, Pressure, Data (57)
  { slug: "kmh-to-meters-per-sec", from: "Kilometers/Hour (km/h)", to: "Meters/Second (m/s)", factor: 0.277777778, cat: "Speed" },
  { slug: "mph-to-feet-per-sec", from: "Miles/Hour (mph)", to: "Feet/Second (ft/s)", factor: 1.466666667, cat: "Speed" },
  { slug: "knots-to-mph-marine", from: "Knots (kn)", to: "Miles/Hour (mph)", factor: 1.150779448, cat: "Speed" },
  { slug: "knots-to-meters-per-sec", from: "Knots (kn)", to: "Meters/Second (m/s)", factor: 0.514444444, cat: "Speed" },
  { slug: "pace-min-km-to-min-mile", from: "Minutes/km Pace", to: "Minutes/Mile Pace", factor: 1.609344, cat: "Speed" },
  { slug: "hours-to-seconds-converter", from: "Hours (hr)", to: "Seconds (s)", factor: 3600, cat: "Time" },
  { slug: "minutes-to-milliseconds", from: "Minutes (min)", to: "Milliseconds (ms)", factor: 60000, cat: "Time" },
  { slug: "days-to-seconds-converter", from: "Days (d)", to: "Seconds (s)", factor: 86400, cat: "Time" },
  { slug: "months-avg-to-days", from: "Months (Avg 30.4375d)", to: "Days (d)", factor: 30.4375, cat: "Time" },
  { slug: "years-to-hours-converter", from: "Years (365.25d)", to: "Hours (hr)", factor: 8766, cat: "Time" },
  { slug: "decades-to-days-converter", from: "Decades (10 yrs)", to: "Days (d)", factor: 3652.5, cat: "Time" },
  { slug: "centuries-to-years-conv", from: "Centuries", to: "Years", factor: 100, cat: "Time" },
  { slug: "joules-to-calories-therm", from: "Joules (J)", to: "Calories (cal)", factor: 0.239005736, cat: "Energy" },
  { slug: "joules-to-btu-energy", from: "Joules (J)", to: "BTU (IT)", factor: 0.000947817, cat: "Energy" },
  { slug: "joules-to-watt-hours", from: "Joules (J)", to: "Watt-Hours (Wh)", factor: 0.000277778, cat: "Energy" },
  { slug: "watt-hours-to-mah-37v", from: "Watt-Hours (Wh @ 3.7V)", to: "Milliamp-Hours (mAh)", factor: 270.27027, cat: "Energy" },
  { slug: "watt-hours-to-mah-5v", from: "Watt-Hours (Wh @ 5V USB)", to: "Milliamp-Hours (mAh)", factor: 200, cat: "Energy" },
  { slug: "watt-hours-to-mah-12v", from: "Watt-Hours (Wh @ 12V)", to: "Amp-Hours (Ah)", factor: 0.083333333, cat: "Energy" },
  { slug: "gigajoules-to-kwh-conv", from: "Gigajoules (GJ)", to: "Kilowatt-Hours (kWh)", factor: 277.777778, cat: "Energy" },
  { slug: "megawatt-hours-to-btu", from: "Megawatt-Hours (MWh)", to: "Million BTU (MMBTU)", factor: 3.412141633, cat: "Energy" },
  { slug: "watts-to-btu-per-hr", from: "Watts (W)", to: "BTU / Hour", factor: 3.412141633, cat: "Power" },
  { slug: "kw-to-mechanical-hp", from: "Kilowatts (kW)", to: "Mechanical Horsepower (hp)", factor: 1.34102209, cat: "Power" },
  { slug: "kw-to-metric-ps-cv", from: "Kilowatts (kW)", to: "Metric Horsepower (PS)", factor: 1.359621617, cat: "Power" },
  { slug: "mw-to-watts-converter", from: "Megawatts (MW)", to: "Watts (W)", factor: 1000000, cat: "Power" },
  { slug: "pascals-to-bar-pressure", from: "Kilopascals (kPa)", to: "Bar", factor: 0.01, cat: "Pressure" },
  { slug: "bar-to-atm-pressure", from: "Bar", to: "Standard Atmospheres (atm)", factor: 0.986923267, cat: "Pressure" },
  { slug: "psi-to-inhg-vacuum", from: "PSI (lb/in²)", to: "Inches of Mercury (inHg)", factor: 2.036020658, cat: "Pressure" },
  { slug: "psi-to-ft-water-head", from: "PSI (lb/in²)", to: "Feet of Water Head", factor: 2.30665873, cat: "Pressure" },
  { slug: "bar-to-meters-water-head", from: "Bar", to: "Meters of Water Head", factor: 10.1971621, cat: "Pressure" },
  { slug: "torr-to-pascals-vacuum", from: "Torr (mmHg)", to: "Pascals (Pa)", factor: 133.3223684, cat: "Pressure" },
  { slug: "bytes-to-bits-converter", from: "Bytes (B)", to: "Bits (b)", factor: 8, cat: "Data" },
  { slug: "megabytes-to-kilobytes", from: "Megabytes (MB, 1000²)", to: "Kilobytes (KB)", factor: 1000, cat: "Data" },
  { slug: "gigabytes-to-megabytes", from: "Gigabytes (GB, 1000³)", to: "Megabytes (MB)", factor: 1000, cat: "Data" },
  { slug: "terabytes-to-gigabytes", from: "Terabytes (TB, 1000⁴)", to: "Gigabytes (GB)", factor: 1000, cat: "Data" },
  { slug: "petabytes-to-terabytes", from: "Petabytes (PB, 1000⁵)", to: "Terabytes (TB)", factor: 1000, cat: "Data" },
  { slug: "mebibytes-to-megabytes", from: "Mebibytes (MiB, 1024²)", to: "Megabytes (MB, 1000²)", factor: 1.048576, cat: "Data" },
  { slug: "kbps-to-kbytes-sec", from: "Kilobits/sec (kbps)", to: "Kilobytes/sec (KB/s)", factor: 0.125, cat: "Data" },
  { slug: "tbps-to-gbps-backbone", from: "Terabits/sec (Tbps)", to: "Gigabits/sec (Gbps)", factor: 1000, cat: "Data" },
  { slug: "radians-to-revolutions", from: "Radians (rad)", to: "Full Revolutions (turns)", factor: 0.159154943, cat: "Angle" },
  { slug: "degrees-to-mils-nato", from: "Degrees (°)", to: "NATO Artillery Mils (6400)", factor: 17.77777778, cat: "Angle" },
  { slug: "l-per-100km-to-km-per-l", from: "km/Liter", to: "Miles/UK Gallon", factor: 2.824809363, cat: "Fuel" },
  { slug: "liters-sec-to-m3-hr", from: "Liters/Second (L/s)", to: "Cubic Meters/Hour (m³/h)", factor: 3.6, cat: "Flow" },
  { slug: "gpm-to-cfs-hydrology", from: "US Gallons/Min (GPM)", to: "Cubic Feet/Sec (CFS)", factor: 0.002228009, cat: "Flow" },
  { slug: "scfm-to-nm3-hr-pneumatic", from: "SCFM (68°F)", to: "Nm³/hr (0°C)", factor: 1.608, cat: "Flow" },
  { slug: "coulombs-to-amp-hours", from: "Amp-Hours (Ah)", to: "Coulombs (C)", factor: 3600, cat: "Electricity" },
  { slug: "farads-to-microfarads", from: "Farads (F)", to: "Microfarads (µF)", factor: 1000000, cat: "Electricity" },
  { slug: "microfarads-to-picofarads", from: "Microfarads (µF)", to: "Picofarads (pF)", factor: 1000000, cat: "Electricity" },
  { slug: "henries-to-millihenries", from: "Henries (H)", to: "Millihenries (mH)", factor: 1000, cat: "Electricity" },
  { slug: "webers-to-maxwells-flux", from: "Webers (Wb)", to: "Maxwells (Mx)", factor: 100000000, cat: "Electricity" },
  { slug: "siemens-to-millisiemens", from: "Siemens (S)", to: "Millisiemens (mS)", factor: 1000, cat: "Electricity" },
  { slug: "mhz-to-ghz-frequency", from: "Megahertz (MHz)", to: "Gigahertz (GHz)", factor: 0.001, cat: "Frequency" },
  { slug: "ghz-to-terahertz-optics", from: "Gigahertz (GHz)", to: "Terahertz (THz)", factor: 0.001, cat: "Frequency" },
  { slug: "ppm-to-percent-conc", from: "Parts per Million (ppm)", to: "Percent (%)", factor: 0.0001, cat: "Concentration" },
  { slug: "ppb-to-ppm-conc", from: "Parts per Billion (ppb)", to: "Parts per Million (ppm)", factor: 0.001, cat: "Concentration" },
  { slug: "mg-dl-to-mmol-l-glucose", from: "Blood Glucose (mg/dL)", to: "mmol/L", factor: 0.0555, cat: "Medical" },
  { slug: "mg-dl-to-mmol-l-chol", from: "Cholesterol (mg/dL)", to: "mmol/L", factor: 0.02586, cat: "Medical" },
  { slug: "diopters-to-focal-cm", from: "Optical Power (Diopters)", to: "Focal Power (m⁻¹)", factor: 1, cat: "Optics" },
];

export const global1000LifestyleUnits2: CalcToolDef[] = UNITS_2.map((u) =>
  calcDef({
    slug: u.slug,
    hub: "lifestyle",
    title: `${u.from} to ${u.to} Converter`,
    description: `Convert ${u.from} to ${u.to} and back with exact ${u.cat.toLowerCase()} conversion factors.`,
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
