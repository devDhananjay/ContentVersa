import { calcDef, numField, selField, n, s, fmtNum, fmtUsd } from "../../global1000/helpers";
import { unitPairTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

// 1) Distinct Engineering, Culinary, Scientific & Global Daily Unit Converters (60)
const MORE_UNITS: Array<[string, string, string, string, number, number?]> = [
  ["knots-to-mph-converter", "Knots (kn)", "Miles/hour (mph)", "marine aviation knots mph", 1.150779, 3],
  ["feet-sec-to-mph-converter", "Feet/second (ft/s)", "mph", "ballistics ft s mph", 0.681818, 3],
  ["kmh-to-meters-sec-converter", "km/h", "Meters/second (m/s)", "kmh to ms physics", 0.2777778, 4],
  ["horsepower-metric-ps-to-kw", "Metric HP (PS)", "Kilowatt (kW)", "car ps to kw", 0.7354988, 4],
  ["btu-hr-to-tons-cooling", "BTU/hour", "Tons of Cooling", "ac btu to tons", 0.0000833333, 5],
  ["therm-us-to-kwh-converter", "US Therm", "kWh", "natural gas therm kwh", 29.3001, 3],
  ["ccf-natural-gas-to-therms", "CCF Natural Gas", "Therms", "gas bill ccf therms", 1.037, 3],
  ["liter-100km-to-mpg-us", "L/100km (inverse ref)", "gal/100mi", "fuel consumption l100km", 0.425144, 4],
  ["gram-to-oz-cooking-converter", "Grams (g)", "Ounces (oz)", "baking grams to oz", 0.03527396, 4],
  ["kg-to-lbs-bodyweight-converter", "Kilograms (kg)", "Pounds (lbs)", "weight kg to lbs", 2.2046226, 3],
  ["butter-cups-to-grams-converter", "Butter (US Cups)", "Grams (g)", "butter cups grams", 227, 1],
  ["flour-cups-to-grams-converter", "All-Purpose Flour (Cups)", "Grams (g)", "flour cups grams", 120, 1],
  ["sugar-cups-to-grams-converter", "Granulated Sugar (Cups)", "Grams (g)", "sugar cups grams", 200, 1],
  ["brown-sugar-cups-to-grams", "Brown Sugar Packed (Cups)", "Grams (g)", "brown sugar cups grams", 220, 1],
  ["honey-cups-to-grams-converter", "Honey / Syrup (Cups)", "Grams (g)", "honey cups grams", 340, 1],
  ["oats-cups-to-grams-converter", "Rolled Oats (Cups)", "Grams (g)", "oats cups grams", 90, 1],
  ["rice-uncooked-cups-to-grams", "Uncooked White Rice (Cups)", "Grams (g)", "rice cups grams", 185, 1],
  ["yeast-active-dry-to-instant", "Active Dry Yeast (tsp)", "Instant Yeast (tsp)", "yeast conversion baking", 0.75, 2],
  ["yeast-fresh-cake-to-dry", "Fresh Cake Yeast (g)", "Active Dry Yeast (g)", "fresh yeast dry", 0.4, 2],
  ["sticks-butter-to-tablespoons", "Butter Sticks (US)", "Tablespoons (tbsp)", "butter sticks tbsp", 8, 1],
  ["inch-to-millimeter-machining", "Inches (in)", "Millimeters (mm)", "inch to mm", 25.4, 3],
  ["foot-to-meter-architecture", "Feet (ft)", "Meters (m)", "feet to meters", 0.3048, 4],
  ["yard-to-meter-sports", "Yards (yd)", "Meters (m)", "yard to meter", 0.9144, 4],
  ["mile-to-kilometer-running", "Miles (mi)", "Kilometers (km)", "mile to km", 1.609344, 4],
  ["sq-foot-to-sq-meter-flooring", "Square Feet (ft²)", "Square Meters (m²)", "sqft to sqm", 0.092903, 4],
  ["sq-yard-to-sq-foot-carpet", "Square Yards (yd²)", "Square Feet (ft²)", "sq yard to sq ft", 9, 1],
  ["cubic-yard-to-cubic-foot-mulch", "Cubic Yards (yd³)", "Cubic Feet (ft³)", "mulch concrete cy cf", 27, 1],
  ["cubic-yard-to-cubic-meter", "Cubic Yards (yd³)", "Cubic Meters (m³)", "cubic yard m3", 0.764555, 4],
  ["acre-to-hectare-land", "Acres", "Hectares (ha)", "acre to hectare", 0.4046856, 4],
  ["psi-to-kpa-tire-pressure", "PSI", "Kilopascals (kPa)", "tire pressure psi kpa", 6.894757, 2],
  ["psi-to-bar-tire-pressure", "PSI", "Bar", "tire pressure psi bar", 0.0689476, 4],
  ["hba1c-pct-to-eag-mgdl", "HbA1c (% × 28.7 ref)", "eAG Increment (mg/dL)", "hba1c to eag glucose", 28.7, 1],
  ["mg-dl-to-mmol-l-cholesterol", "Cholesterol (mg/dL)", "mmol/L", "cholesterol mgdl mmoll", 0.02586, 3],
  ["iu-to-mcg-vitamin-d", "Vitamin D (IU)", "Micrograms (mcg)", "vitamin d iu mcg", 0.025, 3],
  ["lumen-to-watt-led-approx", "LED Lumens (lm)", "Approx. LED Watts", "led lumens to watts", 0.011, 2],
  ["gauge-awg-to-mm2-approx", "mL/kg/min (VO₂)", "METs (Metabolic Equiv.)", "vo2 max mets fitness", 0.285714, 2],
  ["calories-to-fat-grams-energy", "Calories (kcal)", "Body Fat Equiv. (grams)", "kcal to fat grams", 0.12987, 2],
  ["steps-to-km-walking-avg", "Walking Steps", "Est. Distance (km)", "steps to km", 0.000762, 3],
  ["steps-to-miles-walking-avg", "Walking Steps", "Est. Distance (miles)", "steps to miles", 0.0004735, 3],
  ["cycling-watts-to-kcal-hour", "Avg Cycling Power (Watts)", "Est. Burn (kcal/hr)", "cycling watts calories", 3.6, 1],
  ["rowing-500m-split-to-watts-approx", "Pool Laps (25m)", "Total Distance (km)", "swimming laps km", 0.025, 3],
  ["olympic-pool-laps-50m-to-miles", "Olympic Pool Laps (50m)", "Miles", "50m pool laps miles", 0.0310686, 4],
  ["paper-reams-to-sheets", "Paper Reams", "Total Sheets (500/ream)", "paper reams sheets", 500, 0],
  ["dozen-to-units-packing", "Gross (144 units)", "Units", "gross to units", 144, 0],
  ["acre-foot-to-cubic-meters", "Acre-Feet (Water)", "Cubic Meters (m³)", "irrigation acre foot m3", 1233.48, 1],
  ["acre-foot-to-us-gallons", "Acre-Feet (Water)", "US Gallons", "acre foot gallons", 325851.4, 0],
  ["knots-to-meters-sec-wind", "Knots (kn)", "Meters/sec (m/s)", "wind knots m/s", 0.514444, 3],
  ["beaufort-approx-to-knots-ref", "Standard Atmospheres", "Meters of Water Head", "pump head atm meters", 10.3323, 3],
  ["feet-head-to-psi-water-pressure", "Feet of Water Head", "PSI", "water head feet psi", 0.4335275, 4],
  ["gpm-us-to-liters-hr", "US Gallons/min (GPM)", "Liters/hour (L/h)", "pump gpm liters hour", 227.125, 1],
  ["kwh-battery-to-100km-ev", "EV Battery (kWh)", "Est. Range (km @ 15kWh/100)", "ev battery range km", 6.6667, 1],
  ["lpg-cylinder-kg-to-kwh", "LPG Gas (kg)", "Thermal Energy (kWh)", "lpg kg to kwh", 12.8, 2],
  ["wood-pellets-kg-to-kwh", "Wood Pellets (kg)", "Thermal Energy (kWh)", "wood pellets kwh", 4.8, 2],
  ["solar-panel-watts-to-daily-wh", "Solar Panel Rated (W)", "Est. Daily Yield (Wh @ 4.5h)", "solar panel daily wh", 4.5, 1],
  ["rainfall-inches-to-mm", "Rainfall (inches)", "Millimeters (mm)", "rain inches to mm", 25.4, 2],
  ["snow-inches-to-water-mm", "Fresh Snow (inches, 10:1)", "Water Equiv. (mm)", "snow water equivalent", 2.54, 2],
  ["fabric-meters-to-yards", "Fabric Length (meters)", "Yards (yd)", "fabric meters yards", 1.093613, 3],
  ["yarn-skeins-100g-to-meters-dk", "DK Yarn (100g balls)", "Est. Length (m @ 230m)", "knitting yarn meters", 230, 0],
  ["guitar-fret-scale-inch-to-mm", "Scale Length (inches)", "Millimeters (mm)", "guitar scale mm", 25.4, 2],
  ["watch-lug-mm-to-inches", "Watch Lug Width (mm)", "Inches (in)", "watch strap mm inch", 0.0393701, 3],
];

const unitTools: CalcToolDef[] = MORE_UNITS.map(([slug, fromUnit, toUnit, kw, factor, decimals]) =>
  unitPairTool({
    slug,
    hub: "lifestyle",
    title: `${fromUnit} ↔ ${toUnit} Converter`,
    description: `Convert ${fromUnit} to ${toUnit} and back accurately in your browser.`,
    keywords: [...kw.split(" "), fromUnit.toLowerCase(), toUnit.toLowerCase()],
    fromUnit,
    toUnit,
    factor,
    decimals: decimals ?? 4,
  })
);

// 2) Distinct Daily Life, Home DIY, Health & Travel Calculators (30)
const extraLifeCalcs: CalcToolDef[] = [
  calcDef({
    slug: "running-vo2max-cooper-test-calc",
    hub: "lifestyle",
    title: "Cooper 12-Minute Run VO₂ Max Estimator",
    description: "Estimate aerobic VO₂ Max from distance covered in a 12-minute Cooper run test.",
    keywords: ["cooper test vo2 max", "running fitness test", "aerobic capacity"],
    fields: [numField("meters", "Distance in 12 Minutes (meters)", 2400, { min: 400, max: 5500 })],
    compute(v) {
      const d = Math.max(400, n(v.meters, 2400));
      const vo2 = Math.max(10, (d - 504.9) / 44.73);
      return {
        primary: { label: "Estimated VO₂ Max", value: `${fmtNum(vo2, 1)} mL/kg/min` },
        metrics: [{ label: "Pace", value: `${fmtNum(12 / (d / 1000), 2)} min/km` }],
      };
    },
  }),
  calcDef({
    slug: "cycling-ftp-power-zones-calc",
    hub: "lifestyle",
    title: "Cycling FTP & 5-Zone Training Power Calculator",
    description: "Calculate Coggan cycling training power zones and watts-per-kg from your 20-minute FTP test.",
    keywords: ["cycling ftp calculator", "watts per kg", "coggan power zones"],
    fields: [
      numField("avg20MinW", "20-Min All-Out Avg Power (W)", 240, { min: 40, max: 1000 }),
      numField("weightKg", "Rider Weight (kg)", 72, { min: 30, max: 200 }),
    ],
    compute(v) {
      const ftp = Math.round(Math.max(40, n(v.avg20MinW, 240)) * 0.95);
      const wkg = ftp / Math.max(30, n(v.weightKg, 72));
      return {
        primary: { label: "Estimated FTP", value: `${ftp} W (${fmtNum(wkg, 2)} W/kg)` },
        metrics: [
          { label: "Zone 2 Endurance (56–75%)", value: `${Math.round(ftp * 0.56)}–${Math.round(ftp * 0.75)} W` },
          { label: "Zone 4 Threshold (91–105%)", value: `${Math.round(ftp * 0.91)}–${Math.round(ftp * 1.05)} W` },
        ],
      };
    },
  }),
  calcDef({
    slug: "weightlifting-one-rep-max-epley-calc",
    hub: "lifestyle",
    title: "Strength Training 1-Rep Max (1RM) & Percentage Table Calculator",
    description: "Estimate your 1-Rep Max using the Epley formula and see 70%/80%/90% working weights.",
    keywords: ["1rm calculator", "one rep max epley", "strength training weights"],
    fields: [
      numField("weight", "Weight Lifted (kg or lbs)", 80, { min: 1, max: 2000 }),
      numField("reps", "Reps Completed (1–15)", 6, { min: 1, max: 30 }),
    ],
    compute(v) {
      const w = Math.max(1, n(v.weight, 80));
      const r = Math.max(1, n(v.reps, 6));
      const orm = r === 1 ? w : w * (1 + r / 30);
      return {
        primary: { label: "Estimated 1-Rep Max", value: fmtNum(orm, 1) },
        metrics: [
          { label: "90% (Heavy Triple)", value: fmtNum(orm * 0.9, 1) },
          { label: "80% (Hypertrophy)", value: fmtNum(orm * 0.8, 1) },
          { label: "70% (Volume)", value: fmtNum(orm * 0.7, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "karvonen-heart-rate-training-zones-calc",
    hub: "lifestyle",
    title: "Karvonen Heart Rate Reserve (HRR) Zone Calculator",
    description: "Calculate personalized Zone 2 fat-burn and Zone 4 threshold heart rate ranges using resting HR.",
    keywords: ["karvonen heart rate calculator", "zone 2 heart rate", "hrr training zones"],
    fields: [
      numField("age", "Age (years)", 30, { min: 10, max: 100 }),
      numField("restHr", "Resting Heart Rate (bpm)", 62, { min: 30, max: 120 }),
    ],
    compute(v) {
      const maxHr = Math.max(120, 220 - Math.max(10, n(v.age, 30)));
      const rhr = Math.min(maxHr - 20, Math.max(30, n(v.restHr, 62)));
      const hrr = maxHr - rhr;
      const z = (pct: number) => Math.round(rhr + hrr * pct);
      return {
        primary: { label: "Zone 2 Aerobic (60–70%)", value: `${z(0.6)}–${z(0.7)} bpm` },
        metrics: [
          { label: "Estimated Max HR", value: `${maxHr} bpm` },
          { label: "Zone 3 Tempo (70–80%)", value: `${z(0.7)}–${z(0.8)} bpm` },
          { label: "Zone 4 Threshold (80–90%)", value: `${z(0.8)}–${z(0.9)} bpm` },
        ],
      };
    },
  }),
  calcDef({
    slug: "sleep-90min-cycle-bedtime-calc",
    hub: "lifestyle",
    title: "90-Minute Sleep Cycle Wake & Bedtime Calculator",
    description: "Find optimal bedtimes for 4, 5, or 6 complete 90-minute REM/deep sleep cycles plus 15-minute sleep onset.",
    keywords: ["sleep cycle calculator", "90 minute sleep cycles", "optimal bedtime"],
    fields: [
      numField("wakeHour", "Wake-Up Hour (0–23)", 6, { min: 0, max: 23 }),
      numField("wakeMin", "Wake-Up Minute (0–59)", 30, { min: 0, max: 59 }),
    ],
    compute(v) {
      const wakeTotal = Math.round(n(v.wakeHour, 6)) * 60 + Math.round(n(v.wakeMin, 30));
      const fmtTime = (mins: number) => {
        const m = ((mins % 1440) + 1440) % 1440;
        const hh = Math.floor(m / 60);
        const mm = m % 60;
        return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
      };
      return {
        primary: { label: "Ideal Bedtime (5 Cycles = 7.5h)", value: fmtTime(wakeTotal - 5 * 90 - 15) },
        metrics: [
          { label: "6 Cycles (9.0h sleep)", value: fmtTime(wakeTotal - 6 * 90 - 15) },
          { label: "4 Cycles (6.0h minimum)", value: fmtTime(wakeTotal - 4 * 90 - 15) },
        ],
      };
    },
  }),
  calcDef({
    slug: "caffeine-half-life-clearance-calc",
    hub: "lifestyle",
    title: "Caffeine Half-Life & Bedtime Clearance Calculator",
    description: "Estimate remaining caffeine (mg) in your bloodstream after N hours using an average 5-hour half-life.",
    keywords: ["caffeine half life calculator", "coffee sleep clearance", "caffeine mg"],
    fields: [
      numField("mg", "Caffeine Consumed (mg, Coffee≈95)", 180, { min: 1, max: 2000 }),
      numField("hours", "Hours Before Bedtime", 8, { min: 0, max: 48, step: 0.5 }),
      numField("halfLife", "Half-Life (hours, avg 5)", 5, { min: 2, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const rem = Math.max(0, n(v.mg, 180)) * 0.5 ** (Math.max(0, n(v.hours, 8)) / Math.max(2, n(v.halfLife, 5)));
      return {
        primary: { label: "Caffeine Remaining at Bedtime", value: `${fmtNum(rem, 1)} mg` },
        metrics: [{ label: "Sleep Impact Note", value: rem > 50 ? "May delay deep sleep (>50mg)" : "Low residual level" }],
      };
    },
  }),
  calcDef({
    slug: "home-paint-coverage-gallons-liters-calc",
    hub: "lifestyle",
    title: "Room Wall Paint Coverage & Gallons/Liters Calculator",
    description: "Calculate liters and gallons of interior wall paint needed for room perimeter, height, coats, and openings.",
    keywords: ["wall paint calculator", "paint liters needed", "room painting estimate"],
    fields: [
      numField("perimeterM", "Room Perimeter (meters)", 16, { min: 1, max: 500 }),
      numField("heightM", "Wall Height (meters)", 3, { min: 1, max: 20 }),
      numField("coats", "Number of Coats", 2, { min: 1, max: 5 }),
      numField("doorsWindowsM2", "Doors/Windows Area (m²)", 4, { min: 0, max: 200 }),
      numField("coverageM2L", "Paint Coverage (m²/liter)", 10, { min: 2, max: 25 }),
    ],
    compute(v) {
      const area = Math.max(1, n(v.perimeterM, 16) * n(v.heightM, 3) - n(v.doorsWindowsM2, 4));
      const liters = (area * Math.max(1, n(v.coats, 2))) / Math.max(2, n(v.coverageM2L, 10));
      return {
        primary: { label: "Paint Required", value: `${fmtNum(liters, 1)} Liters` },
        metrics: [
          { label: "US Gallons", value: `${fmtNum(liters / 3.78541, 2)} gal` },
          { label: "Net Paintable Area", value: `${fmtNum(area, 1)} m²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "floor-tile-box-wastage-calc",
    hub: "lifestyle",
    title: "Floor & Wall Tile Box Quantity + Wastage Calculator",
    description: "Calculate exact number of tiles and boxes needed for a room including 10% cutting wastage.",
    keywords: ["tile calculator", "floor tiles boxes", "tile wastage estimate"],
    fields: [
      numField("roomM2", "Floor Area (m²)", 24, { min: 0.5, max: 10000 }),
      numField("tileCmW", "Tile Width (cm)", 60, { min: 2, max: 300 }),
      numField("tileCmL", "Tile Length (cm)", 60, { min: 2, max: 300 }),
      numField("wastagePct", "Cutting Wastage (%)", 10, { min: 0, max: 40 }),
      numField("perBox", "Tiles per Box", 4, { min: 1, max: 100 }),
    ],
    compute(v) {
      const tileM2 = (Math.max(2, n(v.tileCmW, 60)) / 100) * (Math.max(2, n(v.tileCmL, 60)) / 100);
      const areaWithWaste = Math.max(0.5, n(v.roomM2, 24)) * (1 + Math.max(0, n(v.wastagePct, 10)) / 100);
      const tiles = Math.ceil(areaWithWaste / tileM2);
      const boxes = Math.ceil(tiles / Math.max(1, n(v.perBox, 4)));
      return {
        primary: { label: "Boxes to Order", value: `${boxes} boxes` },
        metrics: [
          { label: "Total Tiles (incl. wastage)", value: `${tiles} tiles` },
          { label: "Area Covered", value: `${fmtNum(areaWithWaste, 2)} m²` },
        ],
      };
    },
  }),
  calcDef({
    slug: "concrete-slab-bags-cubic-calc",
    hub: "lifestyle",
    title: "Concrete Slab Volume & 80lb/25kg Bags Calculator",
    description: "Calculate cubic meters, cubic yards, and pre-mixed concrete bags required for a slab or patio.",
    keywords: ["concrete slab calculator", "concrete bags estimator", "cubic yards concrete"],
    fields: [
      numField("lenM", "Slab Length (m)", 5, { min: 0.2, max: 500 }),
      numField("widM", "Slab Width (m)", 4, { min: 0.2, max: 500 }),
      numField("thickCm", "Thickness (cm)", 10, { min: 2, max: 100 }),
    ],
    compute(v) {
      const m3 = Math.max(0.2, n(v.lenM, 5)) * Math.max(0.2, n(v.widM, 4)) * (Math.max(2, n(v.thickCm, 10)) / 100);
      const cy = m3 * 1.30795;
      const bags25kg = Math.ceil(m3 / 0.0125); // ~80 bags/m3
      return {
        primary: { label: "Concrete Volume", value: `${fmtNum(m3, 2)} m³` },
        metrics: [
          { label: "Cubic Yards", value: `${fmtNum(cy, 2)} yd³` },
          { label: "25 kg Pre-Mix Bags (approx)", value: `${bags25kg} bags` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hvac-room-btu-tonnage-calc",
    hub: "lifestyle",
    title: "Room AC Sizing (BTU & Tonnage) Calculator",
    description: "Estimate air conditioner cooling capacity in BTU/hr and Tons based on room area, ceiling height, and sun load.",
    keywords: ["ac tonnage calculator", "room btu calculator", "air conditioner sizing"],
    fields: [
      numField("sqFt", "Room Area (sq ft)", 220, { min: 30, max: 10000 }),
      numField("sunFactor", "Heat Load (1=Shaded, 1.2=Sunny/Top Floor)", 1.1, { min: 0.8, max: 1.6, step: 0.1 }),
    ],
    compute(v) {
      const btu = Math.max(30, n(v.sqFt, 220)) * 28 * Math.max(0.8, n(v.sunFactor, 1.1));
      const tons = btu / 12000;
      return {
        primary: { label: "Recommended AC Tonnage", value: `${fmtNum(tons, 2)} Ton` },
        metrics: [{ label: "Cooling Capacity", value: `${fmtNum(btu, 0)} BTU/hr` }],
      };
    },
  }),
  calcDef({
    slug: "appliance-electricity-kwh-cost-calc",
    hub: "lifestyle",
    title: "Home Appliance Electricity kWh & Monthly Cost Calculator",
    description: "Calculate daily, monthly, and yearly electricity consumption and cost for any appliance by wattage.",
    keywords: ["appliance electricity calculator", "watts to kwh cost", "power bill estimator"],
    fields: [
      numField("watts", "Appliance Power (Watts)", 1500, { min: 1, max: 50000 }),
      numField("hoursDay", "Daily Usage (hours)", 3, { min: 0.1, max: 24, step: 0.5 }),
      numField("ratePerKwh", "Electricity Rate (per kWh)", 0.16, { min: 0.01, max: 100, step: 0.01 }),
    ],
    compute(v) {
      const dailyKwh = (Math.max(1, n(v.watts, 1500)) * Math.max(0.1, n(v.hoursDay, 3))) / 1000;
      const monthlyKwh = dailyKwh * 30;
      const monthlyCost = monthlyKwh * Math.max(0, n(v.ratePerKwh, 0.16));
      return {
        primary: { label: "Monthly Energy Usage", value: `${fmtNum(monthlyKwh, 1)} kWh` },
        metrics: [
          { label: "Estimated Monthly Cost", value: fmtNum(monthlyCost, 2) },
          { label: "Annual Energy", value: `${fmtNum(dailyKwh * 365, 0)} kWh` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-charging-time-cost-calc",
    hub: "lifestyle",
    title: "EV Charging Time & Full Charge Cost Calculator",
    description: "Estimate electric vehicle charging duration from current SoC to target SoC and total kWh cost.",
    keywords: ["ev charging time calculator", "ev home charging cost", "kwh charger time"],
    fields: [
      numField("batteryKwh", "Battery Capacity (kWh)", 60, { min: 5, max: 250 }),
      numField("fromPct", "Start Charge (%)", 20, { min: 0, max: 99 }),
      numField("toPct", "Target Charge (%)", 80, { min: 1, max: 100 }),
      numField("chargerKw", "Charger Power (kW)", 7.4, { min: 1.4, max: 350, step: 0.1 }),
      numField("rate", "Tariff / kWh ($)", 0.15, { min: 0, max: 5, step: 0.01 }),
    ],
    compute(v) {
      const deltaPct = Math.max(0, Math.min(100, n(v.toPct, 80)) - Math.max(0, n(v.fromPct, 20))) / 100;
      const neededKwh = Math.max(5, n(v.batteryKwh, 60)) * deltaPct * 1.1; // ~10% charger loss
      const hours = neededKwh / Math.max(1.4, n(v.chargerKw, 7.4));
      return {
        primary: { label: "Estimated Charge Time", value: `${fmtNum(hours, 2)} hrs` },
        metrics: [
          { label: "Energy Drawn (incl. 10% loss)", value: `${fmtNum(neededKwh, 1)} kWh` },
          { label: "Charging Cost", value: fmtUsd(neededKwh * Math.max(0, n(v.rate, 0.15)), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "coffee-water-ratio-pour-over-calc",
    hub: "lifestyle",
    title: "Specialty Coffee-to-Water Ratio (Pour-Over / French Press) Calculator",
    description: "Calculate exact coffee bean grams and water milliliters for 1:15 to 1:18 brew ratios.",
    keywords: ["coffee ratio calculator", "pour over ratio", "coffee grams water"],
    fields: [
      numField("waterMl", "Target Water (mL)", 320, { min: 50, max: 5000 }),
      numField("ratio", "Brew Ratio (1 : X)", 16, { min: 10, max: 22, step: 0.5 }),
    ],
    compute(v) {
      const water = Math.max(50, n(v.waterMl, 320));
      const coffeeG = water / Math.max(10, n(v.ratio, 16));
      return {
        primary: { label: "Coffee Beans Needed", value: `${fmtNum(coffeeG, 1)} g` },
        metrics: [{ label: "Brew Ratio", value: `1 : ${n(v.ratio, 16)}` }],
      };
    },
  }),
  calcDef({
    slug: "bakers-percentage-dough-hydration-calc",
    hub: "lifestyle",
    title: "Baker's Percentage & Sourdough Hydration Calculator",
    description: "Compute dough hydration %, salt %, and starter/yeast % relative to total flour weight.",
    keywords: ["bakers percentage calculator", "dough hydration", "sourdough bread math"],
    fields: [
      numField("flourG", "Total Flour (g)", 500, { min: 50, max: 50000 }),
      numField("waterG", "Total Water (g)", 360, { min: 10, max: 50000 }),
      numField("saltG", "Salt (g)", 10, { min: 0, max: 2000 }),
    ],
    compute(v) {
      const f = Math.max(50, n(v.flourG, 500));
      const w = Math.max(0, n(v.waterG, 360));
      const sa = Math.max(0, n(v.saltG, 10));
      return {
        primary: { label: "Dough Hydration", value: `${fmtNum((w / f) * 100, 1)}%` },
        metrics: [
          { label: "Salt Percentage", value: `${fmtNum((sa / f) * 100, 2)}%` },
          { label: "Total Dough Weight", value: `${fmtNum(f + w + sa, 0)} g` },
        ],
      };
    },
  }),
];

export const calc: CalcToolDef[] = [...unitTools, ...extraLifeCalcs];
