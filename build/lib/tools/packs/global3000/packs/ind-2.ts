import { calcDef, numField, selField, n, s, fmtNum, fmtInr, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

const STATE_STAMP: Array<[string, string, number, number, number]> = [
  // [slug, stateName, malePct, femalePct, regPct]
  ["maharashtra-stamp-duty-reg-calc", "Maharashtra", 6.0, 5.0, 1.0],
  ["karnataka-stamp-duty-reg-calc", "Karnataka", 5.6, 5.6, 1.0],
  ["delhi-stamp-duty-reg-calc", "Delhi NCT", 6.0, 4.0, 1.0],
  ["uttar-pradesh-stamp-duty-reg-calc", "Uttar Pradesh", 7.0, 6.0, 1.0],
  ["tamil-nadu-stamp-duty-reg-calc", "Tamil Nadu", 7.0, 7.0, 2.0],
  ["telangana-stamp-duty-reg-calc", "Telangana", 5.5, 5.5, 0.5],
  ["gujarat-stamp-duty-reg-calc", "Gujarat", 4.9, 4.9, 1.0],
  ["west-bengal-stamp-duty-reg-calc", "West Bengal", 6.0, 6.0, 1.0],
  ["rajasthan-stamp-duty-reg-calc", "Rajasthan", 6.0, 5.0, 1.0],
  ["haryana-urban-stamp-duty-calc", "Haryana (Urban)", 7.0, 5.0, 1.0],
  ["punjab-urban-stamp-duty-calc", "Punjab (Urban)", 7.0, 5.0, 1.0],
  ["kerala-stamp-duty-reg-calc", "Kerala", 8.0, 8.0, 2.0],
  ["madhya-pradesh-stamp-duty-calc", "Madhya Pradesh", 7.5, 5.5, 1.0],
  ["bihar-stamp-duty-reg-calc", "Bihar", 6.0, 5.7, 2.0],
  ["odisha-stamp-duty-reg-calc", "Odisha", 5.0, 4.0, 2.0],
  ["assam-stamp-duty-reg-calc", "Assam", 8.25, 6.25, 1.0],
  ["uttarakhand-stamp-duty-reg-calc", "Uttarakhand", 5.0, 3.75, 2.0],
  ["goa-stamp-duty-reg-calc", "Goa", 4.0, 4.0, 1.5],
];

const TDS_SECTIONS: Array<[string, string, string, number, number]> = [
  // [slug, sectionLabel, desc, ratePct, thresholdInr]
  ["india-tds-194a-bank-interest-calc", "Section 194A (Bank/FD Interest)", "TDS on FD/RD interest (10% above ₹40k/₹50k senior threshold).", 10, 40000],
  ["india-tds-194c-contractor-ind-calc", "Section 194C (Individual Contractor)", "1% TDS on single/aggregate contractor payments above threshold.", 1, 30000],
  ["india-tds-194c-contractor-company-calc", "Section 194C (Company/Firm Contractor)", "2% TDS on corporate/firm contractor invoices.", 2, 30000],
  ["india-tds-194h-commission-calc", "Section 194H (Commission & Brokerage)", "2% TDS on commission and brokerage payouts.", 2, 15000],
  ["india-tds-194i-land-building-rent-calc", "Section 194I(b) (Building/Office Rent)", "10% TDS on commercial/office rent exceeding annual limit.", 10, 240000],
  ["india-tds-194i-plant-machinery-rent-calc", "Section 194I(a) (Machinery/Equipment Rent)", "2% TDS on plant, machinery, or equipment lease.", 2, 240000],
  ["india-tds-194ia-property-1pct-calc", "Section 194-IA (Property Purchase ≥ ₹50L)", "1% TDS on immovable property consideration of ₹50 lakh or more.", 1, 5000000],
  ["india-tds-194ib-individual-rent-calc", "Section 194-IB (High-Value Home Rent)", "2% TDS by individuals/HUF on monthly rent > ₹50,000.", 2, 50000],
  ["india-tds-194j-professional-10pct-calc", "Section 194J (Professional Fees 10%)", "10% TDS on legal, medical, CA, and consulting fees.", 10, 30000],
  ["india-tds-194j-technical-2pct-calc", "Section 194J (Technical Services 2%)", "2% TDS on fees for technical services and call centers.", 2, 30000],
  ["india-tds-194q-goods-purchase-calc", "Section 194Q (Purchase of Goods > ₹50L)", "0.1% TDS on purchase of goods exceeding ₹50 lakh in a FY.", 0.1, 5000000],
  ["india-tds-194s-crypto-vda-1pct-calc", "Section 194S (Crypto / VDA 1% TDS)", "1% TDS on Virtual Digital Asset (crypto/NFT) transfer consideration.", 1, 10000],
];

export const calc: CalcToolDef[] = [
  ...STATE_STAMP.map(([slug, stateName, malePct, femalePct, regPct]) =>
    calcDef({
      slug,
      hub: "india",
      title: `${stateName} Property Stamp Duty & Registration Calculator`,
      description: `Estimate ${stateName} residential property stamp duty (${malePct}% male / ${femalePct}% female) and ~${regPct}% registration fee.`,
      keywords: [`${stateName.toLowerCase()} stamp duty`, "property registration india", "flat stamp duty"],
      disclaimer: "Indicative state stamp duty & registration estimate. Verify circle rate and municipal surcharge on the state IGRS portal.",
      fields: [
        numField("propVal", "Property Agreement / Circle Value (₹)", 6000000, { min: 100000, max: 1e10, step: 50000 }),
        selField("buyer", "Buyer Category", "male", [
          { label: `Male / General (${malePct}%)`, value: "male" },
          { label: `Female (${femalePct}%)`, value: "female" },
        ]),
      ],
      compute(v) {
        const val = Math.max(0, n(v.propVal, 6000000));
        const sdPct = s(v.buyer, "male") === "female" ? femalePct : malePct;
        const sd = val * (sdPct / 100);
        const reg = val * (regPct / 100);
        return {
          primary: { label: "Total Stamp Duty + Registration", value: fmtInr(sd + reg, 0) },
          metrics: [
            { label: `Stamp Duty (${sdPct}%)`, value: fmtInr(sd, 0) },
            { label: `Registration Fee (~${regPct}%)`, value: fmtInr(reg, 0) },
          ],
        };
      },
    })
  ),
  ...TDS_SECTIONS.map(([slug, label, desc, ratePct, threshold]) =>
    calcDef({
      slug,
      hub: "india",
      title: `India TDS ${label} Calculator`,
      description: desc,
      keywords: ["india tds calculator", label.toLowerCase(), "income tax tds"],
      disclaimer: "Standard Indian Income Tax TDS rate estimate (assuming valid PAN). Verify current Finance Act thresholds.",
      fields: [
        numField("amount", "Gross Payment / Consideration (₹)", Math.max(100000, threshold), { min: 0, max: 1e10 }),
      ],
      compute(v) {
        const amt = Math.max(0, n(v.amount, Math.max(100000, threshold)));
        const tds = amt * (ratePct / 100);
        return {
          primary: { label: `TDS Deductible (${ratePct}%)`, value: fmtInr(tds, 0) },
          metrics: [
            { label: "Net Payout After TDS", value: fmtInr(amt - tds, 0) },
            { label: "Reference Threshold", value: fmtInr(threshold, 0) },
          ],
        };
      },
    })
  ),
  calcDef({
    slug: "india-sukanya-samriddhi-maturity-calc",
    hub: "india",
    title: "Sukanya Samriddhi Yojana (SSY 8.2%) Maturity Calculator",
    description: "Project 21-year SSY maturity corpus (15 years deposits + 6 years compounding) at 8.2% p.a. tax-free.",
    keywords: ["sukanya samriddhi calculator", "ssy 8.2 percent", "girl child savings"],
    fields: [
      numField("annualDep", "Annual Deposit (₹250–₹1,50,000)", 100000, { min: 250, max: 150000, step: 500 }),
      numField("ratePct", "SSY Interest Rate (%)", 8.2, { min: 5, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const dep = Math.min(150000, Math.max(250, n(v.annualDep, 100000)));
      const r = Math.max(0.01, n(v.ratePct, 8.2) / 100);
      let bal = 0;
      for (let yr = 1; yr <= 21; yr++) {
        if (yr <= 15) bal += dep;
        bal *= 1 + r;
      }
      return {
        primary: { label: "Maturity Value (Year 21)", value: fmtInr(bal, 0) },
        metrics: [
          { label: "Total Deposited (15 yrs)", value: fmtInr(dep * 15, 0) },
          { label: "Tax-Free Interest Earned", value: fmtInr(bal - dep * 15, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-scss-senior-citizen-payout-calc",
    hub: "india",
    title: "Senior Citizen Savings Scheme (SCSS 8.2%) Quarterly Payout Calculator",
    description: "Calculate quarterly interest income and 5-year total return on SCSS deposits up to ₹30 lakh.",
    keywords: ["scss calculator", "senior citizen savings scheme", "quarterly pension payout"],
    fields: [
      numField("deposit", "Deposit Amount (max ₹30,00,000)", 1500000, { min: 1000, max: 3000000, step: 10000 }),
      numField("ratePct", "SCSS Rate (% p.a.)", 8.2, { min: 5, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const d = Math.min(3000000, Math.max(1000, n(v.deposit, 1500000)));
      const r = Math.max(0.01, n(v.ratePct, 8.2) / 100);
      const qtr = (d * r) / 4;
      return {
        primary: { label: "Quarterly Interest Payout", value: fmtInr(qtr, 0) },
        metrics: [
          { label: "Annual Interest", value: fmtInr(qtr * 4, 0) },
          { label: "5-Year Total Interest", value: fmtInr(qtr * 20, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-nsc-5yr-maturity-calc",
    hub: "india",
    title: "Post Office NSC (National Savings Certificate 7.7%) Calculator",
    description: "Calculate 5-year compounded maturity value and 80C eligible interest for Post Office NSC.",
    keywords: ["nsc calculator", "post office nsc 7.7", "national savings certificate"],
    fields: [
      numField("principal", "Investment Amount (₹)", 100000, { min: 1000, max: 1e8, step: 1000 }),
      numField("ratePct", "NSC Rate (% p.a.)", 7.7, { min: 4, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.principal, 100000));
      const r = Math.max(0.01, n(v.ratePct, 7.7) / 100);
      const mat = p * (1 + r) ** 5;
      return {
        primary: { label: "5-Year Maturity Value", value: fmtInr(mat, 0) },
        metrics: [{ label: "Total Compounded Interest", value: fmtInr(mat - p, 0) }],
      };
    },
  }),
  calcDef({
    slug: "india-kvp-doubling-months-calc",
    hub: "india",
    title: "Kisan Vikas Patra (KVP 7.5%) Doubling Period Calculator",
    description: "Calculate exact months for a Post Office KVP investment to double at the current interest rate.",
    keywords: ["kvp calculator", "kisan vikas patra doubling", "post office kvp"],
    fields: [
      numField("principal", "KVP Deposit (₹)", 200000, { min: 1000, max: 1e8, step: 1000 }),
      numField("ratePct", "Annual Rate (%)", 7.5, { min: 4, max: 12, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.principal, 200000));
      const r = Math.max(0.01, n(v.ratePct, 7.5) / 100);
      const years = Math.log(2) / Math.log(1 + r);
      return {
        primary: { label: "Doubled Maturity Value", value: fmtInr(p * 2, 0) },
        metrics: [{ label: "Est. Doubling Period", value: `${fmtNum(years * 12, 0)} months (${fmtNum(years, 2)} yrs)` }],
      };
    },
  }),
  calcDef({
    slug: "india-domestic-electricity-slab-bill-calc",
    hub: "india",
    title: "India Domestic Electricity Slab Bill Estimator (kWh Units)",
    description: "Estimate monthly Indian residential power bill across tiered kWh unit slabs plus fixed meter charge.",
    keywords: ["electricity bill calculator india", "kwh unit slab bill", "bijli bill"],
    fields: [
      numField("units", "Monthly Units Consumed (kWh)", 320, { min: 0, max: 50000 }),
      numField("fixed", "Fixed / Meter Charge (₹)", 150, { min: 0, max: 5000 }),
    ],
    compute(v) {
      const u = Math.max(0, n(v.units, 320));
      let energy = 0;
      const s1 = Math.min(u, 100); energy += s1 * 3.5;
      const s2 = Math.min(Math.max(0, u - 100), 100); energy += s2 * 5.5;
      const s3 = Math.min(Math.max(0, u - 200), 200); energy += s3 * 7.0;
      const s4 = Math.max(0, u - 400); energy += s4 * 8.5;
      const total = energy + Math.max(0, n(v.fixed, 150));
      return {
        primary: { label: "Estimated Monthly Bill", value: fmtInr(total, 0) },
        metrics: [
          { label: "Energy Charges", value: fmtInr(energy, 0) },
          { label: "Blended Cost / Unit", value: u > 0 ? fmtInr(total / u, 2) : "₹0" },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-gold-making-charges-3pct-gst-calc",
    hub: "india",
    title: "Indian Gold Jewelry Bill (22K Rate + Making + 3% GST) Calculator",
    description: "Calculate final Indian gold jewelry invoice with net weight, 22K rate, making charges, and 3% GST.",
    keywords: ["gold jewelry bill calculator", "gold making charges gst", "22k gold rate india"],
    fields: [
      numField("grams", "Gold Weight (grams)", 20, { min: 0.1, max: 10000, step: 0.1 }),
      numField("ratePerGram", "22K Rate / Gram (₹)", 7200, { min: 100, max: 50000 }),
      numField("makingPct", "Making Charges (%)", 12, { min: 0, max: 40, step: 0.5 }),
    ],
    compute(v) {
      const goldVal = Math.max(0.1, n(v.grams, 20)) * Math.max(100, n(v.ratePerGram, 7200));
      const making = goldVal * (Math.max(0, n(v.makingPct, 12)) / 100);
      const sub = goldVal + making;
      const gst = sub * 0.03;
      return {
        primary: { label: "Final Jewelry Bill (incl. 3% GST)", value: fmtInr(sub + gst, 0) },
        metrics: [
          { label: "Gold Value", value: fmtInr(goldVal, 0) },
          { label: "Making Charges", value: fmtInr(making, 0) },
          { label: "3% GST", value: fmtInr(gst, 0) },
        ],
      };
    },
  }),
];
