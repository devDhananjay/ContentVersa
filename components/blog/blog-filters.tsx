"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FilterButton } from "@/components/ui/filter-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/lib/data/categories";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { cn } from "@/lib/utils";

const SORT_KEYS = [
  { value: "trending", labelKey: "blog.sortTrending", fallback: "Trending" },
  { value: "trending_week", labelKey: "blog.sortTrendingWeek", fallback: "Trending this week" },
  { value: "most_read_today", labelKey: "blog.sortMostRead", fallback: "Most read today" },
  { value: "latest", labelKey: "blog.sortLatest", fallback: "Latest" },
  { value: "liked", labelKey: "blog.sortLiked", fallback: "Most Liked" },
  { value: "viewed", labelKey: "blog.sortViewed", fallback: "Most Viewed" },
  { value: "editor", labelKey: "blog.sortEditor", fallback: "Editor's Choice" },
] as const;

export function BlogFilters({
  defaultQuery = "",
  defaultCategory = "",
  defaultSort = "trending",
}: {
  defaultQuery?: string;
  defaultCategory?: string;
  defaultSort?: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const { t } = useDictionary();
  const [q, setQ] = React.useState(defaultQuery);

  // Keep search box in sync when URL changes (back/forward, chip clears)
  React.useEffect(() => {
    setQ(defaultQuery);
  }, [defaultQuery]);

  const setParams = React.useCallback(
    (patch: Record<string, string | undefined>) => {
      const next = new URLSearchParams(sp?.toString() || "");
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      // Reset page when filters change (keep limit)
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      router.push(qs ? `/blogs?${qs}` : "/blogs");
    },
    [router, sp]
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    setQ(trimmed);
    setParams({ q: trimmed || undefined });
  };

  const activeCategory = defaultCategory;
  const activeSort = defaultSort || "trending";

  return (
    <div className="mb-6 space-y-4">
      <form
        onSubmit={onSubmit}
        className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("blog.searchPlaceholder")}
            className="h-11 pl-9 text-sm"
          />
          {q ? (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setParams({ q: undefined });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={t("common.clearAll")}
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          ) : null}
        </div>
        <div className="flex gap-2 shrink-0">
          <Select
            value={activeSort}
            onValueChange={(v) => setParams({ sort: v === "trending" ? undefined : v })}
          >
            <SelectTrigger className="h-11 w-full text-sm sm:w-44">
              <SelectValue placeholder={t("blog.sortTrending")} />
            </SelectTrigger>
            <SelectContent>
              {SORT_KEYS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {t(s.labelKey, s.fallback)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FilterButton size="sm">{t("common.apply")}</FilterButton>
        </div>
      </form>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          type="button"
          onClick={() => setParams({ category: undefined })}
          aria-pressed={!activeCategory}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            !activeCategory
              ? "bg-foreground text-background border-foreground"
              : "bg-card hover:border-foreground/40"
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-3.5 shrink-0" />
          {t("common.all")}
        </button>
        {CATEGORIES.map((c) => {
          const active = activeCategory === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={active}
              onClick={() =>
                setParams({ category: active ? undefined : c.slug })
              }
              className={cn(
                "shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                active
                  ? "bg-gradient-to-r text-white border-transparent shadow-neon " +
                    c.color
                  : "bg-card hover:border-foreground/40"
              )}
            >
              {t(`categories.${c.slug}`, c.name)}
            </button>
          );
        })}
      </div>

      {(activeCategory || defaultQuery || (activeSort && activeSort !== "trending")) && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {t("common.filters")}
          {activeCategory ? (
            <span className="ml-1 font-medium text-foreground">
              {t(
                `categories.${activeCategory}`,
                CATEGORIES.find((c) => c.slug === activeCategory)?.name || activeCategory
              )}
            </span>
          ) : null}
          {defaultQuery ? (
            <span className="ml-1 font-medium text-foreground">
              · “{defaultQuery}”
            </span>
          ) : null}
          {activeSort && activeSort !== "trending" ? (
            <span className="ml-1 font-medium text-foreground">
              ·{" "}
              {(() => {
                const s = SORT_KEYS.find((x) => x.value === activeSort);
                return s ? t(s.labelKey, s.fallback) : activeSort;
              })()}
            </span>
          ) : null}
          <FilterButton
            action="clear"
            size="sm"
            className="ml-1"
            onClick={() => {
              setQ("");
              router.push("/blogs");
            }}
          >
            {t("common.clearAll")}
          </FilterButton>
        </div>
      )}
    </div>
  );
}
