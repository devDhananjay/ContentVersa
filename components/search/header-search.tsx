"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { SearchSuggestionList, useSiteSearchSuggestions } from "@/components/search/search-suggestions";
import { withLocalePrefix } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function HeaderSearch({ immersive = false }: { immersive?: boolean }) {
  const router = useRouter();
  const locale = useLocale();
  const { t } = useDictionary();
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const suggestions = useSiteSearchSuggestions(query, true);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) suggestions.setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [suggestions.setOpen]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hit = suggestions.hits[suggestions.active];
    if (suggestions.open && hit) {
      suggestions.setOpen(false);
      router.push(withLocalePrefix(hit.href, locale));
      return;
    }
    const next = query.trim();
    const path = next ? `/search?q=${encodeURIComponent(next)}` : "/search";
    suggestions.setOpen(false);
    router.push(withLocalePrefix(path, locale));
  }

  return (
    <>
      <div ref={rootRef} className="relative hidden min-[1400px]:block">
        <form onSubmit={submit} className="relative" role="search">
          <Search aria-hidden="true" className={cn("pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2", immersive ? "text-white/70" : "text-muted-foreground")} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (!suggestions.open) return;
              if (event.key === "ArrowDown") {
                event.preventDefault();
                suggestions.setActive((current) => (current + 1) % suggestions.hits.length);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                suggestions.setActive((current) => (current <= 0 ? suggestions.hits.length - 1 : current - 1));
              } else if (event.key === "Escape") {
                suggestions.setOpen(false);
              }
            }}
            onFocus={() => {
              if (suggestions.hits.length) suggestions.setOpen(true);
            }}
            placeholder={t("common.search")}
            aria-label={t("common.search")}
            aria-autocomplete="list"
            aria-expanded={suggestions.open}
            autoComplete="off"
            className={cn(
              "h-9 w-44 rounded-full border bg-background/80 pl-8 pr-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus:w-64",
              immersive && "border-white/20 bg-white/10 text-white placeholder:text-white/60",
            )}
          />
        </form>
        {suggestions.open ? (
          <SearchSuggestionList
            hits={suggestions.hits}
            active={suggestions.active}
            query={query}
            onPick={() => suggestions.setOpen(false)}
            className="left-auto right-0 w-80"
          />
        ) : null}
      </div>
      <LocaleLink
        href="/search"
        aria-label={t("common.search")}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full xl:size-9 min-[1400px]:hidden",
          immersive ? "text-white/90 hover:bg-white/10" : "text-foreground hover:bg-muted",
        )}
      >
        <Search aria-hidden="true" className="size-4" />
      </LocaleLink>
    </>
  );
}
