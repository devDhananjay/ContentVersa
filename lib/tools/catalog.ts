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
  | "cineverse";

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
  return [...fromDirectory, ...extras];
}

export function searchToolCatalog(query: string, limit = 12): ToolCatalogEntry[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = getUnifiedToolCatalog();
  if (!terms.length) return all.slice(0, limit);

  return all
    .map((entry) => {
      const nameL = entry.name.toLowerCase();
      const hay = `${nameL} ${entry.description.toLowerCase()} ${entry.keywords.join(" ").toLowerCase()} ${entry.verse}`;
      if (!terms.every((t) => hay.includes(t))) return null;
      let score = 1;
      for (const t of terms) {
        if (nameL.startsWith(t)) score += 5;
        else if (nameL.includes(t)) score += 3;
      }
      return { entry, score };
    })
    .filter((item): item is { entry: ToolCatalogEntry; score: number } => Boolean(item))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}

export const POPULAR_TOOL_PATHS = [
  "/tools/docverse/exam-documents",
  "/tools/docverse/compress-image",
  "/tools/docverse/passport-photo",
  "/goldverse/calculators/jewellery-price-bill",
  "/tools/business/marketplace-seller-payout",
  "/tools/business/invoice-generator",
  "/tools/merge-pdf",
  "/tools/salary-tax-calculator",
  "/tools/emi-calculator",
  "/tools/developer/json-tools",
] as const;
