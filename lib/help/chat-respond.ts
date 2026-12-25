import { callGeminiText, isGeminiConfigured } from "@/lib/ai/gemini";
import { searchBlogs } from "@/lib/data/blogs";
import { CATEGORIES } from "@/lib/data/categories";
import {
  defaultFallback,
  detectLocale,
  faqAnswer,
  looksLikeContentSearch,
  matchFaq,
  pickLocale,
  staticWelcome,
  type HelpLink,
} from "@/lib/help/chat-knowledge";
import { SITE_MAP_NAV } from "@/lib/data/site-map-tree";
import { recommendToolsForTask, stripTaskFillers } from "@/lib/tools/task-intent";
import { searchToolCatalog } from "@/lib/tools/catalog";
import { getFinanceTickerData } from "@/lib/finance/yahoo";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { fetchIndiaTrends } from "@/lib/trending/google-trends";
import { localeFromPathname, withLocalePrefix } from "@/lib/i18n/config";

export type HelpChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type HelpChatResult = {
  reply: string;
  source: "faq" | "search" | "gemini" | "local";
  links?: HelpLink[];
};

function extractSearchTerm(query: string): string {
  const stripped = stripTaskFillers(query)
    .replace(
      /^(show|find|search|latest|trending|articles?|blogs?|news|about|on|read|me|kuch|koi|dikhao|batao|par|ke bare)\s+/gi,
      ""
    )
    .replace(/\s+(articles?|blogs?|news|par|ke bare|mein|me)$/gi, "")
    .trim();
  return stripped || query.trim();
}

function buildSearchReply(
  query: string,
  locale: "en" | "hi"
): HelpChatResult | null {
  if (/^(latest|today'?s?|top|breaking|show|find)?\s*(india\s*)?(news|headlines|खबर|खबरें|समाचार)\s*$/i.test(query.trim())) {
    return {
      reply:
        locale === "hi"
          ? "ताज़ा खबरें और ट्रेंडिंग स्टोरीज यहाँ देखें:"
          : "Check today's top headlines & trending stories:",
      source: "search",
      links: [
        { label: locale === "hi" ? "आज की खबरें" : "Today's News", href: "/today" },
        { label: locale === "hi" ? "ट्रेंडिंग" : "Trending", href: "/trending" },
        { label: locale === "hi" ? "ब्लॉग्स" : "Explore Blogs", href: "/blogs" },
      ],
    };
  }

  const term = extractSearchTerm(query);
  if (!term || term.length < 2) return null;

  const wantsNews = /\b(news|article|articles|blog|blogs|headline)\b|खबर|लेख|ब्लॉग/i.test(query);
  const tools = wantsNews
    ? []
    : searchToolCatalog(term, 3)
        .filter((t) => t.status === "active")
        .slice(0, 2);
  const blogs = searchBlogs(term).slice(0, 3);
  const categories = CATEGORIES.filter(
    (c) =>
      c.name.toLowerCase().includes(term.toLowerCase()) ||
      c.slug.toLowerCase().includes(term.toLowerCase())
  ).slice(0, 2);

  if (tools.length === 0 && blogs.length === 0 && categories.length === 0) {
    if (wantsNews) {
      return {
        reply:
          locale === "hi"
            ? `"${term}" की ताज़ा खबरें यहाँ देखें:`
            : `Browse latest news & stories for "${term}":`,
        source: "search",
        links: [
          { label: locale === "hi" ? "आज की खबरें" : "Today's News", href: "/today" },
          { label: locale === "hi" ? "ट्रेंडिंग" : "Trending", href: "/trending" },
          { label: locale === "hi" ? "ब्लॉग्स" : "Explore Blogs", href: "/blogs" },
        ],
      };
    }
    if (/trending|latest|popular|ट्रेंडिंग|ब्लॉग|लेख|ताज़ा/.test(term.toLowerCase())) {
      return {
        reply:
          locale === "hi"
            ? "ट्रेंडिंग और latest blogs यहाँ browse करें:"
            : "Browse trending and latest blogs here:",
        source: "search",
        links: [{ label: "Explore blogs", href: "/blogs" }],
      };
    }
    return null;
  }

  const links: HelpLink[] = [
    ...tools.map((t) => ({
      label: `Tool: ${t.shortName || t.name}`,
      href: withLocalePrefix(t.path, locale),
    })),
    ...blogs.map((b) => ({
      label: b.title.length > 48 ? `${b.title.slice(0, 45)}…` : b.title,
      href: `/blogs/${b.slug}`,
    })),
    ...categories.map((c) => ({ label: c.name, href: `/categories/${c.slug}` })),
  ].slice(0, 4);

  return {
    reply:
      locale === "hi"
        ? `"${term}" के लिए सबसे अच्छे रिजल्ट — खोलने के लिए tap करें:`
        : `Top matches for "${term}" — tap to open:`,
    source: "search",
    links,
  };
}

function helpSystemPrompt(pagePath: string | undefined, locale: "en" | "hi") {
  const nav = SITE_MAP_NAV.links.map((l) => `${l.label}: ${l.href}`).join(", ");
  const langRule =
    locale === "hi"
      ? "CRITICAL: Reply ONLY in Hindi (Devanagari script). Do not write English sentences — proper nouns like ContentVerse India are fine."
      : "CRITICAL: Reply ONLY in English. Do not use Hindi or Devanagari script.";

  const onTrending = Boolean(pagePath?.startsWith("/trending"));
  const scope = onTrending
    ? `The user is on a Google Trends India topic page (${pagePath}).
You MAY explain that trending topic in plain language, answer follow-up doubts, and summarize public news context.
Also help with ContentVerse India navigation when asked.
Keep replies under 160 words. Do not invent breaking news facts — if unsure, say coverage is developing.`
    : `Answer ONLY about ContentVerse India: blogs, reels, sports, finance, jobs, creator dashboard, premium (₹199/mo), newsletter (opt-in only), contact.
Keep replies under 120 words. Use bullet points when listing steps.
Never invent features. If unsure, suggest /contact or /site-map.`;

  return `You are ContentVerse India Help — a short, friendly site assistant (NOT a generic chatbot).
${scope}
${langRule}
Current page path: ${pagePath || "/"}
Key links: ${nav}, /trending, /dashboard/create, /premium, /leaderboard, /site-map, /contact`;
}

async function askGemini(
  message: string,
  history: HelpChatMessage[],
  pagePath: string | undefined,
  locale: "en" | "hi"
): Promise<string | null> {
  if (!isGeminiConfigured()) return null;

  const recent = history.slice(-4);
  const transcript = recent
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  const user = transcript
    ? `${transcript}\nUser: ${message}`
    : message;

  try {
    return await Promise.race([
      callGeminiText(helpSystemPrompt(pagePath, locale), user, 320),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 6000)),
    ]);
  } catch {
    return null;
  }
}

const WELCOME_GEMINI_SYSTEM = `You are ContentVerse India Help greeting a new website visitor.
Write a warm welcome in 2-3 short paragraphs (max 90 words total).
Briefly say you help with blogs, reels, finance, sports, jobs, and writing on ContentVerse India.
End by inviting them to subscribe to the free weekly newsletter (opt-in only, unsubscribe anytime).
No markdown headers. You may use **bold** sparingly. Do not invent features.`;

export async function generateWelcomeMessage(
  locale: "en" | "hi" = "en",
  _pagePath?: string
): Promise<HelpChatResult> {
  const fallback = staticWelcome(locale);
  return { reply: fallback.reply, source: "local", links: fallback.links };
}

export async function respondToHelpChat(opts: {
  message: string;
  history?: HelpChatMessage[];
  pagePath?: string;
  locale?: "en" | "hi";
  welcome?: boolean;
}): Promise<HelpChatResult> {
  if (opts.welcome) {
    const welcomeLocale = opts.locale ?? "en";
    return generateWelcomeMessage(welcomeLocale, opts.pagePath);
  }

  const message = opts.message.trim();
  if (!message) {
    const locale = pickLocale("", opts.locale);
    const fb = defaultFallback(locale);
    return { reply: fb.reply, source: "local", links: fb.links };
  }

  const locale = detectLocale(message);
  const linkLocale = opts.pagePath && localeFromPathname(opts.pagePath) === "hi" ? "hi" : locale;

  if (/summarize what i can do on this page|इस पेज .* संक्षिप्त सार/i.test(message)) {
    const p = opts.pagePath || "/";
    const isHi = locale === "hi";
    if (p.startsWith("/tools")) {
      return {
        reply: isHi
          ? "यहाँ **500+ फ्री ऑनलाइन टूल्स** हैं — PDF, Image, Finance (SIP/EMI/Tax), India Utilities और AI। ऊपर search करें या नीचे category खोलें।"
          : "You're in **Tools** — 500+ free browser-first utilities for PDF, Image, Finance (SIP/EMI/Tax), and India calculators.",
        source: "local",
        links: [
          { label: "All Tools", href: "/tools" },
          { label: "PDF Tools", href: "/tools/pdf" },
          { label: "Finance Calculators", href: "/tools/finance" },
        ],
      };
    }
    if (p.startsWith("/finance") || p.startsWith("/goldverse")) {
      return {
        reply: isHi
          ? "यहाँ **लाइव मार्केट, स्टॉक वॉचलिस्ट, और गोल्ड-सिल्वर रेट्स** देख सकते हैं, साथ ही EMI/SIP/Tax कैलकुलेटर भी उपयोग कर सकते हैं।"
          : "Track **live Nifty/Sensex, stock watchlists, and Gold/Silver rates** here, or jump straight to SIP, EMI, and Tax calculators.",
        source: "local",
        links: [
          { label: "Finance Hub", href: "/finance" },
          { label: "Gold & Silver", href: "/goldverse" },
          { label: "SIP Calculator", href: "/tools/finance/sip-calculator" },
        ],
      };
    }
    if (p.startsWith("/blogs") || p.startsWith("/today") || p.startsWith("/trending")) {
      return {
        reply: isHi
          ? "यहाँ **ताज़ा खबरें, ट्रेंडिंग स्टोरीज़ और क्रिएटर ब्लॉग्स** पढ़ सकते हैं — और अपना लेख भी पब्लिश कर सकते हैं।"
          : "Read **latest India headlines, trending stories, and creator blogs** here — or publish your own article in minutes.",
        source: "local",
        links: [
          { label: "Today's News", href: "/today" },
          { label: "Explore Blogs", href: "/blogs" },
          { label: "Write Article", href: "/dashboard/create" },
        ],
      };
    }
    return {
      reply: isHi
        ? "**ContentVerse India** पर आप ताज़ा खबरें पढ़ सकते हैं, 500+ फ्री टूल्स (PDF, Image, Finance) इस्तेमाल कर सकते हैं, Gold/Stock ट्रैक कर सकते हैं, और अपना ब्लॉग लिख सकते हैं।"
        : "On **ContentVerse India**, you can read live India news, use 500+ free tools (PDF, Image, Finance), track Gold & Stocks, and publish your own articles.",
      source: "local",
      links: [
        { label: "Today's News", href: "/today" },
        { label: "500+ Tools", href: "/tools" },
        { label: "Gold & Silver", href: "/goldverse" },
        { label: "Write Article", href: "/dashboard/create" },
      ],
    };
  }

  if (
    /(trending|viral|ट्रेंडिंग).*(keyword|keywords|topic|topics|india|today|now|आज|टॉप)|(top\s*\d*\s*trending|what'?s trending)/i.test(
      message
    ) &&
    !/\b(blog|blogs|article|articles)\b|ब्लॉग|लेख/i.test(message)
  ) {
    try {
      const trends = await Promise.race([
        fetchIndiaTrends(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (trends?.length) {
        const top5 = trends.slice(0, 5);
        const lines = top5
          .map((t, idx) => `${idx + 1}. **${t.title}**${t.traffic ? ` (${t.traffic})` : ""}`)
          .join("\n");
        return {
          reply:
            locale === "hi"
              ? `🔥 **आज के टॉप 5 ट्रेंडिंग कीवर्ड (India):**\n${lines}`
              : `🔥 **Top 5 Trending Keywords in India Today:**\n${lines}`,
          source: "local",
          links: [
            ...top5.slice(0, 3).map((t) => ({ label: t.title, href: t.href })),
            { label: locale === "hi" ? "सभी ट्रेंड्स देखें" : "All Trending Topics", href: "/trending" },
          ],
        };
      }
    } catch {
      // Fall through
    }
  }

  if (/nifty|sensex|निफ्टी|सेंसेक्स/i.test(message) && !/alert|watchlist|अलर्ट/i.test(message)) {
    try {
      const ticker = await Promise.race([
        getFinanceTickerData(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (ticker?.nifty && ticker?.sensex) {
        const fmt = (n: number) =>
          n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
        const pct = (p: number) => `${p >= 0 ? "+" : ""}${p.toFixed(2)}%`;
        const top = ticker.topGainers?.[0];
        const topLine = top
          ? `\n• **Top Gainer:** ${top.symbol.replace(".NS", "")} (₹${fmt(top.price)}, ${pct(top.changePercent)})`
          : "";
        return {
          reply:
            locale === "hi"
              ? `📊 **लाइव मार्केट अपडेट:**\n• **Nifty 50:** ${fmt(ticker.nifty.price)} (${pct(ticker.nifty.changePercent)})\n• **Sensex:** ${fmt(ticker.sensex.price)} (${pct(ticker.sensex.changePercent)})${topLine}`
              : `📊 **Live Market Snapshot:**\n• **Nifty 50:** ${fmt(ticker.nifty.price)} (${pct(ticker.nifty.changePercent)})\n• **Sensex:** ${fmt(ticker.sensex.price)} (${pct(ticker.sensex.changePercent)})${topLine}`,
          source: "local",
          links: [
            { label: locale === "hi" ? "Finance Hub खोलें" : "Open Finance Hub", href: "/finance" },
            { label: locale === "hi" ? "Stock Watchlist" : "Stock Watchlist", href: "/finance" },
          ],
        };
      }
    } catch {
      // Fall through to standard FAQ/search
    }
  }

  if (
    /(gold|sona|सोने|सोना).*(rate|price|today|bhav|भाव|कीमत)|(rate|price|bhav|भाव|कीमत).*(gold|sona|सोने|सोना)/i.test(
      message
    ) &&
    !/loan|making|wastage|emi|calculator|कैलकुलेटर/i.test(message)
  ) {
    try {
      const gold = await Promise.race([
        getGoldPriceSnapshot(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      const lead = gold?.rates?.[0];
      if (lead) {
        const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
        return {
          reply:
            locale === "hi"
              ? `🪙 **आज का गोल्ड रेट (${lead.city}, प्रति 10 ग्राम):**\n• **24K Gold:** ${fmt(lead.gold24k)}\n• **22K Gold:** ${fmt(lead.gold22k)}`
              : `🪙 **Today's Gold Rate (${lead.city}, per 10g):**\n• **24K Gold:** ${fmt(lead.gold24k)}\n• **22K Gold:** ${fmt(lead.gold22k)}`,
          source: "local",
          links: [
            { label: locale === "hi" ? "सभी शहरों के रेट" : "City-wise Gold Rates", href: "/goldverse" },
            { label: locale === "hi" ? "ज्वैलरी बिल कैलकुलेटर" : "Jewellery Bill Calculator", href: "/goldverse/calculators/compare-jeweller-quotes" },
          ],
        };
      }
    } catch {
      // Fall through
    }
  }

  const toolRecommendation = recommendToolsForTask(message, linkLocale);
  if (toolRecommendation) {
    return {
      reply: toolRecommendation.reply,
      source: "local",
      links: toolRecommendation.links,
    };
  }

  if (looksLikeContentSearch(message)) {
    const search = buildSearchReply(message, locale);
    if (search) return search;
  }

  const faq = matchFaq(message);
  if (faq) {
    return {
      reply: faqAnswer(faq.entry, locale),
      source: "faq",
      links: faq.entry.links,
    };
  }

  const ai = await askGemini(message, opts.history ?? [], opts.pagePath, locale);
  if (ai) {
    return { reply: ai, source: "gemini" };
  }

  const fb = defaultFallback(locale);
  return { reply: fb.reply, source: "local", links: fb.links };
}
