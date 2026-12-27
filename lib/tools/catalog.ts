import { BIODATA_PATH, RESUME_MAKER_PATH } from "./document-builders";
import { directoryTools, type DirectoryCategory } from "./directory";

export type VerseModuleId =
  | "imageverse"
  | "pdfverse"
  | "formverse"
  | "dailyverse"
  | "studyverse"
  | "businessverse"
  | "moneyverse"
  | "developerverse"
  | "socialverse"
  | "travelverse"
  | "healthverse"
  | "textverse"
  | "mediaverse"
  | "ai"
  | "goldverse"
  | "cineverse"
  | "shaadiverse";

export type ToolProcessingMode = "client" | "server" | "external-api" | "ai";

export interface ToolCatalogEntry {
  id: string;
  slug: string;
  path: string;
  verse: VerseModuleId;
  category: DirectoryCategory;
  name: string;
  shortName: string;
  description: string;
  keywords: string[];
  hindiAliases?: string[];
  processing: ToolProcessingMode;
  offlineCapable: boolean;
  authRequired: boolean;
  status: "active" | "beta";
}

export interface VerseModuleMeta {
  id: VerseModuleId;
  name: string;
  shortTag: string;
  description: string;
  href: string;
}

export const VERSE_MODULES: VerseModuleMeta[] = [
  { id: "shaadiverse", name: "ShaadiVerse", shortTag: "Marriage biodata", description: "Create, save and edit a marriage biodata with photo templates and A4 PDF export", href: BIODATA_PATH },
  { id: "imageverse", name: "ImageVerse", shortTag: "Images & Photo", description: "Compress, resize, crop, convert, passport & EXIF tools", href: "/tools/image" },
  { id: "pdfverse", name: "PDFVerse", shortTag: "PDF & Docs", description: "Merge, split, compress, organize, stamp & extract PDFs", href: "/tools/pdf" },
  { id: "formverse", name: "FormVerse", shortTag: "Govt & Exams", description: "CDS/NDA/SSC/UPSC photo, signature, checklist & age tools", href: "/tools/docverse/exam-documents" },
  { id: "dailyverse", name: "DailyVerse", shortTag: "Productivity", description: "Notepad, calculator, timers, clocks, date & unit tools", href: "/tools/lifestyle" },
  { id: "studyverse", name: "StudyVerse", shortTag: "Students", description: "CGPA, attendance, typing test, flashcards & planners", href: "/tools/education" },
  { id: "businessverse", name: "BusinessVerse", shortTag: "MSME & Sellers", description: "GST invoices, seller payout check, UPI QR, HSN & profit", href: "/tools/business" },
  { id: "moneyverse", name: "MoneyVerse", shortTag: "Personal Finance", description: "Expenses, budgets, SIP, EMI, tax, PPF, EPF & bank scan", href: "/moneyverse" },
  { id: "developerverse", name: "DeveloperVerse", shortTag: "Dev & SEO", description: "JSON, JWT, Regex, Base64, hashes, CSS & schema tools", href: "/tools/developer" },
  { id: "socialverse", name: "SocialVerse", shortTag: "WhatsApp & Creators", description: "WhatsApp chat/QR, URL shortener, captions & creator tools", href: "/tools/social" },
  { id: "travelverse", name: "TravelVerse", shortTag: "Rail & Public", description: "PNR, train status, fuel, weather, holidays, IFSC & RTO", href: "/tools/india" },
  { id: "healthverse", name: "HealthVerse", shortTag: "Wellness", description: "BMI, BMR, calories, water intake, weight, sleep & wellness reminders", href: "/tools/lifestyle/wellness-trackers" },
  { id: "textverse", name: "TextVerse", shortTag: "Hindi & English", description: "Word counter, text diff, cleanup, Kruti Dev & translator", href: "/tools/text" },
  { id: "mediaverse", name: "MediaVerse", shortTag: "Audio & Video", description: "Subtitle SRT/VTT converter, video thumbnail & audio tools", href: "/tools/media" },
  { id: "ai", name: "ContentVerse AI", shortTag: "AI Assistants", description: "Summarize, explain, resume check & bank statement scan", href: "/ai" },
  { id: "goldverse", name: "GoldVerse", shortTag: "Gold & HUID", description: "Gold/silver rates, BIS HUID, bill check & quote compare", href: "/goldverse" },
  { id: "cineverse", name: "CineVerse", shortTag: "Movies & OTT", description: "OTT availability, watchlists & trending releases", href: "/cineverse" },
];

// Standalone hubs are the main entry points on the homepage. Keep the
// tool-directory category links in VERSE_MODULES for their other callers.
const HOME_VERSE_HUBS = [
  { id: "pdfverse", name: "DocumentVerse", shortTag: "Documents", description: "Photo, signature and PDF tools for everyday documents and applications", href: "/documentverse" },
  { id: "formverse", name: "ExamVerse", shortTag: "Exams", description: "Practice typing, calculate marks and prepare exam documents", href: "/examverse" },
  { id: "businessverse", name: "BusinessVerse", shortTag: "MSME & Sellers", description: "Invoices, seller payouts, GST and business calculators", href: "/businessverse" },
  { id: "dailyverse", name: "DailyVerse", shortTag: "Everyday planning", description: "Check daily updates, plan tasks and use quick utilities", href: "/dailyverse" },
  { id: "travelverse", name: "TravelVerse", shortTag: "Travel", description: "Plan a trip and check train, fuel and travel information", href: "/travelverse" },
  { id: "textverse", name: "LanguageVerse", shortTag: "Typing & writing", description: "Type in Hindi, convert fonts and draft letters", href: "/languageverse" },
  { id: "textverse", name: "BhashaVerse", shortTag: "Indian languages", description: "Explore Indian languages and translation tools", href: "/bhashaverse" },
  { id: "moneyverse", name: "SalaryVerse", shortTag: "Salary & Tax", description: "Estimate take-home pay, compare tax regimes and review salary offers", href: "/salaryverse" },
  { id: "formverse", name: "YojanaVerse", shortTag: "Government schemes", description: "Find Indian government schemes and check eligibility", href: "/yojanaverse" },
  { id: "developerverse", name: "CyberVerse", shortTag: "Online safety", description: "Learn how to stay safe online and spot scams", href: "/cyberverse" },
  { id: "cineverse", name: "GameVerse", shortTag: "Games", description: "Discover games and play browser games", href: "/gameverse" },
] satisfies VerseModuleMeta[];

export const HOME_VERSE_MODULES = [
  ...VERSE_MODULES.filter(({ id }) => !["businessverse", "dailyverse", "travelverse"].includes(id)),
  ...HOME_VERSE_HUBS,
];

const EXTERNAL_API_PATHS = new Set([
  "/tools/weather",
  "/tools/india/sunrise-sunset-aqi",
  "/tools/currency-converter",
  "/tools/fuel-price",
  "/tools/silver-rate",
  "/tools/pnr-status",
  "/tools/train-running-status",
  "/tools/english-hindi-translator",
  "/tools/geo-location",
  "/tools/nearby-places",
  "/tools/nearby-hotels",
  "/tools/nearby-restaurants",
  "/tools/nearby-hospitals",
  "/tools/nearby-schools",
  "/tools/nearby-atms",
]);

const SERVER_PATHS = new Set([
  "/tools/docverse/pdf-text-extract",
  "/tools/docverse/exam-documents",
  "/tools/education/school-erp-enquiry",
]);

function inferVerse(path: string, category: DirectoryCategory): VerseModuleId {
  if (path === BIODATA_PATH) return "shaadiverse";
  if (path.startsWith("/goldverse")) return "goldverse";
  if (path === "/tools/docverse/exam-documents" || path === "/jobs/tools/exam-age-eligibility") return "formverse";
  if (path.startsWith("/jobs/tools") || category === "Education") return "studyverse";
  if (path.startsWith("/tools/business")) return "businessverse";
  if (path.startsWith("/tools/finance") || category === "Finance") return "moneyverse";
  if (path.startsWith("/tools/developer") || path.startsWith("/tools/seo") || category === "Developer" || category === "SEO") {
    return "developerverse";
  }
  if (path.startsWith("/tools/text") || path === "/tools/docverse/word-counter" || path === "/tools/english-hindi-translator") {
    return "textverse";
  }
  if (
    path === "/tools/lifestyle/bmi-bmr-calories" ||
    path === "/tools/lifestyle/walking-steps-pace" ||
    path === "/tools/lifestyle/wellness-trackers"
  ) {
    return "healthverse";
  }
  if (path.startsWith("/tools/media") || path.includes("subtitle") || path.includes("video") || path.includes("audio")) {
    return "mediaverse";
  }
  if (category === "Images" || path.startsWith("/tools/docverse/compress-image") || path.startsWith("/tools/docverse/resize")) {
    return "imageverse";
  }
  if (category === "Documents" || path.endsWith("-pdf") || path.includes("pdf")) {
    return "pdfverse";
  }
  if (category === "Travel & maps" || path.startsWith("/tools/india") || category === "India") {
    return "travelverse";
  }
  if (path.startsWith("/tools/social") || path.includes("whatsapp") || path.includes("social") || path.includes("utm")) {
    return "socialverse";
  }
  return "dailyverse";
}

function inferProcessing(path: string): ToolProcessingMode {
  if (EXTERNAL_API_PATHS.has(path)) return "external-api";
  if (SERVER_PATHS.has(path)) return "server";
  return "client";
}

const STANDALONE_HUB_TOOLS: ToolCatalogEntry[] = [
  {
    id: "hub-documentverse",
    slug: "documentverse",
    path: "/documentverse",
    verse: "imageverse",
    category: "Documents",
    name: "DocumentVerse — Image, Passport, Aadhaar, Exam & PDF Studio",
    shortName: "DocumentVerse",
    description: "Compress images to 10/20/50/100 KB, make passport/stamp photos, mask Aadhaar, prepare govt exam photos, and edit PDFs.",
    keywords: ["documentverse", "photo chota karna", "photo 20 kb", "sarkari form photo", "pdf size kam karna"],
    hindiAliases: ["फोटो छोटा करना", "फोटो 20 केबी", "सरकारी फॉर्म फोटो", "पीडीएफ साइज कम करना"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-dailyverse",
    slug: "dailyverse",
    path: "/dailyverse",
    verse: "dailyverse",
    category: "Daily",
    name: "DailyVerse — Aaj ka Panchang, Tithi, Rahu Kaal, Holidays & Rates",
    shortName: "DailyVerse",
    description: "Today's Panchang, Tithi, Nakshatra, Rahu Kaal, Namaz timings, Bank/Market holidays, Gold/Fuel rates, Weather & Daily GK Quiz.",
    keywords: ["dailyverse", "aaj ki tithi", "aaj ka panchang", "rahu kaal", "bank holiday today"],
    hindiAliases: ["आज की तिथि", "आज का पंचांग", "राहु काल", "बैंक छुट्टी"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-examverse",
    slug: "examverse",
    path: "/examverse",
    verse: "studyverse",
    category: "Education",
    name: "ExamVerse — Exam Calculators, Hindi/English Typing & Mock Tests",
    shortName: "ExamVerse",
    description: "Negative marking score calculator, SGPA/CGPA, exam age eligibility, Hindi & English typing test, mock tests & scholarships.",
    keywords: ["examverse", "hindi typing test", "exam age calculator", "mock test"],
    hindiAliases: ["परीक्षा तैयारी", "हिंदी टाइपिंग टेस्ट", "सरकारी परीक्षा उम्र"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-bhashaverse",
    slug: "languageverse",
    path: "/languageverse",
    verse: "textverse",
    category: "Writing",
    name: "LanguageVerse — English to Hindi Typing, Virtual Keyboard & Letters",
    shortName: "LanguageVerse",
    description: "English to Hindi transliteration, virtual Devanagari keyboard, voice typing, Kruti Dev converter, cheque words & Hindi letters.",
    keywords: ["languageverse", "bhashaverse", "hindi mein typing", "english to hindi typing", "kruti dev to unicode"],
    hindiAliases: ["हिंदी में टाइपिंग", "कृति देव से यूनिकोड", "आवेदन पत्र"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-salaryverse",
    slug: "salaryverse",
    path: "/salaryverse",
    verse: "moneyverse",
    category: "Finance",
    name: "SalaryVerse — CTC to In-Hand, Old vs New Tax & Offer Comparison",
    shortName: "SalaryVerse",
    description: "CTC to in-hand salary, FY-versioned income tax regime comparator, EPF, gratuity, FnF settlement, salary slip & job offer charts.",
    keywords: ["salaryverse", "salary kitni milegi", "ctc to in hand", "income tax calculator"],
    hindiAliases: ["सैलरी कितनी मिलेगी", "इनकम टैक्स कैलकुलेटर"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-businessverse",
    slug: "businessverse",
    path: "/businessverse",
    verse: "businessverse",
    category: "Business",
    name: "BusinessVerse — GST Invoice, Digital Dukaan, Khata & UPI QR",
    shortName: "BusinessVerse",
    description: "GST billing, Digital Dukaan sales & expenses, Udhaar Khata, cash denomination counter, shop poster & amount UPI QR.",
    keywords: ["businessverse", "gst bill banana", "udhaar khata", "upi qr code"],
    hindiAliases: ["जीएसटी बिल बनाना", "उधार खाता", "दुकान हिसाब"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-gameverse",
    slug: "gameverse",
    path: "/gameverse",
    verse: "dailyverse",
    category: "Daily",
    name: "GameVerse — Daily India Quiz, Word Puzzles, Sudoku & 2048",
    shortName: "GameVerse",
    description: "Free daily India GK/Cricket/Bollywood quizzes, English & Hindi word puzzles, Sudoku, 2048, Maths challenge & Memory match.",
    keywords: ["gameverse", "daily india quiz", "sudoku", "hindi word puzzle"],
    hindiAliases: ["हिंदी शब्द पहेली", "दैनिक क्विज़"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-yojanaverse",
    slug: "yojanaverse",
    path: "/yojanaverse",
    verse: "travelverse",
    category: "India",
    name: "YojanaVerse — Indian Government Scheme Finder & Eligibility",
    shortName: "YojanaVerse",
    description: "Verified Central & State govt schemes for farmers, women, students, senior citizens, housing, healthcare & MSMEs.",
    keywords: ["yojanaverse", "sarkari yojana", "government scheme finder"],
    hindiAliases: ["सरकारी योजना", "किसान योजना", "छात्रवृत्ति"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-travelverse",
    slug: "travelverse",
    path: "/travelverse",
    verse: "travelverse",
    category: "Travel & maps",
    name: "TravelVerse — Road Trip Fuel/EV, Railway Codes, Metro & RTO",
    shortName: "TravelVerse",
    description: "Road trip fuel/EV cost & split, station codes, coach layouts, metro fare estimator, vehicle running cost & official rail/challan links.",
    keywords: ["travelverse", "railway station code", "metro fare", "road trip fuel cost"],
    hindiAliases: ["रेलवे स्टेशन कोड", "मेट्रो किराया", "यात्रा खर्च"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-cyberverse",
    slug: "cyberverse",
    path: "/cyberverse",
    verse: "developerverse",
    category: "Developer",
    name: "CyberVerse — Password Strength, Scam URL/SMS & Privacy Tools",
    shortName: "CyberVerse",
    description: "Local-only password checker, suspicious URL/SMS/fake job analyzer, QR preview, email header parser & 1930 cybercrime guide.",
    keywords: ["cyberverse", "password checker", "scam sms check", "phishing url check"],
    hindiAliases: ["साइबर सुरक्षा", "स्कैम जांच", "पासवर्ड जांच"],
    processing: "client",
    offlineCapable: true,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-ai",
    slug: "ai-assistant",
    path: "/ai",
    verse: "ai",
    category: "Daily",
    name: "ContentVerse India AI Assistant",
    shortName: "AI Assistant",
    description: "Summarize articles, explain concepts in English/Hindi, compare options and draft resumes.",
    keywords: ["AI assistant", "summarize", "explain", "resume AI"],
    processing: "ai",
    offlineCapable: false,
    authRequired: false,
    status: "active",
  },
  {
    id: "hub-moneyverse",
    slug: "moneyverse-tracker",
    path: "/moneyverse",
    verse: "moneyverse",
    category: "Finance",
    name: "MoneyVerse Expense, Budget & Reminder Hub",
    shortName: "MoneyVerse",
    description: "Track daily expenses, monthly budgets, bill reminders, bank statements and UPI receipts.",
    keywords: ["expense tracker", "monthly budget", "bill reminder", "bank statement analyzer"],
    processing: "server",
    offlineCapable: false,
    authRequired: true,
    status: "active",
  },
  {
    id: "hub-huid",
    slug: "huid-verification",
    path: "/huid-verification",
    verse: "goldverse",
    category: "Finance",
    name: "BIS HUID Hallmark Verification",
    shortName: "HUID Verify",
    description: "Check 6-character BIS hallmark unique ID details and official BIS Care verification steps.",
    keywords: ["HUID verification", "BIS hallmark check", "gold purity"],
    processing: "external-api",
    offlineCapable: false,
    authRequired: true,
    status: "active",
  },
  {
    id: "hub-goldverse",
    slug: "goldverse-rates",
    path: "/goldverse",
    verse: "goldverse",
    category: "Finance",
    name: "GoldVerse Live Gold & Silver Rates",
    shortName: "Gold & Silver Rates",
    description: "City-wise 22K/24K gold rates, silver rate today, HUID check and jewellery bill estimator.",
    keywords: ["gold rate today", "silver rate today", "22k gold price"],
    processing: "external-api",
    offlineCapable: false,
    authRequired: false,
    status: "active",
  },
];

/** Hindi search aliases for high-intent child tools already listed in the directory. */
const CHILD_TOOL_ALIASES: Record<string, string[]> = {
  [BIODATA_PATH]: ["शादी का बायोडाटा", "विवाह बायोडाटा", "matrimonial biodata maker"],
  [RESUME_MAKER_PATH]: ["रिज्यूमे मेकर", "सीवी बनाना", "एटीएस स्कोर"],
  "/tools/docverse/compress-image-10kb": ["फोटो 10 केबी", "सिग्नेचर 10 केबी"],
  "/tools/docverse/compress-image-20kb": ["फोटो 20 केबी", "फोटो छोटा करना", "SSC फोटो साइज"],
  "/tools/docverse/compress-image-30kb": ["फोटो 30 केबी"],
  "/tools/docverse/compress-image-50kb": ["फोटो 50 केबी", "फोटो छोटा करना"],
  "/tools/docverse/compress-image-100kb": ["फोटो 100 केबी"],
  "/tools/docverse/compress-image-200kb": ["फोटो 200 केबी", "UPSC फोटो"],
  "/tools/docverse/compress-image-500kb": ["फोटो 500 केबी"],
  "/tools/docverse/passport-photo": ["पासपोर्ट फोटो", "पासपोर्ट साइज फोटो"],
  "/tools/docverse/stamp-size-photo": ["स्टाम्प साइज फोटो", "स्टांप साइज फोटो", "स्टैम्प साइज फोटो", "stamp size photo"],
  "/tools/docverse/organize-pdf": ["PDF पेज क्रम", "PDF व्यवस्थित करें", "organize pdf"],
  "/tools/merge-pdf": ["पीडीएफ जोड़ना", "पीडीएफ मर्ज", "pdf jodna", "pdf kaise jode"],
  "/tools/compress-pdf": ["पीडीएफ छोटा करना", "पीडीएफ साइज कम करना", "pdf size kam karna"],
  "/tools/split-pdf": ["पीडीएफ पेज अलग करना", "पीडीएफ बाँटना", "pdf pages alag karna"],
  "/tools/images-to-pdf": ["फोटो से पीडीएफ", "पीडीएफ बनाना", "photo se pdf banana", "jpg to pdf", "png to pdf", "webp to pdf"],
  "/tools/docverse/aadhaar-masking": ["आधार मास्क", "आधार कार्ड मास्क"],
  "/tools/docverse/resize-signature": ["सिग्नेचर साइज", "हस्ताक्षर छोटा करना"],
  "/tools/docverse/exam-documents": ["परीक्षा फोटो", "UPSC फोटो सिग्नेचर", "SSC फोटो"],
  "/tools/docverse/heic-to-jpg": ["HEIC to JPG", "आईफोन फोटो JPG"],
  "/tools/finance/ctc-salary-breakup": ["सैलरी कितनी मिलेगी", "इन हैंड सैलरी", "इन-हैंड सैलरी", "CTC breakup", "take-home salary"],
  "/tools/salary-tax-calculator": ["इनकम टैक्स कैलकुलेटर", "सैलरी टैक्स"],
  "/tools/business/invoice-generator": ["जीएसटी बिल", "GST invoice", "बिल बनाना"],
  "/tools/business/marketplace-seller-payout": ["सेलर पेआउट", "सेटलमेंट चेक", "seller payment check"],
  "/tools/education/attendance-calculator": ["हाजिरी कैलकुलेटर", "अटेंडेंस कैलकुलेटर", "attendance kitni hai"],
  "/tools/education/cgpa-percentage": ["सीजीपीए प्रतिशत", "सीजीपीए से प्रतिशत"],
  "/tools/developer/json-tools": ["json tools", "json formatter", "json validator"],
  "/tools/seo/utm-builder": ["कैंपेन लिंक", "यूटीएम लिंक"],
  "/tools/gst-calculator": ["GST कैलकुलेटर", "जीएसटी कैलकुलेटर", "GST जोड़ना"],
  "/jobs/tools/typing-speed-test": ["टाइपिंग टेस्ट", "टाइपिंग स्पीड", "हिंदी टाइपिंग टेस्ट", "hindi typing test"],
  "/jobs/tools/exam-age-eligibility": ["परीक्षा उम्र", "सरकारी नौकरी उम्र"],
  "/tools/text/kruti-dev-unicode": ["कृति देव यूनिकोड", "कृति देव से यूनिकोड"],
  "/tools/text/letter-application-maker": ["आवेदन पत्र", "छुट्टी का आवेदन"],
};

export function getUnifiedToolCatalog(): ToolCatalogEntry[] {
  const fromDirectory: ToolCatalogEntry[] = directoryTools.map((tool) => {
    const slug = tool.path.split("/").filter(Boolean).pop() ?? tool.path;
    const processing = inferProcessing(tool.path);
    return {
      id: tool.path,
      slug,
      path: tool.path,
      verse: inferVerse(tool.path, tool.category),
      category: tool.category,
      name: tool.title,
      shortName: tool.title,
      description: tool.description,
      keywords: tool.terms.split(/\s+/).filter(Boolean),
      processing,
      offlineCapable: processing === "client",
      authRequired: false,
      status: "active",
    };
  });

  const seen = new Set(fromDirectory.map((t) => t.path));
  const extras = STANDALONE_HUB_TOOLS.filter((t) => !seen.has(t.path));
  return [...fromDirectory, ...extras].map((entry) => {
    const aliases = CHILD_TOOL_ALIASES[entry.path];
    if (!aliases?.length) return entry;
    return { ...entry, hindiAliases: [...(entry.hindiAliases ?? []), ...aliases] };
  });
}

const TASK_FILLERS = new Set([
  "karni", "karna", "karo", "krna", "krdo", "kar",
  "hai", "hain", "chahiye", "mujhe", "please", "batao", "dikhao",
  "करनी", "करना", "करो", "है", "हैं", "चाहिए", "मुझे",
]);

function normalizeSearchText(text: string): string {
  return text.normalize("NFC").toLowerCase()
    .replace(/\u093c/g, "")
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/\b(?:jpeg|jpe)\b/g, "jpg")
    .replace(/\bcalculate\b/g, "calculator")
    .replace(/\bpdff\b/g, "pdf")
    .replace(/\bpdfs\b/g, "pdf")
    .replace(/(\d)(kb|mb|केबी|एमबी)/g, "$1 $2");
}

export function searchToolCatalog(query: string, limit = 12, all = getUnifiedToolCatalog()): ToolCatalogEntry[] {
  const normalized = normalizeSearchText(query)
    .replace(/\b(jpg|png|webp|heic|svg|pdf)\s*(?:->|→|\binto\b)\s*(jpg|png|webp|pdf)\b/g, "$1 to $2")
    .replace(/[,!?।:;]+/g, " ")
    .trim().replace(/\s+/g, " ");
  if (!normalized) return all.slice(0, limit);
  const rawTerms = normalized
    .replace(/\b(?:a|an|the|how|two|three|files?)\b/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const contentTerms = rawTerms.filter((term) => !TASK_FILLERS.has(term));
  const terms = contentTerms.length ? contentTerms : rawTerms;
  if (!terms.length) return [];
  const conversion = normalized.match(/\b(jpg|png|webp|heic|svg|pdf) to (jpg|png|webp|pdf)\b/);
  const pdfTarget = /^(?:how to )?(?:(?:compress|reduce) (?:a |the )?)?pdf (?:under|below|within|to) \d+(?:\.\d+)? (?:kb|mb)$/.test(normalized);
  const matches = terms.map((term) => {
    if (!/^\d+$/.test(term)) return (text: string) => text.includes(term);
    const number = new RegExp(`(?:^|\\D)${term}(?:\\D|$)`);
    return (text: string) => number.test(text);
  });

  const salaryCalculation =
    /(^|[^\p{L}])(salary|सैलरी|वेतन)(?![\p{L}])/u.test(normalized) &&
    /(^|[^\p{L}])(calculate|calculator|calculation|कैलकुलेटर)(?![\p{L}])/u.test(normalized) &&
    !/(^|[^\p{L}])(hike|increment|tax|offer|comparison|slip|बढ़ोतरी|टैक्स)(?![\p{L}])/u.test(normalized);

  return all
    .map((entry) => {
      const nameL = normalizeSearchText(entry.name);
      const aliases = (entry.hindiAliases ?? []).map(normalizeSearchText);
      const matchesConversion = conversion && [nameL, ...aliases].some((label) => label.includes(`${conversion[1]} to ${conversion[2]}`));
      if (conversion && !matchesConversion) return null;
      if (pdfTarget && entry.path === "/tools/compress-pdf") return { entry, score: 100 };
      const hay = normalizeSearchText(`${entry.name} ${entry.description} ${entry.keywords.join(" ")} ${aliases.join(" ")} ${entry.verse}`);
      if (!matches.every((match) => match(hay))) return null;
      let score = nameL === normalized || aliases.includes(normalized) ? 50 : nameL.includes(normalized) ? 20 : 1;
      for (const t of terms) {
        if (nameL.startsWith(t)) score += 5;
        else if (nameL.includes(t)) score += 3;
      }
      if (salaryCalculation && entry.path === "/tools/finance/ctc-salary-breakup") score += 80;
      return { entry, score };
    })
    .filter((item): item is { entry: ToolCatalogEntry; score: number } => Boolean(item))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}

export const POPULAR_TOOL_PATHS = [
  "/documentverse",
  "/salaryverse",
  "/examverse",
  "/languageverse",
  "/tools/docverse/exam-documents",
  "/tools/docverse/compress-image-20kb",
  "/tools/docverse/passport-photo",
  "/tools/docverse/aadhaar-masking",
  "/tools/finance/ctc-salary-breakup",
  "/tools/business/invoice-generator",
  "/tools/salary-tax-calculator",
  "/tools/emi-calculator",
  "/jobs/tools/typing-speed-test",
  "/tools/merge-pdf",
  "/goldverse/calculators/jewellery-price-bill",
  "/tools/developer/json-tools",
] as const;
