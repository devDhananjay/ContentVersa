import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

const UNITS_5: Array<{ slug: string; from: string; to: string; factor: number; cat: string }> = [
  // Photography, Optics & Display (20)
  { slug: "inches-to-pixels-96dpi", from: "Inches (in @ 96 DPI)", to: "CSS Pixels (px)", factor: 96, cat: "Design" },
  { slug: "inches-to-pixels-300dpi", from: "Inches (in @ 300 DPI)", to: "Print Pixels (px)", factor: 300, cat: "Print" },
  { slug: "cm-to-pixels-300dpi", from: "Centimeters (cm @ 300 DPI)", to: "Print Pixels (px)", factor: 118.1102362, cat: "Print" },
  { slug: "cm-to-pixels-96dpi", from: "Centimeters (cm @ 96 DPI)", to: "Screen Pixels (px)", factor: 37.79527559, cat: "Design" },
  { slug: "mm-to-points-typography", from: "Millimeters (mm)", to: "Typography Points (pt)", factor: 2.834645669, cat: "Typography" },
  { slug: "points-to-picas-print", from: "Typography Points (pt)", to: "Print Picas (pc)", factor: 0.083333333, cat: "Typography" },
  { slug: "rem-to-px-16px-base", from: "CSS rem (16px root)", to: "Pixels (px)", factor: 16, cat: "Typography" },
  { slug: "megapixels-to-bytes-rgb24", from: "Megapixels (MP 24-bit RGB)", to: "Uncompressed MB", factor: 3, cat: "Imaging" },
  { slug: "megapixels-to-bytes-raw14", from: "Megapixels (MP 14-bit RAW)", to: "Uncompressed MB", factor: 1.75, cat: "Imaging" },
  { slug: "lumens-to-watts-led-equiv", from: "LED Lumens (lm @ 100 lm/W)", to: "Estimated LED Watts (W)", factor: 0.01, cat: "Lighting" },
  { slug: "watts-incandescent-to-led", from: "Incandescent Watts (W)", to: "Equivalent LED Watts (W)", factor: 0.14, cat: "Lighting" },
  { slug: "mired-to-kelvin-color-temp", from: "Color Temp Mireds (10⁶/K)", to: "Inverse Mireds", factor: 1, cat: "Lighting" },

  // Fuel, Aviation, Marine & Auto (25)
  { slug: "nautical-miles-to-statute-mi", from: "Nautical Miles (nmi)", to: "Statute Miles (mi)", factor: 1.150779448, cat: "Aviation" },
  { slug: "knots-to-feet-per-sec", from: "Knots (kn)", to: "Feet/Second (ft/s)", factor: 1.687809857, cat: "Aviation" },
  { slug: "feet-min-to-meters-sec-climb", from: "Feet/Minute (fpm Climb)", to: "Meters/Second (m/s)", factor: 0.00508, cat: "Aviation" },
  { slug: "flight-level-fl-to-meters", from: "Flight Level (FL, 100 ft)", to: "Meters Altitude (m)", factor: 30.48, cat: "Aviation" },
  { slug: "avgas-gallons-to-pounds", from: "Avgas 100LL (US Gallons)", to: "Fuel Weight (lbs)", factor: 6.01, cat: "Aviation" },
  { slug: "jet-a-gallons-to-pounds", from: "Jet-A Fuel (US Gallons)", to: "Fuel Weight (lbs)", factor: 6.79, cat: "Aviation" },
  { slug: "jet-a-liters-to-kg", from: "Jet-A Fuel (Liters)", to: "Fuel Mass (kg)", factor: 0.804, cat: "Aviation" },
  { slug: "gasoline-gallons-to-kg-co2", from: "Gasoline Burned (US Gal)", to: "CO₂ Emitted (kg)", factor: 8.887, cat: "Emissions" },
  { slug: "diesel-gallons-to-kg-co2", from: "Diesel Burned (US Gal)", to: "CO₂ Emitted (kg)", factor: 10.18, cat: "Emissions" },
  { slug: "petrol-liters-to-kg-co2", from: "Petrol Burned (Liters)", to: "CO₂ Emitted (kg)", factor: 2.31, cat: "Emissions" },
  { slug: "diesel-liters-to-kg-co2", from: "Diesel Burned (Liters)", to: "CO₂ Emitted (kg)", factor: 2.68, cat: "Emissions" },
  { slug: "natural-gas-ccf-to-therms", from: "Natural Gas CCF (100 cu.ft)", to: "Therms", factor: 1.037, cat: "Energy" },
  { slug: "natural-gas-m3-to-kwh", from: "Natural Gas (m³)", to: "kWh Equivalent", factor: 10.55, cat: "Energy" },
  { slug: "lpg-kg-to-liters-india", from: "LPG Gas (kg)", to: "Liquid Liters (L)", factor: 1.96, cat: "Energy" },
  { slug: "cng-kg-to-scm-gas", from: "CNG Mass (kg)", to: "Standard Cubic Meters (SCM)", factor: 1.39, cat: "Energy" },

  // Agriculture, Construction, Surveying & Forestry (25)
  { slug: "acres-to-sq-chains-survey", from: "Acres (ac)", to: "Square Chains", factor: 10, cat: "Surveying" },
  { slug: "sections-to-acres-plss", from: "PLSS Sections (1 sq.mi)", to: "Acres (ac)", factor: 640, cat: "Surveying" },
  { slug: "townships-to-sq-miles", from: "PLSS Townships", to: "Square Miles (mi²)", factor: 36, cat: "Surveying" },
  { slug: "links-gunter-to-inches", from: "Gunter's Links", to: "Inches (in)", factor: 7.92, cat: "Surveying" },
  { slug: "bushels-corn-to-pounds", from: "Corn / Rye (US Bushels)", to: "Pounds (lb)", factor: 56, cat: "Agriculture" },
  { slug: "bushels-wheat-soy-to-pounds", from: "Wheat / Soybeans (Bushels)", to: "Pounds (lb)", factor: 60, cat: "Agriculture" },
  { slug: "bushels-oats-to-pounds", from: "Oats (US Bushels)", to: "Pounds (lb)", factor: 32, cat: "Agriculture" },
  { slug: "bushels-barley-to-pounds", from: "Barley (US Bushels)", to: "Pounds (lb)", factor: 48, cat: "Agriculture" },
  { slug: "cwt-hundredweight-to-kg", from: "US Hundredweight (cwt)", to: "Kilograms (kg)", factor: 45.359237, cat: "Agriculture" },
  { slug: "kg-ha-to-lb-acre-yield", from: "kg / Hectare", to: "lb / Acre", factor: 0.892179, cat: "Agriculture" },
  { slug: "tonnes-ha-to-bushels-acre-corn", from: "Metric Tonnes/ha (Corn)", to: "Bushels/Acre", factor: 15.932, cat: "Agriculture" },
  { slug: "cubic-meters-to-board-feet", from: "Cubic Meters (m³)", to: "Board Feet (lumber)", factor: 423.776001, cat: "Forestry" },
  { slug: "hoppus-feet-to-cubic-meters", from: "Hoppus Feet (Timber)", to: "Cubic Meters (m³)", factor: 0.036054, cat: "Forestry" },
  { slug: "rebar-tons-to-kg-steel", from: "Metric Tonnes Steel", to: "Kilograms (kg)", factor: 1000, cat: "Construction" },
  { slug: "cement-50kg-bags-to-tonnes", from: "50 kg Cement Bags", to: "Metric Tonnes (t)", factor: 0.05, cat: "Construction" },

  // Chemistry, Water, Flow & Industrial (30)
  { slug: "gpg-water-hardness-to-ppm", from: "Grains/Gallon (gpg Hardness)", to: "ppm (mg/L CaCO₃)", factor: 17.118, cat: "Water" },
  { slug: "french-degrees-fh-to-ppm", from: "French Degrees (°fH)", to: "ppm CaCO₃", factor: 10, cat: "Water" },
  { slug: "german-degrees-dh-to-ppm", from: "German Degrees (°dH)", to: "ppm CaCO₃", factor: 17.848, cat: "Water" },
  { slug: "ec-us-cm-to-tds-ppm-500", from: "Conductivity (µS/cm @ 0.5)", to: "TDS (ppm)", factor: 0.5, cat: "Water" },
  { slug: "mg-l-to-percent-solution", from: "mg/L (ppm aqueous)", to: "Weight/Vol Percent (%)", factor: 0.0001, cat: "Chemistry" },
  { slug: "g-l-to-percent-w-v", from: "Grams/Liter (g/L)", to: "Percent (% w/v)", factor: 0.1, cat: "Chemistry" },
  { slug: "ug-ml-to-mg-l-conc", from: "µg/mL", to: "mg/L", factor: 1, cat: "Chemistry" },
  { slug: "normality-h2so4-to-molarity", from: "H₂SO₄ Normality (N)", to: "Molarity (M)", factor: 0.5, cat: "Chemistry" },
  { slug: "psi-to-bar-hydraulic", from: "PSI (lb/in²)", to: "Bar", factor: 0.068947573, cat: "Pressure" },
  { slug: "psi-to-kpa-pneumatic", from: "PSI (lb/in²)", to: "Kilopascals (kPa)", factor: 6.894757293, cat: "Pressure" },
  { slug: "bar-to-kpa-pressure", from: "Bar", to: "Kilopascals (kPa)", factor: 100, cat: "Pressure" },
  { slug: "mbar-to-psi-weather", from: "Millibars (mbar / hPa)", to: "PSI (lb/in²)", factor: 0.014503774, cat: "Pressure" },
  { slug: "gpa-to-psi-materials", from: "Gigapascals (GPa)", to: "Million PSI (Mpsi)", factor: 0.145037738, cat: "Pressure" },
  { slug: "scfh-to-lpm-gas", from: "SCFH (cu.ft/hr)", to: "Liters/Min (L/min)", factor: 0.471947443, cat: "Flow" },
  { slug: "m3-s-to-gpm-civil", from: "Cubic Meters/Sec (m³/s)", to: "US Gallons/Min (GPM)", factor: 15850.3231, cat: "Flow" },
  { slug: "m3-hr-to-gpm-pump", from: "Cubic Meters/Hour (m³/h)", to: "US Gallons/Min (GPM)", factor: 4.402867539, cat: "Flow" },
  { slug: "l-hr-to-gph-dosing", from: "Liters/Hour (L/h)", to: "US Gallons/Hour (GPH)", factor: 0.264172052, cat: "Flow" },
  { slug: "mgd-to-mld-water-plant", from: "Million Gal/Day (MGD)", to: "Million Liters/Day (MLD)", factor: 3.785411784, cat: "Flow" },
  { slug: "curies-to-gigabecquerels", from: "Curies (Ci)", to: "Gigabecquerels (GBq)", factor: 37, cat: "Radiation" },
  { slug: "rem-to-millisieverts", from: "Rem", to: "Millisieverts (mSv)", factor: 10, cat: "Radiation" },
  { slug: "sieverts-to-rem-dose", from: "Sieverts (Sv)", to: "Rem", factor: 100, cat: "Radiation" },

  // Data, Audio, Computing & Daily Ratios (35)
  { slug: "terabytes-to-mebibytes", from: "Terabytes (TB, 10¹²)", to: "Mebibytes (MiB, 2²⁰)", factor: 953674.3164, cat: "Data" },
  { slug: "petabytes-to-gibibytes", from: "Petabytes (PB, 10¹⁵)", to: "Gibibytes (GiB, 2³⁰)", factor: 931322.5746, cat: "Data" },
  { slug: "bytes-per-sec-to-kbps", from: "Bytes/Second (B/s)", to: "Kilobits/Second (kbps)", factor: 0.008, cat: "Data" },
  { slug: "mbytes-sec-to-mbps-net", from: "Megabytes/Sec (MB/s)", to: "Megabits/Sec (Mbps)", factor: 8, cat: "Data" },
  { slug: "gbytes-sec-to-gbps-nvme", from: "Gigabytes/Sec (GB/s)", to: "Gigabits/Sec (Gbps)", factor: 8, cat: "Data" },
  { slug: "ghz-to-ns-clock-period", from: "GHz Clock (×1)", to: "Cycles per Nanosecond", factor: 1, cat: "Computing" },
  { slug: "unix-days-to-seconds", from: "Days", to: "Milliseconds (ms)", factor: 86400000, cat: "Time" },
  { slug: "hours-to-milliseconds", from: "Hours (hr)", to: "Milliseconds (ms)", factor: 3600000, cat: "Time" },
  { slug: "seconds-to-picoseconds", from: "Nanoseconds (ns)", to: "Picoseconds (ps)", factor: 1000, cat: "Time" },
  { slug: "weeks-to-seconds-time", from: "Weeks (wk)", to: "Seconds (s)", factor: 604800, cat: "Time" },
  { slug: "turns-to-degrees-angle", from: "Full Turns (Rotations)", to: "Degrees (°)", factor: 360, cat: "Angle" },
  { slug: "turns-to-radians-angle", from: "Full Turns (Rotations)", to: "Radians (rad)", factor: 6.283185307, cat: "Angle" },
  { slug: "gradians-to-radians-angle", from: "Gradians (gon)", to: "Radians (rad)", factor: 0.015707963, cat: "Angle" },
  { slug: "steradians-to-square-degrees", from: "Steradians (sr)", to: "Square Degrees (deg²)", factor: 3282.80635, cat: "Angle" },
  { slug: "percent-grade-to-permille", from: "Percent (%)", to: "Per Mille (‰)", factor: 10, cat: "Math" },
  { slug: "basis-points-bps-to-percent", from: "Basis Points (bps)", to: "Percent (%)", factor: 0.01, cat: "Finance" },
  { slug: "dozen-to-units-count", from: "Dozens", to: "Units (pcs)", factor: 12, cat: "Counting" },
  { slug: "gross-to-units-count", from: "Gross (12 Dozen)", to: "Units (pcs)", factor: 144, cat: "Counting" },
  { slug: "reams-to-sheets-paper", from: "Paper Reams (500 sheets)", to: "Sheets", factor: 500, cat: "Print" },
  { slug: "score-to-units-count", from: "Scores (20 units)", to: "Units", factor: 20, cat: "Counting" },
  { slug: "karat-to-purity-percent-gold", from: "Gold Karats (0–24K)", to: "Purity Percent (%)", factor: 4.166666667, cat: "Jewelry" },
  { slug: "fineness-ppt-to-karats", from: "Gold Fineness (‰, e.g. 916)", to: "Karats (K)", factor: 0.024, cat: "Jewelry" },
  { slug: "acres-to-bigha-up-standard", from: "Acres (ac)", to: "Pucca Bigha (27,225 sq.ft)", factor: 1.6, cat: "Area" },
  { slug: "hectares-to-bigha-pucca", from: "Hectares (ha)", to: "Pucca Bigha (27,225 sq.ft)", factor: 3.953686, cat: "Area" },
  { slug: "acres-to-guntha-maharashtra", from: "Acres (ac)", to: "Guntha (1,089 sq.ft)", factor: 40, cat: "Area" },
  { slug: "acres-to-cents-south-india", from: "Acres (ac)", to: "Cents (435.6 sq.ft)", factor: 100, cat: "Area" },
  { slug: "hectares-to-cents-land", from: "Hectares (ha)", to: "Cents", factor: 247.1053815, cat: "Area" },
  { slug: "acres-to-marla-punjab", from: "Acres (ac)", to: "Marla (272.25 sq.ft)", factor: 160, cat: "Area" },
  { slug: "acres-to-kanal-punjab", from: "Acres (ac)", to: "Kanal (5,445 sq.ft)", factor: 8, cat: "Area" },
  { slug: "sq-yards-to-sq-feet-gaj", from: "Square Yards / Gaj", to: "Square Feet (sq.ft)", factor: 9, cat: "Area" },
];

export const global1000LifestyleUnits5: CalcToolDef[] = UNITS_5.map((u) =>
  calcDef({
    slug: u.slug,
    hub: "lifestyle",
    title: `${u.from} to ${u.to} Converter`,
    description: `Convert ${u.from} to ${u.to} and reverse with exact ${u.cat.toLowerCase()} conversion factors.`,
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
