"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Sparkles, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import {
  FAVORITE_TOOLS,
  RECENT_TOOLS,
  readToolPaths,
  isStorableToolPath,
  recordRecentTool,
} from "@/components/tools/tool-directory-storage";
import {
  POPULAR_TOOL_PATHS,
  HOME_VERSE_MODULES,
  getUnifiedToolCatalog,
  type ToolCatalogEntry,
} from "@/lib/tools/catalog";
import { VERSE_ICONS } from "@/lib/tools/verse-icons";

const NEXT_STEPS: Record<string, string[]> = {
  "/tools/docverse/compress-image": ["/tools/docverse/resize-image", "/tools/docverse/passport-photo", "/tools/docverse/compress-image-20kb", "/tools/docverse/compress-image-50kb"],
  "/tools/docverse/compress-image-20kb": ["/tools/docverse/compress-image", "/tools/docverse/compress-image-50kb", "/tools/docverse/exam-documents", "/tools/docverse/resize-signature"],
  "/tools/docverse/passport-photo": ["/tools/docverse/compress-image-50kb", "/tools/docverse/compress-image-20kb", "/tools/docverse/resize-image", "/tools/docverse/exam-documents"],
  "/tools/docverse/exam-documents": ["/tools/docverse/compress-image-20kb", "/tools/docverse/resize-signature", "/jobs/tools/exam-age-eligibility"],
  "/tools/docverse/aadhaar-masking": ["/tools/docverse/redact-image", "/tools/docverse/compress-image"],
  "/tools/merge-pdf": ["/tools/compress-pdf", "/tools/split-pdf", "/tools/images-to-pdf"],
  "/tools/compress-pdf": ["/tools/merge-pdf", "/tools/split-pdf", "/tools/images-to-pdf"],
  "/tools/finance/ctc-salary-breakup": ["/tools/salary-tax-calculator", "/tools/finance/salary-hike", "/tools/emi-calculator"],
  "/tools/salary-tax-calculator": ["/tools/finance/ctc-salary-breakup", "/tools/finance/salary-hike"],
  "/tools/emi-calculator": ["/tools/sip-calculator", "/tools/finance/ctc-salary-breakup"],
  "/tools/business/invoice-generator": ["/tools/gst-calculator", "/tools/business/marketplace-seller-payout"],
  "/tools/education/attendance-calculator": ["/tools/education/cgpa-percentage", "/jobs/tools/exam-age-eligibility"],
  "/goldverse/calculators/jewellery-price-bill": ["/goldverse/calculators/compare-jeweller-quotes"],
};

const DAY_LEAD = {
  morning: ["/tools/docverse/exam-documents", "/tools/docverse/compress-image-20kb", "/tools/education/attendance-calculator", "/tools/merge-pdf"],
  afternoon: ["/tools/finance/ctc-salary-breakup", "/tools/business/invoice-generator", "/tools/salary-tax-calculator", "/tools/gst-calculator"],
  evening: ["/tools/emi-calculator", "/goldverse/calculators/jewellery-price-bill", "/tools/merge-pdf", "/tools/sip-calculator"],
} as const;

const TOKEN_STOP = new Set(["the", "and", "for", "with", "from", "your", "tool", "tools", "free", "online", "india", "file", "files", "page"]);

function toolLabel(tool: ToolCatalogEntry, isHi: boolean) {
  if (!isHi) return tool.shortName;
  return tool.hindiAliases?.find((alias) => /[\u0900-\u097F]/.test(alias)) ?? tool.shortName;
}

function pathFamily(path: string) {
  return path.replace(/-\d+(?:kb|mb)$/i, "");
}

function nextStepsFor(path: string) {
  if (NEXT_STEPS[path]) return NEXT_STEPS[path];
  if (/\/compress-image-\d+kb$/.test(path)) {
    return ["/tools/docverse/compress-image", "/tools/docverse/exam-documents", "/tools/docverse/resize-signature"];
  }
  return [];
}

function toolTokens(tool: ToolCatalogEntry) {
  return new Set(
    `${tool.slug.replace(/-/g, " ")} ${tool.name}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !TOKEN_STOP.has(token) && !/^\d+$/.test(token)),
  );
}

function relatedScore(tool: ToolCatalogEntry, lastTool: ToolCatalogEntry, curated: string[]) {
  const curatedIndex = curated.indexOf(tool.path);
  if (curatedIndex >= 0) return 100 - curatedIndex;
  let score = 0;
  if (pathFamily(tool.path) === pathFamily(lastTool.path)) score += 20;
  const lastTokens = toolTokens(lastTool);
  for (const token of toolTokens(tool)) {
    if (lastTokens.has(token)) score += 4;
  }
  if (tool.category === lastTool.category) score += 2;
  if (tool.verse === lastTool.verse) score += 1;
  return score;
}

function dayPart(hour: number) {
  if (hour < 12) return "morning" as const;
  if (hour < 17) return "afternoon" as const;
  return "evening" as const;
}

function ToolPill({ tool, label }: { tool: ToolCatalogEntry; label: string }) {
  const visual = VERSE_ICONS[tool.verse];
  const PillIcon = visual.icon;
  return (
    <LocaleLink
      href={tool.path}
      onClick={() => recordRecentTool(tool.path)}
      className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background py-1.5 pl-1.5 pr-3 text-xs font-medium transition hover:border-primary/50 hover:text-primary"
    >
      <span
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${visual.boxClass}`}
        aria-hidden="true"
      >
        <PillIcon className="h-3 w-3" />
      </span>
      <span>{label}</span>
      {tool.offlineCapable && (
        <span
          className="trending-tool-dot inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
          title="Trending · Runs locally in browser"
          aria-label="Trending · Runs locally in browser"
        />
      )}
    </LocaleLink>
  );
}

export function UtilityToolsShowcase({ featuredPaths, disabledPaths }: { featuredPaths: string[]; disabledPaths: string[] }) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const catalog = useMemo(() => getUnifiedToolCatalog(), []);
  const disabled = useMemo(() => new Set(disabledPaths), [disabledPaths]);
  const byPath = useMemo(
    () => new Map(catalog.filter(({ path }) => !disabled.has(path)).map((tool) => [tool.path, tool])),
    [catalog, disabled],
  );
  const activeModules = HOME_VERSE_MODULES.filter(({ href }) => !disabled.has(href));
  const modulePaths = new Set(activeModules.map((module) => module.href));
  const popularTools = [...new Set([...POPULAR_TOOL_PATHS, ...featuredPaths])]
    .filter((path) => !modulePaths.has(path))
    .map((path) => byPath.get(path))
    .filter((tool): tool is ToolCatalogEntry => Boolean(tool));

  const [recents, setRecents] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    const load = () => {
      setRecents(readToolPaths(RECENT_TOOLS));
      setFavorites(readToolPaths(FAVORITE_TOOLS));
      setHour(new Date().getHours());
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener("pageshow", load);
    window.addEventListener("focus", load);
    window.addEventListener("cv-tool-storage", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("pageshow", load);
      window.removeEventListener("focus", load);
      window.removeEventListener("cv-tool-storage", load);
    };
  }, []);

  const recentTools = recents.map((path) => byPath.get(path)).filter((tool): tool is ToolCatalogEntry => Boolean(tool));
  const lastTool = recentTools[0];
  const recentSet = new Set(recents);
  const curated = lastTool ? nextStepsFor(lastTool.path) : [];
  const relatedTools = lastTool
    ? (() => {
        const ranked = [...byPath.values()]
          .filter((tool) => tool.path !== lastTool.path && isStorableToolPath(tool.path) && !recentSet.has(tool.path))
          .map((tool) => ({ tool, score: relatedScore(tool, lastTool, curated) }))
          .filter(({ tool, score }) => score >= 6 || curated.includes(tool.path))
          .sort((a, b) => b.score - a.score);
        const picked: ToolCatalogEntry[] = [];
        for (const path of curated) {
          const match = ranked.find((item) => item.tool.path === path)?.tool;
          if (match) picked.push(match);
          if (picked.length === 4) return picked;
        }
        for (const { tool } of ranked) {
          if (picked.some((item) => item.path === tool.path)) continue;
          picked.push(tool);
          if (picked.length === 4) break;
        }
        return picked;
      })()
    : [];
  const relatedPaths = new Set(relatedTools.map((tool) => tool.path));
  const savedTools = favorites
    .map((path) => byPath.get(path))
    .filter((tool): tool is ToolCatalogEntry => tool != null && tool.path !== lastTool?.path && !relatedPaths.has(tool.path))
    .slice(0, 3);
  const personalized = Boolean(lastTool) || savedTools.length > 0;
  const personalizedPaths = new Set([...(lastTool ? [lastTool.path] : []), ...relatedTools.map((tool) => tool.path), ...savedTools.map((tool) => tool.path)]);
  const part = hour == null ? null : dayPart(hour);
  const dayLead: readonly string[] = !personalized && part ? DAY_LEAD[part] : [];
  const leadTools = dayLead.map((path) => byPath.get(path)).filter((tool): tool is ToolCatalogEntry => Boolean(tool));
  const visiblePopular = [...new Map([...leadTools, ...popularTools].map((tool) => [tool.path, tool])).values()]
    .filter((tool) => !personalizedPaths.has(tool.path))
    .sort((a, b) => {
      const ai = dayLead.indexOf(a.path);
      const bi = dayLead.indexOf(b.path);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  const recentVerses = new Set(recentTools.map((tool) => tool.verse));
  const orderedModules = [...activeModules].sort((a, b) => Number(recentVerses.has(b.id)) - Number(recentVerses.has(a.id)));
  const dayHint = !personalized && part
    ? part === "morning"
      ? (isHi ? "सुबह के लिए परीक्षा फ़ोटो, हाज़िरी या PDF से शुरू करें।" : "A morning start: exam photos, attendance, or a PDF.")
      : part === "afternoon"
        ? (isHi ? "दोपहर में सैलरी, इनवॉइस या दस्तावेज़ टूल काम आते हैं।" : "This afternoon: salary, invoices, or document tools.")
        : (isHi ? "शाम के लिए EMI, सोने का बिल, या कल का PDF।" : "This evening: EMI, a gold bill, or a PDF for tomorrow.")
    : null;

  return (
    <section
      id="everyday-tools"
      aria-label="Everyday digital utilities"
      className="container py-8 md:py-10"
    >
      <div className="space-y-6 rounded-3xl border border-border/70 bg-card/85 p-5 shadow-sm md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Wrench className="h-3.5 w-3.5" />
              {isHi ? "ContentVerse — आपका रोज़मर्रा का डिजिटल साथी" : "ContentVerse — Your Everyday Digital Companion"}
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              {isHi ? "हर दिन ज़रूरी हर टूल, एक जगह।" : "Everything You Need, Every Day."}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isHi
                ? "काम, पढ़ाई, पैसे, दस्तावेज़ और दैनिक जीवन के लिए मुफ़्त, तेज़ और प्राइवेसी-फ़र्स्ट ऑनलाइन टूल्स।"
                : "Free online tools for work, study, money, documents, and everyday life."}
            </p>
            {dayHint && <p className="text-sm text-muted-foreground">{dayHint}</p>}
          </div>
          <LocaleLink
            href="/tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary/15"
          >
            {isHi ? `सभी ${byPath.size} टूल्स देखें` : `Explore all ${byPath.size} tools`}
            <ArrowRight className="h-3.5 w-3.5" />
          </LocaleLink>
        </div>

        {personalized && (
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {isHi ? "आपके लिए" : "For you"}
            </p>
            {lastTool && (
              <p className="text-sm text-muted-foreground">
                {relatedTools.length > 0
                  ? (isHi ? `${toolLabel(lastTool, true)} के बाद ये आज़माएँ` : `After ${lastTool.shortName}, try these`)
                  : (isHi ? `${toolLabel(lastTool, true)} जारी रखें` : `Continue ${lastTool.shortName}`)}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {lastTool && <ToolPill tool={lastTool} label={isHi ? `जारी रखें · ${lastTool.shortName}` : `Continue · ${lastTool.shortName}`} />}
              {relatedTools.map((tool) => <ToolPill key={tool.path} tool={tool} label={tool.shortName} />)}
              {savedTools.map((tool) => <ToolPill key={`saved-${tool.path}`} tool={tool} label={isHi ? `सहेजा · ${tool.shortName}` : `Saved · ${tool.shortName}`} />)}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            {isHi ? "सबसे लोकप्रिय टूल्स" : "Most Popular Tools"}
          </p>
          <div className="flex flex-wrap gap-2">
            {visiblePopular.map((tool) => <ToolPill key={tool.path} tool={tool} label={tool.shortName} />)}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {orderedModules.map((mod) => {
            const visual = VERSE_ICONS[mod.id];
            const ModIcon = visual.icon;
            const recent = recentVerses.has(mod.id);
            return (
              <LocaleLink
                key={mod.href}
                href={mod.href}
                prefetch={false}
                className="group block rounded-2xl border border-border/70 bg-gradient-to-br from-background to-muted/35 p-3.5 shadow-sm transition hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:to-muted/20"
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg ${visual.boxClass}`}
                    aria-hidden="true"
                  >
                    <ModIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold leading-tight group-hover:text-primary">{mod.name}</p>
                    <Badge variant="secondary" className="mt-0.5 max-w-full whitespace-normal px-1.5 py-0.5 text-[10px] leading-tight">
                      {recent ? (isHi ? "हाल में" : "Recent") : mod.shortTag}
                    </Badge>
                  </div>
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-background/90 text-muted-foreground transition-colors group-hover:border-primary/25 group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden="true">
                    <ArrowRight className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-snug text-muted-foreground">{mod.description}</p>
              </LocaleLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}
