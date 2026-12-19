"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bookmark, Clock, Sparkles, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { UniversalToolSearch } from "@/components/tools/universal-tool-search";
import { FAVORITE_TOOLS, RECENT_TOOLS, readToolPaths, saveToolPaths } from "@/components/tools/tool-directory-storage";
import {
  POPULAR_TOOL_PATHS,
  VERSE_MODULES,
  getUnifiedToolCatalog,
  type ToolCatalogEntry,
} from "@/lib/tools/catalog";
import { VERSE_ICONS } from "@/lib/tools/verse-icons";

export function UtilityToolsShowcase({ featuredPaths }: { featuredPaths: string[] }) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [recentPaths, setRecentPaths] = useState<string[]>([]);
  const [favPaths, setFavPaths] = useState<string[]>([]);

  const catalog = useMemo(() => getUnifiedToolCatalog(), []);
  const byPath = useMemo(() => new Map(catalog.map((t) => [t.path, t])), [catalog]);

  useEffect(() => {
    setRecentPaths(readToolPaths(RECENT_TOOLS).slice(0, 6));
    setFavPaths(readToolPaths(FAVORITE_TOOLS).slice(0, 6));
  }, []);

  const modulePaths = new Set(VERSE_MODULES.map((module) => module.href));
  const popularTools = [...new Set([...POPULAR_TOOL_PATHS, ...featuredPaths])]
    .filter((path) => !modulePaths.has(path))
    .map((path) => byPath.get(path))
    .filter((tool): tool is ToolCatalogEntry => Boolean(tool));
  const recentTools = useMemo(
    () =>
      recentPaths
        .map((p) => byPath.get(p))
        .filter((t): t is ToolCatalogEntry => Boolean(t)),
    [recentPaths, byPath],
  );
  const favTools = useMemo(
    () =>
      favPaths
        .map((p) => byPath.get(p))
        .filter((t): t is ToolCatalogEntry => Boolean(t)),
    [favPaths, byPath],
  );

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
          </div>
          <LocaleLink
            href="/tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary/15"
          >
            {isHi ? `सभी ${catalog.length} टूल्स देखें` : `Explore all ${catalog.length} tools`}
            <ArrowRight className="h-3.5 w-3.5" />
          </LocaleLink>
        </div>

        <UniversalToolSearch />

        {(favTools.length > 0 || recentTools.length > 0) && (
          <div className="grid gap-3 md:grid-cols-2">
            {favTools.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/20 p-3.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Bookmark className="h-3.5 w-3.5 text-primary" />
                  {isHi ? "आपके पसंदीदा टूल्स" : "Favourite Tools"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {favTools.map((tool) => {
                    const visual = VERSE_ICONS[tool.verse];
                    const PillIcon = visual.icon;
                    return (
                      <LocaleLink
                        key={tool.path}
                        href={tool.path}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background py-1 pl-1.5 pr-2.5 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${visual.boxClass}`}
                          aria-hidden="true"
                        >
                          <PillIcon className="h-3 w-3" />
                        </span>
                        <span>{tool.shortName}</span>
                      </LocaleLink>
                    );
                  })}
                </div>
              </div>
            )}
            {recentTools.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/20 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {isHi ? "हाल ही में उपयोग किए गए" : "Recently Used Tools"}
                  </p>
                  <button type="button" className="min-h-8 text-xs text-muted-foreground underline" onClick={() => {
                    saveToolPaths(RECENT_TOOLS, []);
                    setRecentPaths([]);
                  }}>
                    {isHi ? "हाल की सूची हटाएँ" : "Clear recent tools"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentTools.map((tool) => {
                    const visual = VERSE_ICONS[tool.verse];
                    const PillIcon = visual.icon;
                    return (
                      <LocaleLink
                        key={tool.path}
                        href={tool.path}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background py-1 pl-1.5 pr-2.5 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${visual.boxClass}`}
                          aria-hidden="true"
                        >
                          <PillIcon className="h-3 w-3" />
                        </span>
                        <span>{tool.shortName}</span>
                      </LocaleLink>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            {isHi ? "सबसे लोकप्रिय टूल्स" : "Most Popular Tools"}
          </p>
          <div className="flex flex-wrap gap-2">
            {popularTools.map((tool) => {
              const visual = VERSE_ICONS[tool.verse];
              const PillIcon = visual.icon;
              return (
                <LocaleLink
                  key={tool.path}
                  href={tool.path}
                  className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background py-1.5 pl-1.5 pr-3 text-xs font-medium transition hover:border-primary/50 hover:text-primary"
                >
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${visual.boxClass}`}
                    aria-hidden="true"
                  >
                    <PillIcon className="h-3 w-3" />
                  </span>
                  <span>{tool.shortName}</span>
                  {tool.offlineCapable && (
                    <span
                      className="trending-tool-dot inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                      title="Trending · Runs locally in browser"
                      aria-label="Trending · Runs locally in browser"
                    />
                  )}
                </LocaleLink>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VERSE_MODULES.map((mod) => {
            const visual = VERSE_ICONS[mod.id];
            const ModIcon = visual.icon;
            return (
              <LocaleLink
                key={mod.id}
                href={mod.href}
                className="group flex flex-col justify-between rounded-2xl border border-border/60 bg-background/80 p-3.5 transition hover:border-primary/40 hover:bg-muted/30 hover:shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${visual.boxClass}`}
                        aria-hidden="true"
                      >
                        <ModIcon className="h-4 w-4" />
                      </span>
                      <span className="truncate text-sm font-bold group-hover:text-primary">
                        {mod.name}
                      </span>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {mod.shortTag}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{mod.description}</p>
                </div>
              </LocaleLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}
