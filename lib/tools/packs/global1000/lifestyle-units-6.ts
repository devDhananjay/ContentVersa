import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

const UNITS_6: Array<{ slug: string; from: string; to: string; factor: number; cat: string }> = [
  { slug: "a4-sheets-to-kg-80gsm", from: "A4 Paper Sheets (80 GSM)", to: "Weight (kg)", factor: 0.00499, cat: "Print" },
  { slug: "letter-sheets-to-lb-20lb", from: "US Letter Sheets (20 lb)", to: "Weight (lbs)", factor: 0.01, cat: "Print" },
  { slug: "sq-meters-to-ares-land", from: "Square Meters (m²)", to: "Ares (a)", factor: 0.01, cat: "Area" },
  { slug: "sq-meters-to-cents-land", from: "Square Meters (m²)", to: "Cents (South India)", factor: 0.024710538, cat: "Area" },
  { slug: "sq-feet-to-marla-land", from: "Square Feet (ft²)", to: "Marla (272.25 sq.ft)", factor: 0.003673095, cat: "Area" },
  { slug: "sq-feet-to-ankanam-ap", from: "Square Feet (ft²)", to: "Ankanam (72 sq.ft AP)", factor: 0.013888889, cat: "Area" },
  { slug: "sq-feet-to-ground-tn", from: "Square Feet (ft²)", to: "Ground (2,400 sq.ft TN)", factor: 0.000416667, cat: "Area" },
  { slug: "sq-feet-to-decimal-shatak", from: "Square Feet (ft²)", to: "Decimal / Shatak (435.6 sq.ft)", factor: 0.002295684, cat: "Area" },
  { slug: "kilograms-to-tola-gold", from: "Kilograms (kg)", to: "Tola (11.664 g)", factor: 85.735262, cat: "Mass" },
  { slug: "grams-to-rati-gemstone", from: "Grams (g)", to: "Ratti (0.182 g)", factor: 5.494505, cat: "Mass" },
  { slug: "carats-to-ratti-gemstone", from: "Metric Carats (0.2 g)", to: "Ratti (0.182 g)", factor: 1.098901, cat: "Mass" },
  { slug: "liters-to-uk-quarts", from: "Liters (L)", to: "UK Imperial Quarts", factor: 0.879876993, cat: "Volume" },
  { slug: "liters-to-uk-pints", from: "Liters (L)", to: "UK Imperial Pints", factor: 1.759753986, cat: "Volume" },
  { slug: "ml-to-drops-metric-20", from: "Milliliters (mL)", to: "Standard Drops (20/mL)", factor: 20, cat: "Medical" },
  { slug: "cc-to-liters-engine", from: "Cubic Centimeters (cc)", to: "Liters (L)", factor: 0.001, cat: "Volume" },
  { slug: "cubic-meters-to-acre-feet", from: "Thousand m³", to: "Acre-Feet", factor: 0.810713194, cat: "Volume" },
  { slug: "meters-sec-to-mph-wind", from: "Meters/Second (m/s)", to: "Miles/Hour (mph)", factor: 2.236936292, cat: "Speed" },
  { slug: "meters-sec-to-knots-wind", from: "Meters/Second (m/s)", to: "Knots (kn)", factor: 1.943844492, cat: "Speed" },
  { slug: "feet-min-to-mph-airflow", from: "Feet/Minute (fpm)", to: "Miles/Hour (mph)", factor: 0.011363636, cat: "Speed" },
  { slug: "kpa-to-mmhg-medical", from: "Kilopascals (kPa)", to: "mmHg (Torr)", factor: 7.500616827, cat: "Pressure" },
  { slug: "bar-to-kg-cm2-gauge", from: "Bar", to: "kgf/cm²", factor: 1.019716213, cat: "Pressure" },
  { slug: "psi-to-kg-cm2-gauge", from: "PSI (lb/in²)", to: "kgf/cm²", factor: 0.070306958, cat: "Pressure" },
  { slug: "kcal-to-watt-hours", from: "Food Calories (kcal)", to: "Watt-Hours (Wh)", factor: 1.162222222, cat: "Energy" },
  { slug: "btu-to-watt-hours", from: "BTU (IT)", to: "Watt-Hours (Wh)", factor: 0.29307107, cat: "Energy" },
  { slug: "kilowatts-to-tons-cooling", from: "Kilowatts (kW)", to: "Tons of Refrigeration (RT)", factor: 0.284345136, cat: "Power" },
  { slug: "va-to-kva-electrical", from: "Volt-Amperes (VA)", to: "Kilovolt-Amperes (kVA)", factor: 0.001, cat: "Electricity" },
  { slug: "mah-to-ah-battery", from: "Milliamp-Hours (mAh)", to: "Amp-Hours (Ah)", factor: 0.001, cat: "Electricity" },
  { slug: "gauss-to-millitesla-mag", from: "Gauss (G)", to: "Milliteslas (mT)", factor: 0.1, cat: "Magnetic" },
  { slug: "footcandles-to-lux-light", from: "Foot-Candles (fc)", to: "Lux (lx)", factor: 10.76391042, cat: "Light" },
  { slug: "decades-to-months-time", from: "Decades (10 yrs)", to: "Months", factor: 120, cat: "Time" },
];

export const global1000LifestyleUnits6: CalcToolDef[] = UNITS_6.map((u) =>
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
