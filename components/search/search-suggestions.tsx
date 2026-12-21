"use client";

import * as React from "react";
import { ArrowRight, Clock3, Search } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { cn } from "@/lib/utils";
import type { SiteSearchHit } from "@/lib/search/site-search";

const RECENT_KEY = "cv-recent-site-searches";
const suggestionCache = new Map<string, { hits: SiteSearchHit[]; expires: number }>();

function readRecent(): string[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter((item): item is string => typeof item === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function useSiteSearchSuggestions(query: string, enabled: boolean) {
  const locale = useLocale();
  const id = React.useId();
  const q = query.trim();
  const [response, setResponse] = React.useState<{ query: string; locale: string; hits: SiteSearchHit[]; failed?: boolean }>();
  const [recent, setRecent] = React.useState<string[]>([]);
  const [visible, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const current = response?.query === q && response.locale === locale ? response : undefined;
  const open = enabled && visible && (q.length !== 1 || recent.length > 0);
  const hits = q.length >= 2 ? current?.hits ?? [] : [];

  React.useEffect(() => {
    if (!open || q.length < 2 || current) return;
    const controller = new AbortController();
    const cacheKey = `${locale}:${q.toLowerCase()}`;
    const cached = suggestionCache.get(cacheKey);
    if (cached && cached.expires > Date.now()) {
      setResponse({ query: q, locale, hits: cached.hits });
      return;
    }
    const timer = window.setTimeout(async () => {
      let timedOut = false;
      const timeout = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 4500);
      try {
        const url = new URLSearchParams({ q, locale });
        async function fetchHits() {
          const result = await fetch(`/api/site-search?${url}`, { signal: controller.signal });
          if (!result.ok) throw new Error("Search request failed");
          const payload: { hits: SiteSearchHit[] } = await result.json();
          return payload.hits;
        }
        let hits = await fetchHits();
        if (!hits.length && q.length >= 4) {
          url.set("scope", "movies");
          hits = await fetchHits();
        }
        if (!controller.signal.aborted) {
          if (hits.length) {
            const oldest = suggestionCache.keys().next().value;
            if (suggestionCache.size >= 40 && oldest !== undefined) suggestionCache.delete(oldest);
            suggestionCache.set(cacheKey, { hits, expires: Date.now() + 30_000 });
          }
          setResponse({ query: q, locale, hits });
        }
      } catch {
        if (timedOut || !controller.signal.aborted) setResponse({ query: q, locale, hits: [], failed: true });
      } finally {
        window.clearTimeout(timeout);
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [current, locale, open, q]);

  function show() {
    if (response?.failed) setResponse(undefined);
    setRecent(readRecent());
    setActive(-1);
    setOpen(true);
  }

  function remember(raw: string) {
    const term = raw.trim().slice(0, 80);
    if (term.length < 2) return;
    const next = [term, ...readRecent().filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(0, 5);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Search remains available when browser storage is disabled.
    }
    setRecent(next);
  }

  function clearRecent() {
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // The current panel can still clear its local state.
    }
    setRecent([]);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (!open || !hits.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => event.key === "ArrowDown"
        ? (index + 1) % hits.length
        : index <= 0 ? hits.length - 1 : index - 1);
    }
  }

  React.useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id, open]);

  return {
    id, open, hits, recent, active,
    pending: q.length >= 2 && !current,
    failed: current?.failed ?? false,
    onKeyDown, setOpen, show, remember, clearRecent,
    combobox: enabled ? {
      role: "combobox" as const,
      "aria-expanded": open && hits.length > 0,
      "aria-autocomplete": "list" as const,
      "aria-controls": open && hits.length > 0 ? id : undefined,
      "aria-activedescendant": open && hits[active] ? `${id}-${active}` : undefined,
    } : {},
  };
}

export function SearchSuggestionList({ suggestions, query, className }: {
  suggestions: ReturnType<typeof useSiteSearchSuggestions>;
  query: string;
  className?: string;
}) {
  const { t } = useDictionary();
  const { id, hits, active, recent, pending, failed, setOpen, remember, clearRecent } = suggestions;
  const q = query.trim();
  const searchHref = (term: string) => `/search?q=${encodeURIComponent(term)}`;
  const examples = t("hubs.searchExamples", "Compress PDF|SIP calculator|Sarkari jobs").split("|");
  const idle = q.length < 2;

  return (
    <div
      onMouseDown={(event) => {
        // Safari can blur the input before dispatching the click on a suggestion.
        if (event.button === 0 && (event.target as Element).closest("a, button")) event.preventDefault();
      }}
      className={cn(
        "absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border bg-popover text-left text-popover-foreground shadow-[var(--v2-shadow-lg)]",
        className,
      )}
    >
      {idle ? (
        <div className="p-3">
          {recent.length > 0 && (
            <>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{t("hubs.searchRecent")}</p>
                <button type="button" onClick={clearRecent} className="rounded px-2 py-1 text-xs text-primary hover:bg-muted">{t("hubs.searchClear")}</button>
              </div>
              <ul className="mb-3">
                {recent.map((term) => (
                  <li key={term}>
                    <LocaleLink href={searchHref(term)} prefetch={false} onClick={() => { remember(term); setOpen(false); }}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted">
                      <Clock3 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{term}</span>
                    </LocaleLink>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mb-2 text-xs font-semibold text-muted-foreground">{t("hubs.searchTry")}</p>
          <div className="flex flex-wrap gap-2">
            {examples.map((term) => (
              <LocaleLink key={term} href={searchHref(term)} prefetch={false}
                onClick={() => { remember(term); setOpen(false); }}
                className="rounded-full border px-3 py-1.5 text-xs hover:border-primary/50 hover:text-primary">
                {term}
              </LocaleLink>
            ))}
          </div>
        </div>
      ) : (
        <>
          {hits.length ? (
            <div id={id} role="listbox" aria-label={t("hubs.searchSuggestions")} className="max-h-[min(42vh,20rem)] overflow-y-auto overscroll-contain p-1.5">
              {hits.map((hit, index) => (
                <LocaleLink key={hit.href} id={`${id}-${index}`} href={hit.href} locale={hit.locale}
                  prefetch={false} role="option" aria-selected={index === active}
                  onClick={() => { remember(q); setOpen(false); }}
                  className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", index === active ? "bg-muted" : "hover:bg-muted/70")}>
                  <Search aria-hidden="true" className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{hit.title}</span>
                    {hit.description && <span className="block truncate text-xs text-muted-foreground">{hit.description}</span>}
                  </span>
                  {hit.badge && <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{hit.badge}</span>}
                </LocaleLink>
              ))}
            </div>
          ) : (
            <p role="status" className="px-4 py-3 text-sm text-muted-foreground">
              {t(pending ? "hubs.searchLoading" : failed ? "hubs.searchUnavailable" : "hubs.searchNoSuggestions")}
            </p>
          )}
          <LocaleLink href={searchHref(q)} prefetch={false} onClick={() => { remember(q); setOpen(false); }}
            className="flex items-center justify-between gap-2 border-t px-4 py-2.5 text-sm font-medium text-primary hover:bg-muted/70">
            {t("hubs.searchSeeAll")}
            <ArrowRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </>
      )}
    </div>
  );
}
