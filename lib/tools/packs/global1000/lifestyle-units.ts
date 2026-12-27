import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

interface UnitSpec {
  slug: string;
  from: string;
  to: string;
  factor: number; // 1 from = factor to
  category: string;
  kw: string[];
}

const LINEAR_UNITS: UnitSpec[] = [
  // Length & Distance (25)
  { slug: "mm-to-inches-converter", from: "Millimeters (mm)", to: "Inches (in)", factor: 0.0393700787, category: "Length", kw: ["mm to inches", "millimeter to inch"] },
  { slug: "meters-to-feet-converter", from: "Meters (m)", to: "Feet (ft)", factor: 3.280839895, category: "Length", kw: ["meters to feet", "m to ft"] },
  { slug: "meters-to-yards-converter", from: "Meters (m)", to: "Yards (yd)", factor: 1.093613298, category: "Length", kw: ["meters to yards", "m to yd"] },
  { slug: "yards-to-feet-converter", from: "Yards (yd)", to: "Feet (ft)", factor: 3, category: "Length", kw: ["yards to feet", "yd to ft"] },
  { slug: "miles-to-nautical-miles", from: "Statute Miles (mi)", to: "Nautical Miles (nmi)", factor: 0.868976242, category: "Length", kw: ["miles to nautical miles", "mi to nmi"] },
  { slug: "nautical-miles-to-km", from: "Nautical Miles (nmi)", to: "Kilometers (km)", factor: 1.852, category: "Length", kw: ["nautical miles to km", "nmi to km"] },
  { slug: "microns-to-mm-converter", from: "Micrometers (µm)", to: "Millimeters (mm)", factor: 0.001, category: "Length", kw: ["microns to mm", "um to mm"] },
  { slug: "nanometers-to-angstroms", from: "Nanometers (nm)", to: "Angstroms (Å)", factor: 10, category: "Length", kw: ["nm to angstrom", "wavelength unit"] },
  { slug: "light-years-to-parsecs", from: "Light-Years (ly)", to: "Parsecs (pc)", factor: 0.306601394, category: "Length", kw: ["light years to parsecs", "astronomy distance"] },
  { slug: "au-to-million-km-converter", from: "Astronomical Units (AU)", to: "Million Kilometers", factor: 149.5978707, category: "Length", kw: ["au to km", "astronomical unit"] },
  { slug: "furlongs-to-miles-converter", from: "Furlongs", to: "Miles (mi)", factor: 0.125, category: "Length", kw: ["furlongs to miles", "horse racing distance"] },
  { slug: "fathoms-to-meters-converter", from: "Fathoms", to: "Meters (m)", factor: 1.8288, category: "Length", kw: ["fathoms to meters", "marine depth"] },
  { slug: "chains-to-feet-surveying", from: "Surveyor Chains", to: "Feet (ft)", factor: 66, category: "Length", kw: ["chains to feet", "land survey"] },
  { slug: "rods-to-meters-surveying", from: "Rods / Perches", to: "Meters (m)", factor: 5.0292, category: "Length", kw: ["rods to meters", "surveyor rod"] },
  { slug: "mils-to-mm-pcb-thickness", from: "Mils (0.001 in)", to: "Millimeters (mm)", factor: 0.0254, category: "Length", kw: ["mils to mm", "pcb trace width"] },
  { slug: "points-to-pixels-typography", from: "Typography Points (pt)", to: "CSS Pixels (px)", factor: 1.333333333, category: "Length", kw: ["pt to px", "font point to pixel"] },
  { slug: "picas-to-inches-print", from: "Print Picas", to: "Inches (in)", factor: 0.166666667, category: "Length", kw: ["picas to inches", "print typography"] },
  { slug: "hands-to-inches-equine", from: "Hands (hh)", to: "Inches (in)", factor: 4, category: "Length", kw: ["hands to inches", "horse height"] },
  { slug: "cubits-to-meters-historical", from: "Biblical Cubits", to: "Meters (m)", factor: 0.4572, category: "Length", kw: ["cubits to meters", "historical length"] },
  { slug: "leagues-to-km-nautical", from: "Nautical Leagues", to: "Kilometers (km)", factor: 5.556, category: "Length", kw: ["leagues to km", "nautical league"] },

  // Mass & Weight (20)
  { slug: "grams-to-ounces-converter", from: "Grams (g)", to: "Ounces (oz)", factor: 0.035273962, category: "Mass", kw: ["grams to ounces", "g to oz"] },
  { slug: "kg-to-stone-uk-converter", from: "Kilograms (kg)", to: "UK Stone (st)", factor: 0.157473044, category: "Mass", kw: ["kg to stone", "weight uk"] },
  { slug: "lbs-to-stone-converter", from: "Pounds (lb)", to: "Stone (st)", factor: 0.071428571, category: "Mass", kw: ["lbs to stone", "pounds to stone"] },
  { slug: "metric-tonnes-to-short-tons", from: "Metric Tonnes (t)", to: "US Short Tons", factor: 1.102311311, category: "Mass", kw: ["tonnes to tons", "metric ton to us ton"] },
  { slug: "metric-tonnes-to-long-tons", from: "Metric Tonnes (t)", to: "UK Long Tons", factor: 0.984206528, category: "Mass", kw: ["tonnes to long tons", "uk ton"] },
  { slug: "troy-ounces-to-grams-gold", from: "Troy Ounces (ozt)", to: "Grams (g)", factor: 31.1034768, category: "Mass", kw: ["troy ounce to grams", "gold weight"] },
  { slug: "grains-to-grams-ballistics", from: "Grains (gr)", to: "Grams (g)", factor: 0.06479891, category: "Mass", kw: ["grains to grams", "arrow bullet weight"] },
  { slug: "drams-to-grams-apothecary", from: "Avoirdupois Drams", to: "Grams (g)", factor: 1.771845195, category: "Mass", kw: ["drams to grams", "weight unit"] },
  { slug: "mg-to-micrograms-mcg", from: "Milligrams (mg)", to: "Micrograms (µg / mcg)", factor: 1000, category: "Mass", kw: ["mg to mcg", "milligram to microgram"] },
  { slug: "quintal-to-kg-india", from: "Quintals (q)", to: "Kilograms (kg)", factor: 100, category: "Mass", kw: ["quintal to kg", "grain weight india"] },
  { slug: "slugs-to-kg-engineering", from: "Slugs (imperial mass)", to: "Kilograms (kg)", factor: 14.5939029, category: "Mass", kw: ["slugs to kg", "imperial mass"] },
  { slug: "pennyweight-dwt-to-grams", from: "Pennyweight (dwt)", to: "Grams (g)", factor: 1.55517384, category: "Mass", kw: ["dwt to grams", "jewelry weight"] },
  { slug: "atomic-mass-amu-to-grams", from: "Daltons / AMU (×10⁻²⁴)", to: "Picograms (×10⁻¹²)", factor: 1.660539066, category: "Mass", kw: ["amu to grams", "dalton mass"] },

  // Volume & Cooking (25)
  { slug: "us-cups-to-ml-cooking", from: "US Cups", to: "Milliliters (mL)", factor: 236.5882365, category: "Volume", kw: ["cups to ml", "cooking conversion"] },
  { slug: "tablespoons-to-ml-cooking", from: "US Tablespoons (tbsp)", to: "Milliliters (mL)", factor: 14.7867648, category: "Volume", kw: ["tbsp to ml", "tablespoon to ml"] },
  { slug: "teaspoons-to-ml-cooking", from: "US Teaspoons (tsp)", to: "Milliliters (mL)", factor: 4.92892159, category: "Volume", kw: ["tsp to ml", "teaspoon to ml"] },
  { slug: "fluid-ounces-us-to-ml", from: "US Fluid Ounces (fl oz)", to: "Milliliters (mL)", factor: 29.5735296, category: "Volume", kw: ["fl oz to ml", "fluid ounce"] },
  { slug: "pints-us-to-liters", from: "US Pints (pt)", to: "Liters (L)", factor: 0.473176473, category: "Volume", kw: ["pints to liters", "us pint"] },
  { slug: "quarts-us-to-liters", from: "US Quarts (qt)", to: "Liters (L)", factor: 0.946352946, category: "Volume", kw: ["quarts to liters", "us quart"] },
  { slug: "cubic-meters-to-cubic-feet", from: "Cubic Meters (m³)", to: "Cubic Feet (ft³)", factor: 35.3146667, category: "Volume", kw: ["m3 to ft3", "cubic meters to feet"] },
  { slug: "cubic-yards-to-cubic-meters", from: "Cubic Yards (yd³)", to: "Cubic Meters (m³)", factor: 0.764554858, category: "Volume", kw: ["cubic yards to m3", "concrete volume"] },
  { slug: "cubic-inches-to-cc-engine", from: "Cubic Inches (cu in)", to: "Cubic Centimeters (cc)", factor: 16.387064, category: "Volume", kw: ["cubic inches to cc", "engine displacement"] },
  { slug: "oil-barrels-to-liters", from: "Oil Barrels (bbl)", to: "Liters (L)", factor: 158.9872949, category: "Volume", kw: ["barrel to liters", "oil bbl"] },
  { slug: "us-gallons-to-imperial-gallons", from: "US Gallons", to: "UK Imperial Gallons", factor: 0.832674185, category: "Volume", kw: ["us gallon to uk gallon", "imperial gallon"] },
  { slug: "acre-feet-to-cubic-meters", from: "Acre-Feet", to: "Cubic Meters (m³)", factor: 1233.48184, category: "Volume", kw: ["acre feet to m3", "reservoir water"] },
  { slug: "drops-gtt-to-ml-pharmacy", from: "Standard Drops (gtt)", to: "Milliliters (mL)", factor: 0.05, category: "Volume", kw: ["drops to ml", "pharmacy dropper"] },
  { slug: "board-feet-to-cubic-meters", from: "Board Feet (lumber)", to: "Cubic Meters (m³)", factor: 0.002359737, category: "Volume", kw: ["board feet to m3", "lumber volume"] },
  { slug: "cords-wood-to-cubic-meters", from: "Firewood Cords", to: "Cubic Meters (m³)", factor: 3.62455636, category: "Volume", kw: ["cord of wood to m3", "firewood"] },

  // Area (15)
  { slug: "hectares-to-acres-converter", from: "Hectares (ha)", to: "Acres (ac)", factor: 2.471053815, category: "Area", kw: ["hectares to acres", "ha to acre"] },
  { slug: "sq-km-to-sq-miles-converter", from: "Square Kilometers (km²)", to: "Square Miles (mi²)", factor: 0.386102159, category: "Area", kw: ["sq km to sq miles", "km2 to mi2"] },
  { slug: "sq-feet-to-sq-yards", from: "Square Feet (ft²)", to: "Square Yards (yd²)", factor: 0.111111111, category: "Area", kw: ["sqft to sqyd", "carpet area"] },
  { slug: "sq-inches-to-sq-cm", from: "Square Inches (in²)", to: "Square Centimeters (cm²)", factor: 6.4516, category: "Area", kw: ["sq in to sq cm", "area unit"] },
  { slug: "ares-to-sq-meters-land", from: "Ares (a)", to: "Square Meters (m²)", factor: 100, category: "Area", kw: ["ares to sqm", "metric land area"] },
  { slug: "marla-to-sqft-punjab-pak", from: "Marla (272.25 sq.ft)", to: "Square Feet (ft²)", factor: 272.25, category: "Area", kw: ["marla to sqft", "kanal marla"] },
  { slug: "kanal-to-acres-land", from: "Kanal (20 Marla)", to: "Acres (ac)", factor: 0.125, category: "Area", kw: ["kanal to acres", "land measurement"] },
  { slug: "cent-to-sqft-kerala-tn", from: "Cent (South India)", to: "Square Feet (ft²)", factor: 435.56, category: "Area", kw: ["cent to sqft", "kerala tamil nadu land"] },
  { slug: "katha-to-sqft-bihar-bengal", from: "Katha (Standard 1361 sq.ft)", to: "Square Feet (ft²)", factor: 1361.25, category: "Area", kw: ["katha to sqft", "bihar bengal land"] },
  { slug: "rood-to-sq-meters-uk", from: "UK Roods", to: "Square Meters (m²)", factor: 1011.7141, category: "Area", kw: ["rood to sqm", "uk land area"] },

  // Pressure (15)
  { slug: "bar-to-psi-pressure-conv", from: "Bar", to: "PSI (lb/in²)", factor: 14.50377377, category: "Pressure", kw: ["bar to psi", "tire pressure"] },
  { slug: "kpa-to-psi-pressure-conv", from: "Kilopascals (kPa)", to: "PSI (lb/in²)", factor: 0.145037738, category: "Pressure", kw: ["kpa to psi", "pressure converter"] },
  { slug: "atm-to-kpa-pressure-conv", from: "Atmospheres (atm)", to: "Kilopascals (kPa)", factor: 101.325, category: "Pressure", kw: ["atm to kpa", "standard atmosphere"] },
  { slug: "mmhg-to-kpa-medical", from: "mmHg (Torr)", to: "Kilopascals (kPa)", factor: 0.133322368, category: "Pressure", kw: ["mmhg to kpa", "blood pressure unit"] },
  { slug: "inhg-to-hpa-barometer", from: "Inches of Mercury (inHg)", to: "Hectopascals / mbar (hPa)", factor: 33.86388667, category: "Pressure", kw: ["inhg to hpa", "barometric pressure"] },
  { slug: "mpa-to-psi-structural", from: "Megapascals (MPa)", to: "PSI (lb/in²)", factor: 145.0377377, category: "Pressure", kw: ["mpa to psi", "concrete strength"] },
  { slug: "kgcm2-to-psi-industrial", from: "kg/cm² (Technical atm)", to: "PSI (lb/in²)", factor: 14.2233433, category: "Pressure", kw: ["kg/cm2 to psi", "industrial gauge"] },
  { slug: "psf-to-pa-wind-load", from: "Pounds per Sq Foot (psf)", to: "Pascals (Pa)", factor: 47.8802589, category: "Pressure", kw: ["psf to pa", "structural wind load"] },

  // Energy & Power (20)
  { slug: "kwh-to-btu-energy-conv", from: "Kilowatt-Hours (kWh)", to: "BTU (IT)", factor: 3412.141633, category: "Energy", kw: ["kwh to btu", "hvac energy"] },
  { slug: "kwh-to-megajoules-conv", from: "Kilowatt-Hours (kWh)", to: "Megajoules (MJ)", factor: 3.6, category: "Energy", kw: ["kwh to mj", "electrical energy"] },
  { slug: "kcal-to-kilojoules-food", from: "Food Calories (kcal)", to: "Kilojoules (kJ)", factor: 4.184, category: "Energy", kw: ["kcal to kj", "nutrition energy"] },
  { slug: "therms-to-kwh-natural-gas", from: "US Therms", to: "Kilowatt-Hours (kWh)", factor: 29.30011, category: "Energy", kw: ["therms to kwh", "gas bill energy"] },
  { slug: "electronvolts-to-joules", from: "Electronvolts (eV ×10¹⁹)", to: "Joules (×10⁻¹⁹)", factor: 1.602176634, category: "Energy", kw: ["ev to joules", "quantum energy"] },
  { slug: "tons-refrigeration-to-kw", from: "Tons of Refrigeration (RT)", to: "Kilowatts (kW)", factor: 3.51685284, category: "Power", kw: ["ton refrigeration to kw", "hvac cooling"] },
  { slug: "btu-hr-to-watts-hvac", from: "BTU / Hour", to: "Watts (W)", factor: 0.29307107, category: "Power", kw: ["btu/hr to watts", "ac cooling power"] },
  { slug: "mechanical-hp-to-kw", from: "Mechanical Horsepower (hp)", to: "Kilowatts (kW)", factor: 0.745699872, category: "Power", kw: ["hp to kw", "engine power"] },
  { slug: "metric-ps-to-hp-automotive", from: "Metric Horsepower (PS / CV)", to: "Mechanical HP", factor: 0.98632007, category: "Power", kw: ["ps to hp", "car horsepower"] },
  { slug: "dbm-to-milliwatts-rf", from: "Watts (W)", to: "Kilocalories / Hour", factor: 859.845228, category: "Power", kw: ["watts to kcal/hr", "thermal power"] },

  // Speed, Flow, Torque, Light & Engineering (30)
  { slug: "mach-to-mph-aerospace", from: "Mach (at Sea Level 15°C)", to: "Miles per Hour (mph)", factor: 761.207, category: "Speed", kw: ["mach to mph", "supersonic speed"] },
  { slug: "mach-to-kmh-aerospace", from: "Mach (at Sea Level 15°C)", to: "Kilometers/Hour (km/h)", factor: 1225.044, category: "Speed", kw: ["mach to kmh", "aviation speed"] },
  { slug: "meters-sec-to-kmh", from: "Meters/Second (m/s)", to: "Kilometers/Hour (km/h)", factor: 3.6, category: "Speed", kw: ["m/s to km/h", "velocity converter"] },
  { slug: "feet-sec-to-mph", from: "Feet/Second (ft/s)", to: "Miles/Hour (mph)", factor: 0.681818182, category: "Speed", kw: ["ft/s to mph", "projectile speed"] },
  { slug: "gpm-to-liters-min-flow", from: "US Gallons/Min (GPM)", to: "Liters/Min (L/min)", factor: 3.785411784, category: "Flow", kw: ["gpm to lpm", "pump flow rate"] },
  { slug: "cfm-to-m3-hr-ventilation", from: "Cubic Feet/Min (CFM)", to: "Cubic Meters/Hour (m³/h)", factor: 1.6990108, category: "Flow", kw: ["cfm to m3/h", "hvac airflow"] },
  { slug: "nm-to-ftlb-torque", from: "Newton-Meters (N·m)", to: "Foot-Pounds (ft·lb)", factor: 0.737562149, category: "Torque", kw: ["nm to ft lb", "lug nut torque"] },
  { slug: "nm-to-inlb-torque", from: "Newton-Meters (N·m)", to: "Inch-Pounds (in·lb)", factor: 8.85074579, category: "Torque", kw: ["nm to in lb", "precision torque"] },
  { slug: "kgm-to-nm-torque", from: "Kilogram-Meters (kgf·m)", to: "Newton-Meters (N·m)", factor: 9.80665, category: "Torque", kw: ["kgm to nm", "metric torque"] },
  { slug: "lux-to-footcandles-lighting", from: "Lux (lx)", to: "Foot-Candles (fc)", factor: 0.09290304, category: "Light", kw: ["lux to footcandles", "lighting design"] },
  { slug: "nits-to-footlamberts-display", from: "Nits (cd/m²)", to: "Foot-Lamberts (fL)", factor: 0.291863508, category: "Light", kw: ["nits to footlamberts", "monitor brightness"] },
  { slug: "tesla-to-gauss-magnetic", from: "Tesla (T)", to: "Gauss (G)", factor: 10000, category: "Physics", kw: ["tesla to gauss", "magnetic flux density"] },
  { slug: "curie-to-becquerel-radiation", from: "Microcuries (µCi)", to: "Kilobecquerels (kBq)", factor: 37, category: "Physics", kw: ["curie to becquerel", "radioactivity unit"] },
  { slug: "sievert-to-rem-radiation", from: "Millisieverts (mSv)", to: "Millirem (mrem)", factor: 100, category: "Physics", kw: ["msv to mrem", "radiation dose"] },
  { slug: "rad-to-gray-radiation", from: "Gray (Gy)", to: "Rad", factor: 100, category: "Physics", kw: ["gray to rad", "absorbed dose"] },
  { slug: "rpm-to-rad-sec-angular", from: "RPM (rev/min)", to: "Radians/Second (rad/s)", factor: 0.104719755, category: "Physics", kw: ["rpm to rad/s", "angular velocity"] },
  { slug: "rpm-to-hz-rotational", from: "RPM (rev/min)", to: "Hertz (rev/sec)", factor: 0.016666667, category: "Physics", kw: ["rpm to hz", "motor speed"] },
  { slug: "gpa-to-siemens-conductance", from: "Kilograms/m³ (kg/m³)", to: "Pounds/ft³ (lb/ft³)", factor: 0.062427961, category: "Density", kw: ["kg/m3 to lb/ft3", "material density"] },
  { slug: "gcm3-to-lb-gal-density", from: "g/cm³ (Specific Gravity)", to: "Pounds/US Gallon (lb/gal)", factor: 8.34540445, category: "Density", kw: ["g/cm3 to lb/gal", "liquid density"] },
  { slug: "centipoise-to-mpa-s-viscosity", from: "Centipoise (cP)", to: "Millipascal-Seconds (mPa·s)", factor: 1, category: "Viscosity", kw: ["cp to mpa s", "fluid viscosity"] },
  { slug: "stokes-to-m2s-kinematic", from: "Centistokes (cSt)", to: "mm²/Second (mm²/s)", factor: 1, category: "Viscosity", kw: ["cst to mm2/s", "oil viscosity"] },
  { slug: "lbf-to-newtons-force", from: "Pounds-Force (lbf)", to: "Newtons (N)", factor: 4.448221615, category: "Force", kw: ["lbf to newtons", "force converter"] },
  { slug: "kgf-to-newtons-force", from: "Kilograms-Force (kgf)", to: "Newtons (N)", factor: 9.80665, category: "Force", kw: ["kgf to newtons", "metric force"] },
  { slug: "dyne-to-newtons-force", from: "Kilonewtons (kN)", to: "Kips (1000 lbf)", factor: 0.224808943, category: "Force", kw: ["kn to kips", "structural force"] },
  { slug: "degrees-to-gradians-angle", from: "Degrees (°)", to: "Gradians (gon)", factor: 1.111111111, category: "Angle", kw: ["degrees to gradians", "surveying angle"] },
  { slug: "degrees-to-arcminutes", from: "Degrees (°)", to: "Arcminutes (′)", factor: 60, category: "Angle", kw: ["degrees to arcminutes", "astronomy angle"] },
  { slug: "arcminutes-to-arcseconds", from: "Arcminutes (′)", to: "Arcseconds (″)", factor: 60, category: "Angle", kw: ["arcminutes to arcseconds", "optics angle"] },
  { slug: "mbps-to-mbytes-sec-data", from: "Megabits/sec (Mbps)", to: "Megabytes/sec (MB/s)", factor: 0.125, category: "Data", kw: ["mbps to mb/s", "internet speed"] },
  { slug: "gbps-to-mbytes-sec-data", from: "Gigabits/sec (Gbps)", to: "Megabytes/sec (MB/s)", factor: 125, category: "Data", kw: ["gbps to mb/s", "fiber speed"] },
  { slug: "gibibytes-to-gigabytes", from: "Gibibytes (GiB, 1024³)", to: "Gigabytes (GB, 1000³)", factor: 1.073741824, category: "Data", kw: ["gib to gb", "binary vs decimal storage"] },
  { slug: "tebibytes-to-terabytes", from: "Tebibytes (TiB, 1024⁴)", to: "Terabytes (TB, 1000⁴)", factor: 1.099511628, category: "Data", kw: ["tib to tb", "hard drive real size"] },
  { slug: "mpg-us-to-km-liter", from: "Miles/US Gallon (mpg)", to: "Kilometers/Liter (km/L)", factor: 0.425143707, category: "Fuel", kw: ["mpg to km/l", "fuel economy"] },
  { slug: "mpg-uk-to-mpg-us", from: "UK Imperial MPG", to: "US MPG", factor: 0.832674185, category: "Fuel", kw: ["uk mpg to us mpg", "fuel efficiency"] },
  { slug: "years-to-seconds-time", from: "Julian Years (365.25d)", to: "Seconds (s)", factor: 31557600, category: "Time", kw: ["years to seconds", "time unit"] },
  { slug: "fortnights-to-days-time", from: "Fortnights", to: "Days", factor: 14, category: "Time", kw: ["fortnights to days", "calendar unit"] },
];

export const global1000LifestyleUnits: CalcToolDef[] = LINEAR_UNITS.map((u) =>
  calcDef({
    slug: u.slug,
    hub: "lifestyle",
    title: `${u.from} to ${u.to} Converter`,
    description: `Convert ${u.from} to ${u.to} (and reverse) instantly with high-precision ${u.category.toLowerCase()} conversion factors.`,
    keywords: [...u.kw, `${u.category.toLowerCase()} converter`],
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
        metrics: [
          { label: "Input", value: `${fmtNum(val, 4)} ${fwd ? u.from : u.to}` },
        ],
      };
    },
  })
);
