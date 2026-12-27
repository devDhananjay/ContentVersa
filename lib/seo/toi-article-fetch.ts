/**
 * Fetch Times of India article page and extract the real news body (JSON-LD articleBody).
 * Used so Live News keeps the same facts/quotes — then we lightly rewrite wording.
 */

const FETCH_TIMEOUT_MS = 18_000;
export const TOI_ARTICLE_MAX_CHARS = 18_000;
const USER_AGENT =
  "Mozilla/5.0 (compatible; ContentVerseIndiaBot/1.0; +https://contentverse.co.in; news-rewrite)";

export type ToiArticleExtract = {
  headline?: string;
  description?: string;
  /** Clean plain-text news body from TOI JSON-LD */
  articleBody: string;
  imageUrl?: string;
  datePublished?: string;
};

const TOI_ARTICLE_HOST = "timesofindia.indiatimes.com";
const NON_REPORTING_DESKS = new Set(["astrology", "blogs", "edit-page", "opinion"]);

export const toiNonReportingBriefingFilters = [...NON_REPORTING_DESKS].map((desk) => ({
  metaKeywords: { contains: `toi-src:https://${TOI_ARTICLE_HOST}/${desk}/` },
}));

export function toiReportingArticleId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.origin !== `https://${TOI_ARTICLE_HOST}` || url.username || url.password) return null;
    if (NON_REPORTING_DESKS.has(url.pathname.split("/")[1]?.toLowerCase() ?? "")) return null;
    return url.pathname.match(/\/(?:amp_)?articleshow\/(\d+)\.cms$/)?.[1] ?? null;
  } catch {
    return null;
  }
}

function decodeHtml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripHtml(text: string): string {
  return decodeHtml(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function cleanArticleBody(raw: string, html: string): string {
  let body = stripHtml(raw);
  for (const [, attributes, label] of html.matchAll(/<a\b([^>]*)>([^<]{10,300})<\/a>/gi)) {
    if (!/utm_source=(?:contentofinterest|articlefooter)\b/i.test(attributes)) continue;
    const teaser = stripHtml(label);
    if (teaser) body = body.replaceAll(teaser, " ");
  }

  const headingTags = [...html.matchAll(/<(h[23])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(([, , heading]) => heading);
  const boldSubheads = [...html.matchAll(/<span\b[^>]*class=["'][^"']*\bbr\b[^"']*["'][^>]*>\s*<\/span>\s*<span\b[^>]*class=["'][^"']*\bstrong\b[^"']*["'][^>]*>([^<>]{8,160})<\/span>(?=\s*<span\b[^>]*class=["'][^"']*\bbr\b)/gi)]
    .map(([, heading]) => heading);
  const headings = new Set([...headingTags, ...boldSubheads]
    .map(stripHtml)
    .filter((heading) => heading.length >= 8 && heading.length <= 160));
  const positions = [...headings]
    .map((heading) => ({ heading, start: body.indexOf(heading) }))
    .filter(({ start }) => start >= 0)
    .sort((a, b) => b.start - a.start);
  for (const { heading, start } of positions) {
    if (body.slice(start, start + heading.length) !== heading) continue;
    body = `${body.slice(0, start)}\n\n### ${heading}\n\n${body.slice(start + heading.length)}`;
  }

  return body
    .replace(/([.!?])(?=[A-Z“])/g, "$1 ")
    .replace(/Get the latest India News and Live updates\.?\s*Download the TOI app\.?/gi, "")
    .replace(/Download the TOI app\.?/gi, "")
    .replace(/Tired of too many ads\?/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseNewsArticleLd(html: string, articleId: string): ToiArticleExtract | null {
  const blocks = html.match(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );
  if (!blocks) return null;

  for (const block of blocks) {
    const jsonText = block.replace(/<\/?script[^>]*>/gi, "").trim();
    try {
      const data = JSON.parse(jsonText) as unknown;
      const nodes = Array.isArray(data) ? data : [data];
      for (const node of nodes) {
        if (!node || typeof node !== "object") continue;
        const n = node as Record<string, unknown>;
        const types = [n["@type"]].flat();
        if (!types.some((type) => type === "NewsArticle" || type === "ReportageNewsArticle")) continue;
        const page = n.mainEntityOfPage;
        const pageId = typeof page === "object" && page && "@id" in page ? page["@id"] : page;
        const urls = [n.url, pageId].filter((value): value is string =>
          typeof value === "string" && /^https?:\/\//i.test(value)
        );
        if (!urls.length || urls.some((value) => toiReportingArticleId(value) !== articleId)) continue;
        const bodyRaw = typeof n.articleBody === "string" ? n.articleBody : "";
        const body = cleanArticleBody(bodyRaw, html);
        const headline = typeof n.headline === "string" ? stripHtml(n.headline) : "";
        if (body.length < 180 || !headline) continue;

        const image = [n.thumbnailUrl, ...[n.image].flat()].map((entry) =>
          typeof entry === "object" && entry && "url" in entry ? entry.url : entry,
        ).find((entry): entry is string => typeof entry === "string" && /^https?:\/\//i.test(entry));

        return {
          headline,
          description:
            typeof n.description === "string"
              ? stripHtml(n.description).slice(0, 400)
              : undefined,
          articleBody: body.slice(0, TOI_ARTICLE_MAX_CHARS),
          imageUrl: image,
          datePublished:
            typeof n.datePublished === "string" ? n.datePublished : undefined,
        };
      }
    } catch {
      // ignore malformed JSON-LD
    }
  }
  return null;
}

/** Fetch the publisher's public article-by-ID page and check its structured reporting. */
export async function fetchToiArticleText(
  url: string
): Promise<ToiArticleExtract | null> {
  const articleId = toiReportingArticleId(url);
  if (!articleId) return null;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`https://${TOI_ARTICLE_HOST}/articleshow/${articleId}.cms`, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-IN,en;q=0.9",
      },
      redirect: "manual",
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[toi-article] HTTP ${res.status} for ${url}`);
      return null;
    }
    return parseNewsArticleLd(await res.text(), articleId);
  } catch (err) {
    console.warn("[toi-article] fetch failed:", err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
