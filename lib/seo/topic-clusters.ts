/** Hand-curated topic clusters for internal linking (P1 SEO). Not mass programmatic. */

export type TopicClusterLink = {
  href: string;
  label: string;
};

export type TopicCluster = {
  id: string;
  title: string;
  description: string;
  pillarHref: string;
  pillarLabel: string;
  /** Tool slugs that belong to this cluster */
  toolSlugs?: string[];
  links: TopicClusterLink[];
};

export const TOPIC_CLUSTERS: TopicCluster[] = [
  {
    id: "fastag",
    title: "FASTag in India",
    description:
      "How FASTag works, who needs it, recharge options, and common highway toll questions.",
    pillarHref: "/guides/schemes/fastag-india-eligibility-recharge-faq",
    pillarLabel: "FASTag guide (pillar)",
    toolSlugs: ["fuel-price", "rto-finder"],
    links: [
      {
        href: "/guides/schemes/fastag-india-eligibility-recharge-faq",
        label: "FASTag eligibility & recharge FAQ",
      },
      {
        href: "/guides/money/highway-fuel-fastag-trip-planner",
        label: "Highway fuel + FASTag buffer",
      },
      { href: "/tools/fuel-price", label: "Fuel price checker" },
      { href: "/tools/rto-finder", label: "RTO code finder" },
      { href: "/guides/schemes", label: "More govt schemes" },
      { href: "/blogs?q=fastag", label: "FASTag articles" },
    ],
  },
  {
    id: "emi-loans",
    title: "EMI & personal loans",
    description:
      "Estimate EMI, compare tenure vs interest, and plan borrowing without sales pressure.",
    pillarHref: "/guides/money/emi-calculator-india-guide",
    pillarLabel: "EMI guide (pillar)",
    toolSlugs: [
      "emi-calculator",
      "fd-calculator",
      "rd-calculator",
      "salary-tax-calculator",
    ],
    links: [
      { href: "/guides/money/emi-calculator-india-guide", label: "EMI guide" },
      { href: "/tools/finance/loan-amortization", label: "Download a yearly loan amortization schedule" },
      { href: "/tools/finance/loan-prepayment", label: "Compare loan prepayment and foreclosure" },
      { href: "/tools/finance/rent-vs-buy", label: "Compare renting and buying a home" },
      {
        href: "/guides/money/personal-loan-eligibility-documents-india",
        label: "Personal loan eligibility",
      },
      {
        href: "/guides/money/credit-card-vs-personal-loan-india-2026",
        label: "Card vs personal loan 2026",
      },
      {
        href: "/guides/money/credit-card-rewards-vs-cashback-india-2026",
        label: "Rewards vs cashback cards",
      },
      {
        href: "/guides/money/credit-score-cibil-india-guide",
        label: "CIBIL / credit score",
      },
      {
        href: "/guides/money/gold-loan-vs-personal-loan-india",
        label: "Gold loan vs personal loan",
      },
      { href: "/tools/emi-calculator", label: "EMI calculator" },
      { href: "/tools/fd-calculator", label: "FD calculator" },
      { href: "/tools/rd-calculator", label: "RD calculator" },
      { href: "/tools/salary-tax-calculator", label: "Salary tax estimator" },
    ],
  },
  {
    id: "sip-investing",
    title: "SIP & long-term investing",
    description:
      "Project SIP growth, understand market risk, and pair investing with tax basics.",
    pillarHref: "/guides/money/sip-calculator-india-beginners-guide",
    pillarLabel: "SIP guide (pillar)",
    toolSlugs: ["sip-calculator", "ppf-calculator", "fd-calculator", "epf-calculator"],
    links: [
      { href: "/guides/money/sip-calculator-india-beginners-guide", label: "SIP guide" },
      { href: "/tools/sip-calculator", label: "SIP calculator" },
      { href: "/guides/money/sip-vs-fd-india-2026", label: "SIP vs FD 2026" },
      { href: "/guides/money/fd-vs-rd-india-guide", label: "FD vs RD" },
      { href: "/tools/fd-calculator", label: "FD calculator" },
      { href: "/guides/money/ppf-account-india-guide", label: "PPF account rules" },
      { href: "/tools/ppf-calculator", label: "PPF calculator" },
      { href: "/tools/epf-calculator", label: "EPF calculator" },
      { href: "/guides/money/epf-pf-withdrawal-rules-india", label: "EPF / PF withdrawal" },
      { href: "/guides/money/when-to-stop-sip-mutual-fund", label: "When to pause a SIP" },
    ],
  },
  {
    id: "banking-ifsc",
    title: "Banking basics (IFSC & transfers)",
    description:
      "Find IFSC codes, avoid transfer mistakes, and use related India utilities safely.",
    pillarHref: "/guides/money/ifsc-code-finder-india-guide",
    pillarLabel: "IFSC guide (pillar)",
    toolSlugs: ["ifsc-finder", "pan-gstin-checker", "pincode-finder"],
    links: [
      { href: "/guides/money/ifsc-code-finder-india-guide", label: "IFSC guide" },
      {
        href: "/guides/money/huid-hallmark-gold-buying-india",
        label: "HUID & hallmark gold",
      },
      { href: "/tools/ifsc-finder", label: "IFSC finder" },
      { href: "/tools/pincode-finder", label: "Pincode finder" },
      { href: "/tools/pan-gstin-checker", label: "PAN / GSTIN checker" },
      { href: "/tools", label: "All India Tools" },
    ],
  },
  {
    id: "salary-tax",
    title: "Salary & income tax",
    description:
      "Compare old vs new tax regimes for planning — always verify on the official portal before filing.",
    pillarHref: "/guides/money/salary-tax-calculator-india-guide",
    pillarLabel: "Salary tax guide (pillar)",
    toolSlugs: [
      "salary-tax-calculator",
      "take-home-calculator",
      "term-cover-calculator",
      "gst-calculator",
      "sip-calculator",
    ],
    links: [
      { href: "/guides/money/salary-tax-calculator-india-guide", label: "Salary tax guide" },
      { href: "/tools/salary-tax-calculator", label: "Salary tax calculator" },
      {
        href: "/guides/money/old-vs-new-tax-regime-india-2026",
        label: "Old vs new tax regime 2026",
      },
      {
        href: "/guides/money/itr-filing-checklist-salaried-india",
        label: "ITR filing checklist",
      },
      { href: "/tools/take-home-calculator", label: "Take-home calculator" },
      {
        href: "/guides/money/term-insurance-beginners-india",
        label: "Term insurance beginners",
      },
      {
        href: "/guides/money/term-vs-endowment-insurance-india-2026",
        label: "Term vs endowment 2026",
      },
      {
        href: "/guides/money/health-insurance-india-beginners",
        label: "Health insurance beginners",
      },
      { href: "/tools/term-cover-calculator", label: "Term cover calculator" },
      {
        href: "/guides/money/hra-exemption-documents-india",
        label: "HRA exemption documents",
      },
      {
        href: "/guides/money/section-80c-elss-ppf-lic-india",
        label: "Section 80C options",
      },
      { href: "/tools/gst-calculator", label: "GST calculator" },
      { href: "/tools/sip-calculator", label: "SIP calculator" },
    ],
  },
  {
    id: "gst-business",
    title: "GST for freelancers & small business",
    description:
      "Split invoice GST quickly, then file only on the official GST portal.",
    pillarHref: "/guides/money/gst-calculator-india-freelancers-guide",
    pillarLabel: "GST guide (pillar)",
    toolSlugs: ["gst-calculator", "pan-gstin-checker", "salary-tax-calculator"],
    links: [
      { href: "/guides/money/gst-calculator-india-freelancers-guide", label: "GST guide" },
      {
        href: "/guides/money/content-creator-tax-gst-india",
        label: "Creator tax & GST",
      },
      { href: "/tools/gst-calculator", label: "GST calculator" },
      { href: "/tools/pan-gstin-checker", label: "PAN / GSTIN checker" },
      { href: "/tools/salary-tax-calculator", label: "Salary tax calculator" },
      { href: "/guides/jobs", label: "Job guides" },
    ],
  },
  {
    id: "govt-schemes",
    title: "Government schemes & ID checks",
    description:
      "Eligibility, documents, Voter ID / EPIC format help, and how to apply — with clear educational disclaimers.",
    pillarHref: "/guides/schemes",
    pillarLabel: "Govt schemes hub",
    toolSlugs: ["election-info", "pan-gstin-checker"],
    links: [
      { href: "/guides/schemes", label: "Schemes hub" },
      { href: "/tools/election-info", label: "Voter ID / EPIC check" },
      {
        href: "/guides/schemes/aadhaar-update-online-india",
        label: "Aadhaar update online",
      },
      { href: "/tools/pan-gstin-checker", label: "PAN / GSTIN checker" },
      {
        href: "/guides/schemes/fastag-india-eligibility-recharge-faq",
        label: "FASTag guide",
      },
      {
        href: "/guides/schemes/upi-fraud-otp-scam-india",
        label: "UPI fraud & OTP scams",
      },
      {
        href: "/guides/schemes/pm-kisan-status-ekyc-pending",
        label: "PM-KISAN status & e-KYC",
      },
      { href: "/guides/jobs", label: "Job notification guides" },
    ],
  },
  {
    id: "travel-fuel",
    title: "Travel, fuel & RTO",
    description:
      "Plan trips with fuel context and public RTO code patterns — not private vehicle lookups.",
    pillarHref: "/tools/fuel-price",
    pillarLabel: "Fuel prices",
    toolSlugs: [
      "fuel-price",
      "rto-finder",
      "weather",
      "pincode-finder",
      "vehicle-plate-decoder",
    ],
    links: [
      { href: "/tools/fuel-price", label: "Fuel price" },
      { href: "/tools/rto-finder", label: "RTO finder" },
      { href: "/tools/weather", label: "Weather forecast" },
      {
        href: "/guides/money/highway-fuel-fastag-trip-planner",
        label: "Highway trip planner",
      },
      {
        href: "/guides/money/used-car-rc-rto-vahan-india",
        label: "Used car RC / Vahan",
      },
      {
        href: "/guides/schemes/fastag-india-eligibility-recharge-faq",
        label: "FASTag FAQ",
      },
      { href: "/tools/pincode-finder", label: "Pincode finder" },
      { href: "/tools/vehicle-plate-decoder", label: "Vehicle plate decoder" },
    ],
  },
  {
    id: "pdf-docs",
    title: "PDF tools (browser-only)",
    description:
      "Merge, split, compress, or convert images to PDF on your device — files are not uploaded.",
    pillarHref: "/tools/merge-pdf",
    pillarLabel: "Merge PDF",
    toolSlugs: ["merge-pdf", "split-pdf", "compress-pdf", "images-to-pdf"],
    links: [
      { href: "/tools/merge-pdf", label: "Merge PDF" },
      { href: "/tools/split-pdf", label: "Split PDF" },
      { href: "/tools/compress-pdf", label: "Compress PDF" },
      { href: "/tools/images-to-pdf", label: "Turn JPG or PNG photos into an A4 PDF" },
      { href: "/tools/qr-generator", label: "QR generator" },
      { href: "/tools", label: "All India Tools" },
    ],
  },
  {
    id: "rail-travel",
    title: "Train travel utilities",
    description:
      "Validate PNR format and open trusted train enquiry links — always reconfirm on official railway sites.",
    pillarHref: "/tools/pnr-status",
    pillarLabel: "PNR status",
    toolSlugs: [
      "pnr-status",
      "train-running-status",
      "indian-holidays",
      "weather",
    ],
    links: [
      { href: "/tools/pnr-status", label: "PNR status helper" },
      { href: "/tools/train-running-status", label: "Train running status" },
      { href: "/tools/indian-holidays", label: "Indian holidays" },
      { href: "/tools/weather", label: "Weather" },
      { href: "/tools/currency-converter", label: "Currency converter" },
      { href: "/tools", label: "All India Tools" },
    ],
  },
  {
    id: "precious-metals",
    title: "Gold & silver rates",
    description:
      "Track indicative metal rates and learn hallmark / HUID checks before you buy jewellery.",
    pillarHref: "/goldverse",
    pillarLabel: "GoldVerse rates",
    toolSlugs: ["silver-rate", "currency-converter"],
    links: [
      { href: "/goldverse", label: "Live gold rates" },
      { href: "/tools/silver-rate", label: "Silver rate estimate" },
      { href: "/huid-verification", label: "HUID verification" },
      {
        href: "/guides/money/huid-hallmark-gold-buying-india",
        label: "HUID buying guide",
      },
      { href: "/tools/currency-converter", label: "Currency converter" },
      { href: "/guides/money", label: "Money guides" },
    ],
  },
  {
    id: "everyday-utils",
    title: "Everyday India utilities",
    description:
      "Quick free utilities for age, QR, barcodes, UUIDs, translation, and holidays.",
    pillarHref: "/tools",
    pillarLabel: "India Tools hub",
    toolSlugs: [
      "age-calculator",
      "qr-generator",
      "barcode-generator",
      "uuid-generator",
      "english-hindi-translator",
      "indian-holidays",
      "geo-location",
    ],
    links: [
      { href: "/tools/age-calculator", label: "Age calculator" },
      { href: "/tools/qr-generator", label: "QR generator" },
      { href: "/tools/barcode-generator", label: "Barcode generator" },
      { href: "/tools/english-hindi-translator", label: "English–Hindi translator" },
      { href: "/tools/indian-holidays", label: "Indian holidays" },
      { href: "/tools/uuid-generator", label: "UUID generator" },
      { href: "/tools", label: "All India Tools" },
    ],
  },
  {
    id: "nearby-places",
    title: "Nearby places",
    description:
      "Find hotels, restaurants, hospitals, schools, and ATMs near you or by city search.",
    pillarHref: "/tools/nearby-places",
    pillarLabel: "Nearby places",
    toolSlugs: [
      "nearby-places",
      "nearby-hotels",
      "nearby-restaurants",
      "nearby-hospitals",
      "nearby-schools",
      "nearby-atms",
      "geo-location",
    ],
    links: [
      { href: "/tools/nearby-places", label: "Nearby places" },
      { href: "/tools/nearby-hospitals", label: "Nearby hospitals" },
      { href: "/tools/nearby-hotels", label: "Nearby hotels" },
      { href: "/tools/nearby-restaurants", label: "Nearby restaurants" },
      { href: "/tools/nearby-atms", label: "Nearby ATMs" },
      { href: "/tools/geo-location", label: "My location" },
      { href: "/tools", label: "All India Tools" },
    ],
  },
  {
    id: "jobs",
    title: "Govt jobs & salary basics",
    description:
      "Read notifications carefully, understand payslips, and use official portals — never pay for a “guaranteed selection”.",
    pillarHref: "/jobs/govt",
    pillarLabel: "Govt jobs hub",
    toolSlugs: ["take-home-calculator", "salary-tax-calculator", "age-calculator"],
    links: [
      { href: "/jobs/govt", label: "Govt jobs hub" },
      {
        href: "/guides/jobs/ibps-banking-exam-salary-structure-india",
        label: "IBPS exam & salary structure",
      },
      {
        href: "/guides/jobs/ssc-salary-slip-how-to-read-india",
        label: "How to read an SSC salary slip",
      },
      { href: "/tools/take-home-calculator", label: "Take-home calculator" },
      { href: "/tools/salary-tax-calculator", label: "Salary tax calculator" },
      { href: "/guides/jobs", label: "Job guides" },
      { href: "/results", label: "Exam results directory" },
      {
        href: "/guides/money/salary-tax-calculator-india-guide",
        label: "Salary tax guide",
      },
    ],
  },
  {
    id: "docverse-exam",
    title: "Exam Documents, Photos & PDFs",
    description: "Prepare exam-ready photos, signatures, passport sheets and organized PDFs locally in your browser.",
    pillarHref: "/tools/docverse/exam-documents",
    pillarLabel: "Exam photo & signature preparation",
    toolSlugs: ["merge-pdf", "split-pdf", "compress-pdf", "images-to-pdf"],
    links: [
      { href: "/tools/docverse/compress-image", label: "Compress image to KB" },
      { href: "/tools/docverse/resize-signature", label: "Resize signature" },
      { href: "/tools/docverse/passport-photo", label: "Passport photo maker" },
      { href: "/tools/docverse/organize-pdf", label: "Organize PDF pages" },
      { href: "/guides/money/how-to-compress-image-to-20kb-india", label: "Compress image to 20KB guide" },
      { href: "/guides/jobs/how-to-prepare-signature-for-ssc-application", label: "SSC signature prep guide" },
    ],
  },
  {
    id: "bizverse-gst",
    title: "Business, GST Invoices & E-Commerce Profit",
    description: "Calculate marketplace payouts, margins, GST breakdowns and export professional PDF invoices.",
    pillarHref: "/tools/business",
    pillarLabel: "BizVerse Business Hub",
    toolSlugs: ["gst-calculator", "pan-gstin-checker"],
    links: [
      { href: "/tools/business/marketplace-seller-profit", label: "Amazon/Flipkart/Meesho profit" },
      { href: "/tools/business/invoice-generator", label: "GST Invoice Generator" },
      { href: "/tools/business/upi-qr-generator", label: "UPI Payment QR" },
      { href: "/guides/money/how-to-calculate-amazon-seller-profit-india", label: "Seller profit guide" },
      { href: "/guides/money/how-to-create-a-gst-invoice-india", label: "GST invoice guide" },
    ],
  },
  {
    id: "developer-seo",
    title: "Developer & Digital Marketing Utilities",
    description: "Format JSON, test regex, decode JWTs, build UTM links, schema markup and meta previews.",
    pillarHref: "/tools/developer",
    pillarLabel: "DeveloperVerse",
    toolSlugs: ["uuid-generator"],
    links: [
      { href: "/tools/developer/json-tools", label: "JSON formatter & CSV/YAML" },
      { href: "/tools/seo/utm-builder", label: "UTM Link Builder" },
      { href: "/tools/seo/meta-serp-preview", label: "Google SERP & OG Preview" },
      { href: "/guides/ai-tools/how-to-format-and-validate-json", label: "JSON formatting guide" },
      { href: "/guides/ai-tools/how-to-create-utm-tracking-link-ga4", label: "GA4 UTM guide" },
    ],
  },
  {
    id: "documentverse",
    title: "DocumentVerse photo and PDF sizes",
    description:
      "Compress exam and passport photos to a KB cap, crop a signature, and mask Aadhaar in the browser. Limits still come from the current notice.",
    pillarHref: "/documentverse",
    pillarLabel: "DocumentVerse hub",
    toolSlugs: [
      "compress-image",
      "compress-image-20kb",
      "compress-image-50kb",
      "passport-photo",
      "aadhaar-masking",
    ],
    links: [
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/tools/docverse/compress-image-20kb", label: "Compress photo to 20 KB" },
      { href: "/tools/docverse/compress-image-50kb", label: "Compress photo to 50 KB" },
      { href: "/tools/docverse/passport-photo", label: "Passport size photo" },
      { href: "/tools/docverse/aadhaar-masking", label: "Aadhaar masking" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo and signature desk" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },
  {
    id: "salaryverse",
    title: "SalaryVerse CTC and in-hand",
    description:
      "Estimate CTC to in-hand, compare old and new tax regimes, and open HRA, gratuity, and hike calculators. Figures are planning estimates.",
    pillarHref: "/salaryverse",
    pillarLabel: "SalaryVerse hub",
    toolSlugs: ["ctc-salary-breakup", "hra-exemption", "gratuity", "salary-hike"],
    links: [
      { href: "/salaryverse", label: "SalaryVerse hub" },
      { href: "/tools/finance/ctc-salary-breakup", label: "CTC to in-hand breakup" },
      { href: "/tools/salary-tax-calculator", label: "Old vs new regime tax" },
      { href: "/tools/take-home-calculator", label: "Take-home from basic and HRA" },
      { href: "/tools/finance/hra-exemption", label: "HRA exemption" },
      { href: "/tools/finance/gratuity", label: "Gratuity calculator" },
      { href: "/tools/finance/salary-hike", label: "Salary hike calculator" },
    ],
  },
  {
    id: "examverse",
    title: "ExamVerse scores, age, and typing",
    description:
      "Check age against a notice, estimate a score with negative marks, and practise typing. Photo files are prepared in DocumentVerse.",
    pillarHref: "/examverse",
    pillarLabel: "ExamVerse hub",
    toolSlugs: ["exam-age-eligibility", "typing-speed-test", "cgpa-percentage"],
    links: [
      { href: "/examverse", label: "ExamVerse hub" },
      { href: "/jobs/tools/exam-age-eligibility", label: "Exam age eligibility" },
      { href: "/jobs/tools/typing-speed-test", label: "Typing speed test" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo and signature" },
      { href: "/tools/docverse/compress-image-20kb", label: "Compress photo to 20 KB" },
      { href: "/tools/education/cgpa-percentage", label: "CGPA to percentage" },
      { href: "/documentverse", label: "DocumentVerse" },
    ],
  },
  {
    id: "bhashaverse",
    title: "LanguageVerse Hindi typing and letters",
    description:
      "Type Hindi, convert Kruti Dev to Unicode, dictate with the mic, and draft a leave or आवेदन letter on your device.",
    pillarHref: "/languageverse",
    pillarLabel: "LanguageVerse hub",
    toolSlugs: ["kruti-dev-unicode", "letter-application-maker", "voice-to-text"],
    links: [
      { href: "/languageverse", label: "LanguageVerse hub" },
      { href: "/tools/text/kruti-dev-unicode", label: "Kruti Dev to Unicode" },
      { href: "/tools/text/letter-application-maker", label: "Leave and आवेदन letter" },
      { href: "/tools/text/voice-to-text", label: "Hindi voice typing" },
      { href: "/tools/english-hindi-translator", label: "English to Hindi translator" },
      { href: "/jobs/tools/typing-speed-test", label: "Typing speed test" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },
];

export function getTopicCluster(id: string): TopicCluster | undefined {
  return TOPIC_CLUSTERS.find((c) => c.id === id);
}

export function getTopicClusterForTool(slug: string): TopicCluster | undefined {
  return TOPIC_CLUSTERS.find((c) => c.toolSlugs?.includes(slug));
}

export function getTopicClusterLinks(
  cluster: TopicCluster,
  currentHref?: string,
  limit = 6
): TopicClusterLink[] {
  return cluster.links
    .filter((l) => !currentHref || l.href !== currentHref)
    // Keep equity on indexable tool hubs — never push thin location matrices.
    .filter((l) => !l.href.startsWith("/tools/locations/"))
    .slice(0, limit);
}
