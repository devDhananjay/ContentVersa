/**
 * Useful-news structure for newly rewritten stories.
 * Facts stay limited to the source text. Existing published posts are not rewritten here.
 */

import type { ToiRssItem } from "@/lib/seo/toi-rss";

export const USEFUL_NEWS_KEYWORD = "news-useful";

const REQUIRED_HEADINGS = [
  "summary",
  "what happened",
  "sources",
] as const;

type TopicHelp = {
  match: RegExp;
  tools: { href: string; label: string }[];
};

const TOPIC_HELP: TopicHelp[] = [
  {
    match:
      /\b(train|railway|railways|irctc|pnr|vande bharat|rajdhani|shatabdi|platform)\b/i,
    tools: [
      { href: "/tools/pnr-status", label: "PNR Status" },
      { href: "/tools/train-running-status", label: "Train Running Status" },
    ],
  },
  {
    match: /\b(income tax|itr|tds|tax refund|salary tax)\b/i,
    tools: [
      { href: "/tools/salary-tax-calculator", label: "Salary Tax Calculator" },
    ],
  },
  {
    match: /\b(gst|gstin)\b/i,
    tools: [
      { href: "/tools/gst-calculator", label: "GST Calculator" },
      { href: "/tools/pan-gstin-checker", label: "PAN / GSTIN Check" },
    ],
  },
  {
    match: /\b(ifsc|neft|rtgs|imps|bank branch)\b/i,
    tools: [{ href: "/tools/ifsc-finder", label: "IFSC Finder" }],
  },
  {
    match: /\b(emi|home loan|car loan|personal loan|repo rate)\b/i,
    tools: [{ href: "/tools/emi-calculator", label: "EMI Calculator" }],
  },
  {
    match: /\b(voter|epic|electoral roll|election commission|lok sabha election)\b/i,
    tools: [{ href: "/tools/election-info", label: "Voter ID / EPIC Check" }],
  },
];

export function isUsefulNewsArticle(content: string): boolean {
  return hasRequiredSections(splitSections(content));
}

function hasRequiredSections(sections: Map<string, string>): boolean {
  return REQUIRED_HEADINGS.every((heading) => Boolean(sections.get(heading)));
}

export type UsefulNewsSections = {
  summary: string;
  whatHappened: string;
  officialSource: string;
  impact: string;
  nextSteps: string;
  confirmed: string;
  keyTakeaways: string;
  whatTheySaid: string;
  relatedTools: string;
  sources: string;
};

export function parseUsefulNewsSections(
  content: string
): UsefulNewsSections | null {
  const sections = splitSections(content);
  if (!hasRequiredSections(sections)) return null;
  return {
    summary: sections.get("summary") || "",
    whatHappened: sections.get("what happened") || "",
    officialSource: sections.get("official source") || "",
    impact: sections.get("impact for readers in india") || "",
    nextSteps: sections.get("what you can do next") || "",
    confirmed: sections.get("confirmed and not confirmed") || "",
    keyTakeaways: sections.get("key takeaways") || "",
    whatTheySaid: sections.get("what they said") || "",
    relatedTools: sections.get("related tools") || "",
    sources: sections.get("sources") || "",
  };
}

/** News body used for the existing length gate, without utility sections. */
export function usefulNewsNarrative(content: string): string {
  const sections = splitSections(content);
  const narrative = [
    sections.get("summary") || "",
    sections.get("what happened") || "",
  ]
    .join("\n\n")
    .trim();
  return narrative || content.trim();
}

export function applyUsefulNewsFormat(
  content: string,
  item: ToiRssItem,
  categorySlug: string
): string {
  const cleaned = redactPrivateIds(content.trim());
  const sections = splitSections(cleaned);
  const useful = sections.get("summary") && sections.get("what happened")
    ? cleaned
    : buildUsefulArticle(cleaned);

  const tools = topicTools(`${item.title}\n${usefulNewsNarrative(useful)}\n${categorySlug}`);
  const withTools = replaceSection(useful, "Related tools", tools.map(({ label, href }) => `- [${label}](${href})`).join("\n"));
  return redactPrivateIds(replaceSection(withTools, "Sources", sourcesMarkdown(item)));
}

export function segmentNewsSentences(text: string): string[] {
  const plain = text.replace(/\s+/g, " ").trim();
  const protectedQuotes = plain.replace(/“[^”]*”|"[^"]*"/g, (quote) => quote.replace(/[.!?]/g, "·"));
  return [...new Intl.Segmenter("en-IN", { granularity: "sentence" }).segment(protectedQuotes)]
    .map(({ index, segment }) => plain.slice(index, index + segment.length).trim())
    .filter(Boolean);
}

function buildUsefulArticle(story: string): string {
  const sentences = segmentNewsSentences(story.replace(/^#+[^\S\n]+.*$/gm, ""));
  const summary = sentences.slice(0, 2).join(" ");
  const takeaways = [...new Set(sentences.slice(2))]
    .filter((sentence) => sentence.length >= 48 && sentence.length <= 240 && !summary.includes(sentence))
    .slice(0, 3);
  return [
    "## Summary",
    summary,
    "## What happened",
    story,
    ...(takeaways.length ? ["## Key takeaways", takeaways.map((line) => `- ${line}`).join("\n")] : []),
  ].join("\n\n");
}

function sourcesMarkdown(item: ToiRssItem): string {
  const sourceDate = new Date(item.publishedAt ?? "");
  const formattedDate = Number.isFinite(sourceDate.getTime())
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(sourceDate)
    : "";
  return [
    item.link ? `[Original reporting by The Times of India](<${item.link}>)` : "",
    formattedDate ? `Source publication date · ${formattedDate}` : "",
  ].filter(Boolean).join("\n\n");
}

function topicTools(text: string): TopicHelp["tools"] {
  const tools = TOPIC_HELP.filter((topic) => topic.match.test(text)).flatMap((topic) => topic.tools);
  return [...new Map(tools.map((tool) => [tool.href, tool])).values()];
}

function splitSections(content: string): Map<string, string> {
  const sections = new Map<string, string>();
  const chunks = content.split(/^##\s+/m);
  for (const chunk of chunks.slice(1)) {
    const newline = chunk.indexOf("\n");
    const heading = (newline === -1 ? chunk : chunk.slice(0, newline))
      .trim()
      .toLowerCase();
    const body = (newline === -1 ? "" : chunk.slice(newline + 1)).trim();
    if (heading) sections.set(heading, body);
  }
  return sections;
}

const SECTION_ORDER = [
  "summary",
  "what happened",
  "official source",
  "impact for readers in india",
  "what you can do next",
  "confirmed and not confirmed",
  "what they said",
  "key takeaways",
  "related tools",
  "sources",
];

const SECTION_LABELS: Record<string, string> = {
  summary: "Summary",
  "what happened": "What happened",
  "official source": "Official source",
  "impact for readers in india": "Impact for readers in India",
  "what you can do next": "What you can do next",
  "confirmed and not confirmed": "Confirmed and not confirmed",
  "what they said": "What they said",
  "key takeaways": "Key takeaways",
  "related tools": "Related tools",
  sources: "Sources",
};

function replaceSection(content: string, heading: string, body: string): string {
  const sections = splitSections(content);
  const key = heading.toLowerCase();
  if (body.trim()) sections.set(key, body.trim());
  else sections.delete(key);
  const keys = [
    ...SECTION_ORDER.filter((key) => sections.has(key)),
    ...[...sections.keys()].filter((key) => !SECTION_ORDER.includes(key)),
  ];
  return keys
    .map((key) => {
      const label =
        SECTION_LABELS[key] ||
        key.replace(/\b\w/g, (letter) => letter.toUpperCase());
      return `## ${label}\n\n${sections.get(key) || ""}`.trim();
    })
    .join("\n\n");
}

function redactPrivateIds(text: string): string {
  return text
    .replace(/\b(?:aadhaar|aadhar)\s*(?:no\.?|number)?\s*[:#-]?\s*\d[\d\s-]{10,16}\d/gi, "Aadhaar number withheld")
    .replace(/\bPNR\s*(?:no\.?|number)?\s*[:#-]?\s*\d{10}\b/gi, "PNR withheld");
}
