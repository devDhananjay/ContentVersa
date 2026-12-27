import type { CalcToolDef } from "../../verse-types";
import { boolField, calcDef, fmtInrGlobal, fmtNum, n, numField, s, selField } from "./helpers";

export const global500Batch8Calc: CalcToolDef[] = [
  // India remaining (3)
  calcDef({
    slug: "gold-making-charges-gst-checker",
    hub: "india",
    title: "22K / 24K Gold Jewellery Making Charges & 3% GST Checker",
    description: "Break down gold rate, wastage/making charges (flat vs %), and 3% GST to verify jeweller quotes.",
    keywords: ["gold making charges calculator", "22k gold gst 3 percent"],
    fields: [
      numField("grams", "Net Gold Weight (Grams)", 15, { min: 0.5, step: 0.5 }),
      numField("ratePerGram", "22K Gold Rate / Gram (₹)", 7200, { min: 1000, step: 100 }),
      numField("makingPct", "Making / Wastage Charge (%)", 12, { min: 0, max: 35, step: 0.5 }),
    ],
    compute(v) {
      const metal = n(v.grams) * n(v.ratePerGram);
      const making = metal * (n(v.makingPct) / 100);
      const gst = (metal + making) * 0.03;
      const total = metal + making + gst;
      return {
        metrics: [
          { label: "Total Verified Jewellery Bill", value: fmtInrGlobal(total), highlight: true },
          { label: "Gold Metal Value", value: fmtInrGlobal(metal) },
          { label: "Making Charges", value: fmtInrGlobal(making) },
          { label: "3% GST", value: fmtInrGlobal(gst) },
        ],
      };
    },
  }),
  calcDef({
    slug: "speed-post-parcel-tariff-est",
    hub: "india",
    title: "India Post Speed Post & Registered Parcel Tariff Estimator",
    description: "Estimate domestic Speed Post postage slabs (local vs rest of India) by parcel weight in grams.",
    keywords: ["india post speed post calculator", "speed post charges by weight"],
    fields: [
      numField("grams", "Parcel Weight (Grams)", 350, { min: 10, max: 35000, step: 50 }),
      selField("zone", "Delivery Distance", "national", [
        { label: "Local City", value: "local" },
        { label: "Up to 200 km", value: "200" },
        { label: "201 – 1,000 km", value: "1000" },
        { label: "Above 1,000 km (National)", value: "national" },
      ]),
    ],
    compute(v) {
      const g = n(v.grams, 350);
      const z = s(v.zone, "national");
      const base50 = z === "local" ? 18 : z === "200" ? 41 : 41;
      const slab500 = z === "local" ? 24 : z === "200" ? 41 : z === "1000" ? 59 : 83;
      const addPer500 = z === "local" ? 12 : z === "200" ? 18 : z === "1000" ? 35 : 47;
      const est = g <= 50 ? base50 : g <= 500 ? slab500 : slab500 + Math.ceil((g - 500) / 500) * addPer500;
      return {
        metrics: [
          { label: "Est. Speed Post Tariff (excl. GST)", value: fmtInrGlobal(est), highlight: true },
          { label: "With 18% GST", value: fmtInrGlobal(est * 1.18) },
        ],
      };
    },
  }),
  calcDef({
    slug: "festival-diwali-bonus-planner",
    hub: "india",
    title: "Annual Festival & Diwali Shopping / Gifting Budget Planner",
    description: "Plan festive expenses across sweets/gifts, clothes, home decor, puja, and travel without credit card hangover.",
    keywords: ["diwali festival budget planner", "festival shopping budget india"],
    fields: [
      numField("gifts", "Sweets, Dry Fruits & Gifts (₹)", 8000, { min: 0, step: 500 }),
      numField("apparel", "Ethnic Wear & Shopping (₹)", 15000, { min: 0, step: 1000 }),
      numField("decor", "Lights, Puja & Home Refresh (₹)", 5000, { min: 0, step: 500 }),
      numField("bonus", "Expected Festival Bonus (₹)", 20000, { min: 0, step: 1000 }),
    ],
    compute(v) {
      const spend = n(v.gifts) + n(v.apparel) + n(v.decor);
      const surplus = n(v.bonus) - spend;
      return {
        metrics: [
          { label: "Total Festival Budget", value: fmtInrGlobal(spend), highlight: true },
          { label: surplus >= 0 ? "Bonus Surplus to Save" : "Extra Cash Needed", value: fmtInrGlobal(Math.abs(surplus)) },
        ],
      };
    },
  }),

  // International & Localization calc (6)
  calcDef({
    slug: "global-clothing-size-converter",
    hub: "lifestyle",
    title: "International Clothing Size Converter (US, UK, EU, IN, JP)",
    description: "Convert tops, shirts, and dress sizes across US, UK, EU, India, and Japan with chest/waist measurements.",
    keywords: ["international clothing size converter", "us to uk dress size"],
    fields: [
      selField("size", "Standard Alpha Size", "M", [
        { label: "XS (Extra Small)", value: "XS" },
        { label: "S (Small)", value: "S" },
        { label: "M (Medium)", value: "M" },
        { label: "L (Large)", value: "L" },
        { label: "XL (Extra Large)", value: "XL" },
      ]),
    ],
    compute(v) {
      const map: Record<string, { chestIn: string; eu: string; ukUs: string; jp: string }> = {
        XS: { chestIn: "34–36 in (86–91 cm)", eu: "44", ukUs: "US 2–4 / UK 6–8", jp: "S / 155" },
        S: { chestIn: "36–38 in (91–97 cm)", eu: "46", ukUs: "US 6 / UK 10", jp: "M / 165" },
        M: { chestIn: "38–40 in (97–102 cm)", eu: "48–50", ukUs: "US 8–10 / UK 12–14", jp: "L / 170" },
        L: { chestIn: "40–42 in (102–107 cm)", eu: "52", ukUs: "US 12–14 / UK 16", jp: "LL / 175" },
        XL: { chestIn: "44–46 in (112–117 cm)", eu: "54–56", ukUs: "US 16 / UK 18", jp: "3L / 180" },
      };
      const row = map[s(v.size, "M")] ?? map.M;
      return {
        metrics: [
          { label: "Chest / Bust Range", value: row.chestIn, highlight: true },
          { label: "EU Size", value: row.eu },
          { label: "US / UK Equivalent", value: row.ukUs },
          { label: "Japan Size", value: row.jp },
        ],
      };
    },
  }),
  calcDef({
    slug: "metric-imperial-travel-cheat",
    hub: "lifestyle",
    title: "US Imperial vs Metric Quick Travel Converter (MPG, °F, Oz, Mi)",
    description: "Convert common US/UK vs Metric travel units (Fahrenheit/Celsius, Miles/Km, MPG/kmpl, Pounds/Kg) in one view.",
    keywords: ["us to metric travel converter", "mpg to kmpl"],
    fields: [
      numField("tempF", "Temperature (°F)", 72, { min: -60, max: 130 }),
      numField("miles", "Distance (Miles)", 60, { min: 0 }),
      numField("lbs", "Weight (Pounds / lbs)", 50, { min: 0 }),
    ],
    compute(v) {
      const c = ((n(v.tempF) - 32) * 5) / 9;
      const km = n(v.miles) * 1.60934;
      const kg = n(v.lbs) * 0.453592;
      return {
        metrics: [
          { label: `${n(v.tempF)}°F in Celsius`, value: `${fmtNum(c, 1)}°C`, highlight: true },
          { label: `${n(v.miles)} mi in km`, value: `${fmtNum(km, 1)} km` },
          { label: `${n(v.lbs)} lbs in kg`, value: `${fmtNum(kg, 2)} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "intl-shipping-customs-duty-est",
    hub: "business",
    title: "Cross-Border Import Duty, VAT & Landed Cost Estimator",
    description: "Estimate total landed cost for imported goods including CIF value, customs duty %, local VAT/GST, and broker fee.",
    keywords: ["import duty landed cost calculator", "customs vat estimator"],
    fields: [
      numField("fobValue", "Product Invoice Value", 500, { min: 1, step: 25 }),
      numField("freightIns", "International Shipping + Insurance", 65, { min: 0, step: 10 }),
      numField("dutyPct", "Customs Duty Rate (%)", 10, { min: 0, max: 100 }),
      numField("vatPct", "Import VAT / IGST (%)", 18, { min: 0, max: 35 }),
      numField("brokerFee", "Clearance / Broker Fee", 20, { min: 0, step: 5 }),
    ],
    compute(v) {
      const cif = n(v.fobValue) + n(v.freightIns);
      const duty = cif * (n(v.dutyPct) / 100);
      const vat = (cif + duty) * (n(v.vatPct) / 100);
      const landed = cif + duty + vat + n(v.brokerFee);
      return {
        metrics: [
          { label: "Total Landed Cost", value: fmtNum(landed, 2), highlight: true },
          { label: "Customs Duty", value: fmtNum(duty, 2) },
          { label: "Import VAT / GST", value: fmtNum(vat, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "bra-band-cup-size-converter",
    hub: "lifestyle",
    title: "International Apparel Waist & Chest Size Converter (CM ↔ Inches)",
    description: "Convert garment chest, waist, hip, and inseam measurements between centimeters and inches with US/UK/EU equivalents.",
    keywords: ["waist cm to inches size", "garment measurement converter"],
    fields: [numField("cm", "Body Measurement (cm)", 82, { min: 30, max: 200, step: 1 })],
    compute(v) {
      const inches = n(v.cm) / 2.54;
      return {
        metrics: [
          { label: "Inches", value: `${fmtNum(inches, 1)} in`, highlight: true },
          { label: "Jeans Waist Size", value: `W${Math.round(inches)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "world-public-school-grade-equiv",
    hub: "education",
    title: "US Grade vs UK Year vs Indian Class Equivalence Finder",
    description: "Map student age and grade level across US K-12, UK Key Stages/Years, and Indian CBSE/ICSE classes.",
    keywords: ["us grade to uk year converter", "school grade age equivalence"],
    fields: [numField("age", "Student Age (Years, 5–18)", 12, { min: 5, max: 18 })],
    compute(v) {
      const age = Math.min(18, Math.max(5, Math.round(n(v.age, 12))));
      const us = age - 5;
      const uk = age - 4;
      const india = age - 5;
      return {
        metrics: [
          { label: "US Grade", value: us === 0 ? "Kindergarten" : `Grade ${us}`, highlight: true },
          { label: "UK School Year", value: `Year ${uk}` },
          { label: "India (CBSE / ICSE)", value: india === 0 ? "UKG / Prep" : `Class ${india}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "world-working-hours-overlap-grid",
    hub: "lifestyle",
    title: "Global Remote Team Shift Handover Calculator",
    description: "Plan follow-the-sun support or engineering shift handovers across Americas, EMEA, and APAC time zones.",
    keywords: ["global shift handover calculator", "follow the sun timezone"],
    fields: [
      numField("apacStartUtc", "APAC Shift Start (UTC Hour 0–23)", 3, { min: 0, max: 23 }),
      numField("shiftLen", "Shift Length (Hours)", 8, { min: 4, max: 12 }),
    ],
    compute(v) {
      const s1 = n(v.apacStartUtc, 3);
      const len = n(v.shiftLen, 8);
      const s2 = (s1 + len) % 24;
      const s3 = (s2 + len) % 24;
      return {
        metrics: [
          { label: "APAC Window (UTC)", value: `${s1}:00 – ${s2}:00 UTC`, highlight: true },
          { label: "EMEA Handover (UTC)", value: `${s2}:00 – ${s3}:00 UTC` },
          { label: "Americas Handover (UTC)", value: `${s3}:00 – ${(s3 + len) % 24}:00 UTC` },
        ],
      };
    },
  }),

  // Travel & Transportation (15)
  calcDef({
    slug: "road-trip-fuel-toll-splitter",
    hub: "lifestyle",
    title: "Road Trip Fuel, Toll & Friend Split Cost Calculator",
    description: "Calculate total road trip fuel + tolls + parking and split equally per passenger.",
    keywords: ["road trip gas splitter", "carpool fuel split calculator"],
    fields: [
      numField("distKm", "Round-Trip Distance (km)", 520, { min: 10, step: 20 }),
      numField("mileage", "Car Mileage (km / Liter)", 15, { min: 3, max: 50 }),
      numField("fuelPrice", "Fuel Price / Liter", 102, { min: 20, step: 1 }),
      numField("tolls", "Total Tolls + Parking", 650, { min: 0, step: 50 }),
      numField("people", "Travelers Splitting", 4, { min: 1, max: 20 }),
    ],
    compute(v) {
      const fuelCost = (n(v.distKm) / Math.max(1, n(v.mileage))) * n(v.fuelPrice);
      const total = fuelCost + n(v.tolls);
      return {
        metrics: [
          { label: "Share Per Person", value: fmtNum(total / Math.max(1, n(v.people)), 0), highlight: true },
          { label: "Total Trip Cost", value: fmtNum(total, 0) },
          { label: "Fuel Cost Only", value: fmtNum(fuelCost, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-road-trip-charging-stops",
    hub: "lifestyle",
    title: "EV Road Trip Range, Charging Stops & Trip Time Planner",
    description: "Estimate charging stops, kWh needed, and total travel + charge time for long highway trips in an EV.",
    keywords: ["ev trip charging calculator", "electric car highway stops"],
    fields: [
      numField("tripKm", "Total Trip Distance (km)", 600, { min: 50, step: 50 }),
      numField("realRange", "Real-World Highway Range (km)", 320, { min: 80, step: 20 }),
      numField("usableKwh", "Battery Capacity (kWh)", 45, { min: 15, max: 120 }),
      numField("chargeMinPerStop", "Minutes Per Fast Charge Stop", 35, { min: 10, max: 90 }),
    ],
    compute(v) {
      const legRange = n(v.realRange) * 0.7; // 80%->10% highway leg
      const stops = Math.max(0, Math.ceil((n(v.tripKm) - n(v.realRange) * 0.85) / Math.max(40, legRange)));
      const kwhTotal = (n(v.tripKm) / Math.max(40, n(v.realRange))) * n(v.usableKwh);
      return {
        metrics: [
          { label: "Recommended Fast-Charge Stops", value: `${stops} stops`, highlight: true },
          { label: "Total Energy Needed", value: `${fmtNum(kwhTotal, 1)} kWh` },
          { label: "Added Charging Time", value: `${stops * n(v.chargeMinPerStop)} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "flight-layover-connection-risk",
    hub: "lifestyle",
    title: "Airport Layover & Minimum Connection Time Buffer Checker",
    description: "Evaluate whether your layover time is safe after accounting for deplaning, immigration, security, and terminal transfer.",
    keywords: ["layover time safety checker", "minimum connection time buffer"],
    fields: [
      numField("layoverMins", "Scheduled Layover (Minutes)", 95, { min: 15, max: 720, step: 10 }),
      boolField("intlTransfer", "International / Passport Control?", true),
      boolField("selfTransfer", "Separate Tickets (Re-Check Bags)?", false),
    ],
    compute(v) {
      const req = 35 + (v.intlTransfer ? 45 : 15) + (v.selfTransfer ? 50 : 0);
      const buffer = n(v.layoverMins) - req;
      return {
        metrics: [
          { label: "Connection Risk", value: buffer >= 30 ? "Safe Connection" : buffer >= 0 ? "Tight — Walk Briskly" : "High Miss-Flight Risk!", highlight: true },
          { label: "Estimated Buffer Margin", value: `${buffer >= 0 ? "+" : ""}${Math.round(buffer)} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "packing-list-outfit-calculator",
    hub: "lifestyle",
    title: "Trip Packing Outfit, Toiletries & Laundry Planner",
    description: "Calculate exact tops, bottoms, undergarments, and socks to pack based on trip days and laundry access.",
    keywords: ["trip packing outfit calculator", "how many clothes to pack"],
    fields: [
      numField("days", "Trip Length (Days)", 7, { min: 1, max: 60 }),
      boolField("laundry", "Mid-Trip Laundry Available?", false),
    ],
    compute(v) {
      const effDays = v.laundry ? Math.min(n(v.days), Math.ceil(n(v.days) / 2) + 1) : n(v.days);
      return {
        metrics: [
          { label: "Tops / Shirts", value: `${effDays + 1}`, highlight: true },
          { label: "Bottoms / Pants", value: `${Math.max(2, Math.ceil(effDays / 2.5))}` },
          { label: "Underwear & Socks", value: `${effDays + 2} pairs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hotel-vs-airbnb-total-cost",
    hub: "lifestyle",
    title: "Hotel vs Vacation Rental (Cleaning Fee + Tax) True Cost",
    description: "Compare hotel nightly rate + resort fee against Airbnb/VRBO base rate + cleaning fee + service fee.",
    keywords: ["hotel vs airbnb cost calculator", "airbnb cleaning fee per night"],
    fields: [
      numField("nights", "Nights", 3, { min: 1, max: 30 }),
      numField("hotelNight", "Hotel Nightly Rate (incl. tax)", 5500, { min: 500, step: 250 }),
      numField("rentalNight", "Rental Base Nightly Rate", 4200, { min: 500, step: 250 }),
      numField("cleaningService", "Rental Cleaning + Service Fees", 3800, { min: 0, step: 200 }),
    ],
    compute(v) {
      const hotelTot = n(v.nights) * n(v.hotelNight);
      const rentalTot = n(v.nights) * n(v.rentalNight) + n(v.cleaningService);
      return {
        metrics: [
          { label: "Cheaper Option", value: hotelTot < rentalTot ? `Hotel saves ${fmtNum(rentalTot - hotelTot, 0)}` : `Rental saves ${fmtNum(hotelTot - rentalTot, 0)}`, highlight: true },
          { label: "Hotel Total", value: fmtNum(hotelTot, 0) },
          { label: "Rental All-In Total", value: fmtNum(rentalTot, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "car-rental-fuel-policy-check",
    hub: "lifestyle",
    title: "Rental Car Fuel Option (Full-to-Full vs Prepay) Checker",
    description: "Decide if prepaid fuel or full-to-full refueling saves money based on expected driving distance.",
    keywords: ["rental car fuel calculator", "prepay gas vs refill"],
    fields: [
      numField("tankLiters", "Tank Size (Liters)", 45, { min: 20, max: 100 }),
      numField("prepayTotal", "Agency Prepay Tank Offer", 4200, { min: 100, step: 100 }),
      numField("driveKm", "Expected Driving Distance (km)", 320, { min: 10, step: 20 }),
      numField("kmpl", "Car Fuel Economy (km/L)", 14, { min: 5, max: 35 }),
      numField("pumpPrice", "Local Pump Price / Liter", 102, { min: 20 }),
    ],
    compute(v) {
      const usedL = n(v.driveKm) / Math.max(1, n(v.kmpl));
      const refillCost = usedL * n(v.pumpPrice);
      return {
        metrics: [
          { label: "Smartest Fuel Choice", value: refillCost < n(v.prepayTotal) ? "Refill Yourself (Full-to-Full)" : "Prepay Tank", highlight: true },
          { label: "Est. Actual Fuel Used Cost", value: fmtNum(refillCost, 0) },
          { label: "Savings", value: fmtNum(Math.abs(n(v.prepayTotal) - refillCost), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "speed-distance-eta-calculator",
    hub: "lifestyle",
    title: "Average Speed, Distance & Arrival ETA Calculator",
    description: "Calculate travel duration, required average speed, or exact arrival time including planned rest stops.",
    keywords: ["speed distance time eta", "driving arrival time calculator"],
    fields: [
      numField("distKm", "Distance (km)", 340, { min: 1 }),
      numField("avgSpeed", "Average Speed (km/h)", 68, { min: 5, max: 250 }),
      numField("stopMins", "Rest / Food Stops (Minutes)", 30, { min: 0, step: 10 }),
    ],
    compute(v) {
      const driveMins = (n(v.distKm) / Math.max(1, n(v.avgSpeed))) * 60;
      const totMins = Math.round(driveMins + n(v.stopMins));
      return {
        metrics: [
          { label: "Total Trip Duration", value: `${Math.floor(totMins / 60)}h ${totMins % 60}m`, highlight: true },
          { label: "Pure Driving Time", value: `${fmtNum(driveMins / 60, 2)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "great-circle-flight-distance",
    hub: "education",
    title: "Haversine Great-Circle Distance Between Two Coordinates",
    description: "Calculate straight-line Earth surface distance in km and miles between two latitude/longitude points.",
    keywords: ["haversine distance calculator", "lat lon distance km miles"],
    fields: [
      numField("lat1", "Point 1 Latitude", 28.6139, { step: 0.01 }),
      numField("lon1", "Point 1 Longitude", 77.209, { step: 0.01 }),
      numField("lat2", "Point 2 Latitude", 19.076, { step: 0.01 }),
      numField("lon2", "Point 2 Longitude", 72.8777, { step: 0.01 }),
    ],
    compute(v) {
      const rad = (d: number) => (d * Math.PI) / 180;
      const dLat = rad(n(v.lat2) - n(v.lat1));
      const dLon = rad(n(v.lon2) - n(v.lon1));
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(n(v.lat1))) * Math.cos(rad(n(v.lat2))) * Math.sin(dLon / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return {
        metrics: [
          { label: "Great-Circle Distance (km)", value: `${fmtNum(km, 2)} km`, highlight: true },
          { label: "Distance (Miles)", value: `${fmtNum(km * 0.621371, 2)} mi` },
          { label: "Nautical Miles", value: `${fmtNum(km * 0.539957, 2)} nmi` },
        ],
      };
    },
  }),
  calcDef({
    slug: "per-diem-travel-expense-budget",
    hub: "lifestyle",
    title: "Daily Travel Per-Diem & Multi-City Trip Budget Planner",
    description: "Plan daily food, local transit, sightseeing, and buffer budgets across multi-day domestic or foreign trips.",
    keywords: ["travel per diem budget", "daily trip expense planner"],
    fields: [
      numField("days", "Trip Days", 6, { min: 1, max: 90 }),
      numField("foodDay", "Meals & Coffee / Day", 1500, { min: 0, step: 100 }),
      numField("transitDay", "Local Cabs / Metro / Day", 600, { min: 0, step: 100 }),
      numField("activitiesDay", "Tickets & Activities / Day", 900, { min: 0, step: 100 }),
    ],
    compute(v) {
      const perDay = n(v.foodDay) + n(v.transitDay) + n(v.activitiesDay);
      return {
        metrics: [
          { label: "Total On-Ground Budget", value: fmtNum(perDay * n(v.days), 0), highlight: true },
          { label: "Daily Per-Diem", value: fmtNum(perDay, 0) },
          { label: "With 15% Buffer", value: fmtNum(perDay * n(v.days) * 1.15, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "airport-parking-vs-cab-compare",
    hub: "lifestyle",
    title: "Airport Long-Term Parking vs Round-Trip Cab/Uber Comparison",
    description: "Compare driving & paying daily airport parking vs booking two-way rideshare/taxi for your trip length.",
    keywords: ["airport parking vs uber calculator", "airport cab vs parking"],
    fields: [
      numField("tripDays", "Trip Duration (Days)", 5, { min: 1, max: 60 }),
      numField("parkingPerDay", "Airport Parking / Day", 500, { min: 50, step: 50 }),
      numField("cabOneWay", "One-Way Uber / Taxi Fare", 900, { min: 50, step: 50 }),
    ],
    compute(v) {
      const parkTot = n(v.tripDays) * n(v.parkingPerDay);
      const cabTot = n(v.cabOneWay) * 2;
      return {
        metrics: [
          { label: "Better Option", value: parkTot < cabTot ? `Drive & Park (saves ${fmtNum(cabTot - parkTot, 0)})` : `Take Cab/Uber (saves ${fmtNum(parkTot - cabTot, 0)})`, highlight: true },
          { label: "Total Parking Cost", value: fmtNum(parkTot, 0) },
          { label: "Round-Trip Cab Cost", value: fmtNum(cabTot, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "train-vs-flight-door-to-door",
    hub: "lifestyle",
    title: "Train vs Flight Door-to-Door Total Time & Cost Comparator",
    description: "Compare rail vs air travel including airport security, check-in buffer, and city-center transit time.",
    keywords: ["train vs flight time calculator", "door to door travel compare"],
    fields: [
      numField("flightHrs", "Flight Air Time (Hours)", 1.5, { min: 0.5, step: 0.25 }),
      numField("airportBufferHrs", "Airport Check-In + Transit (Hours)", 3, { min: 0.5, step: 0.5 }),
      numField("trainHrs", "Train Duration + Station Buffer (Hours)", 5.5, { min: 0.5, step: 0.5 }),
    ],
    compute(v) {
      const flyTot = n(v.flightHrs) + n(v.airportBufferHrs);
      const railTot = n(v.trainHrs);
      return {
        metrics: [
          { label: "Faster Door-to-Door", value: flyTot < railTot ? `Flight (${fmtNum(railTot - flyTot, 1)}h faster)` : `Train (${fmtNum(flyTot - railTot, 1)}h faster)`, highlight: true },
          { label: "Flight Total Time", value: `${fmtNum(flyTot, 1)} hrs` },
          { label: "Train Total Time", value: `${fmtNum(railTot, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "fuel-efficiency-l100km-mpg",
    hub: "lifestyle",
    title: "Fuel Economy Converter (km/L ↔ L/100km ↔ US MPG ↔ UK MPG)",
    description: "Convert car fuel efficiency between km/L, L/100km, US MPG, and Imperial UK MPG.",
    keywords: ["kmpl to mpg l100km converter", "fuel consumption converter"],
    fields: [numField("kmpl", "Fuel Economy (km / Liter)", 16, { min: 1, max: 100, step: 0.5 })],
    compute(v) {
      const k = Math.max(0.5, n(v.kmpl, 16));
      return {
        metrics: [
          { label: "Liters / 100 km", value: `${fmtNum(100 / k, 2)} L/100km`, highlight: true },
          { label: "US MPG", value: `${fmtNum(k * 2.35215, 1)} mpg` },
          { label: "UK Imperial MPG", value: `${fmtNum(k * 2.82481, 1)} mpg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hiking-naismith-trail-time",
    hub: "lifestyle",
    title: "Hiking Trail Duration & Elevation Gain (Naismith's Rule)",
    description: "Estimate realistic trek/hike completion time from trail distance, elevation gain, and pack weight.",
    keywords: ["hiking time calculator naismith", "trek elevation time"],
    fields: [
      numField("distKm", "Trail Distance (km)", 12, { min: 0.5, step: 0.5 }),
      numField("gainM", "Total Elevation Gain (Meters)", 650, { min: 0, step: 50 }),
      numField("paceKmh", "Flat Walking Pace (km/h)", 4.5, { min: 2, max: 7, step: 0.5 }),
    ],
    compute(v) {
      const hrs = n(v.distKm) / Math.max(1, n(v.paceKmh)) + n(v.gainM) / 600;
      const mins = Math.round(hrs * 60);
      return {
        metrics: [
          { label: "Estimated Trek Duration", value: `${Math.floor(mins / 60)}h ${mins % 60}m`, highlight: true },
          { label: "Elevation Penalty", value: `+${fmtNum((n(v.gainM) / 600) * 60, 0)} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cruise-cabin-daily-all-in-cost",
    hub: "lifestyle",
    title: "Cruise & All-Inclusive Resort True Per-Day Cost Calculator",
    description: "Calculate true all-in daily trip cost after port taxes, gratuities, Wi-Fi, and excursion add-ons.",
    keywords: ["cruise true cost calculator", "resort fee per day"],
    fields: [
      numField("baseFare", "Base Cabin / Room Fare", 800, { min: 50, step: 50 }),
      numField("taxesGratuities", "Port Taxes, Resort Fees & Gratuities", 240, { min: 0, step: 20 }),
      numField("addons", "Wi-Fi, Drinks & Excursions", 300, { min: 0, step: 25 }),
      numField("nights", "Trip Nights", 5, { min: 1, max: 30 }),
    ],
    compute(v) {
      const tot = n(v.baseFare) + n(v.taxesGratuities) + n(v.addons);
      return {
        metrics: [
          { label: "True All-In Per Night", value: fmtNum(tot / Math.max(1, n(v.nights)), 2), highlight: true },
          { label: "Total All-In Trip Cost", value: fmtNum(tot, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "airline-miles-cents-per-point",
    hub: "finance",
    title: "Airline Miles & Hotel Points Redemption Value (CPP) Checker",
    description: "Calculate cents/paise per point value to decide whether to pay cash or redeem frequent flyer miles.",
    keywords: ["airline miles value calculator", "cents per point redemption"],
    fields: [
      numField("cashPrice", "Cash Ticket Price", 18000, { min: 100, step: 500 }),
      numField("awardTaxes", "Taxes & Fees on Award Ticket", 1500, { min: 0, step: 100 }),
      numField("pointsNeeded", "Miles / Points Required", 15000, { min: 100, step: 1000 }),
    ],
    compute(v) {
      const netValue = Math.max(0, n(v.cashPrice) - n(v.awardTaxes));
      const perPoint = netValue / Math.max(1, n(v.pointsNeeded));
      return {
        metrics: [
          { label: "Value Per Point / Mile", value: fmtNum(perPoint, 2), highlight: true },
          { label: "Net Cash Saved", value: fmtNum(netValue, 0) },
        ],
      };
    },
  }),

  // Home, Kitchen & Lifestyle (15)
  calcDef({
    slug: "recipe-serving-scaler",
    hub: "lifestyle",
    title: "Recipe Ingredient & Baking Pan Serving Size Scaler",
    description: "Scale recipe quantities up or down cleanly for any guest count or different round/square baking pan sizes.",
    keywords: ["recipe serving scaler", "scale ingredients"],
    fields: [
      numField("origServings", "Original Recipe Servings", 4, { min: 1 }),
      numField("newServings", "Desired Servings", 10, { min: 1 }),
      numField("ingredientQty", "Ingredient Amount (g / ml / cups)", 250, { min: 0.1, step: 10 }),
    ],
    compute(v) {
      const factor = n(v.newServings) / Math.max(1, n(v.origServings));
      return {
        metrics: [
          { label: "Scaled Ingredient Amount", value: fmtNum(n(v.ingredientQty) * factor, 2), highlight: true },
          { label: "Scale Multiplier", value: `${fmtNum(factor, 2)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bakers-percentage-dough-calc",
    hub: "lifestyle",
    title: "Baker's Percentage & Bread Hydration Calculator",
    description: "Calculate exact flour, water, salt, and yeast/starter weights from total dough weight and hydration %.",
    keywords: ["bakers percentage calculator", "bread hydration calculator"],
    fields: [
      numField("flourG", "Total Flour Weight (g)", 500, { min: 50, step: 50 }),
      numField("hydrationPct", "Water Hydration (%)", 70, { min: 40, max: 100, step: 2 }),
      numField("saltPct", "Salt (%)", 2, { min: 0.5, max: 4, step: 0.2 }),
      numField("yeastPct", "Instant Yeast / Starter (%)", 1.5, { min: 0.1, max: 30, step: 0.5 }),
    ],
    compute(v) {
      const f = n(v.flourG, 500);
      const water = f * (n(v.hydrationPct) / 100);
      const salt = f * (n(v.saltPct) / 100);
      const yeast = f * (n(v.yeastPct) / 100);
      return {
        metrics: [
          { label: "Water Needed", value: `${fmtNum(water, 0)} g`, highlight: true },
          { label: "Salt", value: `${fmtNum(salt, 1)} g` },
          { label: "Yeast / Starter", value: `${fmtNum(yeast, 1)} g` },
          { label: "Total Dough Weight", value: `${fmtNum(f + water + salt + yeast, 0)} g` },
        ],
      };
    },
  }),
  calcDef({
    slug: "turkey-roast-thaw-cook-time",
    hub: "lifestyle",
    title: "Meat / Roast Thawing & Oven Cooking Time Calculator",
    description: "Estimate safe refrigerator thawing days and oven roasting minutes based on weight and stuffing.",
    keywords: ["roast cooking time calculator", "fridge thaw time by weight"],
    fields: [
      numField("weightKg", "Roast / Bird Weight (kg)", 4.5, { min: 0.5, max: 15, step: 0.5 }),
      numField("minsPerKg", "Oven Time Per kg (35–45 mins/kg)", 40, { min: 20, max: 70 }),
    ],
    compute(v) {
      const lbs = n(v.weightKg) * 2.20462;
      const thawDays = Math.ceil(lbs / 4.5);
      const cookMins = Math.round(n(v.weightKg) * n(v.minsPerKg) + 15);
      return {
        metrics: [
          { label: "Oven Roasting Time", value: `${Math.floor(cookMins / 60)}h ${cookMins % 60}m`, highlight: true },
          { label: "Safe Fridge Thaw Time", value: `${thawDays} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "wall-paint-primer-estimator",
    hub: "lifestyle",
    title: "Room Wall Paint, Primer & Coats Liters Calculator",
    description: "Calculate exact paint liters/gallons needed for room walls and ceiling minus doors and windows.",
    keywords: ["wall paint liters calculator", "room paint coverage"],
    fields: [
      numField("perimFt", "Room Perimeter (ft)", 48, { min: 10 }),
      numField("heightFt", "Wall Height (ft)", 10, { min: 6, max: 20 }),
      numField("coats", "Number of Coats", 2, { min: 1, max: 4 }),
      numField("deductSqft", "Doors & Windows Area (sq.ft)", 35, { min: 0 }),
    ],
    compute(v) {
      const areaSqft = Math.max(10, n(v.perimFt) * n(v.heightFt) - n(v.deductSqft));
      // 1 Liter covers ~110 sq.ft per coat
      const liters = (areaSqft * n(v.coats)) / 110;
      return {
        metrics: [
          { label: "Paint Needed", value: `${fmtNum(liters, 1)} Liters`, highlight: true },
          { label: "Net Paintable Wall Area", value: `${fmtNum(areaSqft, 0)} sq.ft` },
          { label: "US Gallons Equivalent", value: `${fmtNum(liters / 3.785, 2)} gal` },
        ],
      };
    },
  }),
  calcDef({
    slug: "room-flooring-tiles-wastage",
    hub: "lifestyle",
    title: "Room Flooring, Tiles, Laminate & Wastage Box Calculator",
    description: "Calculate total tile/plank boxes needed with 5%–15% cutting wastage and grout/adhesive estimate.",
    keywords: ["flooring tile box calculator", "hardwood wastage calculator"],
    fields: [
      numField("roomSqft", "Floor Area (sq.ft)", 240, { min: 10 }),
      numField("boxSqft", "Coverage Per Box (sq.ft)", 16, { min: 1, step: 1 }),
      numField("wastePct", "Cutting Wastage (%)", 10, { min: 0, max: 25 }),
      numField("pricePerBox", "Price Per Box", 1200, { min: 100, step: 50 }),
    ],
    compute(v) {
      const neededSqft = n(v.roomSqft) * (1 + n(v.wastePct) / 100);
      const boxes = Math.ceil(neededSqft / Math.max(1, n(v.boxSqft)));
      return {
        metrics: [
          { label: "Boxes to Order", value: `${boxes} boxes`, highlight: true },
          { label: "Total Material Cost", value: fmtNum(boxes * n(v.pricePerBox), 0) },
          { label: "Total Area (incl. Waste)", value: `${fmtNum(neededSqft, 0)} sq.ft` },
        ],
      };
    },
  }),
  calcDef({
    slug: "curtain-fabric-width-fullness",
    hub: "lifestyle",
    title: "Window Curtain Width, Fullness & Rod Length Calculator",
    description: "Calculate ideal curtain panel width and fabric yards/meters for 1.5x, 2x, or 2.5x pleated fullness.",
    keywords: ["curtain fabric calculator", "window drapery fullness"],
    fields: [
      numField("windowWidthIn", "Window Width (Inches)", 60, { min: 12 }),
      numField("fullness", "Pleat Fullness (1.5 / 2.0 / 2.5×)", 2, { min: 1.2, max: 3, step: 0.25 }),
    ],
    compute(v) {
      const rodWidth = n(v.windowWidthIn) + 12;
      const totalFabricW = rodWidth * n(v.fullness);
      return {
        metrics: [
          { label: "Total Curtain Fabric Width", value: `${fmtNum(totalFabricW, 0)} in (${fmtNum(totalFabricW * 2.54, 0)} cm)`, highlight: true },
          { label: "Recommended Rod Length", value: `${rodWidth} in` },
        ],
      };
    },
  }),
  calcDef({
    slug: "garden-soil-mulch-volume",
    hub: "lifestyle",
    title: "Raised Garden Bed Soil, Compost & Mulch Volume Calculator",
    description: "Calculate cubic feet, cubic meters, and bags of potting soil or mulch needed for raised beds and planters.",
    keywords: ["garden soil volume calculator", "raised bed soil bags"],
    fields: [
      numField("lenFt", "Bed Length (ft)", 8, { min: 1 }),
      numField("widFt", "Bed Width (ft)", 4, { min: 1 }),
      numField("depthIn", "Soil Depth (Inches)", 10, { min: 2, max: 48 }),
      numField("bagCuFt", "Bag Size (cu.ft, e.g. 1.5 or 2)", 1.5, { min: 0.5, step: 0.5 }),
    ],
    compute(v) {
      const cuft = n(v.lenFt) * n(v.widFt) * (n(v.depthIn) / 12);
      const bags = Math.ceil(cuft / Math.max(0.25, n(v.bagCuFt)));
      return {
        metrics: [
          { label: "Soil Volume Needed", value: `${fmtNum(cuft, 1)} cu.ft`, highlight: true },
          { label: "Metric Volume", value: `${fmtNum(cuft * 28.3168, 0)} Liters` },
          { label: "Bags Required", value: `${bags} bags` },
        ],
      };
    },
  }),
  calcDef({
    slug: "lawn-fertilizer-seed-spread",
    hub: "lifestyle",
    title: "Lawn Grass Seed & Fertilizer Coverage Calculator",
    description: "Calculate kg or lbs of grass seed or NPK fertilizer needed for your lawn area.",
    keywords: ["lawn fertilizer calculator", "grass seed coverage"],
    fields: [
      numField("sqft", "Lawn Area (sq.ft)", 2000, { min: 50, step: 100 }),
      numField("ratePer1000", "Application Rate (lbs per 1,000 sq.ft)", 4, { min: 0.5, step: 0.5 }),
    ],
    compute(v) {
      const lbs = (n(v.sqft) / 1000) * n(v.ratePer1000);
      return {
        metrics: [
          { label: "Product Needed (lbs)", value: `${fmtNum(lbs, 1)} lbs`, highlight: true },
          { label: "Metric Weight (kg)", value: `${fmtNum(lbs * 0.4536, 2)} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "aquarium-water-volume-stocking",
    hub: "lifestyle",
    title: "Aquarium Tank Water Volume & Heater Wattage Calculator",
    description: "Calculate fish tank liters/gallons, water weight, recommended filter GPH/LPH, and heater wattage.",
    keywords: ["aquarium volume calculator", "fish tank liters heater"],
    fields: [
      numField("lenCm", "Length (cm)", 60, { min: 10 }),
      numField("widCm", "Width (cm)", 30, { min: 10 }),
      numField("hgtCm", "Water Height (cm)", 35, { min: 10 }),
    ],
    compute(v) {
      const liters = (n(v.lenCm) * n(v.widCm) * n(v.hgtCm)) / 1000;
      const gallons = liters * 0.264172;
      return {
        metrics: [
          { label: "Tank Volume", value: `${fmtNum(liters, 1)} L (${fmtNum(gallons, 1)} US gal)`, highlight: true },
          { label: "Recommended Heater", value: `${Math.ceil(liters)} – ${Math.ceil(liters * 1.5)} W` },
          { label: "Filter Flow (5×/hr)", value: `${Math.round(liters * 5)} L/hr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "pool-volume-chlorine-dosing",
    hub: "lifestyle",
    title: "Swimming Pool Water Volume & Turnover Rate Calculator",
    description: "Calculate rectangular or round pool volume in liters/gallons and pump hours needed for 1x turnover.",
    keywords: ["pool volume liters calculator", "pool pump turnover hours"],
    fields: [
      numField("lenM", "Pool Length (m)", 10, { min: 2 }),
      numField("widM", "Pool Width (m)", 5, { min: 2 }),
      numField("avgDepthM", "Average Depth (m)", 1.5, { min: 0.5, step: 0.1 }),
      numField("pumpLpm", "Pump Flow Rate (Liters / Min)", 150, { min: 20, step: 10 }),
    ],
    compute(v) {
      const liters = n(v.lenM) * n(v.widM) * n(v.avgDepthM) * 1000;
      const turnoverHrs = liters / (Math.max(10, n(v.pumpLpm)) * 60);
      return {
        metrics: [
          { label: "Pool Water Volume", value: `${fmtNum(liters, 0)} L`, highlight: true },
          { label: "US Gallons", value: `${fmtNum(liters * 0.264172, 0)} gal` },
          { label: "1× Filter Turnover Time", value: `${fmtNum(turnoverHrs, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "carpet-area-rug-room-sizer",
    hub: "lifestyle",
    title: "Area Rug Size & Furniture Clearance Guide Calculator",
    description: "Find ideal living room or dining room rug dimensions leaving balanced 12–18 inch floor border clearance.",
    keywords: ["area rug size calculator", "living room rug dimensions"],
    fields: [
      numField("roomLenFt", "Room Length (ft)", 14, { min: 6 }),
      numField("roomWidFt", "Room Width (ft)", 12, { min: 6 }),
      numField("borderFt", "Exposed Floor Border Each Side (ft)", 1.5, { min: 0.5, max: 3, step: 0.25 }),
    ],
    compute(v) {
      const rugL = Math.max(2, n(v.roomLenFt) - n(v.borderFt) * 2);
      const rugW = Math.max(2, n(v.roomWidFt) - n(v.borderFt) * 2);
      return {
        metrics: [
          { label: "Ideal Rug Dimensions", value: `${fmtNum(rugL, 1)} × ${fmtNum(rugW, 1)} ft`, highlight: true },
          { label: "Metric Size", value: `${fmtNum(rugL * 0.3048, 2)} × ${fmtNum(rugW * 0.3048, 2)} m` },
        ],
      };
    },
  }),
  calcDef({
    slug: "wallpaper-rolls-pattern-repeat",
    hub: "lifestyle",
    title: "Wallpaper Rolls & Pattern Repeat Waste Calculator",
    description: "Calculate exact wallpaper rolls needed accounting for wall height, roll width/length, and pattern drop repeat.",
    keywords: ["wallpaper roll calculator", "pattern repeat waste"],
    fields: [
      numField("wallWidthFt", "Total Wall Width (ft)", 16, { min: 2 }),
      numField("wallHeightFt", "Wall Height (ft)", 9.5, { min: 4 }),
      numField("rollAreaSqft", "Usable Coverage / Roll (sq.ft, ~50)", 50, { min: 20 }),
      numField("wastePct", "Pattern Repeat Waste (%)", 15, { min: 0, max: 35 }),
    ],
    compute(v) {
      const wallArea = n(v.wallWidthFt) * n(v.wallHeightFt) * (1 + n(v.wastePct) / 100);
      const rolls = Math.ceil(wallArea / Math.max(10, n(v.rollAreaSqft)));
      return {
        metrics: [
          { label: "Wallpaper Rolls Needed", value: `${rolls} rolls`, highlight: true },
          { label: "Area With Pattern Waste", value: `${fmtNum(wallArea, 0)} sq.ft` },
        ],
      };
    },
  }),
  calcDef({
    slug: "fridge-freezer-power-audit",
    hub: "lifestyle",
    title: "24/7 Refrigerator & Freezer Annual Electricity Cost Calculator",
    description: "Estimate annual kWh and electricity bill of a 24/7 fridge/freezer using compressor duty cycle.",
    keywords: ["refrigerator electricity cost", "fridge annual kwh calculator"],
    fields: [
      numField("watts", "Rated Compressor Power (Watts)", 150, { min: 30, max: 1000 }),
      numField("dutyPct", "Compressor Duty Cycle (% time running)", 35, { min: 15, max: 80 }),
      numField("tariff", "Electricity Tariff / kWh", 8, { min: 1, step: 0.5 }),
    ],
    compute(v) {
      const annualKwh = (n(v.watts) * (n(v.dutyPct) / 100) * 24 * 365) / 1000;
      return {
        metrics: [
          { label: "Annual Electricity Cost", value: fmtNum(annualKwh * n(v.tariff), 0), highlight: true },
          { label: "Annual Energy Used", value: `${fmtNum(annualKwh, 0)} kWh/yr` },
          { label: "Monthly Energy Used", value: `${fmtNum(annualKwh / 12, 1)} kWh/mo` },
        ],
      };
    },
  }),
  calcDef({
    slug: "water-heater-geyser-recovery",
    hub: "lifestyle",
    title: "Geyser / Water Heater Tank Size & Shower Duration Estimator",
    description: "Find recommended storage geyser capacity (10L/15L/25L/50L) and hot-water heating time by wattage.",
    keywords: ["geyser capacity calculator", "water heater heating time"],
    fields: [
      numField("tankLiters", "Geyser Tank Size (Liters)", 25, { min: 3, max: 200 }),
      numField("watts", "Heating Element (Watts)", 2000, { min: 1000, max: 4500, step: 500 }),
      numField("tempRiseC", "Temp Rise (°C, e.g. 20°C → 55°C = 35)", 35, { min: 5, max: 60 }),
    ],
    compute(v) {
      const kwhNeeded = (n(v.tankLiters) * 4.184 * n(v.tempRiseC)) / 3600;
      const mins = (kwhNeeded / Math.max(0.5, n(v.watts) / 1000)) * 60;
      return {
        metrics: [
          { label: "Heating Recovery Time", value: `${Math.round(mins)} mins`, highlight: true },
          { label: "Energy Per Full Heat", value: `${fmtNum(kwhNeeded, 2)} kWh` },
        ],
      };
    },
  }),
  calcDef({
    slug: "diy-wood-plank-board-feet",
    hub: "lifestyle",
    title: "Woodworking Board Feet & Plywood Sheet Cut Estimator",
    description: "Calculate lumber board feet (BF) and timber cost from thickness, width, length, and piece count.",
    keywords: ["board feet calculator", "lumber volume cost"],
    fields: [
      numField("thickIn", "Thickness (Inches)", 2, { min: 0.25, step: 0.25 }),
      numField("widthIn", "Width (Inches)", 6, { min: 1 }),
      numField("lenFt", "Length (Feet)", 8, { min: 1 }),
      numField("pieces", "Number of Boards", 4, { min: 1 }),
      numField("pricePerBf", "Price Per Board Foot", 8, { min: 0, step: 0.5 }),
    ],
    compute(v) {
      const bfOne = (n(v.thickIn) * n(v.widthIn) * n(v.lenFt)) / 12;
      const totBf = bfOne * n(v.pieces);
      return {
        metrics: [
          { label: "Total Board Feet", value: `${fmtNum(totBf, 2)} BF`, highlight: true },
          { label: "Estimated Lumber Cost", value: fmtNum(totBf * n(v.pricePerBf), 2) },
        ],
      };
    },
  }),
];
