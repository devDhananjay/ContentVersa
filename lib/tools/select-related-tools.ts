type RelatedTool = { slug: string; title: string };

export const MAX_RELATED_TOOLS = 24;
export const MAX_ADDITIONAL_RELATED_TOOLS = 24;

const STOP_WORDS = new Set([
  "the", "and", "for", "from", "with", "into", "per", "parts", "part",
  "converter", "convert", "conversion", "calculator", "calculate", "calculation",
  "tool", "tools", "estimator", "estimate", "generator", "online", "free",
  "your", "how", "what", "check", "checker", "finder",
]);

const tokenCache = new Map<string, Set<string>>();

function tokens(tool: RelatedTool): Set<string> {
  const key = `${tool.slug}\u0000${tool.title}`;
  const cached = tokenCache.get(key);
  if (cached) return cached;

  const result = new Set(
    `${tool.slug} ${tool.title}`
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 1 && !STOP_WORDS.has(word) && !/^\d+$/.test(word))
  );
  if (tokenCache.size >= 12000) tokenCache.clear();
  tokenCache.set(key, result);
  return result;
}

/** Keep the most relevant suggestions while preserving smaller curated lists. */
export function selectRelatedTools<T extends RelatedTool>(
  current: RelatedTool,
  related: T[],
  limit: number = MAX_RELATED_TOOLS
): T[] {
  if (related.length <= limit) return related;

  const candidates = related.filter((item) => item.slug !== current.slug);
  const currentTokens = tokens(current);
  const frequency = new Map<string, number>();
  const candidateTokens = candidates.map((item) => tokens(item));

  for (const set of candidateTokens) {
    for (const word of set) {
      if (currentTokens.has(word)) {
        frequency.set(word, (frequency.get(word) ?? 0) + 1);
      }
    }
  }

  return candidates
    .map((item, index) => {
      let score = 0;
      for (const word of candidateTokens[index]) {
        if (currentTokens.has(word)) {
          score += Math.log(1 + candidates.length / (frequency.get(word) ?? 1));
        }
      }
      return { item, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}
