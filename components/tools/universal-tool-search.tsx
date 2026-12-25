"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { isStorableToolPath } from "@/components/tools/tool-directory-storage";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { withLocalePrefix } from "@/lib/i18n/config";
import { searchToolCatalog, type ToolCatalogEntry } from "@/lib/tools/catalog";
import { VERSE_ICONS } from "@/lib/tools/verse-icons";
import { cn } from "@/lib/utils";

export function UniversalToolSearch({ available, onVisit, savedPaths, onToggleSaved }: {
  available: ToolCatalogEntry[];
  onVisit: (path: string) => void;
  savedPaths: string[];
  onToggleSaved: (path: string) => void;
}) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultLinks = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastTrackedQuery = useRef("");
  const inputId = useId();
  const resultsId = useId();
  const term = query.trim().normalize("NFC");
  const results = useMemo(() => term ? searchToolCatalog(term, 8, available) : [], [term, available]);
  const showResults = open && term.length > 0;

  const recordSearch = useCallback(() => {
    if (!term || term === lastTrackedQuery.current) return;
    lastTrackedQuery.current = term;
    trackToolEvent(results.length ? "search_performed" : "search_no_results", {
      tool_slug: "universal-tool-search",
      module_hub: "home",
      result_count: results.length,
    });
  }, [term, results.length]);

  useEffect(() => {
    if (!term) lastTrackedQuery.current = "";
    if (term.length < 2) return;
    const timer = window.setTimeout(recordSearch, 600);
    return () => window.clearTimeout(timer);
  }, [term, recordSearch]);

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (!formRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  function selectTool(tool: ToolCatalogEntry) {
    recordSearch();
    trackToolEvent("search_result_clicked", { tool_slug: tool.slug, module_hub: tool.verse });
    onVisit(tool.path);
    setOpen(false);
  }

  return (
    <form
      ref={formRef}
      role="search"
      aria-label={isHi ? "टूल खोज" : "Tool search"}
      className="relative w-full"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && showResults) {
          event.preventDefault();
          inputRef.current?.focus();
          setOpen(false);
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const first = results[0];
        if (!first || !showResults) return;
        selectTool(first);
        router.push(withLocalePrefix(first.path, locale));
      }}
    >
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold">{isHi ? "अपना टूल खोजें" : "Find a tool"}</label>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
        <Input
          id={inputId}
          ref={inputRef}
          type="search"
          autoComplete="off"
          maxLength={120}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" || !results.length) return;
            event.preventDefault();
            if (showResults) resultLinks.current[0]?.focus();
            else setOpen(true);
          }}
          placeholder={isHi ? "जैसे 20 KB फ़ोटो, PDF जोड़ना या GST इनवॉइस" : "Try 20 KB photo, merge PDFs, or GST invoice"}
          aria-controls={showResults ? resultsId : undefined}
          className="h-12 rounded-xl bg-background pl-10 pr-12 text-base md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label={isHi ? "खोज साफ़ करें" : "Clear search"}
            className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      {!term && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={isHi ? "खोज के उदाहरण" : "Try a search"}>
          {(isHi
            ? ["PDF जोड़ना", "20 KB फ़ोटो", "इन-हैंड सैलरी"]
            : ["Merge PDFs", "20 KB photo", "Take-home salary"]
          ).map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={() => {
                  setQuery(example);
                  inputRef.current?.focus();
                  setOpen(true);
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Search aria-hidden="true" className="size-3" />{example}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="sr-only">
        {showResults ? (isHi ? `${results.length} टूल मिले।` : `${results.length} tool results.`) : ""}
      </p>
      {showResults && (
        <div id={resultsId} className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border bg-popover p-2 shadow-lg">
          {results.length > 0 ? (
            <ul aria-label={isHi ? "खोज के परिणाम" : "Tool search results"} className="space-y-1">
              {results.map((item, index) => {
                const visual = VERSE_ICONS[item.verse];
                const Icon = visual.icon;
                const saved = savedPaths.includes(item.path);
                return (
                  <li key={item.path} className="flex items-center gap-1">
                    <LocaleLink
                      href={item.path}
                      prefetch={false}
                      ref={(node) => { resultLinks.current[index] = node; }}
                      onClick={() => selectTool(item)}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                        event.preventDefault();
                        const next = index + (event.key === "ArrowDown" ? 1 : -1);
                        if (next < 0) inputRef.current?.focus();
                        else resultLinks.current[next]?.focus();
                      }}
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    >
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", visual.boxClass)} aria-hidden="true">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{item.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{item.description}</span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                    </LocaleLink>
                    {isStorableToolPath(item.path) && (
                      <button
                        type="button"
                        aria-label={isHi ? `${item.name} सहेजें` : `Save ${item.name}`}
                        aria-pressed={saved}
                        onClick={() => onToggleSaved(item.path)}
                        className={cn("grid size-11 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", saved ? "text-primary" : "text-muted-foreground")}
                      >
                        <Bookmark aria-hidden="true" className={cn("size-4", saved && "fill-current")} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="space-y-1 px-3 py-3 text-sm text-muted-foreground">
              <p>{isHi ? "कोई टूल नहीं मिला। दूसरा शब्द आज़माएँ।" : "No matching tool. Try another term."}</p>
              <LocaleLink href="/tools/all" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
                {isHi ? "सभी टूल देखें" : "Browse all tools"}
              </LocaleLink>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
