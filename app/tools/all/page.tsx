import { BandAd } from "@/components/ads/band-ad";
import { LayoutGrid } from "lucide-react";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import type { Metadata } from "next";
import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import { AllToolsSearch } from "@/components/tools/all-tools-search";
import { withLocalePrefix } from "@/lib/i18n/config";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getUnifiedToolCatalog, VERSE_MODULES } from "@/lib/tools/catalog";
import { DIRECTORY_CATEGORIES, type DirectoryCategory } from "@/lib/tools/directory";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";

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

  return (
    <div className="container max-w-6xl space-y-6 py-6 md:py-10">
      <PageBack href="/tools" label={isHi ? "टूल खोज" : "Tool search"} />
      <ToolWorkspaceHeader
        titleId="all-tools-title"
        title={title}
        description={isHi ? "किसी श्रेणी पर जाएँ और अपनी ज़रूरत का टूल खोलें।" : "Jump to a category and open the tool you need."}
        category={isHi ? "भारत टूल्स" : "India Tools"}
        icon={<LayoutGrid />}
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
      {groups.map(({ id, label, items }) => (
        <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-[calc(var(--site-header-offset)+1rem)] space-y-3 rounded-2xl border border-border/70 bg-card/85 p-4 md:p-5">
          <h2 id={`${id}-heading`} className="font-display text-xl font-bold tracking-tight">{label}</h2>
          <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((tool) => (
              <li key={tool.path} className="border-b border-border/60">
                <Link href={withLocalePrefix(tool.path, locale)} prefetch={false} className="flex min-h-11 items-center rounded-md px-2 py-2 text-sm font-medium hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {tool.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="tool-hubs-heading" className="space-y-3 rounded-2xl border border-border/70 bg-card/85 p-4 md:p-5">
        <h2 id="tool-hubs-heading" className="font-display text-xl font-bold tracking-tight">{isHi ? "टूल हब" : "Tool hubs"}</h2>
        <ul className="flex flex-wrap gap-2">
          {modules.map(({ id, name, href }) => (
            <li key={id}>
              <Link href={withLocalePrefix(href, locale)} prefetch={false} className="inline-flex min-h-9 items-center rounded-full border border-border/70 bg-background/80 px-3 text-sm font-medium hover:border-primary/40 hover:text-primary">
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <BandAd />
    </div>
  );
}
