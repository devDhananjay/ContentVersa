export type ContentRecommendation = {
  href: string;
  en: string;
  hi: string;
};

const links = {
  sports: { href: "/sports", en: "Live sports scores", hi: "लाइव खेल स्कोर" },
  cricket: { href: "/guides/cricket", en: "Cricket guides", hi: "क्रिकेट गाइड" },
  movies: { href: "/cineverse", en: "Explore movies and OTT on CineVerse", hi: "CineVerse पर फ़िल्में और OTT देखें" },
  streaming: { href: "/guides/movies/where-to-watch-ott-india", en: "Find where to watch in India", hi: "भारत में कहाँ देखें" },
  markets: { href: "/finance", en: "Indian markets and stocks", hi: "भारतीय शेयर बाज़ार" },
  money: { href: "/moneyverse", en: "MoneyVerse calculators", hi: "MoneyVerse कैलकुलेटर" },
  salary: { href: "/salaryverse", en: "Salary and take-home pay tools", hi: "सैलरी और इन-हैंड वेतन टूल" },
  tax: { href: "/tools/salary-tax-calculator", en: "Estimate salary income tax", hi: "सैलरी पर आयकर का अनुमान" },
  advanceTax: { href: "/tools/finance/advance-tax", en: "Calculate advance tax instalments", hi: "अग्रिम कर की किस्तें निकालें" },
  emi: { href: "/tools/emi-calculator", en: "Calculate loan EMI", hi: "लोन EMI निकालें" },
  sip: { href: "/tools/sip-calculator", en: "Estimate SIP growth", hi: "SIP वृद्धि का अनुमान" },
  business: { href: "/businessverse", en: "BusinessVerse for sellers and businesses", hi: "विक्रेताओं और कारोबार के लिए BusinessVerse" },
  gst: { href: "/tools/gst-calculator", en: "Calculate GST", hi: "GST निकालें" },
  jobs: { href: "/jobs", en: "Browse job openings", hi: "नौकरियाँ खोजें" },
  resume: { href: "/tools/resume-maker", en: "Build a résumé", hi: "रिज़्यूमे बनाएँ" },
  exams: { href: "/examverse", en: "ExamVerse preparation tools", hi: "ExamVerse की तैयारी के टूल" },
  examDocs: { href: "/tools/docverse/exam-documents", en: "Prepare exam photos and signatures", hi: "परीक्षा के लिए फ़ोटो और हस्ताक्षर तैयार करें" },
  schemes: { href: "/yojanaverse", en: "Find government schemes on YojanaVerse", hi: "YojanaVerse पर सरकारी योजनाएँ खोजें" },
  documents: { href: "/documentverse", en: "DocumentVerse photo and PDF tools", hi: "DocumentVerse के फ़ोटो और PDF टूल" },
  cyber: { href: "/cyberverse", en: "Online safety guides on CyberVerse", hi: "CyberVerse पर ऑनलाइन सुरक्षा गाइड" },
  ai: { href: "/ai", en: "Explore ContentVerse AI", hi: "ContentVerse AI देखें" },
  aiGuides: { href: "/guides/ai-tools", en: "Practical AI guides", hi: "AI इस्तेमाल करने की गाइड" },
  developers: { href: "/tools/developer", en: "Developer utilities", hi: "डेवलपर टूल" },
  travel: { href: "/travelverse", en: "TravelVerse trip tools", hi: "TravelVerse के यात्रा टूल" },
  trains: { href: "/tools/train-running-status", en: "Check live train status", hi: "ट्रेन का लाइव स्टेटस देखें" },
  pnr: { href: "/tools/pnr-status", en: "Check railway PNR status", hi: "रेलवे PNR स्टेटस देखें" },
  weather: { href: "/tools/weather", en: "Check the local forecast", hi: "स्थानीय मौसम का पूर्वानुमान देखें" },
  gold: { href: "/goldverse", en: "Gold and silver rates on GoldVerse", hi: "GoldVerse पर सोने और चाँदी के भाव" },
  huid: { href: "/huid-verification", en: "Check a gold hallmark HUID", hi: "सोने का हॉलमार्क HUID जाँचें" },
  language: { href: "/languageverse", en: "LanguageVerse typing and writing tools", hi: "LanguageVerse के टाइपिंग और लेखन टूल" },
  games: { href: "/gameverse", en: "Discover browser games on GameVerse", hi: "GameVerse पर ब्राउज़र गेम खोजें" },
} satisfies Record<string, ContentRecommendation>;

type LinkId = keyof typeof links;
type Topic = {
  terms: string[];
  categories?: string[];
  links: LinkId[];
  specific?: true;
};

// Put more specific topics first so headline matches beat broad category matches on ties.
const topics: Topic[] = [
  { terms: ["advance tax", "अग्रिम कर", "अग्रिम टैक्स"], links: ["advanceTax", "salary"], specific: true },
  { terms: ["gold rate", "gold price", "gold jewellery", "silver rate", "silver prices", "hallmark", "huid", "सोने का भाव", "सोने की कीमत", "चांदी का भाव", "चाँदी का भाव"], links: ["gold", "huid"], specific: true },
  { terms: ["income tax", "tax regime", "salary hike", "income tax return", "itr filing", "आयकर", "वेतन वृद्धि", "टैक्स रिटर्न"], links: ["tax", "salary"], specific: true },
  { terms: ["repo rate", "home loan", "personal loan", "loan emi", "रेपो रेट", "होम लोन"], links: ["emi", "money"], specific: true },
  { terms: ["mutual fund", "mutual funds", "systematic investment plan", "sip investment", "म्यूचुअल फंड"], links: ["sip", "money"], specific: true },
  { terms: ["gst", "goods and services tax", "gst council", "जीएसटी"], links: ["gst", "business"], specific: true },
  { terms: ["upi fraud", "online scam", "digital arrest", "cyber scam", "phishing", "otp fraud", "cyber fraud", "unauthorised bank transactions", "unauthorized bank transactions", "साइबर ठगी", "डिजिटल अरेस्ट", "ऑनलाइन धोखाधड़ी"], links: ["cyber"], specific: true },
  { terms: ["study abroad", "student visa", "optional practical training", "uscis"], links: ["documents", "resume"], specific: true },
  { terms: ["vande bharat", "वंदे भारत", "train running", "train cancelled", "train cancellation", "railway timetable", "pnr status", "irctc", "ट्रेन रद्द", "पीएनआर"], links: ["trains", "pnr", "travel"], specific: true },
  { terms: ["rain forecast", "monsoon", "heatwave", "weather alert", "weather forecast", "imd forecast", "मौसम", "मानसून", "बारिश का अलर्ट", "മഴ"], links: ["weather"], specific: true },
  { terms: ["ott release", "streaming on", "where to watch on ott", "ott premiere", "ओटीटी रिलीज"], links: ["movies", "streaming"], specific: true },
  { terms: ["exam date", "admit card", "answer key", "upsc", "ssc cgl", "jee main", "neet ug", "cbse", "board exam", "एडमिट कार्ड", "परीक्षा परिणाम", "परीक्षा तिथि"], categories: ["exams", "education"], links: ["exams", "examDocs"] },
  { terms: ["job opening", "job openings", "hiring", "recruitment", "vacancy", "vacancies", "placement drive", "sarkari naukri", "भर्ती", "सरकारी नौकरी", "रिक्ति"], categories: ["jobs", "career"], links: ["jobs", "resume"] },
  { terms: ["government scheme", "government welfare", "pm kisan", "ayushman bharat", "ration card", "सरकारी योजना", "पीएम किसान", "आयुष्मान भारत"], categories: ["schemes"], links: ["schemes"] },
  { terms: ["aadhaar update", "passport photo", "document verification", "pdf tools", "आधार अपडेट", "दस्तावेज सत्यापन"], categories: ["documents"], links: ["documents"] },
  { terms: ["sensex", "nifty", "stock market", "stock buyback", "share buyback", "crore buyback", "stock picks", "share price", "share prices", "sebi", "rbi policy", "सेंसेक्स", "निफ्टी", "शेयर बाजार", "शेयर बाज़ार", "રોકાણ"], categories: ["finance", "markets"], links: ["markets", "money"] },
  { terms: ["small business", "msme", "seller fees", "marketplace seller", "लघु उद्योग", "छोटे कारोबार"], categories: ["business"], links: ["business"] },
  { terms: ["cricket", "ipl", "t20", "test series", "ranji trophy", "क्रिकेट", "आईपीएल", "टी20"], categories: ["cricket"], links: ["sports", "cricket"] },
  { terms: ["premier league", "football", "champions league", "fifa", "everton", "esports tournament", "फुटबॉल", "ओलंपिक"], categories: ["sports"], links: ["sports"] },
  { terms: ["bollywood", "box office", "tollywood", "film release", "movie trailer", "movie review", "netflix", "बॉक्स ऑफिस", "बॉलीवुड", "फ़िल्म रिलीज"], categories: ["entertainment", "movies"], links: ["movies"] },
  { terms: ["artificial intelligence", "generative ai", "chatgpt", "gemini", "openai", "ai model", "एआई मॉडल", "कृत्रिम बुद्धिमत्ता"], categories: ["ai"], links: ["ai", "aiGuides"] },
  { terms: ["programming language", "software development", "developer tools", "javascript", "python release", "प्रोग्रामिंग"], categories: ["programming"], links: ["developers"] },
  { terms: ["airline travel", "flight cancellations", "train tickets", "apsrtc", "travel advisory", "हवाई यात्रा", "यात्रा सलाह"], categories: ["travel"], links: ["travel"] },
  { terms: ["hindi typing", "devanagari typing", "indian languages", "हिंदी टाइपिंग", "भारतीय भाषाएँ"], categories: ["language"], links: ["language"] },
  { terms: ["browser games", "gaming industry", "video game release", "वीडियो गेम"], categories: ["gaming"], links: ["games"] },
];

export const CONTENT_RECOMMENDATION_TARGETS = Object.values(links);

const normalize = (text: string) => ` ${text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim()} `;
const normalizedTopics = topics.map((topic) => ({ ...topic, terms: topic.terms.map(normalize) }));

export type RecommendationContext = {
  title?: string;
  summary?: string | null;
  categories?: readonly string[];
  relatedHeadlines?: readonly string[];
};

export function getContentRecommendations(
  context: RecommendationContext,
  disabledPaths: ReadonlySet<string> = new Set(),
  limit = 3,
): ContentRecommendation[] {
  const title = normalize(context.title ?? "");
  const summary = normalize((context.summary ?? "").slice(0, 480));
  const categories = new Set(context.categories);
  const headlines = [...new Set(context.relatedHeadlines?.slice(0, 5).map(normalize))].filter((headline) => headline !== title);
  const ranked = normalizedTopics.map((topic) => {
    const inTitle = topic.terms.filter((term) => title.includes(term)).length;
    const inSummary = topic.terms.some((term) => summary.includes(term));
    const category = topic.categories?.some((id) => categories.has(id));
    const corroboration = headlines.filter((headline) => topic.terms.some((term) => headline.includes(term))).length;

    if (!inTitle && !inSummary && !category && (topic.specific || corroboration < 2)) {
      return { topic, score: 0 };
    }

    return {
      topic,
      score: (inTitle ? 10 + Math.min(inTitle, 3) : 0) + (inSummary ? 5 : 0) +
        (category ? 3 : 0) + 2 * Math.min(corroboration, 3),
    };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);

  const primary = ranked[0];
  if (!primary) return [];
  const eligible = ranked.filter(({ score }) => score >= Math.max(3, primary.score - 4));
  const rankedLinks = eligible.flatMap(({ topic }) => topic.links.map((id) => links[id]));
  return [...new Map(rankedLinks.map((link) => [link.href, link])).values()]
    .filter((link) => !disabledPaths.has(link.href))
    .slice(0, limit);
}

const newsCategories = {
  business: new Set<ContentRecommendation>([links.markets, links.money, links.salary, links.tax, links.advanceTax, links.emi, links.sip, links.business, links.gst, links.gold]),
  sports: new Set<ContentRecommendation>([links.sports, links.cricket]),
  entertainment: new Set<ContentRecommendation>([links.movies, links.streaming]),
};

export function getNewsRecommendationCategory(title: string, summary?: string | null) {
  const [primary] = getContentRecommendations({ title, summary }, undefined, 1);
  return primary && Object.entries(newsCategories).find(([, matches]) => matches.has(primary))?.[0];
}
