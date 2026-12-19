import { CATEGORIES, categoryPageHref } from "@/lib/data/categories";
import { MONEY_TOPICS, moneyTopicPath } from "@/lib/finance/money-topics";
import { PRIVATE_JOBS } from "@/lib/jobs/private-jobs";
import { RESULT_BOARDS } from "@/lib/results/boards";
import { VERSE_MODULES } from "@/lib/tools/catalog";
import { VERIFIED_SCHEMES } from "@/lib/yojanaverse/schemes";

export type IndexedHit = {
  type: "blog" | "guide" | "tool" | "hub" | "scheme" | "job" | "page";
  title: string;
  description: string;
  href: string;
  badge?: string;
  haystack: string;
};

function hit(
  type: IndexedHit["type"],
  title: string,
  description: string,
  href: string,
  badge: string,
  extra: string,
): IndexedHit {
  return {
    type,
    title,
    description: description.slice(0, 160),
    href,
    badge,
    haystack: `${title} ${description} ${extra}`,
  };
}

const HUBS: IndexedHit[] = [
  hit("hub", "HUID Verification", "Check the 6-character HUID on hallmarked gold jewellery.", "/huid-verification", "GoldVerse", "huid hallmark gold bis jewellery"),
  hit("hub", "GoldVerse", "City gold rates, hallmark tips, and jewellery calculators.", "/goldverse", "GoldVerse", "gold rate 22k 24k सोना"),
  hit("hub", "Gold calculators", "Jewellery bill, making charges, GST, and quote comparison.", "/goldverse/calculators", "GoldVerse", "jewellery bill making charges"),
  hit("hub", "MoneyVerse", "Salary, SIP, tax, and everyday money tools.", "/moneyverse", "MoneyVerse", "salary sip emi cibil tax"),
  hit("hub", "Finance", "Markets, money topics, and India finance explainers.", "/finance", "Finance", "nifty sensex stocks money"),
  hit("hub", "CineVerse", "Movies, OTT availability, and where to watch in India.", "/cineverse", "CineVerse", "movie ott bollywood trailer"),
  hit("hub", "Sports", "Live scores, teams, and cricket updates.", "/sports", "Sports", "cricket score ipl match"),
  hit("hub", "Live News", "India desk briefings updated through the day.", "/news", "News", "news headlines breaking खबर"),
  hit("hub", "India Tools", "Free calculators, PDF, photo, and India utilities.", "/tools", "Tools", "calculator ifsc weather tools"),
  hit("hub", "India Guides", "Original explainers on money, schemes, jobs, and cricket.", "/guides", "Guides", "guides schemes jobs"),
  hit("hub", "DocumentVerse", "Compress photos, passport size, Aadhaar mask, and PDF tools.", "/documentverse", "DocumentVerse", "compress 20kb passport pdf photo"),
  hit("hub", "ExamVerse", "Exam scores, typing practice, and mock tests.", "/examverse", "ExamVerse", "ssc upsc typing exam"),
  hit("hub", "SalaryVerse", "CTC to in-hand salary and tax regime comparison.", "/salaryverse", "SalaryVerse", "ctc salary tax in hand"),
  hit("hub", "BhashaVerse", "Hindi typing, Kruti Dev, and application letters.", "/bhashaverse", "BhashaVerse", "hindi typing kruti dev"),
  hit("hub", "DailyVerse", "Panchang, tithi, holidays, and daily India utilities.", "/dailyverse", "DailyVerse", "panchang tithi rahu kaal"),
  hit("hub", "BusinessVerse", "GST invoices, seller tools, and MSME utilities.", "/businessverse", "BusinessVerse", "gst invoice seller"),
  hit("hub", "TravelVerse", "PNR, trains, and public travel tools.", "/travelverse", "TravelVerse", "pnr train status"),
  hit("hub", "YojanaVerse", "Central and state government scheme finder.", "/yojanaverse", "YojanaVerse", "scheme yojana योजना pm kisan"),
  hit("hub", "CyberVerse", "Everyday cyber safety checks and explainers.", "/cyberverse", "CyberVerse", "cyber safety otp fraud"),
  hit("hub", "GameVerse", "Light games and practice play.", "/gameverse", "GameVerse", "games play"),
  hit("hub", "Jobs", "Sarkari notifications and private openings.", "/jobs", "Jobs", "naukri sarkari vacancy नौकरी"),
  hit("hub", "Government jobs", "Latest sarkari job notifications, admit cards, and results.", "/jobs/govt", "Jobs", "sarkari naukri admit card"),
  hit("hub", "Private jobs", "Company openings, internships, and remote roles.", "/jobs/private", "Jobs", "private job internship remote"),
  hit("hub", "Exam results", "Official result portals for boards and competitive exams.", "/results", "Results", "ssc result upsc board परिणाम"),
  hit("hub", "Trending", "What India is searching and reading now.", "/trending", "Trending", "trending topics"),
  hit("hub", "Categories", "Browse articles by topic.", "/categories", "Articles", "categories technology sports"),
  hit("hub", "Blogs", "Latest published articles and explainers.", "/blogs", "Articles", "blogs articles stories"),
  hit("hub", "All tools", "Browse every free ContentVerse tool.", "/tools/all", "Tools", "all tools directory"),
  hit("hub", "ContentVerse AI", "Ask, summarize, explain, and draft with India-first AI.", "/ai", "AI", "ai summarize resume explain"),
  hit("hub", "Sports teams", "International and domestic cricket squads.", "/sports/teams", "Sports", "cricket teams squad"),
  hit("hub", "Sports players", "Search cricket players and recent form.", "/sports/players", "Sports", "cricket players"),
  hit("hub", "UPI screenshot scan", "Turn a UPI payment screenshot into an expense entry.", "/moneyverse/screenshot-scan", "MoneyVerse", "upi ocr screenshot expense"),
  hit("hub", "Bank statement analyzer", "Read a statement PDF or image into transactions.", "/moneyverse/bank-statement-analyzer", "MoneyVerse", "bank statement csv expenses"),
  hit("hub", "Job tools", "Typing test, exam age, and job utilities.", "/jobs/tools", "Jobs", "typing test exam age"),
  hit("page", "About ContentVerse", "What ContentVerse India publishes and how it works.", "/about", "Page", "about company"),
  hit("page", "Contact", "Reach the ContentVerse India team.", "/contact", "Page", "contact support"),
  hit("page", "Careers", "Open roles at ContentVerse.", "/careers", "Page", "careers jobs hiring"),
  hit("page", "Advertise", "Partnership and advertising enquiries.", "/advertise", "Page", "advertise partnership"),
  hit("page", "Site map", "Browse the main ContentVerse sections.", "/site-map", "Page", "sitemap site map"),
  hit("page", "Creator program", "Write and publish on ContentVerse.", "/creator-program", "Page", "creator write publish"),
  hit("page", "Premium", "Reader and creator premium plans.", "/premium", "Page", "premium subscription"),
  hit("page", "Editorial standards", "How ContentVerse reviews and publishes.", "/editorial-standards", "Page", "editorial standards review"),
  hit("page", "Privacy", "How ContentVerse handles personal data.", "/privacy", "Page", "privacy policy data"),
  hit("page", "Terms", "Terms of use for ContentVerse.", "/terms", "Page", "terms conditions"),
  hit("page", "Press", "Press and media information.", "/press", "Page", "press media"),
];

let cached: IndexedHit[] | null = null;

export function getSiteSearchIndex(): IndexedHit[] {
  if (cached) return cached;

  const schemes = VERIFIED_SCHEMES.map((scheme) =>
    hit(
      "scheme",
      scheme.name,
      scheme.benefits,
      `/yojanaverse?scheme=${encodeURIComponent(scheme.id)}`,
      "Scheme",
      `${scheme.department} ${scheme.category} ${scheme.state} ${scheme.eligibilityCriteria} योजना`,
    ),
  );

  const results = RESULT_BOARDS.map((board) =>
    hit(
      "page",
      `${board.shortName} result`,
      board.description,
      `/results?q=${encodeURIComponent(board.shortName)}`,
      "Results",
      `${board.name} ${board.keywords.join(" ")} परिणाम`,
    ),
  );

  const topics = MONEY_TOPICS.map((topic) =>
    hit("guide", topic.title, topic.description, moneyTopicPath(topic.slug), "Money", topic.keywords.join(" ")),
  );

  const knownHrefs = new Set(HUBS.map((item) => item.href.split("?")[0]));
  const verseHubs = VERSE_MODULES.filter((verse) => !knownHrefs.has(verse.href)).map((verse) =>
    hit("hub", verse.name, verse.description, verse.href, verse.shortTag, `${verse.id} ${verse.shortTag}`),
  );

  const categories = CATEGORIES.filter((category) => !knownHrefs.has(categoryPageHref(category.slug))).map((category) =>
    hit(
      "page",
      category.name,
      category.description,
      categoryPageHref(category.slug),
      "Category",
      `${category.slug} ${category.subcategories.join(" ")}`,
    ),
  );

  const jobs = PRIVATE_JOBS.map((job) =>
    hit(
      "job",
      `${job.title} · ${job.company}`,
      `${job.location} · ${job.type} · ${job.salary}`,
      `/jobs/private?q=${encodeURIComponent(job.title)}`,
      "Job",
      `${job.company} ${job.location} ${job.skills.join(" ")} ${job.experience}`,
    ),
  );

  cached = [...HUBS, ...verseHubs, ...schemes, ...results, ...topics, ...categories, ...jobs];
  return cached;
}
