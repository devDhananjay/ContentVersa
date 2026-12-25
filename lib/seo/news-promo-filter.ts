/**
 * Strips third-party news promo/boilerplate lines (e.g. TOI promo CTAs, app/newsletter promos,
 * "Also Read" external promos) while preserving legitimate "Source: [Name]" attributions.
 */

const PROMO_LINE_PATTERNS: RegExp[] = [
  /\bjoin\s+(?:the\s+)?toi\b/i,
  /\btoi\s+money\s+masterclass\b/i,
  /\bget\s+your\s+ai\s+quotient\b/i,
  /\b(?:subscribe|download)\s+(?:to\s+)?(?:the\s+)?(?:times\s+of\s+india|toi)\b/i,
  /\btimes\s+of\s+india\s+(?:app|newsletter|podcast|masterclass|plus)\b/i,
  /\btoi\+\s*(?:exclusive|membership|subscription)?\b/i,
  /\bfollow\s+us\s+on\s+(?:google\s+news|whatsapp|telegram|twitter|x|facebook|instagram)\b/i,
  /^\s*(?:also\s+read|read\s+more|must\s+read|recommended|stay\s+updated)\s*[:|-]\s*/i,
  /\bfor\s+more\s+(?:business|sports|india|world|tech)?\s*news,?\s*(?:download|visit|follow)\b/i,
  /\bget\s+the\s+latest\s+(?:movie|entertainment|bollywood|tech|sports|business)\s+news,?\s*reviews,?\s*(?:and\s+)?celebrity\s+updates\b/i,
  /\bclick\s+here\s+to\s+(?:read|join|subscribe|download)\b/i,
];

export function findPromoLines(text: string): string[] {
  if (!text) return [];
  const matches: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Never strip legitimate source attribution lines
    if (/^source\s*:/i.test(trimmed) || /^##\s*sources\b/i.test(trimmed)) continue;
    if (PROMO_LINE_PATTERNS.some((re) => re.test(trimmed))) {
      matches.push(trimmed);
    }
  }
  return matches;
}

export function normalizeBrandNames(text: string): string {
  if (!text) return text;
  return text
    .replace(/\bWhats\s+App\b/g, "WhatsApp")
    .replace(/\bChat\s+GPT\b/g, "ChatGPT")
    .replace(/\bOpen\s+AI\b/g, "OpenAI")
    .replace(/\bYou\s+Tube\b/g, "YouTube");
}

export function stripSourcePromoBoilerplate(text: string): string {
  if (!text) return text;
  const cleaned = normalizeBrandNames(
    text
      .split(/\r?\n/)
      .filter((line) => {
        const trimmed = line.trim();
        if (!trimmed) return true;
        if (/^source\s*:/i.test(trimmed) || /^##\s*sources\b/i.test(trimmed)) return true;
        return !PROMO_LINE_PATTERNS.some((re) => re.test(trimmed));
      })
      .join("\n")
      .replace(/([.!?])(\d{1,2})\.\s+(?=[A-Z])/g, "$1\n\n$2. ")
      .replace(/\n{3,}/g, "\n\n")
  );
  return cleaned.trim();
}
