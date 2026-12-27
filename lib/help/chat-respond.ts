import { respondToCvAiChat } from "@/lib/ai/cv-ai-respond";
import { MAX_SITE_QUERY_LENGTH, searchSite } from "@/lib/search/site-search";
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
import { recommendToolsForTask, stripTaskFillers } from "@/lib/tools/task-intent";
import { getFinanceTickerData } from "@/lib/finance/yahoo";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { fetchIndiaTrends } from "@/lib/trending/google-trends";
import { localeFromPathname, stripLocalePrefix, withLocalePrefix } from "@/lib/i18n/config";

export type HelpChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type HelpChatResult = {
  reply: string;
  source: "faq" | "search" | "gemini" | "local";
  links?: HelpLink[];
};

function unavailableFeed(locale: "en" | "hi", link: HelpLink): HelpChatResult {
  return {
    reply: locale === "hi"
      ? "अभी ताज़ा डेटा की पुष्टि नहीं कर पाया। नवीनतम अपडेट के लिए यह पेज देखें।"
      : "I couldn't verify a fresh update right now. Check this page for the latest available data.",
    source: "local",
    links: [link],
  };
}

function extractSearchTerm(query: string): string {
  const stripped = stripTaskFillers(query)
    .replace(
      /^(?:(?:show|find|search|latest|trending|articles?|blogs?|news|headlines?|about|on|for|read|me|kuch|koi|dikhao|batao|par|ke bare)\s+)+/i,
      ""
    )
    .replace(/\s+(articles?|blogs?|news|par|ke bare|mein|me)$/gi, "")
    .trim();
  return stripped || query.trim();
}

async function buildSearchReply(
  query: string,
  locale: "en" | "hi"
): Promise<HelpChatResult | null> {
  if (/^(?:show me )?(?:trending|latest|popular) (?:blogs|articles)[?.!]?$/i.test(query) || /^(?:ट्रेंडिंग|ताज़ा) ब्लॉग(?: दिखाएं| दिखाओ)?$/.test(query)) {
    return {
      reply: locale === "hi" ? "ContentVerse के नए लेख और ट्रेंडिंग स्टोरीज़ देखें।" : "Explore the latest ContentVerse articles and trending stories.",
      source: "search",
      links: [
        { label: locale === "hi" ? "ब्लॉग देखें" : "Explore blogs", href: "/blogs" },
        { label: locale === "hi" ? "ट्रेंडिंग" : "Trending", href: "/trending" },
      ],
    };
  }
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

  const wantsNews = /\b(news|articles?|blogs?|headlines?)\b|खबर|लेख|ब्लॉग/i.test(query);
  const boundedTerm = term.slice(0, MAX_SITE_QUERY_LENGTH);
  const searchLink = {
    label: locale === "hi" ? "साइट पर खोजें" : "Search ContentVerse",
    href: `/search?q=${encodeURIComponent(boundedTerm)}`,
  };
  const result = await searchSite(boundedTerm, { locale }).catch(() => null);
  if (!result) {
    return {
      reply: locale === "hi" ? "अभी खोज पूरी नहीं हो पाई। साइट पर फिर खोजें।" : "Search is temporarily unavailable. Try again on the search page.",
      source: "local",
      links: [searchLink],
    };
  }
  const links = result.ranked
    .filter((hit) => !wantsNews || hit.type === "blog")
    .filter((hit) => /^\/(?![\/\\])/.test(hit.href))
    .slice(0, 4)
    .map((hit) => ({ label: hit.title, href: withLocalePrefix(hit.href, hit.locale ?? locale) }));

  if (!links.length && !wantsNews) return null;
  if (!links.length) {
    return {
      reply: locale === "hi"
        ? `मुझे “${boundedTerm}” पर कोई प्रकाशित लेख नहीं मिला। आप पूरी साइट पर खोज सकते हैं।`
        : `I couldn't find a published article for “${boundedTerm}”. Try searching the full site.`,
      source: "search",
      links: [searchLink],
    };
  }

  return {
    reply:
      locale === "hi"
        ? `“${boundedTerm}” के लिए ContentVerse पर ये नतीजे मिले।`
        : `Here are the ContentVerse matches for “${boundedTerm}”.`,
    source: "search",
    links,
  };
}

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
  replyLocale?: "en" | "hi";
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

  const locale = opts.replyLocale ?? detectLocale(message);
  const { getVersieSiteAnswer } = await import("@/lib/versie/site-answers");
  const grounded = await getVersieSiteAnswer(message, opts.history ?? [], locale, AbortSignal.timeout(5_000), opts.pagePath);
  if (grounded) return { ...grounded, source: "search" };
  const linkLocale = opts.replyLocale ?? (opts.pagePath && localeFromPathname(opts.pagePath) === "hi" ? "hi" : locale);

  if (/summarize what i can do on this page|इस पेज .* संक्षिप्त सार/i.test(message)) {
    const p = stripLocalePrefix(opts.pagePath || "/");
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
      // Keep the link available even when the feed is down.
    }
    return unavailableFeed(locale, { label: locale === "hi" ? "सभी ट्रेंड्स देखें" : "All Trending Topics", href: "/trending" });
  }

  if (/nifty|sensex|निफ्टी|सेंसेक्स/i.test(message) && /^(nifty(?: 50)?|sensex|निफ्टी|सेंसेक्स)[?.!]?\s*$|today|live|now|latest|current|आज|अभी|abhi|aaj/i.test(message) && !/alert|watchlist|अलर्ट/i.test(message)) {
    try {
      const ticker = await Promise.race([
        getFinanceTickerData(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (ticker && ticker.nifty.price > 0 && ticker.sensex.price > 0) {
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
              ? `📊 **नवीनतम उपलब्ध मार्केट डेटा:**\n• **Nifty 50:** ${fmt(ticker.nifty.price)} (${pct(ticker.nifty.changePercent)})\n• **Sensex:** ${fmt(ticker.sensex.price)} (${pct(ticker.sensex.changePercent)})${topLine}`
              : `📊 **Latest Available Market Snapshot:**\n• **Nifty 50:** ${fmt(ticker.nifty.price)} (${pct(ticker.nifty.changePercent)})\n• **Sensex:** ${fmt(ticker.sensex.price)} (${pct(ticker.sensex.changePercent)})${topLine}`,
          source: "local",
          links: [
            { label: locale === "hi" ? "Finance Hub खोलें" : "Open Finance Hub", href: "/finance" },
            { label: locale === "hi" ? "Stock Watchlist" : "Stock Watchlist", href: "/finance" },
          ],
        };
      }
    } catch {
      // Keep the link available even when the feed is down.
    }
    return unavailableFeed(locale, { label: "Finance Hub", href: "/finance" });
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
      const rates = gold && !gold.isIndicative ? gold.rates : [];
      const lead = rates.find((rate) => message.toLowerCase().includes(rate.city.toLowerCase())) ?? rates[0];
      if (lead) {
        const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
        return {
          reply:
            locale === "hi"
              ? `🪙 **नवीनतम उपलब्ध गोल्ड रेट (${lead.city}, प्रति 10 ग्राम):**\n• **24K Gold:** ${fmt(lead.gold24k)}\n• **22K Gold:** ${fmt(lead.gold22k)}`
              : `🪙 **Latest Available Gold Rate (${lead.city}, per 10g):**\n• **24K Gold:** ${fmt(lead.gold24k)}\n• **22K Gold:** ${fmt(lead.gold22k)}`,
          source: "local",
          links: [
            { label: locale === "hi" ? "सभी शहरों के रेट" : "City-wise Gold Rates", href: "/goldverse" },
            { label: locale === "hi" ? "ज्वैलरी बिल कैलकुलेटर" : "Jewellery Bill Calculator", href: "/goldverse/calculators/compare-jeweller-quotes" },
          ],
        };
      }
    } catch {
      // Keep the link available even when the feed is down.
    }
    return unavailableFeed(locale, { label: locale === "hi" ? "शहर के गोल्ड रेट" : "City-wise Gold Rates", href: "/goldverse" });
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
    const search = await buildSearchReply(message, locale);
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

  const ai = await respondToCvAiChat({
    message,
    history: opts.history,
    replyLocale: opts.replyLocale,
    signal: AbortSignal.timeout(12_000),
  }).catch(() => null);
  if (ai?.source === "gemini" || ai?.links?.length) return ai;


  const fb = defaultFallback(locale);
  return { reply: fb.reply, source: "local", links: fb.links };
}
