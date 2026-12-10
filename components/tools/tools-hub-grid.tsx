"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, ChevronDown, Clock, Search, SlidersHorizontal, TrendingUp, Wrench } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { DIRECTORY_CATEGORIES, directoryTools, type DirectoryCategory } from "@/lib/tools/directory";
import { CATEGORY_VISUALS, resolveHubVisual } from "@/lib/tools/verse-icons";
import { ToolHubCardIcon } from "./tool-hub-card-icon";
import { FAVORITE_TOOLS, RECENT_TOOLS, readToolPaths, saveToolPaths } from "./tool-directory-storage";

const alphabetical = [...directoryTools].sort((a, b) => a.title.localeCompare(b.title, "en"));
const byPath = new Map(directoryTools.map((tool) => [tool.path, tool]));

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
              <LocaleLink href={tool.path} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm hover:border-primary hover:text-primary">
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
  const { t } = useDictionary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategory | "all">("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const disabledSet = new Set(disabledPaths);
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const visible = alphabetical.filter((tool) => (
    !disabledSet.has(tool.path)
    && (category === "all" || tool.category === category)
    && terms.every((term) => `${tool.title} ${tool.description} ${tool.terms}`.toLocaleLowerCase().includes(term))
  ));

  useEffect(() => {
    setFavorites(readToolPaths(FAVORITE_TOOLS));
    setRecent(readToolPaths(RECENT_TOOLS));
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
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <label className="block space-y-2 text-sm font-medium">
          <span>Search tools</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input className="pl-9" value={query} maxLength={100} placeholder="For example, PDF or word counter" onChange={(event) => setQuery(event.target.value)} />
          </div>
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Tool category</span>
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <select aria-label="Tool category" value={category} className="h-10 w-full appearance-none rounded-md border bg-background pl-9 pr-8 text-sm" onChange={(event) => setCategory(event.target.value as DirectoryCategory | "all")}>
              <option value="all">All categories</option>
              {DIRECTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          </div>
        </label>
      </div>
      {!terms.length && category === "all" && (
        <div className="space-y-4">
          <DirectoryShortlist kind="fav" title="Favorites on this device" paths={favorites.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist kind="recent" title="Recently opened on this device" paths={recent.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist kind="popular" title="Popular in the last 30 days among signed-in visitors" paths={popularPaths.filter((p) => !disabledSet.has(p))} />
        </div>
      )}
      <p role="status" className="text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "tool" : "tools"}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tool) => {
          const favorited = favorites.includes(tool.path);
          const visual = CATEGORY_VISUALS[tool.category] ?? resolveHubVisual(tool.path);
          const Icon = visual.icon;
          return (
            <Card key={tool.path} className="group relative flex h-full min-w-0 flex-col justify-between overflow-hidden transition-colors hover:border-primary/40 hover:bg-muted/30">
              <Button type="button" variant="ghost" size="icon" className="absolute right-3 top-3 z-10"
                aria-label={`Favorite ${tool.title}`} aria-pressed={favorited} onClick={() => toggleFavorite(tool.path)}>
                <Bookmark aria-hidden="true" className={favorited ? "size-4 fill-current text-primary" : "size-4"} />
              </Button>
              <LocaleLink href={tool.path} className="flex h-full min-w-0 flex-col justify-between rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <CardHeader className="space-y-2 pr-12">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.boxClass}`}>
                      {tool.legacySlug ? <ToolHubCardIcon slug={tool.legacySlug} /> : <Icon className="size-4" />}
                    </span>
                    <CardTitle className="min-w-0 flex-1 break-words text-base leading-snug group-hover:text-primary sm:text-lg">{tool.title}</CardTitle>
                  </div>
                  <CardDescription className="line-clamp-3 break-words text-sm">{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                    {t("common.openTool")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </LocaleLink>
            </Card>
          );
        })}
      </div>
      {!visible.length && <p className="text-sm text-muted-foreground">Try another search or category.</p>}
    </div>
  );
}

export function ToolsHubIntro() {
  const { t } = useDictionary();
  return (
    <header className="max-w-3xl space-y-3">
      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
        <Wrench className="h-3.5 w-3.5" />
        {t("hubs.toolsBadge")}
      </p>
      <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
        {t("hubs.toolsTitle")}
      </h1>
      <p className="text-sm text-muted-foreground md:text-base leading-relaxed">
        {t("hubs.toolsSub")}
      </p>
    </header>
  );
}
