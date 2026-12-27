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
  // Computing & Data
  { slug: "terabytes-to-bits-converter", title: "Terabytes (TB) to Bits Converter", from: "TB", to: "Bits", factor: 8e12, def: 1, dec: 0, kw: ["tb to bits", "storage"] },
  { slug: "gigabytes-to-bits-converter", title: "Gigabytes (GB) to Bits Converter", from: "GB", to: "Bits", factor: 8e9, def: 4, dec: 0, kw: ["gb to bits", "data"] },
  { slug: "megabits-to-bytes-converter", title: "Megabits (Mb) to Bytes Converter", from: "Megabits (Mb)", to: "Bytes", factor: 125000, def: 10, dec: 0, kw: ["megabits to bytes", "network"] },
  { slug: "gigabits-to-bytes-converter", title: "Gigabits (Gb) to Bytes Converter", from: "Gigabits (Gb)", to: "Bytes", factor: 1.25e8, def: 1, dec: 0, kw: ["gigabits to bytes", "network"] },
  { slug: "kib-sec-to-mbps-converter", title: "KiB/s to Mbps Network Speed Converter", from: "KiB/s", to: "Mbps", factor: 0.008192, def: 1024, dec: 3, kw: ["kib/s to mbps", "download"] },
  { slug: "mbps-to-kib-sec-converter", title: "Mbps to KiB/s Download Rate Converter", from: "Mbps", to: "KiB/s", factor: 122.0703, def: 50, dec: 1, kw: ["mbps to kib/s", "speed"] },
  { slug: "mib-sec-to-gbps-converter", title: "MiB/s to Gbps Transfer Rate Converter", from: "MiB/s", to: "Gbps", factor: 0.00838861, def: 125, dec: 4, kw: ["mib/s to gbps", "fiber"] },
  { slug: "gbps-to-mib-sec-converter", title: "Gbps to MiB/s Download Speed Converter", from: "Gbps", to: "MiB/s", factor: 119.20929, def: 1, dec: 2, kw: ["gbps to mib/s", "nas"] },

  // Time Cross-Steps
  { slug: "months-30d-to-hours-converter", title: "Months (30d) to Hours Converter", from: "Months (30d)", to: "Hours", factor: 720, def: 3, dec: 0, kw: ["months to hours", "cloud billing 720h"] },
  { slug: "hours-to-months-30d-converter", title: "Hours to Months (30d / 720h) Converter", from: "Hours", to: "Months (30d)", factor: 1 / 720, def: 2160, dec: 2, kw: ["hours to months", "uptime"] },
  { slug: "decades-to-seconds-converter", title: "Decades to Seconds Converter", from: "Decades", to: "Seconds", factor: 315576000, def: 1, dec: 0, kw: ["decades to seconds", "time"] },
  { slug: "centuries-to-minutes-converter", title: "Centuries to Minutes Converter", from: "Centuries", to: "Minutes", factor: 52596000, def: 1, dec: 0, kw: ["centuries to minutes", "time"] },

  // Energy & Power Cross-Steps
  { slug: "mwh-to-megajoules-converter", title: "Megawatt-Hours (MWh) to Megajoules (MJ) Converter", from: "MWh", to: "MJ", factor: 3600, def: 2, dec: 0, kw: ["mwh to mj", "energy"] },
  { slug: "megajoules-to-mwh-converter", title: "Megajoules (MJ) to Megawatt-Hours (MWh) Converter", from: "MJ", to: "MWh", factor: 1 / 3600, def: 7200, dec: 3, kw: ["mj to mwh", "grid"] },
  { slug: "mwh-to-kcal-converter", title: "Megawatt-Hours (MWh) to Kilocalories (kcal) Converter", from: "MWh", to: "kcal", factor: 860420.65, def: 1, dec: 0, kw: ["mwh to kcal", "energy"] },
  { slug: "joules-to-mev-energy-converter", title: "Joules (J) to Megaelectronvolts (MeV) Converter", from: "Joules (J)", to: "MeV", factor: 6.241509e12, def: 1e-10, dec: 1, kw: ["joules to mev", "nuclear"] },
  { slug: "mev-to-joules-energy-converter", title: "Megaelectronvolts (MeV) to Joules (J) Converter", from: "MeV", to: "Joules (J)", factor: 1.6021766e-13, def: 200, dec: 15, kw: ["mev to joules", "fission"] },
  { slug: "btu-to-calories-th-converter", title: "BTU (IT) to Thermochemical Calories (cal) Converter", from: "BTU", to: "Calories (cal)", factor: 252.1644, def: 10, dec: 1, kw: ["btu to calories", "heat"] },
  { slug: "calories-th-to-btu-converter", title: "Thermochemical Calories (cal) to BTU (IT) Converter", from: "Calories (cal)", to: "BTU", factor: 0.00396567, def: 1000, dec: 4, kw: ["calories to btu", "energy"] },
  { slug: "kw-to-ft-lbf-sec-converter", title: "Kilowatts (kW) to ft·lbf/s Mechanical Power Converter", from: "kW", to: "ft·lbf/s", factor: 737.56215, def: 5, dec: 1, kw: ["kw to ft lbf/s", "power"] },
  { slug: "ft-lbf-sec-to-kw-converter", title: "ft·lbf/s to Kilowatts (kW) Mechanical Power Converter", from: "ft·lbf/s", to: "kW", factor: 0.00135582, def: 1000, dec: 4, kw: ["ft lbf/s to kw", "torque speed"] },
  { slug: "tr-to-watts-cooling-converter", title: "Ton of Refrigeration (TR) to Watts (W) Converter", from: "TR", to: "Watts (W)", factor: 3516.8528, def: 1.5, dec: 1, kw: ["tr to watts", "ac cooling"] },
  { slug: "watts-to-tr-cooling-converter", title: "Watts (W) to Ton of Refrigeration (TR) Converter", from: "Watts (W)", to: "TR", factor: 0.000284345, def: 5275, dec: 3, kw: ["watts to tr", "hvac"] },

  // Pressure & Torque Cross-Steps
  { slug: "gpa-to-kpa-pressure-converter", title: "Gigapascals (GPa) to Kilopascals (kPa) Converter", from: "GPa", to: "kPa", factor: 1e6, def: 1.5, dec: 0, kw: ["gpa to kpa", "stress"] },
  { slug: "kpa-to-gpa-pressure-converter", title: "Kilopascals (kPa) to Gigapascals (GPa) Converter", from: "kPa", to: "GPa", factor: 1e-6, def: 500000, dec: 4, kw: ["kpa to gpa", "modulus"] },
  { slug: "gpa-to-atm-pressure-converter", title: "Gigapascals (GPa) to Atmospheres (atm) Converter", from: "GPa", to: "atm", factor: 9869.2327, def: 2, dec: 0, kw: ["gpa to atm", "high pressure"] },
  { slug: "atm-to-gpa-pressure-converter", title: "Atmospheres (atm) to Gigapascals (GPa) Converter", from: "atm", to: "GPa", factor: 0.000101325, def: 10000, dec: 4, kw: ["atm to gpa", "geophysics"] },
  { slug: "mmhg-to-inh2o-pressure-converter", title: "mmHg (Torr) to Inches of Water (inH₂O) Converter", from: "mmHg", to: "inH₂O", factor: 0.5352402, def: 760, dec: 2, kw: ["mmhg to inh2o", "medical ventilator"] },
  { slug: "inh2o-to-mmhg-pressure-converter", title: "Inches of Water (inH₂O) to mmHg (Torr) Converter", from: "inH₂O", to: "mmHg", factor: 1.86832, def: 20, dec: 2, kw: ["inh2o to mmhg", "cpap pressure"] },
  { slug: "torr-to-hpa-pressure-converter", title: "Torr (mmHg) to Hectopascals (hPa) Converter", from: "Torr", to: "hPa", factor: 1.3332237, def: 760, dec: 2, kw: ["torr to hpa", "barometer"] },
  { slug: "hpa-to-torr-pressure-converter", title: "Hectopascals (hPa) to Torr (mmHg) Converter", from: "hPa", to: "Torr", factor: 0.7500617, def: 1013.25, dec: 2, kw: ["hpa to torr", "vacuum"] },
  { slug: "psf-to-bar-load-converter", title: "PSF (lb/ft²) to Bar Pressure Converter", from: "PSF (lb/ft²)", to: "Bar", factor: 0.000478803, def: 1000, dec: 4, kw: ["psf to bar", "load"] },
  { slug: "lbf-in-to-kgf-m-torque-converter", title: "lbf·in to kgf·m Torque Converter", from: "lbf·in", to: "kgf·m", factor: 0.0115212, def: 100, dec: 4, kw: ["lb in to kgf m", "torque"] },
  { slug: "kgf-m-to-lbf-in-torque-converter", title: "kgf·m to lbf·in Torque Converter", from: "kgf·m", to: "lbf·in", factor: 86.796166, def: 2, dec: 2, kw: ["kgf m to lb in", "torque"] },

  // Length, Area, Volume, Mass & Electrical
  { slug: "miles-to-inches-converter", title: "Miles (mi) to Inches (in) Converter", from: "Miles (mi)", to: "Inches (in)", factor: 63360, def: 1, dec: 0, kw: ["miles to inches", "63360"] },
  { slug: "inches-to-miles-converter", title: "Inches (in) to Miles (mi) Converter", from: "Inches (in)", to: "Miles (mi)", factor: 1 / 63360, def: 63360, dec: 4, kw: ["inches to miles", "distance"] },
  { slug: "yards-to-mm-converter", title: "Yards (yd) to Millimeters (mm) Converter", from: "Yards (yd)", to: "mm", factor: 914.4, def: 2, dec: 1, kw: ["yards to mm", "length"] },
  { slug: "mm-to-yards-converter", title: "Millimeters (mm) to Yards (yd) Converter", from: "mm", to: "Yards (yd)", factor: 1 / 914.4, def: 1000, dec: 4, kw: ["mm to yards", "length"] },
  { slug: "sq-miles-to-sq-meters-converter", title: "Square Miles (mi²) to Square Meters (m²) Converter", from: "mi²", to: "m²", factor: 2589988.11, def: 1, dec: 0, kw: ["sq miles to m2", "geography"] },
  { slug: "sq-meters-to-sq-miles-converter", title: "Square Meters (m²) to Square Miles (mi²) Converter", from: "m²", to: "mi²", factor: 3.86102e-7, def: 1000000, dec: 5, kw: ["m2 to sq miles", "area"] },
  { slug: "us-gallons-to-centiliters-converter", title: "US Gallons to Centiliters (cL) Converter", from: "US Gallons", to: "cL", factor: 378.54118, def: 2, dec: 1, kw: ["gallons to cl", "beverage"] },
  { slug: "centiliters-to-us-gallons-converter", title: "Centiliters (cL) to US Gallons Converter", from: "cL", to: "US Gallons", factor: 0.00264172, def: 378.5, dec: 4, kw: ["cl to gallons", "liquid"] },
  { slug: "metric-cups-250ml-to-liters-converter", title: "Metric Cups (250 mL) to Liters (L) Converter", from: "Metric Cups", to: "Liters (L)", factor: 0.25, def: 6, dec: 2, kw: ["metric cups to liters", "baking"] },
  { slug: "liters-to-metric-cups-250ml-converter", title: "Liters (L) to Metric Cups (250 mL) Converter", from: "Liters (L)", to: "Metric Cups", factor: 4, def: 2.5, dec: 1, kw: ["liters to metric cups", "australian cooking"] },
  { slug: "farads-to-nanofarads-converter", title: "Farads (F) to Nanofarads (nF) Converter", from: "Farads (F)", to: "nF", factor: 1e9, def: 0.0001, dec: 0, kw: ["farads to nf", "capacitor"] },
  { slug: "nanofarads-to-farads-converter", title: "Nanofarads (nF) to Farads (F) Converter", from: "nF", to: "Farads (F)", factor: 1e-9, def: 100, dec: 9, kw: ["nf to farads", "electronics"] },
  { slug: "henries-to-nanohenries-converter", title: "Henries (H) to Nanohenries (nH) Converter", from: "Henries (H)", to: "nH", factor: 1e9, def: 0.00001, dec: 0, kw: ["henries to nh", "inductor"] },
  { slug: "nanohenries-to-henries-converter", title: "Nanohenries (nH) to Henries (H) Converter", from: "nH", to: "Henries (H)", factor: 1e-9, def: 470, dec: 9, kw: ["nh to henries", "rf"] },
  { slug: "webers-to-microwebers-converter", title: "Webers (Wb) to Microwebers (μWb) Converter", from: "Webers (Wb)", to: "μWb", factor: 1e6, def: 0.02, dec: 0, kw: ["wb to uwb", "magnetic flux"] },
  { slug: "microwebers-to-webers-converter", title: "Microwebers (μWb) to Webers (Wb) Converter", from: "μWb", to: "Webers (Wb)", factor: 1e-6, def: 5000, dec: 5, kw: ["uwb to wb", "magnetism"] },
  { slug: "km-min-to-m-sec-speed-converter", title: "km/min to Meters/Second (m/s) Speed Converter", from: "km/min", to: "m/s", factor: 16.666667, def: 1.5, dec: 2, kw: ["km/min to m/s", "speed"] },
  { slug: "m-sec-to-km-min-speed-converter", title: "Meters/Second (m/s) to km/min Speed Converter", from: "m/s", to: "km/min", factor: 0.06, def: 25, dec: 3, kw: ["m/s to km/min", "velocity"] },
  { slug: "mph-to-yd-sec-speed-converter", title: "mph to Yards/Second (yd/s) Speed Converter", from: "mph", to: "yd/s", factor: 0.4888889, def: 30, dec: 3, kw: ["mph to yd/s", "sports"] },
  { slug: "yd-sec-to-mph-speed-converter", title: "Yards/Second (yd/s) to mph Speed Converter", from: "yd/s", to: "mph", factor: 2.0454545, def: 10, dec: 2, kw: ["yd/s to mph", "sprint"] },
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
