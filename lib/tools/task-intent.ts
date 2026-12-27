import { getUnifiedToolCatalog, searchToolCatalog, type ToolCatalogEntry } from "@/lib/tools/catalog";
import { withLocalePrefix, type AppLocale } from "@/lib/i18n/config";

/** Conversational words that describe a request without naming the tool. */
export const TASK_FILLER_WORDS = new Set([
  "karni",
  "karna",
  "karu",
  "karo",
  "kaise",
  "krna",
  "krdo",
  "kar",
  "hai",
  "hain",
  "chahiye",
  "mujhe",
  "please",
  "batao",
  "dikhao",
  "help",
  "me",
  "find",
  "want",
  "need",
  "open",
  "show",
  "give",
  "tell",
  "best",
  "tool",
  "tools",
  "for",
  "with",
  "how",
  "to",
  "use",
  "करनी",
  "करना",
  "कैसे",
  "करो",
  "है",
  "हैं",
  "चाहिए",
  "मुझे",
]);

export function stripTaskFillers(query: string): string {
  const tokens = query.split(/\s+/).filter(Boolean);
  const kept = tokens.filter((token) => !TASK_FILLER_WORDS.has(token.toLowerCase()));
  return kept.length ? kept.join(" ") : query;
}

const UTILITY_HINT =
  /(^|[^\p{L}\p{N}])(photo|image|foto|pdf|jpg|jpeg|png|webp|heic|merge|convert|compress|resize|kb|mb|salary|ctc|meesho|flipkart|amazon|settlement|payout|payment|calculator|calculate|attendance|gst|emi|sip|signature|invoice|tax|loan|gold|typing|फोटो|पीडीएफ|सैलरी|कैलकुलेटर)(?![\p{L}\p{N}])/iu;

export type ToolRecommendation = {
  reply: string;
  links: { label: string; href: string }[];
};

function preferSalaryCalculator(query: string, tools: ToolCatalogEntry[]): ToolCatalogEntry[] {
  const normalized = query.toLowerCase();
  if (!/(^|[^\p{L}])(salary|सैलरी|वेतन)(?![\p{L}])/u.test(normalized)) return tools;
  if (!/(^|[^\p{L}])(calculate|calculator|calculation|कैलकुलेटर|निकाल)(?![\p{L}])/u.test(normalized)) return tools;
  if (/(^|[^\p{L}])(hike|increment|tax|offer|comparison|slip|बढ़ोतरी|टैक्स)(?![\p{L}])/u.test(normalized)) return tools;
  const preferred = getUnifiedToolCatalog().find((tool) => tool.path === "/tools/finance/ctc-salary-breakup");
  if (!preferred) return tools;
  return [preferred, ...tools.filter((tool) => tool.path !== preferred.path)];
}

export function findToolsForTask(query: string, limit = 3): ToolCatalogEntry[] {
  const cleaned = stripTaskFillers(query);
  const targetSize = cleaned.match(/\b(\d{1,3})\s*k\s*b\b|(?:^|\s)(\d{1,3})\s*के\s*बी/uim)?.slice(1).find(Boolean);
  const isPhoto = /\b(photo|image|foto|jpg|jpeg|png|signature)\b|फोटो|इमेज|हस्ताक्षर/i.test(cleaned);
  if (isPhoto && targetSize) {
    const preset = getUnifiedToolCatalog().find(
      (tool) => tool.status === "active" && tool.path === `/tools/docverse/compress-image-${targetSize}kb`,
    );
    if (preset) return [preset].slice(0, limit);
  }
  const found = searchToolCatalog(cleaned, Math.max(limit, 6));
  return preferSalaryCalculator(cleaned, found).slice(0, limit);
}

export function recommendToolsForTask(
  query: string,
  locale: AppLocale = "en",
): ToolRecommendation | null {
  const text = query.trim();
  if (text.length < 3 || text.length > 180) return null;
  if (!UTILITY_HINT.test(text) && !UTILITY_HINT.test(stripTaskFillers(text))) return null;
  if (/(^|[^\p{L}])(article|articles|blog|blogs|news|लेख|ब्लॉग|खबर)(?![\p{L}])/iu.test(text)) return null;

  const tools = findToolsForTask(text, 3).filter((tool) => tool.status === "active");
  if (!tools.length) return null;

  const links = tools.map((tool) => ({
    label: tool.shortName || tool.name,
    href: withLocalePrefix(tool.path, locale),
  }));
  const names = tools.map((tool) => tool.shortName || tool.name);
  const reply = locale === "hi"
    ? `इस काम के लिए ${names[0]} खोलें।${tools[0].authRequired ? " इस टूल को इस्तेमाल करने के लिए साइन इन करें।" : ""}`
    : `Open ${names[0]} for this task.${tools[0].authRequired ? " Sign in to use this tool." : ""}`;

  return {
    reply: tools.length > 1
      ? `${reply}\n${locale === "hi" ? "संबंधित टूल" : "Related tools"}: ${names.slice(1).join(", ")}.`
      : reply,
    links,
  };
}
