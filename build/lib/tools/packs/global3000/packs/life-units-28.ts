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
  // Data & Bandwidth
  { slug: "kb-to-tib-binary-converter", title: "Kilobytes (KB) to Tebibytes (TiB) Converter", from: "KB", to: "TiB", factor: 1000 / 1099511627776, def: 1e9, dec: 4, kw: ["kb to tib", "storage"] },
  { slug: "mb-to-tib-binary-converter", title: "Megabytes (MB) to Tebibytes (TiB) Converter", from: "MB", to: "TiB", factor: 1e6 / 1099511627776, def: 500000, dec: 4, kw: ["mb to tib", "storage"] },
  { slug: "gb-to-tib-binary-converter", title: "Gigabytes (GB) to Tebibytes (TiB) Converter", from: "GB", to: "TiB", factor: 1e9 / 1099511627776, def: 2000, dec: 4, kw: ["gb to tib", "nas"] },
  { slug: "exabytes-to-gigabytes-converter", title: "Exabytes (EB) to Gigabytes (GB) Converter", from: "Exabytes (EB)", to: "GB", factor: 1e9, def: 1, dec: 0, kw: ["eb to gb", "data"] },
  { slug: "terabits-to-gigabytes-converter", title: "Terabits (Tb) to Gigabytes (GB) Converter", from: "Terabits (Tb)", to: "GB", factor: 125, def: 8, dec: 0, kw: ["terabits to gb", "network"] },
  { slug: "mbps-to-gib-per-hour-converter", title: "Mbps Speed to GiB/Hour Transfer Converter", from: "Mbps", to: "GiB/hour", factor: 450e6 / 1073741824, def: 100, dec: 2, kw: ["mbps to gib/hr", "download"] },
  { slug: "gib-per-hour-to-mbps-converter", title: "GiB/Hour Transfer Rate to Mbps Converter", from: "GiB/hour", to: "Mbps", factor: 1073741824 / 450e6, def: 40, dec: 2, kw: ["gib/hr to mbps", "bandwidth"] },

  // Time & Frequency
  { slug: "weeks-to-microseconds-converter", title: "Weeks to Microseconds (μs) Converter", from: "Weeks", to: "μs", factor: 604800e6, def: 1, dec: 0, kw: ["weeks to us", "timing"] },
  { slug: "days-to-nanoseconds-converter", title: "Days to Nanoseconds (ns) Converter", from: "Days", to: "ns", factor: 86400e9, def: 1, dec: 0, kw: ["days to ns", "epoch"] },
  { slug: "months-30d-to-seconds-converter", title: "Months (30d) to Seconds Converter", from: "Months (30d)", to: "Seconds", factor: 2592000, def: 1, dec: 0, kw: ["months to seconds", "cache"] },
  { slug: "seconds-to-months-30d-converter", title: "Seconds to Months (30d) Converter", from: "Seconds", to: "Months (30d)", factor: 1 / 2592000, def: 5184000, dec: 3, kw: ["seconds to months", "ttl"] },
  { slug: "decades-to-minutes-converter", title: "Decades to Minutes (365.25d/yr) Converter", from: "Decades", to: "Minutes", factor: 5259600, def: 1, dec: 0, kw: ["decades to minutes", "time"] },
  { slug: "millennia-to-hours-converter", title: "Millennia to Hours (365.25d/yr) Converter", from: "Millennia", to: "Hours", factor: 8766000, def: 1, dec: 0, kw: ["millennia to hours", "time"] },
  { slug: "thz-to-mhz-frequency-converter", title: "Terahertz (THz) to Megahertz (MHz) Converter", from: "THz", to: "MHz", factor: 1e6, def: 1.5, dec: 0, kw: ["thz to mhz", "optics"] },
  { slug: "mhz-to-thz-frequency-converter", title: "Megahertz (MHz) to Terahertz (THz) Converter", from: "MHz", to: "THz", factor: 1e-6, def: 500000, dec: 4, kw: ["mhz to thz", "rf"] },

  // Energy & Power
  { slug: "tj-to-mwh-energy-converter", title: "Terajoules (TJ) to Megawatt-Hours (MWh) Converter", from: "TJ", to: "MWh", factor: 277.77778, def: 3.6, dec: 2, kw: ["tj to mwh", "power grid"] },
  { slug: "mwh-to-tj-energy-converter", title: "Megawatt-Hours (MWh) to Terajoules (TJ) Converter", from: "MWh", to: "TJ", factor: 0.0036, def: 1000, dec: 3, kw: ["mwh to tj", "energy"] },
  { slug: "tj-to-btu-energy-converter", title: "Terajoules (TJ) to BTU (IT) Converter", from: "TJ", to: "BTU", factor: 9.4781712e8, def: 1, dec: 0, kw: ["tj to btu", "energy"] },
  { slug: "gj-to-wh-energy-converter", title: "Gigajoules (GJ) to Watt-Hours (Wh) Converter", from: "GJ", to: "Wh", factor: 277777.78, def: 1, dec: 0, kw: ["gj to wh", "energy"] },
  { slug: "wh-to-gj-energy-converter", title: "Watt-Hours (Wh) to Gigajoules (GJ) Converter", from: "Wh", to: "GJ", factor: 3.6e-6, def: 500000, dec: 4, kw: ["wh to gj", "battery"] },
  { slug: "mmbtu-to-gj-energy-converter", title: "MMBTU to Gigajoules (GJ) Natural Gas Converter", from: "MMBTU", to: "GJ", factor: 1.055056, def: 10, dec: 3, kw: ["mmbtu to gj", "lng"] },
  { slug: "gj-to-mmbtu-energy-converter", title: "Gigajoules (GJ) to MMBTU Natural Gas Converter", from: "GJ", to: "MMBTU", factor: 0.9478171, def: 10, dec: 3, kw: ["gj to mmbtu", "gas"] },
  { slug: "mmbtu-to-kcal-energy-converter", title: "MMBTU to Kilocalories (kcal) Converter", from: "MMBTU", to: "kcal", factor: 252164.4, def: 1, dec: 0, kw: ["mmbtu to kcal", "energy"] },
  { slug: "mw-to-kcal-hr-power-converter", title: "Megawatts (MW) to kcal/hr Thermal Power Converter", from: "MW", to: "kcal/hr", factor: 859845.2, def: 1, dec: 0, kw: ["mw to kcal/hr", "boiler"] },
  { slug: "metric-ps-to-btu-min-converter", title: "Metric Horsepower (PS) to BTU/min Converter", from: "Metric HP (PS)", to: "BTU/min", factor: 41.8271, def: 100, dec: 1, kw: ["ps to btu/min", "engine"] },

  // Force, Pressure & Torque
  { slug: "mn-to-kgf-force-converter", title: "Meganewtons (MN) to Kilogram-Force (kgf) Converter", from: "MN", to: "kgf", factor: 101971.62, def: 1, dec: 0, kw: ["mn to kgf", "thrust"] },
  { slug: "kip-to-newtons-force-converter", title: "Kip (1,000 lbf) to Newtons (N) Converter", from: "Kip", to: "Newtons (N)", factor: 4448.2216, def: 5, dec: 1, kw: ["kip to newtons", "load"] },
  { slug: "newtons-to-kip-force-converter", title: "Newtons (N) to Kip (1,000 lbf) Converter", from: "Newtons (N)", to: "Kip", factor: 0.000224809, def: 10000, dec: 4, kw: ["newtons to kip", "force"] },
  { slug: "gpa-to-torr-pressure-converter", title: "Gigapascals (GPa) to Torr (mmHg) Converter", from: "GPa", to: "Torr (mmHg)", factor: 7500616.8, def: 1, dec: 0, kw: ["gpa to torr", "pressure"] },
  { slug: "mpa-to-inh2o-pressure-converter", title: "Megapascals (MPa) to Inches of Water (inH₂O) Converter", from: "MPa", to: "inH₂O", factor: 4014.63, def: 1, dec: 1, kw: ["mpa to inh2o", "pressure"] },
  { slug: "bar-to-mmh2o-pressure-converter", title: "Bar to mmH₂O Pressure Converter", from: "Bar", to: "mmH₂O", factor: 10197.16, def: 1, dec: 0, kw: ["bar to mmh2o", "hydrostatic"] },
  { slug: "psf-to-kpa-load-converter", title: "PSF (lb/ft²) to Kilopascals (kPa) Floor Load Converter", from: "PSF (lb/ft²)", to: "kPa", factor: 0.0478803, def: 100, dec: 3, kw: ["psf to kpa", "structural load"] },
  { slug: "kpa-to-psf-load-converter", title: "Kilopascals (kPa) to PSF (lb/ft²) Floor Load Converter", from: "kPa", to: "PSF (lb/ft²)", factor: 20.885434, def: 5, dec: 2, kw: ["kpa to psf", "slab load"] },
  { slug: "kn-m-to-kgf-m-torque-converter", title: "kN·m to kgf·m Structural Moment Converter", from: "kN·m", to: "kgf·m", factor: 101.97162, def: 10, dec: 1, kw: ["kn m to kgf m", "moment"] },
  { slug: "kgf-m-to-kn-m-torque-converter", title: "kgf·m to kN·m Structural Moment Converter", from: "kgf·m", to: "kN·m", factor: 0.00980665, def: 500, dec: 4, kw: ["kgf m to kn m", "torque"] },

  // Length, Area, Volume, Mass & Electrical
  { slug: "miles-to-furlongs-converter", title: "Miles (mi) to Furlongs Converter", from: "Miles (mi)", to: "Furlongs", factor: 8, def: 2, dec: 1, kw: ["miles to furlongs", "racing"] },
  { slug: "chains-to-miles-converter", title: "Gunter's Chains to Miles (mi) Converter", from: "Chains", to: "Miles (mi)", factor: 0.0125, def: 80, dec: 3, kw: ["chains to miles", "80 chains"] },
  { slug: "miles-to-chains-converter", title: "Miles (mi) to Gunter's Chains Converter", from: "Miles (mi)", to: "Chains", factor: 80, def: 2, dec: 1, kw: ["miles to chains", "railway"] },
  { slug: "cubic-meters-to-us-cups-converter", title: "Cubic Meters (m³) to US Cups Converter", from: "m³", to: "US Cups", factor: 4226.7528, def: 1, dec: 1, kw: ["m3 to cups", "volume"] },
  { slug: "us-cups-to-cubic-meters-converter", title: "US Cups to Cubic Meters (m³) Converter", from: "US Cups", to: "m³", factor: 0.000236588, def: 1000, dec: 4, kw: ["cups to m3", "volume"] },
  { slug: "us-gallons-to-uk-pints-converter", title: "US Gallons to UK Imperial Pints Converter", from: "US Gallons", to: "UK Pints", factor: 6.661393, def: 5, dec: 2, kw: ["us gallons to uk pints", "beverage"] },
  { slug: "uk-pints-to-us-gallons-converter", title: "UK Imperial Pints to US Gallons Converter", from: "UK Pints", to: "US Gallons", factor: 0.1501187, def: 20, dec: 3, kw: ["uk pints to us gallons", "pub"] },
  { slug: "oil-barrels-to-uk-gallons-converter", title: "Oil Barrels (bbl) to UK Imperial Gallons Converter", from: "Barrels (bbl)", to: "UK Gallons", factor: 34.9723, def: 5, dec: 2, kw: ["barrels to uk gallons", "oil"] },
  { slug: "long-tons-uk-to-metric-tonnes-converter", title: "UK Long Tons (2,240 lb) to Metric Tonnes (t)", from: "Long Tons (UK)", to: "Metric Tonnes (t)", factor: 1.0160469, def: 10, dec: 4, kw: ["long tons to tonnes", "shipping"] },
  { slug: "short-tons-us-to-metric-tonnes-converter", title: "US Short Tons (2,000 lb) to Metric Tonnes (t)", from: "Short Tons (US)", to: "Metric Tonnes (t)", factor: 0.9071847, def: 10, dec: 4, kw: ["short tons to tonnes", "freight"] },
  { slug: "millifarads-to-nanofarads-converter", title: "Millifarads (mF) to Nanofarads (nF) Converter", from: "mF", to: "nF", factor: 1e6, def: 0.1, dec: 0, kw: ["mf to nf", "capacitor"] },
  { slug: "nanofarads-to-millifarads-converter", title: "Nanofarads (nF) to Millifarads (mF) Converter", from: "nF", to: "mF", factor: 1e-6, def: 100000, dec: 4, kw: ["nf to mf", "capacitor"] },
  { slug: "kilovolts-to-microvolts-converter", title: "Kilovolts (kV) to Microvolts (μV) Converter", from: "kV", to: "μV", factor: 1e9, def: 0.001, dec: 0, kw: ["kv to uv", "voltage"] },
  { slug: "amps-to-microamps-converter", title: "Amperes (A) to Microamperes (μA) Converter", from: "Amperes (A)", to: "μA", factor: 1e6, def: 0.025, dec: 0, kw: ["amps to ua", "leakage current"] },
  { slug: "microamps-to-amps-converter", title: "Microamperes (μA) to Amperes (A) Converter", from: "μA", to: "Amperes (A)", factor: 1e-6, def: 5000, dec: 5, kw: ["ua to amps", "standby"] },
  { slug: "siemens-to-microsiemens-converter", title: "Siemens (S) to Microsiemens (μS) Converter", from: "Siemens (S)", to: "μS", factor: 1e6, def: 0.002, dec: 0, kw: ["siemens to us", "conductivity"] },
  { slug: "microsiemens-to-siemens-converter", title: "Microsiemens (μS) to Siemens (S) Converter", from: "μS", to: "Siemens (S)", factor: 1e-6, def: 1500, dec: 6, kw: ["us to siemens", "water"] },
  { slug: "webers-to-nanowebers-converter", title: "Webers (Wb) to Nanowebers (nWb) Converter", from: "Webers (Wb)", to: "nWb", factor: 1e9, def: 0.0001, dec: 0, kw: ["wb to nwb", "magnetic flux"] },
  { slug: "nanowebers-to-webers-converter", title: "Nanowebers (nWb) to Webers (Wb) Converter", from: "nWb", to: "Webers (Wb)", factor: 1e-9, def: 50000, dec: 7, kw: ["nwb to wb", "magnetism"] },
  { slug: "km-h-to-in-sec-speed-converter", title: "km/h to Inches/Second (in/s) Speed Converter", from: "km/h", to: "in/s", factor: 10.936133, def: 36, dec: 2, kw: ["kmh to in/s", "actuator"] },
  { slug: "in-sec-to-km-h-speed-converter", title: "Inches/Second (in/s) to km/h Speed Converter", from: "in/s", to: "km/h", factor: 0.09144, def: 100, dec: 3, kw: ["in/s to kmh", "conveyor"] },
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
