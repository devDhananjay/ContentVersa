export type ArticleNextStep = {
  href: string;
  label: string;
  hint: string;
};

const STEPS: Record<string, ArticleNextStep[]> = {
  finance: [
    { href: "/guides/money", label: "Money guides", hint: "SIP, EMI, tax and CIBIL explainers" },
    { href: "/salaryverse", label: "SalaryVerse", hint: "CTC to in-hand pay" },
    { href: "/tools/emi-calculator", label: "EMI calculator", hint: "Home, car and personal loans" },
    { href: "/moneyverse", label: "MoneyVerse", hint: "Budget and expense tools" },
  ],
  business: [
    { href: "/businessverse", label: "BusinessVerse", hint: "Invoices, GST and seller tools" },
    { href: "/tools/gst-calculator", label: "GST calculator", hint: "Add or remove GST" },
    { href: "/guides/money", label: "Money guides", hint: "Practical finance explainers" },
    { href: "/tools", label: "India tools", hint: "Free calculators and utilities" },
  ],
  education: [
    { href: "/examverse", label: "ExamVerse", hint: "Scores, typing and mock practice" },
    { href: "/guides/jobs", label: "Jobs guides", hint: "How to read a Sarkari notification" },
    { href: "/tools/docverse/exam-documents", label: "Exam documents", hint: "Photo and signature prep" },
    { href: "/jobs", label: "Jobs", hint: "Sarkari and private openings" },
  ],
  career: [
    { href: "/jobs", label: "Jobs", hint: "Latest openings" },
    { href: "/guides/jobs", label: "Jobs guides", hint: "Eligibility, fees and last date" },
    { href: "/examverse", label: "ExamVerse", hint: "Exam calculators and typing" },
    { href: "/tools", label: "India tools", hint: "Free calculators and utilities" },
  ],
  sports: [
    { href: "/guides/cricket", label: "Cricket guides", hint: "Scorecards, previews and match day" },
    { href: "/news", label: "Live News", hint: "India desk briefings" },
    { href: "/guides", label: "India guides", hint: "Original explainers" },
    { href: "/blogs", label: "Articles", hint: "More stories" },
  ],
  movies: [
    { href: "/cineverse", label: "CineVerse", hint: "OTT, cast and where to watch" },
    { href: "/guides/movies/where-to-watch-ott-india", label: "Where to watch OTT in India", hint: "Find the right streaming platform" },
    { href: "/guides/movies", label: "Movie guides", hint: "Release and watch checklists" },
    { href: "/category/movies", label: "Movie articles", hint: "Explore more release and streaming stories" },
  ],
  travel: [
    { href: "/travelverse", label: "TravelVerse", hint: "PNR, trains and public tools" },
    { href: "/guides", label: "India guides", hint: "Original explainers" },
    { href: "/news", label: "Live News", hint: "India desk briefings" },
    { href: "/tools", label: "India tools", hint: "Free utilities" },
  ],
  technology: [
    { href: "/tools/developer", label: "Developer tools", hint: "JSON, hashes and formatters" },
    { href: "/guides/ai-tools", label: "AI tool guides", hint: "Practical starter guides" },
    { href: "/languageverse", label: "LanguageVerse", hint: "Hindi typing and text tools" },
    { href: "/tools", label: "India tools", hint: "Free calculators and utilities" },
  ],
  ai: [
    { href: "/guides/ai-tools", label: "AI tool guides", hint: "How to use AI for study and work" },
    { href: "/tools/developer", label: "Developer tools", hint: "JSON and text utilities" },
    { href: "/languageverse", label: "LanguageVerse", hint: "Hindi and English text tools" },
    { href: "/guides", label: "India guides", hint: "Original explainers" },
  ],
  programming: [
    { href: "/tools/developer", label: "Developer tools", hint: "JSON, regex and converters" },
    { href: "/guides/ai-tools", label: "AI tool guides", hint: "Practical starter guides" },
    { href: "/tools", label: "India tools", hint: "Free utilities" },
    { href: "/blogs", label: "Articles", hint: "More stories" },
  ],
  health: [
    { href: "/tools/lifestyle", label: "Daily tools", hint: "Everyday calculators" },
    { href: "/guides", label: "India guides", hint: "Original explainers" },
    { href: "/news", label: "Live News", hint: "India desk briefings" },
    { href: "/blogs", label: "Articles", hint: "More stories" },
  ],
};

const NEWS_STEPS: ArticleNextStep[] = [
  { href: "/guides", label: "India guides", hint: "Understand the topic after the headline" },
  { href: "/jobs", label: "Jobs", hint: "Sarkari and private openings" },
  { href: "/tools", label: "India tools", hint: "Calculators and document tools" },
  { href: "/news", label: "Live News", hint: "More India desk briefings" },
];

const DEFAULT_STEPS: ArticleNextStep[] = [
  { href: "/guides", label: "India guides", hint: "Schemes, money, jobs and more" },
  { href: "/tools", label: "India tools", hint: "Free calculators and utilities" },
  { href: "/news", label: "Live News", hint: "India desk briefings" },
  { href: "/blogs", label: "Articles", hint: "More stories" },
];

const HI_LABELS: Record<string, string> = {
  "Money guides": "मनी गाइड्स",
  SalaryVerse: "SalaryVerse",
  "EMI calculator": "EMI कैलकुलेटर",
  MoneyVerse: "MoneyVerse",
  BusinessVerse: "BusinessVerse",
  "GST calculator": "GST कैलकुलेटर",
  "India tools": "भारत टूल्स",
  ExamVerse: "ExamVerse",
  "Jobs guides": "जॉब्स गाइड्स",
  "Exam documents": "परीक्षा दस्तावेज़",
  Jobs: "नौकरियाँ",
  Results: "परिणाम",
  "Cricket guides": "क्रिकेट गाइड्स",
  "Live News": "लाइव न्यूज़",
  "India guides": "भारत गाइड्स",
  Articles: "लेख",
  CineVerse: "CineVerse",
  "Movie guides": "मूवी गाइड्स",
  "Where to watch OTT in India": "भारत में OTT कहाँ देखें",
  "Movie articles": "फ़िल्मों पर लेख",
  TravelVerse: "TravelVerse",
  "Developer tools": "डेवलपर टूल्स",
  "AI tool guides": "AI टूल गाइड्स",
  LanguageVerse: "LanguageVerse",
  "Daily tools": "रोज़मर्रा के टूल्स",
};

export function getArticleNextSteps(category: string | null | undefined, isNews: boolean): ArticleNextStep[] {
  return STEPS[category ?? ""] ?? (isNews ? NEWS_STEPS : DEFAULT_STEPS);
}

export function localizeArticleNextStep(step: ArticleNextStep, locale: "en" | "hi"): ArticleNextStep {
  if (locale !== "hi") return step;
  return { ...step, label: HI_LABELS[step.label] ?? step.label };
}
