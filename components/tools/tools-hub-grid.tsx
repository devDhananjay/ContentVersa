"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, Briefcase, Calculator, Code2, FileText, Globe, GraduationCap, Image, Search, Type, Wrench } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { DIRECTORY_CATEGORIES, directoryTools, type DirectoryCategory } from "@/lib/tools/directory";
import { ToolHubCardIcon } from "./tool-hub-card-icon";
import { FAVORITE_TOOLS, RECENT_TOOLS, readToolPaths, saveToolPaths } from "./tool-directory-storage";

const alphabetical = [...directoryTools].sort((a, b) => a.title.localeCompare(b.title, "en"));
const byPath = new Map(directoryTools.map((tool) => [tool.path, tool]));

function DirectoryShortlist({ title, paths }: { title: string; paths: string[] }) {
  const entries = paths.flatMap((path) => {
    const tool = byPath.get(path);
    return tool ? [tool] : [];
  });
  if (!entries.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {entries.map((tool) => (
          <li key={tool.path}>
            <LocaleLink href={tool.path} className="block rounded-full border px-3 py-1.5 text-sm hover:border-primary hover:text-primary">{tool.title}</LocaleLink>
          </li>
        ))}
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
    if (adding) trackToolEvent("favorite_added", { tool_slug: path });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <label className="block space-y-2 text-sm font-medium">
          <span>Search tools</span>
          <Input value={query} maxLength={100} placeholder="For example, PDF or word counter" onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Tool category</span>
          <select aria-label="Tool category" value={category} className="h-10 w-full rounded-md border bg-background px-3" onChange={(event) => setCategory(event.target.value as DirectoryCategory | "all")}>
            <option value="all">All categories</option>
            {DIRECTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {!terms.length && category === "all" && (
        <div className="space-y-4">
          <DirectoryShortlist title="Favorites on this device" paths={favorites.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist title="Recently opened on this device" paths={recent.filter((p) => !disabledSet.has(p))} />
          <DirectoryShortlist title="Popular in the last 30 days among signed-in visitors" paths={popularPaths.filter((p) => !disabledSet.has(p))} />
        </div>
      )}
      <p role="status" className="text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "tool" : "tools"}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tool) => {
          const favorited = favorites.includes(tool.path);
          const Icon =
            tool.category === "Images" ? Image
            : tool.category === "Writing" ? Type
            : tool.category === "Finance" ? Calculator
            : tool.category === "Business" ? Briefcase
            : tool.category === "Education" ? GraduationCap
            : tool.category === "Developer" ? Code2
            : tool.category === "SEO" ? Search
            : tool.category === "India" ? Globe
            : FileText;
          return (
            <Card key={tool.path} className="group relative h-full transition-colors hover:border-primary/40 hover:bg-muted/30">
              <Button type="button" variant="ghost" size="icon" className="absolute right-3 top-3"
                aria-label={`Favorite ${tool.title}`} aria-pressed={favorited} onClick={() => toggleFavorite(tool.path)}>
                <Bookmark aria-hidden="true" className={favorited ? "size-4 fill-current text-primary" : "size-4"} />
              </Button>
              <LocaleLink href={tool.path} className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <CardHeader className="space-y-2">
                  <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {tool.legacySlug ? <ToolHubCardIcon slug={tool.legacySlug} /> : <Icon className="size-5" />}
                  </span>
                  <CardTitle className="text-lg group-hover:text-primary">{tool.title}</CardTitle>
                  <CardDescription className="line-clamp-3 text-sm">{tool.description}</CardDescription>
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
