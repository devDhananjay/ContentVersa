import { SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { BandAd } from "@/components/ads/band-ad";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { Fragment } from "react";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import type { Metadata } from "next";
import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import { AllToolsSearch } from "@/components/tools/all-tools-search";
import { toolDirectoryHref } from "@/lib/data/sitemap-urls";
import { withLocalePrefix } from "@/lib/i18n/config";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getUnifiedToolCatalog, VERSE_MODULES } from "@/lib/tools/catalog";
import { DIRECTORY_CATEGORIES, type DirectoryCategory } from "@/lib/tools/directory";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";
import { BIODATA_PATH, RESUME_MAKER_PATH } from "@/lib/tools/document-builders";

const categoryHindi: Record<DirectoryCategory, string> = {
  Documents: "दस्तावेज़",
  Images: "फ़ोटो और इमेज",
  Writing: "लेखन और भाषा",
  Finance: "पैसे और वित्त",
  Business: "कारोबार",
  Education: "पढ़ाई और परीक्षा",
  India: "भारत और सरकारी सेवाएँ",
  "Travel & maps": "यात्रा और नक्शे",
  Developer: "डेवलपर टूल",
  SEO: "SEO और मार्केटिंग",
  Daily: "रोज़मर्रा के टूल",
};

const quickTasks = [
  { path: "/tools/docverse/remove-background", en: "Remove a background", hi: "फ़ोटो का बैकग्राउंड हटाएँ" },
  { path: "/tools/docverse/compress-image-20kb", en: "Make a 20 KB photo", hi: "20 KB की फ़ोटो बनाएँ" },
  { path: "/tools/merge-pdf", en: "Merge PDF files", hi: "PDF फ़ाइलें जोड़ें" },
  { path: "/tools/text/voice-to-text", en: "Convert voice to text", hi: "आवाज़ से टेक्स्ट बनाएँ" },
  { path: BIODATA_PATH, en: "Make a marriage biodata PDF", hi: "शादी का बायोडाटा बनाएँ" },
  { path: RESUME_MAKER_PATH, en: "Build a resume and check ATS", hi: "रिज़्यूमे बनाएँ और ATS जाँचें" },
];

export function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata({
    path: "/tools/all",
    titleEn: "All ContentVerse Tools by Category",
    titleHi: "ContentVerse के सभी टूल श्रेणी के अनुसार",
    descriptionEn: "Find ContentVerse tools for PDFs, images, study, business, finance, language and more in one categorized list.",
    descriptionHi: "PDF, फ़ोटो, पढ़ाई, कारोबार, वित्त और भाषा के ContentVerse टूल श्रेणी के अनुसार खोजें।",
  });
}

export default async function AllToolsPage() {
  const [locale, flags] = await Promise.all([getRequestLocale(), getToolFlags()]);
  const isHi = locale === "hi";
  const tools = getUnifiedToolCatalog();
  const disabled = new Set(getDisabledToolPaths(flags, [...tools, ...VERSE_MODULES.map(({ href }) => ({ path: href }))]));
  const active = tools.filter(({ path }) => !disabled.has(path));
  const groups = DIRECTORY_CATEGORIES.map((category) => ({
    id: category === "Travel & maps" ? "travel" : category.toLowerCase(),
    label: isHi ? categoryHindi[category] : category,
    items: active.filter((tool) => tool.category === category).sort((a, b) => a.shortName.localeCompare(b.shortName, "en")),
  })).filter(({ items }) => items.length > 0);
  const modules = VERSE_MODULES.filter(({ href }) => !disabled.has(href));
  const title = isHi ? "सभी टूल" : "All tools";
  const description = isHi ? "फ़ोटो, PDF, भाषा, पढ़ाई और पैसों के टूल खोजें।" : "Find tools for photos, PDFs, language, study and money.";
  const featured = quickTasks.filter((task) => active.some((tool) => tool.path === task.path));
  const structuredData = toolHubCollectionJsonLd({
    name: title,
    description,
    url: SITE.url + withLocalePrefix("/tools/all", locale),
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: active.slice(0, 50).map((tool) => ({
      name: isHi ? tool.hindiAliases?.[0] ?? tool.shortName : tool.shortName,
      url: SITE.url + toolDirectoryHref(tool.path, locale),
    })),
  });

  return (
    <div className="container max-w-6xl space-y-6 py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageBack href="/tools" label={isHi ? "टूल खोज" : "Tool search"} />
        <Link
          href={withLocalePrefix("/tools/all", isHi ? "en" : "hi")}
          hrefLang={isHi ? "en-IN" : "hi-IN"}
          lang={isHi ? "en" : "hi"}
          prefetch={false}
          className="rounded-md px-2 py-1 text-sm font-medium text-primary underline underline-offset-4"
        >
          {isHi ? "All tools in English" : "सभी टूल हिंदी में"}
        </Link>
      </div>
      <ToolWorkspaceHeader
        titleId="all-tools-title"
        title={title}
        description={description}
        category={isHi ? "भारत टूल्स" : "India Tools"}
        icon={<LayoutGrid />}
        visitorPath="/tools/all"
      />
      <section aria-labelledby="all-tools-title" className="space-y-5 rounded-3xl border border-border/80 bg-card p-5 md:p-8">
        <AllToolsSearch locale={locale} disabledPaths={[...disabled]} />
        <nav aria-label={isHi ? "टूल की श्रेणियाँ" : "Tool categories"} className="flex flex-wrap gap-2">
          {groups.map(({ id, label, items }) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 text-sm font-medium hover:border-primary/40 hover:text-primary">
              {label}
              <span className="text-xs tabular-nums text-muted-foreground">{items.length}</span>
            </a>
          ))}
        </nav>
      </section>
      {featured.length > 0 && (
        <section aria-labelledby="quick-tool-tasks" className="space-y-3">
          <h2 id="quick-tool-tasks" className="font-display text-xl font-bold">{isHi ? "सीधे काम शुरू करें" : "Start with a task"}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((task) => {
              const Icon = resolveHubVisual(task.path).icon;
              return (
                <li key={task.path}>
                  <Link href={toolDirectoryHref(task.path, locale)} prefetch={false} className="tool-task-card group flex h-full min-h-16 items-center gap-3 rounded-2xl border bg-card p-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="size-5" aria-hidden="true" /></span>
                    <span className="flex-1">{isHi ? task.hi : task.en}</span>
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {featured.length >= 4 && <BandAd placement="tools-directory-after-featured" />}
      {groups.map(({ id, label, items }, index) => (
        <Fragment key={id}>
          <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-[calc(var(--site-header-offset)+1rem)] space-y-3 rounded-2xl border border-border/70 bg-card/85 p-4 md:p-5">
            <h2 id={`${id}-heading`} className="font-display text-xl font-bold tracking-tight">{label}</h2>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((tool) => (
                <li key={tool.path} className="border-b border-border/60">
                  <Link href={toolDirectoryHref(tool.path, locale)} prefetch={false} className="tool-directory-link group flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span>{isHi ? tool.hindiAliases?.[0] ?? tool.shortName : tool.shortName}</span>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {index === 2 && groups.length > 4 && <InlineDisplayAd placement="tools-directory-after-third-group" />}
        </Fragment>
      ))}
      <section aria-labelledby="tool-hubs-heading" className="space-y-3 rounded-2xl border border-border/70 bg-card/85 p-4 md:p-5">
        <h2 id="tool-hubs-heading" className="font-display text-xl font-bold tracking-tight">{isHi ? "टूल हब" : "Tool hubs"}</h2>
        <ul className="flex flex-wrap gap-2">
          {modules.map(({ id, name, href }) => (
            <li key={id}>
              <Link href={toolDirectoryHref(href, locale)} prefetch={false} className="inline-flex min-h-9 items-center rounded-full border border-border/70 bg-background/80 px-3 text-sm font-medium hover:border-primary/40 hover:text-primary">
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {groups.length > 2 && <MultiplexAd />}
    </div>
  );
}
