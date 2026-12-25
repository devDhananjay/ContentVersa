import { formatInr } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const topNotchFinanceTools: CalcToolDef[] = [
  {
    slug: "hra-rent-receipt-generator",
    hub: "finance",
    title: "HRA Rent Receipt & Landlord PAN Compliance Calculator",
    description:
      "Generate a printable HRA rent receipt summary for Indian income tax proof, check ₹1,00,000/year landlord PAN requirement, and revenue stamp rules.",
    keywords: [
      "hra rent receipt generator",
      "rent receipt format india",
      "landlord pan mandatory hra limit",
      "hra tax proof calculator",
    ],
    lastUpdated: UPDATED,
    disclaimer:
      "For Income Tax HRA exemption proof under Old Tax Regime. Retain signed receipts and landlord PAN copy when annual rent exceeds ₹1,00,000.",
    fields: [
      { id: "tenant", label: "Tenant Name", type: "text", defaultValue: "Aarav Sharma" },
      { id: "landlord", label: "Landlord Name", type: "text", defaultValue: "Rajesh Verma" },
      { id: "monthlyRent", label: "Monthly Rent (₹)", type: "number", defaultValue: 18000, min: 0, step: 500 },
      { id: "months", label: "Number of Months", type: "number", defaultValue: 12, min: 1, max: 12, step: 1 },
      {
        id: "mode",
        label: "Payment Mode",
        type: "select",
        defaultValue: "upi",
        options: [
          { label: "UPI / Bank Transfer / Cheque", value: "upi" },
          { label: "Cash", value: "cash" },
        ],
      },
    ],
    compute(v) {
      const rent = Math.max(0, num(v.monthlyRent, 18000));
      const months = Math.min(12, Math.max(1, Math.round(num(v.months, 12))));
      const total = rent * months;
      const panRequired = total > 100000;
      const stampRequired = String(v.mode) === "cash" && rent > 5000;
      return {
        metrics: [
          { label: "Total Rent Paid", value: formatInr(total), highlight: true },
          { label: "Monthly Rent", value: formatInr(rent) },
          { label: "Landlord PAN Mandatory?", value: panRequired ? "Yes (> ₹1,00,000/yr)" : "No (≤ ₹1,00,000/yr)" },
          { label: "₹1 Revenue Stamp Needed?", value: stampRequired ? "Yes (Cash > ₹5,000)" : "Not Required" },
        ],
        breakdown: [
          { label: "Received From (Tenant)", value: String(v.tenant || "Tenant") },
          { label: "Paid To (Landlord)", value: String(v.landlord || "Landlord") },
          { label: "Period Covered", value: `${months} month(s)` },
          { label: "Payment Mode", value: String(v.mode) === "cash" ? "Cash" : "Bank / UPI / Cheque" },
        ],
      };
    },
  },
  {
    slug: "epf-eps-split-calculator",
    hub: "finance",
    title: "EPF vs EPS Monthly PF Passbook Split Calculator (12% + 3.67% + 8.33%)",
    description:
      "Calculate exact monthly Employee PF (12%), Employer EPF (3.67%), and EPS Pension (8.33% capped at ₹1,250) split on Basic + DA.",
    keywords: ["epf eps split calculator", "pf passbook 8.33 eps calculation", "1250 eps pension cap"],
    lastUpdated: UPDATED,
    disclaimer:
      "Reflects standard EPFO statutory split (8.33% EPS capped at ₹15,000 wage ceiling = ₹1,250/month; balance employer share goes to EPF).",
    fields: [
      { id: "basicDa", label: "Monthly Basic + DA (₹)", type: "number", defaultValue: 35000, min: 0, step: 1000 },
      { id: "vpf", label: "Optional Extra VPF (₹/month)", type: "number", defaultValue: 0, min: 0, step: 500 },
      {
        id: "cap15k",
        label: "Employer PF Capped at ₹15,000 Ceiling",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    compute(v) {
      const basic = Math.max(0, num(v.basicDa, 35000));
      const vpf = Math.max(0, num(v.vpf, 0));
      const capped = Boolean(v.cap15k);
      const pfBase = capped ? Math.min(15000, basic) : basic;
      const empShare = Math.round(pfBase * 0.12) + vpf;
      const totalEr = Math.round(pfBase * 0.12);
      const epsBase = Math.min(15000, basic);
      const epsShare = Math.min(1250, Math.round(epsBase * 0.0833));
      const erEpfShare = Math.max(0, totalEr - epsShare);
      const monthlyTotal = empShare + erEpfShare + epsShare;
      return {
        metrics: [
          { label: "Total Monthly PF + EPS", value: formatInr(monthlyTotal), highlight: true },
          { label: "Employee EPF (+ VPF)", value: formatInr(empShare) },
          { label: "Employer EPF Share", value: formatInr(erEpfShare) },
          { label: "Employer EPS Pension", value: formatInr(epsShare) },
        ],
        breakdown: [
          { label: "Annual EPF Corpus Addition (excl. EPS)", value: formatInr((empShare + erEpfShare) * 12) },
          { label: "Annual EPS Pension Addition", value: formatInr(epsShare * 12) },
        ],
      };
    },
  },
];

export const topNotchBusinessTools: CalcToolDef[] = [
  {
    slug: "upi-qr-payment-link-calc",
    hub: "business",
    title: "Shopkeeper UPI Payment Deep Link & Standee Helper",
    description:
      "Validate UPI ID format, generate a ready-to-use upi://pay payment link for shopkeeper QR standees, and compute zero-MDR UPI savings vs cards.",
    keywords: ["upi payment link generator", "upi qr standee maker", "upi id format validator"],
    lastUpdated: UPDATED,
    disclaimer:
      "Generates standard NPCI upi://pay deep links only. ContentVerse does not process payments or verify bank account ownership.",
    fields: [
      { id: "vpa", label: "Merchant / Shop UPI ID", type: "text", defaultValue: "myshop@okaxis" },
      { id: "shopName", label: "Shop / Payee Name", type: "text", defaultValue: "Bharat Kirana Store" },
      { id: "amount", label: "Fixed Amount (₹, 0 for open)", type: "number", defaultValue: 500, min: 0, step: 50 },
      { id: "note", label: "Transaction Note", type: "text", defaultValue: "Order Payment" },
    ],
    compute(v) {
      const vpa = String(v.vpa || "").trim();
      const validVpa = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(vpa);
      const pn = String(v.shopName || "Merchant").trim();
      const am = Math.max(0, num(v.amount, 500));
      const tn = String(v.note || "Payment").trim();
      const params = new URLSearchParams({ pa: vpa || "shop@upi", pn, cu: "INR" });
      if (am > 0) params.set("am", am.toFixed(2));
      if (tn) params.set("tn", tn);
      const upiUri = `upi://pay?${params.toString()}`;
      const cardFeeSaved = am * 0.02;
      return {
        metrics: [
          { label: "UPI ID Format", value: validVpa ? "Valid NPCI Format" : "Check Format (name@bank)", highlight: true },
          { label: "Fixed Amount", value: am > 0 ? formatInr(am) : "Customer Enters Amount" },
          { label: "Card 2% MDR Saved", value: formatInr(cardFeeSaved, 2) },
        ],
        breakdown: [
          { label: "Payee Name", value: pn },
          { label: "UPI Payment URI", value: upiUri },
        ],
      };
    },
  },
];

export const topNotchLifestyleTools: CalcToolDef[] = [
  {
    slug: "video-script-teleprompter-calc",
    hub: "lifestyle",
    title: "YouTube, Reels & Podcast Script Duration & Teleprompter Pacing",
    description:
      "Calculate exact video/podcast speaking duration from script word count for English & Hindi creators across slow, normal, and fast pacing.",
    keywords: ["video script time calculator", "youtube teleprompter pacing", "podcast word count to minutes"],
    lastUpdated: UPDATED,
    fields: [
      { id: "words", label: "Script Word Count", type: "number", defaultValue: 750, min: 10, max: 50000, step: 50 },
      {
        id: "pace",
        label: "Speaking Speed (WPM)",
        type: "select",
        defaultValue: "135",
        options: [
          { label: "Slow & Clear / Hindi Explainer (115 WPM)", value: "115" },
          { label: "Normal Conversational (135 WPM)", value: "135" },
          { label: "Fast YouTube / Reels Hook (165 WPM)", value: "165" },
        ],
      },
    ],
    compute(v) {
      const words = Math.max(0, num(v.words, 750));
      const wpm = Math.max(60, num(v.pace, 135));
      const totalSec = Math.round((words / wpm) * 60);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return {
        metrics: [
          { label: "Estimated Video Duration", value: `${mins}m ${secs}s`, highlight: true },
          { label: "Speaking Rate", value: `${wpm} words/min` },
          { label: "60s Shorts / Reels Parts", value: `${Math.max(1, Math.ceil(totalSec / 60))} clip(s)` },
        ],
      };
    },
  },
];

export const topNotchIndiaTools: CalcToolDef[] = [
  {
    slug: "indian-id-renewal-planner",
    hub: "india",
    title: "Indian Passport & Driving Licence Renewal Window Calculator",
    description:
      "Check Indian Passport 6-month international travel rule, renewal eligibility window (1 year before expiry), and Driving Licence renewal dates.",
    keywords: ["indian passport renewal calculator", "passport 6 month validity rule", "driving licence renewal india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "expiry", label: "Document Expiry Date", type: "date", defaultValue: "2027-08-15" },
      {
        id: "docType",
        label: "Document Type",
        type: "select",
        defaultValue: "passport",
        options: [
          { label: "Indian Passport (Adult / Minor)", value: "passport" },
          { label: "Driving Licence (Sarathi Parivahan)", value: "dl" },
        ],
      },
    ],
    compute(v) {
      const exp = new Date(String(v.expiry || "2027-08-15"));
      if (Number.isNaN(exp.getTime())) {
        return { error: "Please enter a valid expiry date.", metrics: [] };
      }
      const isPassport = String(v.docType) !== "dl";
      const now = new Date();
      const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const travelCutoff = new Date(exp);
      travelCutoff.setMonth(travelCutoff.getMonth() - 6);
      const renewOpen = new Date(exp);
      renewOpen.setFullYear(renewOpen.getFullYear() - 1);
      return {
        metrics: [
          {
            label: daysLeft >= 0 ? "Validity Remaining" : "Expired Since",
            value: `${Math.abs(daysLeft)} day(s)`,
            highlight: true,
          },
          {
            label: isPassport ? "6-Month Travel Cutoff" : "Grace Period Ends",
            value: isPassport ? travelCutoff.toISOString().slice(0, 10) : new Date(exp.getTime() + 30 * 86400000).toISOString().slice(0, 10),
          },
          {
            label: "Recommended Renewal Start",
            value: renewOpen.toISOString().slice(0, 10),
          },
        ],
      };
    },
  },
];

export const topNotchEducationTools: CalcToolDef[] = [
  {
    slug: "chmod-linux-permission-calc",
    hub: "education",
    title: "Linux chmod Octal & Symbolic Permission Calculator",
    description:
      "Convert Linux file/directory permissions between 3-digit octal (e.g. 755, 644) and symbolic rwxr-xr-x notation.",
    keywords: ["chmod calculator", "linux permissions 755 644", "octal to symbolic chmod"],
    lastUpdated: UPDATED,
    fields: [
      { id: "owner", label: "Owner (0–7)", type: "number", defaultValue: 7, min: 0, max: 7, step: 1 },
      { id: "group", label: "Group (0–7)", type: "number", defaultValue: 5, min: 0, max: 7, step: 1 },
      { id: "other", label: "Public / Others (0–7)", type: "number", defaultValue: 5, min: 0, max: 7, step: 1 },
    ],
    compute(v) {
      const clamp = (x: number) => Math.min(7, Math.max(0, Math.floor(x)));
      const o = clamp(num(v.owner, 7));
      const g = clamp(num(v.group, 5));
      const p = clamp(num(v.other, 5));
      const sym = (d: number) => `${d & 4 ? "r" : "-"}${d & 2 ? "w" : "-"}${d & 1 ? "x" : "-"}`;
      const octal = `${o}${g}${p}`;
      const symbolic = `${sym(o)}${sym(g)}${sym(p)}`;
      return {
        metrics: [
          { label: "chmod Command", value: `chmod ${octal} file`, highlight: true },
          { label: "Symbolic Notation", value: symbolic },
        ],
      };
    },
  },
];
