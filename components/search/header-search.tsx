"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestions = useSiteSearchSuggestions(query, true);
  const { setOpen } = suggestions;

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      const input = inputRef.current?.getClientRects().length
        ? inputRef.current
        : document.querySelector<HTMLInputElement>("[data-site-search-input]");
      if (input) {
        input.focus();
        input.select();
      } else {
        router.push(withLocalePrefix("/search", locale));
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onShortcut);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onShortcut);
    };
  }, [locale, router, setOpen]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hit = suggestions.open ? suggestions.hits[suggestions.active] : undefined;
    const next = query.trim();
    const path = hit?.href ?? (next ? `/search?q=${encodeURIComponent(next)}` : "/search");
    suggestions.remember(next);
    setOpen(false);
    router.push(withLocalePrefix(path, hit?.locale ?? locale));
  }

  return (
    <>
      <div ref={rootRef} className="relative hidden min-[1400px]:block" onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
        <form action={withLocalePrefix("/search", locale)} onSubmit={submit} className="relative" role="search">
          <Search aria-hidden="true" className={cn("pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2", immersive ? "text-white/70" : "text-muted-foreground")} />
          <input
            ref={inputRef}
            name="q"
            value={query}
            onChange={(event) => { setQuery(event.target.value); suggestions.show(); }}
            onKeyDown={suggestions.onKeyDown}
            onFocus={suggestions.show}
            placeholder={t("common.search")}
            aria-label={t("hubs.searchTitle")}
            aria-keyshortcuts="Control+K Meta+K"
            {...suggestions.combobox}
            autoComplete="off"
            maxLength={80}
            className={cn(
              "h-9 w-44 rounded-full border bg-background/80 pl-8 pr-12 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
              immersive && "border-white/20 bg-white/10 text-white placeholder:text-white/60",
            )}
          />
          <kbd aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border px-1 text-[10px] text-muted-foreground">⌘ K</kbd>
        </form>
        {suggestions.open && <SearchSuggestionList suggestions={suggestions} query={query} className="left-auto right-0 w-96" />}
      </div>
      <LocaleLink href="/search" aria-label={t("hubs.searchTitle")} className={cn(
        "inline-flex size-11 items-center justify-center rounded-full xl:size-9 min-[1400px]:hidden",
        immersive ? "text-white/90 hover:bg-white/10" : "text-foreground hover:bg-muted",
      )}>
        <Search aria-hidden="true" className="size-4" />
      </LocaleLink>
    </>
  );
}
