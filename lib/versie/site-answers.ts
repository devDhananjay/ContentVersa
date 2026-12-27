import { fetchQuotesCached } from "@/lib/finance/fetch-quotes";
import { isKnownFinanceSymbol } from "@/lib/finance/stock-search";
import { displaySymbol, resolveFinanceSymbol } from "@/lib/finance/transformers";
import { getLiveNewsForHome } from "@/lib/data/live-news";
import { getFinanceHubData } from "@/lib/finance/yahoo";
import { getGuideArticle } from "@/lib/guides/registry";
import { stripLocalePrefix, withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import { MAX_SITE_QUERY_LENGTH, searchSite, type SiteSearchHit } from "@/lib/search/site-search";
import { getSiteSearchIndex } from "@/lib/search/site-index";
import { normalizeSearchText, scoreSearchHaystack } from "@/lib/search/smart-match";
import { getLiveScoreSnapshot } from "@/lib/sports/live-score-db";
import { LIVE_SCORE_MAX_AGE_MS } from "@/lib/sports/live-score-types";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import { VERIFIED_SCHEMES } from "@/lib/yojanaverse/schemes";
import { currentVersieTool, toolReference } from "./knowledge";
import { isVersieLink, type VersieLink, type VersieMessage } from "./protocol";

type Answer = { reply: string; links: VersieLink[] };

const clock = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const scoreRequest = /\b(?:scores?|scorecard|fixtures?|cricket results?|match (?:update|result|kya hua|ka score)|(?:live|cricket) match|next (?:[a-z]+ ){0,2}match)\b|स्कोर|मैच का नतीजा/i;
const marketRequest = /\b(?:nifty|sensex|market movers|stock market|top gainers|top losers)\b|निफ्टी|सेंसेक्स/i;
const marketExplanation = /\b(?:meaning|guide|article|difference|how|learn|what (?:is|are))\b|क्या है|कैसे/i;
const newsRequest = /^(?:(?:show|give|tell) (?:me )?(?:the )?)?(?:(?:today'?s?|latest|top|breaking|india)\s+)*(?:news|headlines)(?:\s+(?:today|aaj|dikhao|batao))*[?!.]*$|^(?:(?:आज की|ताज़ा|मुख्य)\s+)*(?:खबरें|समाचार)(?:\s+(?:दिखाओ|बताओ))?[?!.]*$/iu;
const explicitSearch = /^(?:latest|recent|today's|breaking)\s+(?:news|headlines|articles|guides)\b|\b(?:search|find|look up|show|read|dikh[a-z]*|dhund[a-z]*)\b.*\b(?:guides?|blogs?|articles?|news|jobs?|tools?|schemes?|movies?|reels?|players?|teams?|on contentverse)\b|\b(?:search contentverse|on contentverse|contentverse par)\b|(?:ब्लॉग|लेख|गाइड|योजना|नौकरी|खबर).*(?:खोज|दिखा|ढूँढ)/iu;
const topicQuestion = /^(?:what (?:is|are)|what's|tell me about|explain|how (?:do|can) i (?:use|apply for)|who (?:can|is eligible to) apply for|eligibility (?:for|of))\s+(.+?)\s*[?!.]*$/iu;
const schemeField = /\b(?:eligib\w*|apply|documents?|benefits?)\b|पात्रता|दस्तावेज|आवेदन|लाभ/iu;
const followUp = /^(?:(?:aur|and|what about|how about)\s+)?(?:sensex|nifty(?: 50)?|india|england|pakistan|australia|new zealand|south africa|sri lanka|bangladesh|afghanistan|west indies)(?:\s+(?:ka|ki|ke|wala|today|abhi))?[?!.]*$/i;
const publicText = (value: string, limit: number) => value
  .replace(/<[^>]*>/g, " ").replace(/https?:\/\/[^\s)]+/gi, "")
  .replace(/[\[\]_*~`]/g, "").replace(/\s+/g, " ").trim().slice(0, limit);

function addLocale(links: VersieLink[], locale: AppLocale) {
  return links.filter(({ href }) => isVersieLink(href)).map((link) => ({
    ...link, href: /^\/(?:hi)(?:\/|$)/.test(link.href) ? link.href : withLocalePrefix(link.href, locale),
  }));
}

function budget<T>(load: Promise<T>, signal: AbortSignal, ms = 4_500): Promise<T | null> {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(ms)]);
  if (deadline.aborted) return Promise.resolve(null);
  return new Promise((resolve) => {
    const abort = () => resolve(null);
    deadline.addEventListener("abort", abort, { once: true });
    load.then(resolve, () => resolve(null)).finally(() => deadline.removeEventListener("abort", abort));
  });
}

function queryFromMessage(message: string) {
  return message
    .replace(/\b(?:search|find|show|give|look up|read|me|please|latest|recent|breaking|about|on contentverse|search contentverse|contentverse par|articles?|blogs?|guides?|headlines?|news|dikh[a-z]*|dhund[a-z]*)\b/giu, " ")
    .replace(/(?:के बारे में|के लिए|दिखाओ|दिखाएं|खोजो|खोजें|ढूँढो|बताओ)/gu, " ")
    .replace(/\s+/g, " ").trim().slice(0, MAX_SITE_QUERY_LENGTH);
}

async function latestBriefings() {
  if (!isDatabaseConfigured()) return [];
  return safeDbQuery([], () => prisma.blog.findMany({
    where: {
      status: "PUBLISHED", isPremium: false, isPaid: false, author: { banned: false },
      publishedAt: { gte: new Date(Date.now() - 3 * 86_400_000), lte: new Date() },
      metaKeywords: { contains: "toi-rewrite" },
    },
    select: { title: true, slug: true, publishedAt: true },
    orderBy: { publishedAt: "desc" }, take: 4,
  }), "versie-public-news");
}

export async function getVersieSiteAnswer(message: string, history: VersieMessage[], locale: AppLocale, signal: AbortSignal, pagePath?: string): Promise<Answer | null> {
  const hi = locale === "hi";
  const makeAnswer = (reply: string, links: VersieLink[]) => ({ reply, links: addLocale(links, locale) });
  const previous = history.filter((turn) => turn.role === "user").at(-1)?.content ?? "";
  const isFollowUp = followUp.test(message);
  const question = isFollowUp && /sensex|nifty/i.test(message) && marketRequest.test(previous) ? `market snapshot ${message}`
    : isFollowUp && !/sensex|nifty/i.test(message) && scoreRequest.test(previous) ? `cricket score ${message}`
    : message;

  if (scoreRequest.test(question) && !/\b(?:how|guide|explain|meaning|football|tennis|basketball|ipl fantasy|credit|cibil|exam|test score|creditworthiness)\b|कैसे|क्या होता/i.test(question)) {
    const link = { label: hi ? "क्रिकेट स्कोर और शेड्यूल" : "Cricket scores and schedule", href: "/sports/schedule" };
    const snapshot = await budget(getLiveScoreSnapshot(), signal);
    if (!snapshot) return makeAnswer(hi ? "अभी क्रिकेट स्कोर फ़ीड उपलब्ध नहीं है।" : "The cricket score feed is temporarily unavailable.", [link]);
    const upcoming = /\b(?:next|upcoming|fixtures?|schedule)\b|अगला|शेड्यूल/i.test(question);
    const recent = /\b(?:result|results|won|winner|yesterday|kya hua)\b|जीता|नतीजा/i.test(question);
    const snapshotFresh = Date.now() - snapshot.updatedAt <= LIVE_SCORE_MAX_AGE_MS;
    const matches = upcoming ? snapshot.lists.upcoming.filter(({ startDate }) => Date.parse(startDate) >= Date.now())
      : recent ? snapshot.lists.recent : snapshotFresh ? snapshot.lists.live : [];
    const candidates = [...snapshot.lists.live, ...snapshot.lists.upcoming, ...snapshot.lists.recent];
    const names = [...new Set(candidates.flatMap(({ team1, team2 }) => [team1, team2].flatMap(({ name, shortName }) => [name, shortName])))];
    const normalized = ` ${publicText(question, 300).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
    const requestedTeams = names.filter((name) => normalized.includes(` ${name.toLowerCase()} `));
    const results = matches.filter(({ team1, team2 }) => !requestedTeams.length ||
      requestedTeams.every((name) => [team1.name, team2.name, team1.shortName, team2.shortName].includes(name))).slice(0, 3);
    if (!results.length) {
      return makeAnswer(hi ? "इस सवाल से मेल खाता ताज़ा मैच अपडेट नहीं मिला।" : "I couldn't verify a current match update for that request.", [link]);
    }
    return makeAnswer(results.map((match) => {
      const { team1, team2 } = getMatchScoreSummary(match);
      const matchup = `**${match.team1.shortName} vs ${match.team2.shortName}**`;
      if (upcoming) return `${matchup} · ${clock.format(new Date(match.startDate))} IST`;
      return `${matchup} · ${team1} — ${team2}${match.status ? ` · ${publicText(match.status, 110)}` : ""}`;
    }).join("\n") + (!upcoming && !recent ? `\n${hi ? "स्कोर सिंक" : "Score synced"} ${clock.format(snapshot.updatedAt)} IST` : ""), [
      ...results.map((match) => ({ label: `${match.team1.shortName} vs ${match.team2.shortName}`, href: cricketMatchHref(match) })), link,
    ]);
  }

  if (marketRequest.test(question) && !marketExplanation.test(question) && !/\b(?:alert|watchlist)\b/i.test(question)) {
    const link = { label: hi ? "फ़ाइनेंस हब" : "Finance Hub", href: "/finance" };
    const market = await budget(getFinanceHubData(), signal);
    if (!market) return makeAnswer(hi ? "अभी नवीनतम भाव नहीं मिल पाए।" : "Market quotes are temporarily unavailable.", [link]);
    const onlyNifty = /\bnifty\b|निफ्टी/i.test(question) && !/\bsensex\b|सेंसेक्स/i.test(question);
    const onlySensex = /\bsensex\b|सेंसेक्स/i.test(question) && !/\bnifty\b|निफ्टी/i.test(question);
    const movers = /\b(?:movers|gainers|losers)\b/i.test(question);
    const indexes = onlyNifty ? [market.nifty] : onlySensex ? [market.sensex] : [market.nifty, market.sensex];
    const lines = movers
      ? (/losers/i.test(question) ? market.topLosers : market.topGainers).slice(0, 4)
        .map((stock) => `**${stock.symbol.replace(/\.NS$/, "")}** ₹${number.format(stock.price)} (${stock.changePercent.toFixed(2)}%)`)
      : indexes.map((index) => `**${index.name}** ${number.format(index.price)} (${index.changePercent > 0 ? "+" : ""}${index.changePercent.toFixed(2)}%)`);
    if (!lines.length) lines.push(hi ? "इस सूची में कोई शेयर नहीं है।" : "No stocks match that movers list.");
    const quoteTime = movers ? market.quoteTime : indexes.map(({ quotedAt }) => quotedAt ?? "").sort().at(-1);
    if (quoteTime) lines.push(`${hi ? "भाव का समय" : "Quote time"} ${clock.format(new Date(quoteTime))} IST`);
    lines.push(market.stale ? (hi ? "आखिरी उपलब्ध भाव।" : "Showing the last available quotes.")
      : market.marketState === "closed" ? (hi ? "बाज़ार बंद है।" : "Market closed.")
      : (hi ? "भाव में देरी हो सकती है।" : "Quotes may be delayed."));
    return makeAnswer(lines.join("\n"), [link]);
  }

  const stock = /^(?:what(?:'s| is) (?:the )?)?(?:stock price (?:of|for) )?([a-z0-9][a-z0-9.&-]{1,23})(?:\s+(?:stock|share))?\s+(?:price|bhav|भाव)(?:\s+(?:today|now|aaj))?[?!.]*$|^stock price (?:of|for) ([a-z0-9][a-z0-9.&-]{1,23})[?!.]*$/iu.exec(question);
  const symbol = stock && resolveFinanceSymbol(stock[1] ?? stock[2]);
  if (symbol && isKnownFinanceSymbol(symbol)) {
    const [quote] = await budget(fetchQuotesCached([symbol]), signal) ?? [];
    const ticker = displaySymbol(symbol);
    const link = { label: `${ticker} ${hi ? "के भाव और चार्ट" : "price and chart"}`, href: `/finance/stock/${encodeURIComponent(ticker)}` };
    if (!quote) return makeAnswer(hi ? "अभी भाव उपलब्ध नहीं है।" : "The latest quote is temporarily unavailable.", [link]);
    return makeAnswer(`**${ticker}** ₹${number.format(quote.price)} (${quote.changePercent > 0 ? "+" : ""}${quote.changePercent.toFixed(2)}%)` +
      (quote.quotedAt ? `
${hi ? "भाव का समय" : "Quote time"} ${clock.format(new Date(quote.quotedAt))} IST` : "") +
      `
${hi ? "भाव में देरी हो सकती है।" : "Quotes may be delayed."}`, [link]);
  }

  const article = stripLocalePrefix(pagePath ?? "").match(/^\/blog\/([a-z0-9-]{1,180})\/?$/i);
  const summaryRequest = /\b(?:summari[sz]e|summary|main points|what is this article about)\b|सारांश|मुख्य बातें/i.test(message);
  if (summaryRequest && article) {
    const row = isDatabaseConfigured() ? await budget(safeDbQuery(null, () => prisma.blog.findFirst({
      where: { slug: article[1], status: "PUBLISHED", isPaid: false, isPremium: false, publishedAt: { lte: new Date() }, author: { banned: false } },
      select: {
        title: true, excerpt: true, metaDescription: true,
        translations: { where: { locale: "hi", status: "PUBLISHED" }, select: { title: true, excerpt: true, metaDescription: true }, take: 1 },
      },
    }), "versie-public-article"), signal, 2200) : null;
    const details = hi ? row?.translations[0] ?? row : row;
    const excerpt = details && publicText(details.excerpt || details.metaDescription || "", 320);
    if (details && excerpt) return makeAnswer(`**${publicText(details.title, 165)}**
${excerpt}`, [
      { label: hi ? "पूरा लेख पढ़ें" : "Read the full article", href: `/blog/${article[1]}` },
    ]);
    return makeAnswer(hi ? "इस लेख का सार्वजनिक सार अभी उपलब्ध नहीं है।" : "A public summary for this article is unavailable.", []);
  }

  if (pagePath && (summaryRequest || /\b(?:what (?:is|does) this (?:page|tool)|what can i do (?:here|on this page)|how (?:do i|to) use this (?:page|tool))\b|इस (?:पेज|टूल) का उपयोग/iu.test(message))) {
    const path = stripLocalePrefix(pagePath).replace(/\/$/, "") || "/";
    const tool = currentVersieTool(path);
    if (tool) {
      const reference = toolReference(tool);
      const intro = publicText(reference.guide || reference.description, 500);
      const steps = (reference.steps ?? []).map(({ heading, guidance }, index) =>
        `${index + 1}. ${publicText(heading, 90)}${guidance ? ` — ${publicText(guidance, 190)}` : ""}`,
      );
      return makeAnswer([`**${publicText(tool.name, 140)}**\n${intro}`, ...steps].join("\n"), [{ label: tool.name, href: tool.path }]);
    }
    const guidePath = /^\/guides\/([^/]+)\/([^/]+)$/.exec(path);
    const guide = guidePath ? getGuideArticle(guidePath[1], guidePath[2]) : undefined;
    const page = guide ?? getSiteSearchIndex().find(({ href }) => href === path);
    if (page?.description) {
      const title = publicText(page.title, 140);
      return makeAnswer(`**${title}**\n${publicText(page.description, 320)}`, [{ label: title, href: path }]);
    }
  }

  if (newsRequest.test(question)) {
    const news = await budget(latestBriefings(), signal, 2_000);
    const all = { label: hi ? "आज की खबरें" : "Today’s news", href: "/today" };
    if (!news?.length) {
      const feed = await budget(getLiveNewsForHome(8), signal, 3_500);
      const headlines = (feed ?? []).filter(({ publishedAt }) => {
        const timestamp = Date.parse(publishedAt);
        return timestamp >= Date.now() - 3 * 86_400_000 && timestamp <= Date.now();
      }).slice(0, 4);
      if (headlines.length) return makeAnswer(headlines.map(({ title, categoryLabel, publishedAt }, index) =>
        `${index + 1}. ${publicText(title, 150)} · ${publicText(categoryLabel, 35)} · ${clock.format(new Date(publishedAt))} IST`,
      ).join("\n"), [all]);
      return makeAnswer(hi ? "अभी नई सत्यापित खबरें नहीं मिलीं।" : "I couldn't verify recent published briefings right now.", [all]);
    }
    return makeAnswer(news.map(({ title, publishedAt }, index) => `${index + 1}. ${publicText(title, 150)}${publishedAt ? ` · ${clock.format(publishedAt)} IST` : ""}`).join("\n"), [
        ...news.map(({ title, slug }) => ({ label: publicText(title, 150), href: `/blog/${encodeURIComponent(slug)}` })), all,
      ]);
  }

  return getVersiePublicSearch(question, history, locale, signal, true);
}

function requestedSearchTypes(question: string): SiteSearchHit["type"][] {
  if (/\b(?:news|headlines)\b|खबर/i.test(question)) return ["blog", "sport"];
  if (/\b(?:articles?|blogs?)\b|लेख|ब्लॉग/i.test(question)) return ["blog", "guide"];
  if (/\bguides?\b|गाइड/i.test(question)) return ["guide", "blog"];
  if (/\bjobs?\b|नौकरी/i.test(question)) return ["job", "hub"];
  if (/\bschemes?\b|योजना/i.test(question)) return ["scheme", "guide"];
  if (/\bmovies?\b/i.test(question)) return ["movie"];
  if (/\breels?\b/i.test(question)) return ["reel"];
  if (/\b(?:players?|teams?)\b/i.test(question)) return ["sport"];
  if (/\btools?\b/i.test(question)) return ["tool", "hub"];
  return [];
}

function publicAnswerDetail(match: SiteSearchHit, question: string, term: string, locale: AppLocale) {
  if (match.type === "scheme" && schemeField.test(question)) {
    const scheme = VERIFIED_SCHEMES.find(({ id }) => match.href === `/yojanaverse/${id}`);
    if (scheme) {
      const field = /\bdocuments?\b|दस्तावेज/i.test(question) ? scheme.requiredDocuments.join("; ")
        : /\bapply\b|आवेदन/i.test(question) ? scheme.applicationSteps.slice(0, 3).join(" ")
        : /\bbenefits?\b|लाभ/i.test(question) ? scheme.benefits : scheme.eligibilityCriteria;
      const date = locale === "hi" ? "पेज पर सत्यापन की तारीख" : "Verification date listed on the page";
      return `${publicText(field, 620)}\n${date} ${scheme.verifiedOn}.`;
    }
  }
  if (match.type === "guide") {
    const [, section, slug] = /^\/guides\/([^/]+)\/([^/]+)$/.exec(match.href) ?? [];
    const guide = section && slug ? getGuideArticle(section, slug) : undefined;
    if (guide) {
      if (/^what(?:\s+(?:is|are)|'s)\s/iu.test(question)) {
        return publicText(guide.blocks[0]?.paragraphs[0] || guide.description, 550);
      }
      const faq = guide.faqs?.map((entry) => ({ entry, score: scoreSearchHaystack(entry.q, question) }))
        .sort((a, b) => b.score - a.score)[0];
      if (faq && faq.score >= 55) return publicText(faq.entry.a, 550);
      const block = guide.blocks.find(({ heading }) => scoreSearchHaystack(heading, term) >= 55);
      return publicText(block?.paragraphs[0] || guide.description, 550);
    }
  }
  return publicText(match.description, 240);
}

export async function getVersiePublicSearch(
  message: string, history: VersieMessage[], locale: AppLocale, signal: AbortSignal, explicitOnly = false,
): Promise<Answer | null> {
  const hi = locale === "hi";
  const more = /^(?:show (?:me )?more|more (?:results|articles|guides)|aur dikhao|और दिखाओ)[?!.]*$/iu.test(message);
  const previousSearch = more ? history.findLast(({ role, content }) => role === "user" && explicitSearch.test(content))?.content : undefined;
  const question = previousSearch ?? message;
  const explicit = explicitSearch.test(question);
  const topic = topicQuestion.exec(question)?.[1]
    ?? /^(?:about\s+)?([\p{L}\p{N} .-]{2,60}?)\s+(?:eligibility|documents?|benefits?|ke baare mein|kya hai)[?!.]*$/iu.exec(question)?.[1];
  if (!explicit && (explicitOnly || !topic)) return null;
  const types = explicit ? requestedSearchTypes(question) : [];
  const categoryTerm = /\b(?:jobs?|schemes?|movies?|reels?|players?|teams?|tools?)\b/giu;
  const rawTerm = explicit ? queryFromMessage(question) : queryFromMessage(topic ?? "");
  const narrowed = explicit && types.length ? rawTerm.replace(categoryTerm, " ").replace(/\s+/g, " ").trim() : rawTerm;
  const term = narrowed.length >= 2 ? narrowed : rawTerm || question.match(/\b(?:guides?|articles?|blogs?|news|tools?)\b/i)?.[0] || "";
  if (term.length < 2) return null;
  if (!explicit) {
    const exactPage = getSiteSearchIndex().find(({ type, title }) => (type === "hub" || type === "page") &&
      normalizeSearchText(title) === normalizeSearchText(term));
    if (exactPage) {
      return {
        reply: `**${publicText(exactPage.title, 140)}**\n${publicText(exactPage.description, 240)}`,
        links: addLocale([{ label: exactPage.title, href: exactPage.href }], locale),
      };
    }
  }
  const result = await budget(searchSite(term, { locale, assistant: true, types }), signal, 4000);
  const candidates = (result?.ranked ?? []).filter(({ type, href }) => isVersieLink(href) && (!types.length || types.includes(type)));
  const matches = candidates.slice(previousSearch ? 4 : 0, previousSearch ? 8 : 4);
  const search = { label: hi ? "पूरी साइट पर खोजें" : "See all search results", href: `/search?q=${encodeURIComponent(term)}` };
  const links = [
    ...matches.map(({ title, href, locale: hitLocale }) => ({ label: publicText(title, 140), href: withLocalePrefix(href, hitLocale ?? locale) })),
    ...addLocale([search], locale),
  ];
  if (!explicit) {
    const strong = candidates
      .map((match) => ({ match, score: scoreSearchHaystack(match.title, term) }))
      .filter(({ match, score }) => match.description && score >= 65)
      .map(({ match, score }) => ({
        match,
        score: score + (match.type === "guide" ? 15 : 0) + (match.type === "scheme" && schemeField.test(question) ? 25 : 0),
      }))
      .sort((a, b) => b.score - a.score)[0]?.match;
    if (!strong) return null;
    const detail = publicAnswerDetail(strong, question, term, locale);
    const source = { label: publicText(strong.title, 140), href: withLocalePrefix(strong.href, strong.locale ?? locale) };
    return { reply: `**${source.label}**\n${detail}`, links: [source] };
  }
  return { reply: matches.length
    ? matches.map(({ title, description }, index) => `${index + 1}. **${publicText(title, 140)}**${description ? ` — ${publicText(description, 165)}` : ""}`).join("\n")
    : !result
      ? (hi ? "खोज अभी उपलब्ध नहीं है।" : "Search is temporarily unavailable.")
      : (hi ? "इस खोज में कोई मेल नहीं मिला।" : "I couldn't find a matching result for that search."),
    links,
  };
}
