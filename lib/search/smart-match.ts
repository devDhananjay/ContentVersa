/** Shared matching for site search: Hindi digits, synonyms, and small typos. */

const QUESTION_WORDS = new Set([
  "how", "what", "to", "the", "for", "my", "can", "please", "kaise", "kare", "कैसे", "करें", "का", "की", "के",
  "karni", "karna", "karo", "krna", "krdo", "kar", "hai", "hain", "chahiye", "mujhe", "batao", "dikhao",
  "करनी", "करना", "करो", "है", "हैं", "चाहिए", "मुझे",
]);

const SYNONYMS: Record<string, string[]> = {
  photo: ["image", "picture", "फोटो", "foto"],
  image: ["photo", "picture", "फोटो"],
  compress: ["chota", "chhota", "छोटा", "reduce", "shrink", "kam", "कंप्रेस", "कम्प्रेस"],
  chota: ["compress", "chhota", "छोटा", "reduce"],
  chhota: ["compress", "chota", "छोटा"],
  pdf: ["पीडीएफ"],
  salary: ["ctc", "वेतन", "सैलरी", "inhand", "वेतन"],
  job: ["naukri", "नौकरी", "vacancy", "jobs"],
  jobs: ["naukri", "नौकरी", "job", "sarkari"],
  naukri: ["job", "jobs", "नौकरी", "sarkari"],
  sarkari: ["government", "govt", "सरकारी"],
  calculator: ["कैलकुलेटर", "calculate", "ganana"],
  scheme: ["yojana", "योजना", "schemes"],
  yojana: ["scheme", "योजना", "schemes"],
  gold: ["सोना", "jewellery", "jewelry"],
  news: ["खबर", "headline", "समाचार"],
  result: ["परिणाम", "results"],
  typing: ["टाइपिंग"],
  hindi: ["हिंदी", "हिन्दी"],
  tax: ["टैक्स", "incometax"],
  loan: ["emi", "लोन"],
  weather: ["mausam", "मौसम"],
  mausam: ["weather", "मौसम"],
  aadhaar: ["aadhar", "आधार"],
  aadhar: ["aadhaar", "आधार"],
  pnr: ["train", "railway"],
  payment: ["payout", "settlement"],
  payout: ["payment", "settlement"],
  calculate: ["calculator", "calculation"],
};

export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/\u093c/g, "")
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/\b(?:jpeg|jpe)\b/g, "jpg")
    .replace(/(\d)\s*(kb|mb|केबी|एमबी)/g, "$1 $2")
    .replace(/[^a-z0-9\u0900-\u097f]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeSearch(query: string): string[] {
  const terms = normalizeSearchText(query).split(" ").filter((term) => term.length >= 2);
  const meaningful = terms.filter((term) => !QUESTION_WORDS.has(term));
  return meaningful.length ? meaningful : terms;
}

const normalizedAliases = new Map<string, string[]>();
const canonicalTerms = new Map<string, string[]>();
for (const [term, variants] of Object.entries(SYNONYMS)) {
  const aliases = variants.map(normalizeSearchText).filter(Boolean);
  normalizedAliases.set(term, aliases);
  for (const alias of new Set(aliases)) {
    const canonical = canonicalTerms.get(alias) ?? [];
    canonical.push(term);
    canonicalTerms.set(alias, canonical);
  }
}

export function expandSearchTerms(terms: string[]): string[] {
  const expanded = new Set(terms);
  for (const term of terms) {
    for (const alias of normalizedAliases.get(term) ?? []) expanded.add(alias);
    for (const canonical of canonicalTerms.get(term) ?? []) expanded.add(canonical);
  }
  return [...expanded].filter(Boolean);
}

function isAdjacentSwap(a: string, b: string): boolean {
  if (a.length !== b.length || a.length < 4) return false;
  const diffs: number[] = [];
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) diffs.push(i);
    if (diffs.length > 2) return false;
  }
  return (
    diffs.length === 2 &&
    diffs[1] === diffs[0] + 1 &&
    a[diffs[0]] === b[diffs[1]] &&
    a[diffs[1]] === b[diffs[0]]
  );
}

function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (isAdjacentSwap(a, b)) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length < 4 || b.length < 4) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export function scoreSearchHaystack(haystack: string, query: string): number {
  const hay = normalizeSearchText(haystack);
  const phrase = normalizeSearchText(query);
  const terms = tokenizeSearch(query);
  if (!hay || !phrase || !terms.length) return 0;

  let score = 0;
  if (hay === phrase) score += 120;
  else if (hay.startsWith(phrase)) score += 70;
  else if (hay.includes(phrase)) score += 40;

  const hayTokens = hay.split(" ");
  const termMatches = (needle: string) => {
    if (needle.length <= 3) return hayTokens.some((token) => token === needle);
    return hayTokens.some((token) => token === needle || token.startsWith(needle)) || hay.includes(` ${needle}`) || hay.startsWith(needle);
  };
  let matched = 0;
  for (const term of terms) {
    if (termMatches(term)) {
      matched += 1;
      score += hayTokens.some((token) => token === term || token.startsWith(term)) ? 16 : 10;
      continue;
    }
    const synonymHit = expandSearchTerms([term]).some((alias) => alias !== term && termMatches(alias));
    if (synonymHit) {
      matched += 1;
      score += 8;
      continue;
    }
    if (hayTokens.some((token) => withinOneEdit(token, term))) {
      matched += 1;
      score += 5;
    }
  }

  if (matched < terms.length) return 0;
  score += 24;
  return score;
}

/** Alternate queries where one term is replaced by a synonym. Catalog search requires every term. */
export function alternateCatalogQueries(query: string): string[] {
  const terms = tokenizeSearch(query);
  if (!terms.length) return [];
  const variants = new Set<string>();
  for (const term of terms) {
    for (const alias of expandSearchTerms([term])) {
      if (alias === term || alias.length < 2) continue;
      variants.add(terms.map((item) => (item === term ? alias : item)).join(" "));
      if (variants.size >= 6) return [...variants];
    }
  }
  return [...variants];
}
