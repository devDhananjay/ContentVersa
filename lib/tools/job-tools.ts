import { formatInr } from "./finance-rules";
import type { CalcToolDef, VerseToolMeta } from "./verse-types";

export const JOB_TOOLS_PATH = "/jobs/tools";
const UPDATED = "2026-12-10";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const jobCalcTools: CalcToolDef[] = [
  {
    slug: "exam-age-eligibility",
    hub: "education",
    title: "Government Exam Age & Relaxation Eligibility Calculator",
    description: "Check exact age on an official cut-off date and evaluate category-wise upper age relaxation for recruitment notices.",
    keywords: [
      "age eligibility calculator",
      "govt exam age relaxation",
      "cut off date age",
      "SSC age limit",
      "उम्र कैलकुलेटर",
      "आयु सीमा",
      "OBC age relaxation",
    ],
    faqs: [
      {
        q: "How is age counted for a government exam?",
        a: "Age is the completed years, months, and days from your date of birth to the notification cut-off date. A birthday after the cut-off does not count. Use the cut-off printed in that advertisement, not today's date.",
      },
      {
        q: "SSC या UPSC में आयु सीमा कैसे जांचें?",
        a: "जन्म तिथि और नोटिस की कट-ऑफ डेट डालें। OBC, SC/ST या PwBD की छूट हर भर्ती में अलग हो सकती है। यहाँ दिए सामान्य वर्ष केवल शुरुआती जाँच हैं — आधिकारिक नोटिस अंतिम है।",
      },
      {
        q: "Is OBC relaxation always 3 years and SC/ST 5 years?",
        a: "Those are typical central-recruitment figures, not a rule for every SSC, UPSC, Railway, or State PSC post. Some notices add extra years for specific services or give no relaxation. Read the age clause in your PDF.",
      },
      {
        q: "Does a matching age mean I am eligible?",
        a: "No. Education, nationality, attempts, and experience are separate. This calculator only compares age on the cut-off with the limits you enter.",
      },
    ],
    ymylKind: "schemes",
    lastUpdated: UPDATED,
    disclaimer: "Verify the exact cut-off date and category relaxation rules in your specific SSC, UPSC, Railway or State PSC notification.",
    fields: [
      { id: "dob", label: "Date of Birth", type: "date", defaultValue: "2000-05-15" },
      { id: "cutoff", label: "Notification Cut-Off Date", type: "date", defaultValue: "2026-08-01" },
      { id: "minAge", label: "Minimum Age Required (Years)", type: "number", defaultValue: 18, min: 14, max: 40, step: 1 },
      { id: "maxAge", label: "General Upper Age Limit (Years)", type: "number", defaultValue: 27, min: 18, max: 60, step: 1 },
      {
        id: "relaxation",
        label: "Category Age Relaxation (Years)",
        type: "select",
        defaultValue: "0",
        options: [
          { label: "General / UR (0 years)", value: "0" },
          { label: "OBC-NCL (+3 years typical)", value: "3" },
          { label: "SC / ST (+5 years typical)", value: "5" },
          { label: "PwBD General (+10 years typical)", value: "10" },
        ],
      },
    ],
    compute(v) {
      const dob = new Date(String(v.dob));
      const cut = new Date(String(v.cutoff));
      if (!Number.isFinite(dob.getTime()) || !Number.isFinite(cut.getTime()) || dob > cut) {
        return { metrics: [], error: "Enter a date of birth earlier than the cut-off date." };
      }
      let years = cut.getUTCFullYear() - dob.getUTCFullYear();
      let months = cut.getUTCMonth() - dob.getUTCMonth();
      let days = cut.getUTCDate() - dob.getUTCDate();
      if (days < 0) {
        months -= 1;
        days += new Date(Date.UTC(cut.getUTCFullYear(), cut.getUTCMonth(), 0)).getUTCDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      const exactYears = years + months / 12 + days / 365.25;
      const effectiveMax = num(v.maxAge) + num(v.relaxation);
      const eligible = exactYears >= num(v.minAge) && exactYears <= effectiveMax;
      return {
        metrics: [
          { label: "Age on Cut-Off Date", value: `${years} yrs, ${months} mo, ${days} days`, highlight: true },
          { label: "Effective Upper Age Limit", value: `${effectiveMax} years` },
          { label: "Eligibility Status", value: eligible ? "Within specified age window" : "Outside specified age window", highlight: true },
        ],
      };
    },
  },
  {
    slug: "salary-comparison",
    hub: "education",
    title: "Job Offer & Salary Comparison Calculator",
    description: "Compare two job offers on annual CTC, variable bonus, monthly fixed pay and city cost-of-living index.",
    keywords: ["job offer comparison", "salary comparison India"],
    lastUpdated: UPDATED,
    fields: [
      { id: "ctcA", label: "Offer A Total CTC (₹)", type: "number", defaultValue: 1000000, min: 0, step: 25000 },
      { id: "varA", label: "Offer A Variable / Bonus (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 5 },
      { id: "colA", label: "Offer A Monthly Living Cost (₹)", type: "number", defaultValue: 30000, min: 0, step: 2000 },
      { id: "ctcB", label: "Offer B Total CTC (₹)", type: "number", defaultValue: 1200000, min: 0, step: 25000 },
      { id: "varB", label: "Offer B Variable / Bonus (%)", type: "number", defaultValue: 20, min: 0, max: 50, step: 5 },
      { id: "colB", label: "Offer B Monthly Living Cost (₹)", type: "number", defaultValue: 45000, min: 0, step: 2000 },
    ],
    compute(v) {
      const fixedA = num(v.ctcA) * (1 - num(v.varA) / 100);
      const fixedB = num(v.ctcB) * (1 - num(v.varB) / 100);
      const netSurplusA = fixedA - num(v.colA) * 12;
      const netSurplusB = fixedB - num(v.colB) * 12;
      return {
        metrics: [
          { label: "Offer A Fixed Pay / Net Surplus", value: `${formatInr(fixedA)} / ${formatInr(netSurplusA)}`, highlight: netSurplusA >= netSurplusB },
          { label: "Offer B Fixed Pay / Net Surplus", value: `${formatInr(fixedB)} / ${formatInr(netSurplusB)}`, highlight: netSurplusB > netSurplusA },
        ],
      };
    },
  },
];

export interface JobInteractiveTool extends VerseToolMeta {
  kind: "typing-test" | "grammar-quiz";
}

export const jobInteractiveTools: JobInteractiveTool[] = [
  {
    slug: "typing-speed-test",
    hub: "education",
    kind: "typing-test",
    title: "English & Hindi Typing Speed Test — WPM and Accuracy",
    description: "Practice English or Hindi Unicode typing with a timed test, time-up alerts, WPM, accuracy and personal scores saved in your browser.",
    keywords: [
      "typing speed test WPM",
      "SSC typing test practice",
      "CPCT typing",
      "टाइपिंग टेस्ट",
      "टाइपिंग स्पीड",
      "Hindi typing test",
      "SSC skill test typing",
    ],
    faqs: [
      {
        q: "How is typing speed (WPM) calculated?",
        a: "Net WPM counts five correct characters as one standard word and divides by the time you actually typed. Accuracy compares your typed characters with the passage. Try the same language and duration to compare scores.",
      },
      {
        q: "SSC टाइपिंग टेस्ट की स्पीड कितनी होनी चाहिए?",
        a: "डेस्टिनेशन और भाषा के हिसाब से शब्द प्रति मिनट और त्रुटि सीमा नोटिस में दी जाती है। यहाँ अभ्यास करें और अपनी नेट स्पीड देखें। असली स्किल टेस्ट का पासवर्ड, फॉन्ट और पास मार्क्स आधिकारिक निर्देश से मिलाएं।",
      },
      {
        q: "Does accuracy matter as much as speed?",
        a: "Yes. Extra speed with many errors lowers net WPM. SSC, court, and CPCT-style tests usually cap mistakes. Slow down until accuracy stays high, then build speed.",
      },
      {
        q: "Does the typing timer play a sound when time is up?",
        a: "The test shows a time-up alert and plays a short chime when sound is enabled. Browser notifications are optional. The timer starts when you begin typing.",
      },
      {
        q: "Can I practice Hindi and English typing here?",
        a: "Use the passage shown on the page and type in the script it asks for. The test runs locally in the browser and does not submit a score to a recruitment board.",
      },
    ],
    lastUpdated: "2026-12-21",
  },
  {
    slug: "practice-quiz-interview",
    hub: "education",
    kind: "grammar-quiz",
    title: "English Grammar, Current Affairs & Interview Practice",
    description: "Practice original multiple-choice English grammar questions and review structured interview preparation checklists.",
    keywords: ["English grammar practice", "interview preparation guide", "mock quiz"],
    lastUpdated: UPDATED,
  },
];

export const allJobToolsMeta: VerseToolMeta[] = [...jobCalcTools, ...jobInteractiveTools];
export const jobCalcMap = new Map(jobCalcTools.map((t) => [t.slug, t]));
