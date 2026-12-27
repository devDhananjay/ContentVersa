import { getUnifiedToolCatalog, VERSE_MODULES, type ToolCatalogEntry } from "@/lib/tools/catalog";
import { findToolsForTask, stripTaskFillers } from "@/lib/tools/task-intent";
import { scoreSearchHaystack, tokenizeSearch } from "@/lib/search/smart-match";
import { getToolGuide } from "@/lib/tools/tool-guides";
import { getSiteSearchIndex } from "@/lib/search/site-index";
import { SITE_MAP_NAV } from "@/lib/data/site-map-tree";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { isVersieLink, type VersieLink } from "./protocol";

const activeTools = getUnifiedToolCatalog().filter(tool => tool.status === "active" && isVersieLink(tool.path));
const byPath = new Map(activeTools.map(tool => [tool.path, tool]));
const pages = [...new Map<string, VersieLink>([
  ...VERSE_MODULES.map(({ href, name, description }) => ({ href, label: name, description })),
  ...["/tools", "/today", "/guides", "/search", "/privacy", "/terms", "/contact"].map(href => ({ href, label: href.slice(1) })),
  ...SITE_MAP_NAV.links,
  ...getSiteSearchIndex().filter(item => ["page", "hub", "guide", "scheme", "job"].includes(item.type))
    .map(item => ({ href: item.href, label: item.title, description: item.description })),
].filter(item => isVersieLink(item.href)).map(item => [item.href, item])).values()];
const pathIsPublic = (path: string) => isVersieLink(path) && !/[?#]/.test(path);
export const currentVersieTool = (path = "/") => pathIsPublic(path) ? byPath.get(stripLocalePrefix(path)) : undefined;

const pageQuery = /\b(this (?:page|site|tool)|yahan|is page)\b|इस (?:पेज|साइट|टूल)/i;
const siteQuery = /\b(contentverse|this (?:page|site|tool)|yahan|is page|profile|watchlist|our tools)\b|इस (?:पेज|साइट|टूल)/i;
const toolQuery = /\b(tool|tools|calculator|compress|comrpess|compres|convert|resize|reduce|merge|split|background remov\w*|resume|résumé|transcription|youtube|invoice generator|pdf|pdff|photo|image|attendance|word counter)\b|फोटो|पीडीएफ|टूल|कैलकुलेटर/i;
const taskQuery = /\b(?:kam|chota|chhota|compress|comrpess|compres|convert|resize|remove|merge|split|download|calculator|find|open|tool|size|builder|generator|edit|title|banana|banao|bana)\b|कंप्रेस|छोटा|कम करना|जोड़ें|कैलकुलेटर|टूल/i;
const contentQuery = /\b(find|show|search|read|published|latest|on contentverse)\b.*\b(articles?|blogs?|guides?|news)\b|(?:लेख|ब्लॉग).*(?:खोज|दिखा)/i;
const stopWords = /^(?:i|a|an|my|make|do|is|on|this|online|bhai|krni|acha|achha|sa|ek|liye|liya|want|need|ke|ko|ka|ki|se|mere|meri|yaar|yr|bana|mein|from|where|and|does|which|have|has|you|some|do|would)$/i;
const searchText = new Map(activeTools.map(tool => [
  tool.path, `${tool.name} ${tool.description} ${tool.keywords.join(" ")} ${tool.hindiAliases?.join(" ") ?? ""}`,
]));

export function isVersieContentSearch(message: string) {
  return contentQuery.test(message);
}

export function getVersieKnowledge(message: string, pagePath?: string) {
  const current = currentVersieTool(pagePath);
  const site = siteQuery.test(message);
  const find = toolQuery.test(message) && taskQuery.test(message) && !contentQuery.test(message);
  const task = stripTaskFillers(message)
    .replace(/\b(?:contentverse|comrpess|compres|pdff)\b/gi, word => ({ contentverse: "", comrpess: "compress", compres: "compress", pdff: "pdf" })[word.toLowerCase()] ?? "")
    .replace(/\b(?:ka size kam|size kam|size chh?ota)\b/gi, "compress")
    .replace(/\b(?:resume|résumé)\s+(?:banana|banao|bana)\b/gi, "resume builder")
    .replace(/\byoutube\s+video\b/gi, "youtube")
    .split(/\s+/).filter(word => word && !stopWords.test(word)).join(" ");

  const bestEdit = find && /^(?:pdf edit|edit pdf)$/i.test(task) ? byPath.get("/tools/docverse/edit-pdf") : undefined;
  const matched = find ? findToolsForTask(task).filter(tool => byPath.has(tool.path)) : [];
  const fuzzy = find && !matched.length && tokenizeSearch(task).length >= 2
    ? activeTools.map(tool => ({ tool, score: scoreSearchHaystack(searchText.get(tool.path) ?? "", task) }))
      .filter(({ score }) => score >= 45).sort((a, b) => b.score - a.score).slice(0, 3).map(({ tool }) => tool)
    : [];
  const tools = [...new Map([
    ...((current && pageQuery.test(message)) ? [current] : []), ...(bestEdit ? [bestEdit] : []), ...matched, ...fuzzy,
  ].map(tool => [tool.path, tool])).values()].slice(0, 3);
  const onHome = !pagePath || stripLocalePrefix(pagePath) === "/";
  const relevantPages = site && !tools.length ? pages.filter(page =>
    page.href !== "/" && (
      (pagePath && pathIsPublic(pagePath) && stripLocalePrefix(pagePath) === page.href)
      || (onHome && pageQuery.test(message) && ["/tools", "/today", "/guides"].includes(page.href))
      || scoreSearchHaystack(page.label, task) > 40
    ),
  ).slice(0, 3) : [];
  return { current, tools, pages: relevantPages, site, find };
}

export function toolReference(tool: ToolCatalogEntry) {
  const guide = getToolGuide(tool.slug);
  return {
    name: tool.name, description: tool.description, category: tool.category, processing: tool.processing,
    signInRequired: tool.authRequired, guide: guide?.intro.slice(0, 550),
    steps: guide?.sections.slice(0, 2).map(section => ({ heading: section.heading, guidance: section.paragraphs[0]?.slice(0, 350), bullets: section.bullets?.slice(0, 4) })),
    faqs: guide?.faqs?.slice(0, 2).map(({ q, a }) => ({ q, a: a.slice(0, 220) })),
  };
}
