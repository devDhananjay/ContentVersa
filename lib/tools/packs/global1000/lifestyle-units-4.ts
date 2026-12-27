import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

const UNITS_4: Array<{ slug: string; from: string; to: string; factor: number; cat: string }> = [
  { slug: "inches-to-meters-converter", from: "Inches (in)", to: "Meters (m)", factor: 0.0254, cat: "Length" },
  { slug: "yards-to-cm-converter", from: "Yards (yd)", to: "Centimeters (cm)", factor: 91.44, cat: "Length" },
  { slug: "feet-to-mm-converter", from: "Feet (ft)", to: "Millimeters (mm)", factor: 304.8, cat: "Length" },
  { slug: "miles-to-feet-converter", from: "Miles (mi)", to: "Feet (ft)", factor: 5280, cat: "Length" },
  { slug: "miles-to-yards-converter", from: "Miles (mi)", to: "Yards (yd)", factor: 1760, cat: "Length" },
  { slug: "nautical-miles-to-meters", from: "Nautical Miles (nmi)", to: "Meters (m)", factor: 1852, cat: "Length" },
  { slug: "cm-to-microns-converter", from: "Centimeters (cm)", to: "Micrometers (µm)", factor: 10000, cat: "Length" },
  { slug: "km-to-cm-converter", from: "Kilometers (km)", to: "Centimeters (cm)", factor: 100000, cat: "Length" },
  { slug: "kg-to-milligrams-converter", from: "Kilograms (kg)", to: "Milligrams (mg)", factor: 1000000, cat: "Mass" },
  { slug: "grams-to-micrograms-conv", from: "Grams (g)", to: "Micrograms (µg)", factor: 1000000, cat: "Mass" },
  { slug: "short-tons-to-pounds-us", from: "US Short Tons", to: "Pounds (lb)", factor: 2000, cat: "Mass" },
  { slug: "long-tons-to-pounds-uk", from: "UK Long Tons", to: "Pounds (lb)", factor: 2240, cat: "Mass" },
  { slug: "short-tons-to-kg-us", from: "US Short Tons", to: "Kilograms (kg)", factor: 907.18474, cat: "Mass" },
  { slug: "long-tons-to-kg-uk", from: "UK Long Tons", to: "Kilograms (kg)", factor: 1016.046909, cat: "Mass" },
  { slug: "ounces-to-mg-converter", from: "Ounces (oz)", to: "Milligrams (mg)", factor: 28349.52313, cat: "Mass" },
  { slug: "carat-to-mg-gemstone", from: "Metric Carats (ct)", to: "Grams (g)", factor: 0.2, cat: "Mass" },
  { slug: "liters-to-fl-oz-us", from: "Liters (L)", to: "US Fluid Ounces (fl oz)", factor: 33.8140227, cat: "Volume" },
  { slug: "liters-to-pints-us", from: "Liters (L)", to: "US Pints (pt)", factor: 2.113376419, cat: "Volume" },
  { slug: "liters-to-quarts-us", from: "Liters (L)", to: "US Quarts (qt)", factor: 1.056688209, cat: "Volume" },
  { slug: "ml-to-fl-oz-uk", from: "Milliliters (mL)", to: "UK Fluid Ounces", factor: 0.03519508, cat: "Volume" },
  { slug: "us-quarts-to-cups", from: "US Quarts (qt)", to: "US Cups", factor: 4, cat: "Volume" },
  { slug: "us-pints-to-cups", from: "US Pints (pt)", to: "US Cups", factor: 2, cat: "Volume" },
  { slug: "fl-oz-to-tablespoons", from: "US Fluid Ounces (fl oz)", to: "Tablespoons (tbsp)", factor: 2, cat: "Volume" },
  { slug: "fl-oz-to-teaspoons", from: "US Fluid Ounces (fl oz)", to: "Teaspoons (tsp)", factor: 6, cat: "Volume" },
  { slug: "cubic-cm-to-cubic-inches", from: "Cubic Centimeters (cm³)", to: "Cubic Inches (in³)", factor: 0.061023744, cat: "Volume" },
  { slug: "cubic-meters-to-liters", from: "Cubic Meters (m³)", to: "Liters (L)", factor: 1000, cat: "Volume" },
  { slug: "sq-meters-to-sq-feet-conv", from: "Square Meters (m²)", to: "Square Feet (ft²)", factor: 10.76391042, cat: "Area" },
  { slug: "sq-feet-to-sq-cm-conv", from: "Square Feet (ft²)", to: "Square Centimeters (cm²)", factor: 929.0304, cat: "Area" },
  { slug: "sq-miles-to-hectares", from: "Square Miles (mi²)", to: "Hectares (ha)", factor: 258.998811, cat: "Area" },
  { slug: "sq-km-to-acres-land", from: "Square Kilometers (km²)", to: "Acres (ac)", factor: 247.1053815, cat: "Area" },
  { slug: "hours-to-minutes-conv", from: "Hours (hr)", to: "Minutes (min)", factor: 60, cat: "Time" },
  { slug: "weeks-to-hours-conv", from: "Weeks (wk)", to: "Hours (hr)", factor: 168, cat: "Time" },
  { slug: "weeks-to-minutes-conv", from: "Weeks (wk)", to: "Minutes (min)", factor: 10080, cat: "Time" },
  { slug: "seconds-to-microseconds", from: "Seconds (s)", to: "Microseconds (µs)", factor: 1000000, cat: "Time" },
  { slug: "seconds-to-nanoseconds", from: "Seconds (s)", to: "Nanoseconds (ns)", factor: 1000000000, cat: "Time" },
  { slug: "days-to-minutes-conv", from: "Days (d)", to: "Minutes (min)", factor: 1440, cat: "Time" },
  { slug: "kwh-to-calories-kcal", from: "Kilowatt-Hours (kWh)", to: "Food Calories (kcal)", factor: 860.42065, cat: "Energy" },
  { slug: "btu-to-calories-therm", from: "BTU (IT)", to: "Calories (cal)", factor: 251.995761, cat: "Energy" },
  { slug: "ft-lbf-to-joules-mech", from: "Foot-Pounds Force (ft·lbf)", to: "Joules (J)", factor: 1.355817948, cat: "Energy" },
  { slug: "hp-to-btu-per-hr", from: "Mechanical Horsepower (hp)", to: "BTU / Hour", factor: 2544.433578, cat: "Power" },
  { slug: "watts-to-ft-lbf-sec", from: "Watts (W)", to: "ft·lbf / Second", factor: 0.737562149, cat: "Power" },
  { slug: "pascals-to-psi-pressure", from: "Pascals (Pa)", to: "PSI (lb/in²)", factor: 0.000145038, cat: "Pressure" },
  { slug: "mpa-to-bar-pressure", from: "Megapascals (MPa)", to: "Bar", factor: 10, cat: "Pressure" },
  { slug: "atm-to-psi-pressure", from: "Atmospheres (atm)", to: "PSI (lb/in²)", factor: 14.69594878, cat: "Pressure" },
  { slug: "atm-to-mmhg-pressure", from: "Atmospheres (atm)", to: "mmHg (Torr)", factor: 760, cat: "Pressure" },
  { slug: "mmhg-to-psi-pressure", from: "mmHg (Torr)", to: "PSI (lb/in²)", factor: 0.019336775, cat: "Pressure" },
  { slug: "kilobytes-to-bytes-dec", from: "Kilobytes (KB, 1000)", to: "Bytes (B)", factor: 1000, cat: "Data" },
  { slug: "kibibytes-to-bytes-bin", from: "Kibibytes (KiB, 1024)", to: "Bytes (B)", factor: 1024, cat: "Data" },
  { slug: "gibibytes-to-mebibytes", from: "Gibibytes (GiB)", to: "Mebibytes (MiB)", factor: 1024, cat: "Data" },
  { slug: "tebibytes-to-gibibytes", from: "Tebibytes (TiB)", to: "Gibibytes (GiB)", factor: 1024, cat: "Data" },
  { slug: "mbps-to-kbps-network", from: "Megabits/sec (Mbps)", to: "Kilobits/sec (kbps)", factor: 1000, cat: "Data" },
  { slug: "gbps-to-mbps-network", from: "Gigabits/sec (Gbps)", to: "Megabits/sec (Mbps)", factor: 1000, cat: "Data" },
  { slug: "hz-to-khz-frequency", from: "Hertz (Hz)", to: "Kilohertz (kHz)", factor: 0.001, cat: "Frequency" },
  { slug: "khz-to-mhz-frequency", from: "Kilohertz (kHz)", to: "Megahertz (MHz)", factor: 0.001, cat: "Frequency" },
  { slug: "volts-to-millivolts", from: "Volts (V)", to: "Millivolts (mV)", factor: 1000, cat: "Electricity" },
  { slug: "amps-to-milliamps", from: "Amperes (A)", to: "Milliamperes (mA)", factor: 1000, cat: "Electricity" },
  { slug: "ohms-to-kilohms", from: "Ohms (Ω)", to: "Kilohms (kΩ)", factor: 0.001, cat: "Electricity" },
  { slug: "kilohms-to-megohms", from: "Kilohms (kΩ)", to: "Megohms (MΩ)", factor: 0.001, cat: "Electricity" },
  { slug: "kw-to-va-unity-pf", from: "Kilowatts (kW)", to: "Watts (W)", factor: 1000, cat: "Electricity" },
  { slug: "radians-to-arcseconds", from: "Radians (rad)", to: "Arcseconds (″)", factor: 206264.8062, cat: "Angle" },
];

export const global1000LifestyleUnits4: CalcToolDef[] = UNITS_4.map((u) =>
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
