"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, Clock, LayoutGrid, Search, SlidersHorizontal, TrendingUp, Wrench } from "lucide-react";
import { FilterButton } from "@/components/ui/filter-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { scoreSearchHaystack } from "@/lib/search/smart-match";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { getUnifiedToolCatalog, searchToolCatalog } from "@/lib/tools/catalog";
import { DIRECTORY_CATEGORIES, directoryTools, type DirectoryCategory } from "@/lib/tools/directory";
import { CATEGORY_VISUALS, resolveHubVisual } from "@/lib/tools/verse-icons";
import { ToolWorkspaceHeader } from "./tool-workspace-header";
import { ToolRelatedIcon } from "./tool-related-links";
import { ToolHubCardIcon } from "./tool-hub-card-icon";
import { FAVORITE_TOOLS, RECENT_TOOLS, readToolPaths, saveToolPaths } from "./tool-directory-storage";

const RESULT_BATCH_SIZE = 12;

const HINDI_USECASE_ALIASES: Record<string, string> = {
  "/tools/docverse/compress-image": "photo chota karna kam size compress photo",
  "/tools/docverse/compress-image-20kb": "photo 20 kb chota karna ssc upsc",
  "/tools/docverse/compress-image-50kb": "photo 50 kb",
  "/tools/docverse/exam-documents": "sarkari form photo signature",
  "/tools/docverse/aadhaar-masking": "aadhaar mask hide digits",
  "/tools/compress-pdf": "pdf size kam karna compress pdf",
  "/tools/finance/ctc-salary-breakup": "salary kitni milegi in hand ctc",
  "/tools/business/invoice-generator": "gst bill banana invoice",
  "/tools/text/kruti-dev-unicode": "hindi mein typing kruti dev mangal",
  "/tools/docverse/passport-photo": "passport size photo banana",
};

const STANDALONE_HUB_CARDS: typeof directoryTools = [
  { path: "/documentverse", title: "DocumentVerse Studio", description: "Image compression (10–500 KB), passport/stamp photos, Aadhaar masking, exam docs & PDF tools.", category: "Documents" as const, terms: "documentverse photo chota karna photo 20 kb sarkari form photo pdf size kam karna aadhaar mask" },
  { path: "/dailyverse", title: "DailyVerse India Dashboard", description: "Aaj ka Panchang, Tithi, Rahu Kaal, Hindu/Vrat/Bank holidays, Namaz timings, Rates, Weather & GK.", category: "Daily" as const, terms: "dailyverse aaj ki tithi aaj ka panchang rahu kaal bank holiday today suvichar" },
  { path: "/examverse", title: "ExamVerse Prep & Typing", description: "Negative marking score, SGPA, Hindi/English typing practice, mock tests, countdown & scholarships.", category: "Education" as const, terms: "examverse hindi typing test negative marking rank estimator mock test" },
  { path: "/languageverse", title: "LanguageVerse Hindi Studio", description: "English to Hindi transliteration, virtual keyboard, voice typing, Kruti Dev, cheque words & letters.", category: "Writing" as const, terms: "bhashaverse hindi mein typing english to hindi kruti dev application letter" },
  { path: "/salaryverse", title: "SalaryVerse Tax & CTC", description: "CTC to in-hand salary, FY25-26/26-27 Old vs New tax comparator, FnF, salary slip & job offer charts.", category: "Finance" as const, terms: "salaryverse salary kitni milegi ctc in hand income tax job offer comparison" },
  { path: "/businessverse", title: "BusinessVerse & Digital Dukaan", description: "GST invoices, Digital Dukaan sales/expenses/P&L, Udhaar Khata, cash counter, poster & UPI QR.", category: "Business" as const, terms: "businessverse gst bill banana udhaar khata digital dukaan cash counter" },
  { path: "/gameverse", title: "GameVerse Daily Arcade", description: "India GK/Cricket/Bollywood quizzes, English & Hindi word puzzles, Sudoku, 2048, Maths & Memory.", category: "Daily" as const, terms: "gameverse daily india quiz hindi word puzzle sudoku 2048 cricket quiz" },
  { path: "/yojanaverse", title: "YojanaVerse Schemes Finder", description: "Verified Central govt schemes finder, preliminary eligibility check, document checklists & portals.", category: "India" as const, terms: "yojanaverse sarkari yojana government scheme pm kisan awas ayushman" },
  { path: "/travelverse", title: "TravelVerse India", description: "Road trip fuel/EV/toll cost & split, railway station codes, coach layouts, metro fare & RTO links.", category: "Travel & maps" as const, terms: "travelverse road trip fuel cost railway station code metro fare rto challan" },
  { path: "/cyberverse", title: "CyberVerse Safety Tools", description: "Local password checker, suspicious URL/SMS/fake job analyzer, QR preview, email header & 1930 guide.", category: "Developer" as const, terms: "cyberverse password strength scam sms phishing url check upi format 1930" },
];

const catalog = getUnifiedToolCatalog();
const covered = new Set([...STANDALONE_HUB_CARDS, ...directoryTools].map(({ path }) => path));
const supplementalItems = catalog.filter(({ path }) => !covered.has(path)).map((tool) => ({
  path: tool.path,
  title: tool.name,
  description: tool.description,
  category: tool.category,
  terms: tool.keywords.join(" "),
}));
const moneyVerseTools: typeof directoryTools = [
  { path: "/moneyverse/bank-statement-analyzer", title: "Bank Statement Analyzer", description: "Review credits, debits and recurring payments from a bank statement PDF.", category: "Finance", terms: "bank statement pdf transaction analyzer" },
  { path: "/moneyverse/screenshot-scan", title: "UPI Screenshot Scan", description: "Read payment details from a UPI screenshot.", category: "Finance", terms: "upi receipt screenshot ocr scan" },
];
const allDirectoryItems: typeof directoryTools = [...STANDALONE_HUB_CARDS, ...directoryTools, ...supplementalItems, ...moneyVerseTools];
const alphabetical = [...allDirectoryItems].sort((a, b) => a.title.localeCompare(b.title, "en"));
const byPath = new Map(allDirectoryItems.map((tool) => [tool.path, tool]));

const suggestedTools = [
  { path: "/tools/docverse/compress-image-20kb", query: "20 KB photo", en: "20 KB photo", hi: "20 KB फ़ोटो" },
  { path: "/tools/compress-pdf", query: "compress PDF", en: "Compress PDF", hi: "PDF कंप्रेस" },
  { path: "/tools/finance/ctc-salary-breakup", query: "ctc salary breakup", en: "Take-home pay", hi: "इन-हैंड सैलरी" },
];

function DirectoryShortlist({
  title,
  paths,
  kind,
}: {
  title: string;
  paths: string[];
  kind: "fav" | "recent" | "popular";
}) {
  const entries = paths.flatMap((path) => {
    const tool = byPath.get(path);
    return tool ? [tool] : [];
  });
  if (!entries.length) return null;
  const HeadingIcon = kind === "fav" ? Bookmark : kind === "recent" ? Clock : TrendingUp;
  return (
    <section className="space-y-2">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold">
        <HeadingIcon className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>{title}</span>
      </h2>
      <ul className="flex flex-wrap gap-2">
        {entries.map((tool) => {
          const v = CATEGORY_VISUALS[tool.category] ?? resolveHubVisual(tool.path);
          const PillIcon = v.icon;
          return (
            <li key={tool.path}>
              <LocaleLink href={tool.path} className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-sm shadow-[var(--v2-shadow-sm)] transition-colors hover:border-primary/45 hover:text-primary">
                <PillIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{tool.title}</span>
              </LocaleLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ToolsHubGrid({
  popularPaths,
  disabledPaths = [],
}: {
  popularPaths: string[];
  disabledPaths?: string[];
}) {
  const { t, locale } = useDictionary();
  const hi = locale === "hi";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategory | "all">("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [resultLimit, setResultLimit] = useState(RESULT_BATCH_SIZE);
  const disabledSet = new Set(disabledPaths);
  const search = query.trim();
  const candidates = alphabetical.filter((tool) => (
    !disabledSet.has(tool.path)
    && (category === "all" || tool.category === category)
  ));
  const candidatePaths = new Set(candidates.map(({ path }) => path));
  const matches = search
    ? searchToolCatalog(search, candidates.length, catalog.filter(({ path }) => candidatePaths.has(path)))
    : [];
  const matchedPaths = new Set(matches.map(({ path }) => path));
  const visible = search
    ? [
        ...matches.flatMap(({ path }) => byPath.get(path) ?? []),
        ...candidates.filter((tool) => !matchedPaths.has(tool.path) && scoreSearchHaystack(
          `${tool.title} ${tool.description} ${tool.terms} ${HINDI_USECASE_ALIASES[tool.path] ?? ""}`, search,
        ) > 0),
      ]
    : candidates;

  function updateSearch(value: string) {
    setQuery(value);
    setResultLimit(RESULT_BATCH_SIZE);
  }

  useEffect(() => {
    function syncShortlists() {
      setFavorites(readToolPaths(FAVORITE_TOOLS));
      setRecent(readToolPaths(RECENT_TOOLS));
    }
    syncShortlists();
    window.addEventListener("cv-tool-storage", syncShortlists);
    window.addEventListener("storage", syncShortlists);
    return () => {
      window.removeEventListener("cv-tool-storage", syncShortlists);
      window.removeEventListener("storage", syncShortlists);
    };
  }, []);

  function toggleFavorite(path: string) {
    const adding = !favorites.includes(path);
    const updated = adding ? [path, ...favorites] : favorites.filter((entry) => entry !== path);
    setFavorites(updated);
    saveToolPaths(FAVORITE_TOOLS, updated);
    if (adding) {
      trackToolEvent("favorite_added", { tool_slug: path });
      trackToolEvent("tool_favourited", { tool_slug: path });
    }
  }

  return (
    <div id="tool-directory" tabIndex={-1} className="scroll-mt-[calc(var(--site-header-offset)+0.75rem)] space-y-5 sm:space-y-6">
      <div className="grid gap-4 rounded-3xl border bg-card p-4 shadow-[var(--v2-shadow-md)] sm:grid-cols-[2fr_1fr] sm:p-6">
        <label className="block space-y-2 text-sm font-medium">
          <span className="flex items-center gap-2"><Search aria-hidden="true" className="size-4" />{hi ? "टूल खोजें" : "Find a tool"}</span>
          <div className="relative">
            <Input type="search" className="h-12 bg-muted/25" value={query} maxLength={100} placeholder={hi ? "जैसे PDF या फ़ोटो का साइज़" : "Try “PDF size kam karna”"} onChange={(event) => updateSearch(event.target.value)} />
          </div>
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span className="flex items-center gap-2"><SlidersHorizontal aria-hidden="true" className="size-4" />{hi ? "श्रेणी" : "Tool category"}</span>
          <GlassSelect
            value={category}
            className="h-12 w-full"
            getOptionIcon={(value) => value === "all" ? LayoutGrid : CATEGORY_VISUALS[value]?.icon}
            onChange={(event) => {
              setCategory(event.target.value as DirectoryCategory | "all");
              setResultLimit(RESULT_BATCH_SIZE);
            }}
          >
            <option value="all">{hi ? "सभी श्रेणियाँ" : "All categories"}</option>
            {DIRECTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </GlassSelect>
        </label>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          {suggestedTools.filter(({ path }) => !disabledSet.has(path)).map((item) => (
            <button key={item.path} type="button" aria-pressed={search === item.query && category === "all"}
              onClick={() => { setCategory("all"); updateSearch(item.query); }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-background px-3 text-sm font-medium hover:border-foreground/40 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
              <ToolRelatedIcon href={item.path} className="size-4 shrink-0" />
              {hi ? item.hi : item.en}
            </button>
          ))}
          <LocaleLink href="/tools/all" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-muted">
            {hi ? "सभी टूल" : "Full catalogue"} <ArrowRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </div>
      </div>
      {!search && category === "all" && (
        <div id="tool-shortlists" className="scroll-mt-[calc(var(--site-header-offset)+1rem)] space-y-4">
          <DirectoryShortlist kind="fav" title={hi ? "इस डिवाइस पर सहेजे गए टूल" : "Saved on this device"} paths={favorites.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist kind="recent" title={hi ? "हाल में खोले गए टूल" : "Recently opened on this device"} paths={recent.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist kind="popular" title={hi ? "पिछले 30 दिनों में लोकप्रिय टूल" : "Popular in the last 30 days among signed-in visitors"} paths={popularPaths.filter((p) => !disabledSet.has(p))} />
        </div>
      )}
      <p role="status" className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><LayoutGrid aria-hidden="true" className="size-4 text-primary" />{visible.length} {visible.length === 1 ? "tool" : "tools"}</p>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {visible.slice(0, resultLimit).map((tool) => {
          const favorited = favorites.includes(tool.path);
          const visual = CATEGORY_VISUALS[tool.category] ?? resolveHubVisual(tool.path);
          const Icon = visual.icon;
          return (
            <Card key={tool.path} className="group relative flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-3xl shadow-[var(--v2-shadow-md)] transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-[var(--v2-shadow-lg)]">
              <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-2 z-10 size-11 sm:right-3 sm:top-3 sm:size-8 rounded-full text-muted-foreground aria-pressed:bg-primary/10"
                aria-label={`Favorite ${tool.title}`} aria-pressed={favorited} onClick={() => toggleFavorite(tool.path)}>
                <Bookmark aria-hidden="true" className={favorited ? "size-4 fill-current text-primary" : "size-4"} />
              </Button>
              <LocaleLink href={tool.path} prefetch={false} className="flex h-full min-w-0 flex-col justify-between rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <CardHeader className="space-y-2 p-4 pr-14 sm:p-6 sm:pr-12">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className={`inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-current/10 bg-primary/[0.045] ${visual.boxClass}`}>
                      {tool.legacySlug ? <ToolHubCardIcon slug={tool.legacySlug} /> : <Icon className="size-4" />}
                    </span>
                    <CardTitle className="min-w-0 flex-1 break-words text-base leading-snug group-hover:text-primary sm:text-lg">{tool.title}</CardTitle>
                  </div>
                  <CardDescription className="line-clamp-3 break-words text-sm">{tool.description}</CardDescription>
                </CardHeader>
                <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    {t("common.openTool")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </LocaleLink>
            </Card>
          );
        })}
      </div>
      {resultLimit < visible.length && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setResultLimit((limit) => limit + RESULT_BATCH_SIZE)}
          >
            {t("hubs.loadMoreTools")}
            <span className="text-muted-foreground">
              {t("hubs.shownTools").replace("{shown}", String(resultLimit)).replace("{total}", String(visible.length))}
            </span>
          </Button>
        </div>
      )}
      {!visible.length && (
        <div className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          <p>{hi ? "इस खोज में कोई टूल नहीं मिला।" : "No tools match this search."}</p>
          <FilterButton action="clear" size="sm" onClick={() => { setCategory("all"); updateSearch(""); }} className="mt-3">
            {hi ? "फ़िल्टर हटाएँ" : "Clear filters"}
          </FilterButton>
        </div>
      )}
    </div>
  );
}

export function ToolsHubIntro() {
  const { t } = useDictionary();
  return (
    <ToolWorkspaceHeader
      title={t("hubs.toolsTitle")}
      description={t("hubs.toolsSub")}
      category={t("hubs.toolsBadge")}
      icon={<Wrench />}
      detail={<ToolVisitorCount name={t("hubs.toolsTitle")} path="/tools" />}
    />
  );
}
