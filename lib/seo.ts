import type { Metadata } from "next";
import { getAppUrl } from "@/lib/app-url";
import { PRODUCTION_SITE_URL } from "@/lib/site-config";
import { DEFAULT_FAVICON_ICONS } from "@/lib/branding/favicon";
import { htmlLang, localeFromPathname, withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site-contact";
function siteUrl() {
  try {
    return getAppUrl();
  } catch {
    return PRODUCTION_SITE_URL;
  }
}

/** Square logo for Google Organization / Knowledge Graph (min ~112px). */
export const SITE_LOGO_URL = "/icon-192.png";

/**
 * Main hub modules — prioritized for sitelinks & internal linking.
 * Prefer indexable editorial hubs; do not promote noindex widgets (/sports live scores,
 * /trending, /results) as primary sitelinks — that wastes crawl equity.
 */
export const SITE_NAV_HUBS = [
  { name: "India Guides", path: "/guides", description: "Original explainers — schemes, money, jobs, cricket, AI tools, OTT" },
  { name: "Live News", path: "/news", description: "India desk news briefings updated through the day" },
  { name: "Blogs", path: "/blogs", description: "Long-form articles and stories from Indian writers" },
  { name: "India Tools", path: "/tools", description: "Free calculators and utility tools India" },
  {
    name: "DocumentVerse",
    path: "/documentverse",
    description: "Compress photo to 20KB, passport photo, Aadhaar mask, PDF tools India",
  },
  {
    name: "ExamVerse",
    path: "/examverse",
    description: "Negative marking, Hindi typing test, mock quizzes for SSC UPSC banking",
  },
  {
    name: "BusinessVerse",
    path: "/businessverse",
    description: "Seller payout reconciliation, profit calculators and invoice tools",
  },
  {
    name: "SalaryVerse",
    path: "/salaryverse",
    description: "CTC to in-hand salary, income tax new vs old regime India",
  },
  {
    name: "LanguageVerse",
    path: "/languageverse",
    description: "Hindi typing, Kruti Dev to Unicode, application letter maker",
  },
  { name: "Jobs", path: "/jobs", description: "Sarkari naukri, government jobs and private careers India" },
  { name: "YojanaVerse", path: "/yojanaverse", description: "Central government schemes eligibility finder India" },
  { name: "GoldVerse", path: "/goldverse", description: "Gold & silver rates and BIS hallmark tips" },
  { name: "MoneyVerse", path: "/moneyverse", description: "Expense tracker and budget planner India" },
  { name: "CineVerse", path: "/cineverse", description: "Movies — OTT release, cast, where to watch & watchlist India" },
  {
    name: "Salary Tax Calculator",
    path: "/tools/salary-tax-calculator",
    description: "Income tax and in-hand salary calculator India new vs old regime",
  },
  {
    name: "EMI Calculator",
    path: "/tools/emi-calculator",
    description: "Free home, car and personal loan EMI calculator India",
  },
] as const;

/** Main site sections — helps Google understand navigation (sitelinks). */
export const SITE_NAV_SECTIONS = [
  ...SITE_NAV_HUBS,
  { name: "Categories", path: "/categories", description: "Browse topics" },
  { name: "About", path: "/about", description: "About ContentVerse India" },
  { name: "Advertise", path: "/advertise", description: "Run ads on ContentVerse India" },
  { name: "Contact", path: "/contact", description: "Get in touch" },
  { name: "Creator Program", path: "/creator-program", description: "Monetize your writing" },
] as const;

export const SITE = {
  /** Short brand — used in page title suffixes (`· ContentVerse India`). */
  name: "ContentVerse India",
  legalName: "ContentVerse India",
  tagline: "Read. Create. Grow.",
  /**
   * Google site name (favicon line above the URL).
   * Keep short & unique — slogans here make Google fall back to the domain.
   */
  searchName: "ContentVerse India",
  /**
   * Homepage `<title>` / SERP purple link.
   * Brand + tagline for the clickable result title.
   */
  homeTitle: "ContentVerse India | Everyday Tools & Guides for India",
  description:
    "Use ContentVerse India to prepare PDFs and exam forms, check seller payouts, estimate take-home pay and compare jewellery quotes. Explore free tools and practical guides.",
  get url() {
    return siteUrl();
  },
  twitter: "@contentverse",
  /** Public social profiles for Organization sameAs (Knowledge Graph). */
  sameAs: [
    "https://twitter.com/contentverse",
    "https://www.instagram.com/contentverse_india",
    "https://www.youtube.com/@contentverse",
    "https://github.com/devDhananjay/ContentVersa",
    "https://t.me/+TPRn45-lJA44N2U1",
  ] as string[],
  /** Telegram tips channel (footer + JSON-LD). */
  telegram: "https://t.me/+TPRn45-lJA44N2U1",
  ogImage: "/og-default.jpg",
  logo: SITE_LOGO_URL,
  logoIcon: "/logo-mark.svg",
  icons: {
    icon: [
      { url: DEFAULT_FAVICON_ICONS.primary, sizes: "48x48", type: "image/png" },
      { url: DEFAULT_FAVICON_ICONS.large, sizes: "192x192", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: DEFAULT_FAVICON_ICONS.fallback, sizes: "48x48", type: "image/x-icon" },
    ],
    apple: [{ url: DEFAULT_FAVICON_ICONS.apple, sizes: "180x180", type: "image/png" }],
    shortcut: DEFAULT_FAVICON_ICONS.primary,
  },
};

/** Fallbacks if Google won't use SITE.searchName (ordered by preference). */
export function siteNameAlternates(): string[] {
  return [
    "ContentVerse",
    "contentverse.co.in",
  ];
}

/** Normalize same-site canonicals while preserving valid external overrides. */
export function canonicalPageUrl(path: string, override?: string | null): string {
  const base = new URL(SITE.url);
  const fallback = new URL(path, base);
  let url: URL;
  try {
    url = override?.trim() ? new URL(override.trim(), base) : fallback;
  } catch {
    return fallback.href;
  }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    return fallback.href;
  }
  url.hash = "";
  const localHosts = [base.hostname, "contentverse.co.in", "www.contentverse.co.in", "localhost", "127.0.0.1"];
  if (!localHosts.includes(url.hostname)) return url.href;

  const normalized = new URL(base);
  normalized.pathname = url.pathname.replace(/\/+$/, "") || "/";
  normalized.search = url.search;
  return normalized.href;
}

export function blogCanonicalUrl(slug: string, override?: string | null, locale: AppLocale = "en"): string {
  const path = `/blog/${slug}`;
  const english = new URL(canonicalPageUrl(path));
  const canonical = new URL(canonicalPageUrl(path, override));
  // Article content is independent of its query string.
  return canonical.origin === english.origin && canonical.pathname === english.pathname
    ? canonicalPageUrl(withLocalePrefix(path, locale))
    : canonical.href;
}

export function buildMetadata(input: {
  title?: string;
  description?: string;
  path?: string;
  /** Absolute URL override for canonical (external or preferred URL). */
  canonicalUrl?: string;
  image?: string;
  imageAlt?: string;
  locale?: AppLocale;
  noIndex?: boolean;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  /** hreflang map from buildHreflangAlternates() */
  alternates?: { languages?: Record<string, string> };
}): Metadata {
  const rawTitle = input.title?.trim().replace(/(?:\s*[·|–—-]\s*ContentVerse India){2,}$/i, ` · ${SITE.name}`);
  const title = rawTitle
    ? /\bContentVerse India\b/i.test(rawTitle) ? rawTitle : `${rawTitle} · ${SITE.name}`
    : SITE.homeTitle;
  const url = canonicalPageUrl(input.path || "/", input.canonicalUrl);
  const locale = input.locale ?? localeFromPathname(input.path || "/");
  const image = input.image || SITE.ogImage;
  const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(SITE.url),
    title,
    applicationName: SITE.searchName,
    description: input.description || SITE.description,
    keywords: input.keywords,
    authors: input.authors?.map((name) => ({ name })),
    alternates: {
      canonical: url,
      ...(!input.noIndex && input.alternates?.languages
        ? { languages: input.alternates.languages }
        : {}),
    },
    robots: input.noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large" },
    icons: SITE.icons,
    ...(verification ? { verification: { google: verification } } : {}),
    openGraph: {
      title,
      description: input.description || SITE.description,
      url,
      siteName: SITE.searchName,
      locale: htmlLang(locale).replace("-", "_"),
      type: input.type || "website",
      publishedTime: input.publishedTime,
      modifiedTime: input.modifiedTime,
      authors: input.authors,
      images: input.image && input.image !== SITE.ogImage
        ? [{ url: image, alt: input.imageAlt }]
        : [{ url: image, width: 1200, height: 630, alt: SITE.searchName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description || SITE.description,
      creator: SITE.twitter,
      images: [image],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.searchName,
    legalName: SITE.legalName,
    alternateName: siteNameAlternates(),
    slogan: SITE.tagline,
    url: SITE.url,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.url}${SITE_LOGO_URL}`,
      width: 192,
      height: 192,
    },
    image: `${SITE.url}${SITE.ogImage}`,
    description: SITE.description,
    email: CONTACT_EMAIL,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: CONTACT_EMAIL,
        telephone: CONTACT_PHONE,
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
    ],
    sameAs: [
      ...SITE.sameAs,
      ...(process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim()
        ? [process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL.trim()]
        : []),
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: SITE.searchName,
    alternateName: siteNameAlternates(),
    url: SITE.url,
    description: SITE.description,
    publisher: { "@id": `${SITE.url}/#organization` },
    inLanguage: ["en-IN", "hi-IN"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.url}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    hasPart: SITE_NAV_SECTIONS.map((section, index) => ({
      "@type": "WebPage",
      "@id": `${SITE.url}${section.path}`,
      name: section.name,
      description: section.description,
      url: `${SITE.url}${section.path}`,
      position: index + 1,
      isPartOf: { "@id": `${SITE.url}/#website` },
    })),
  };
}

/** SiteNavigationElement — signals primary modules for Google sitelinks. */
export function siteNavigationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": SITE_NAV_HUBS.map((hub, index) => ({
      "@type": "SiteNavigationElement",
      "@id": `${SITE.url}/#nav-${hub.path.slice(1)}`,
      name: hub.name,
      description: hub.description,
      url: `${SITE.url}${hub.path}`,
      position: index + 1,
    })),
  };
}

/** ItemList of hub pages for homepage discovery. */
export function platformModulesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ContentVerse India platform modules",
    itemListElement: SITE_NAV_HUBS.map((hub, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: hub.name,
      description: hub.description,
      url: `${SITE.url}${hub.path}`,
    })),
  };
}

function toSchemaDate(value: string | Date | undefined | null): string | undefined {
  if (!value) return undefined;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  // W3C Datetime with explicit offset (GSC / News prefer this over bare local).
  return d.toISOString().replace(/\.\d{3}Z$/, "+00:00");
}

export function articleJsonLd(args: {
  title: string;
  description: string;
  url: string;
  image?: string;
  datePublished: string | Date;
  dateModified?: string | Date;
  authorName: string;
  /** Profile or about URL — helps Google disambiguate the byline. */
  authorUrl?: string;
  /** Live News briefings use NewsArticle for richer SERP signals. */
  type?: "Article" | "BlogPosting" | "NewsArticle";
  locale?: AppLocale;
}) {
  const datePublished = toSchemaDate(args.datePublished);
  const dateModified = toSchemaDate(args.dateModified);
  const images = args.image
    ? [args.image.startsWith("http") ? args.image : `${SITE.url}${args.image}`]
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": args.type || "Article",
    headline: args.title,
    description: args.description,
    image: images,
    datePublished,
    dateModified,
    inLanguage: htmlLang(args.locale ?? "en"),
    author: {
      "@type": "Person",
      name: args.authorName,
      ...(args.authorUrl ? { url: args.authorUrl } : {}),
    },
    publisher: {
      "@id": `${SITE.url}/#organization`,
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `${SITE.url}${SITE_LOGO_URL}` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": args.url },
    ...(args.type === "NewsArticle"
      ? { isAccessibleForFree: true }
      : {}),
  };
}

/** WebApplication + BreadcrumbList JSON-LD for DocVerse / TextVerse tool pages. */
export function utilityToolJsonLd(args: {
  name: string;
  description: string;
  url: string;
  hubTitle: string;
  hubUrl: string;
  inLanguage?: string;
  faqs?: Array<{ q: string; a: string }>;
}) {
  const graph: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: args.name,
      description: args.description,
      url: args.url,
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      inLanguage: args.inLanguage ?? "en-IN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      provider: { "@id": `${SITE.url}/#organization`, "@type": "Organization", name: SITE.name, url: SITE.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
        { "@type": "ListItem", position: 3, name: args.hubTitle, item: args.hubUrl },
        { "@type": "ListItem", position: 4, name: args.name, item: args.url },
      ],
    },
  ];
  if (args.faqs?.length) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: args.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  return graph;
}

/** CollectionPage + BreadcrumbList JSON-LD for Verse tool directory hubs. */
export function toolHubCollectionJsonLd(args: {
  name: string;
  description: string;
  url: string;
  inLanguage?: string;
  items: Array<{ name: string; url: string }>;
}) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: args.name,
      description: args.description,
      url: args.url,
      inLanguage: args.inLanguage ?? "en-IN",
      isPartOf: { "@id": `${SITE.url}/#website` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: args.items.slice(0, 50).map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          url: item.url,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
        { "@type": "ListItem", position: 3, name: args.name, item: args.url },
      ],
    },
  ];
}
