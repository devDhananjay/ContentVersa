"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, WifiOff, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { searchToolCatalog } from "@/lib/tools/catalog";
import { VERSE_ICONS } from "@/lib/tools/verse-icons";

export function UniversalToolSearch({
  placeholderEn = "Search 150+ tools (e.g. compress image 20kb, CDS photo, jewellery bill, JSON, GST invoice)…",
  placeholderHi = "150+ टूल खोजें (जैसे 20kb फोटो, CDS फॉर्म, ज्वेलरी बिल, GST इनवॉइस)…",
}: {
  placeholderEn?: string;
  placeholderHi?: string;
}) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTrackedQuery = useRef("");

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchToolCatalog(query, 8);
  }, [query]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3 || trimmed === lastTrackedQuery.current) return;
    const timer = setTimeout(() => {
      lastTrackedQuery.current = trimmed;
      trackToolEvent(results.length > 0 ? "search_performed" : "search_no_results", {
        tool_slug: "universal-tool-search",
        module_hub: "tools",
        result_count: results.length,
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [query, results.length]);

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={isHi ? placeholderHi : placeholderEn}
          aria-label={isHi ? "यूनिवर्सल टूल खोज" : "Search all ContentVerse tools"}
          className="h-12 rounded-2xl border-border/80 bg-background/95 pl-10 pr-10 text-sm shadow-sm"
        />
        {query ? (
          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      {open && query.trim().length > 0 && (
        <div
          role="region"
          aria-label="Tool search results"
          className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 max-h-80 overflow-auto rounded-2xl border border-border bg-popover p-2 shadow-xl"
        >
          {results.length > 0 ? (
            <ul className="space-y-1">
              {results.map((item) => {
                const visual = VERSE_ICONS[item.verse];
                const ItemIcon = visual.icon;
                return (
                <li key={item.id}>
                  <LocaleLink
                    href={item.path}
                    onClick={() => {
                      trackToolEvent("search_result_clicked", { tool_slug: item.slug, module_hub: item.verse });
                      setOpen(false);
                    }}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-muted"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${visual.boxClass}`}
                        aria-hidden="true"
                      >
                        <ItemIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.offlineCapable && (
                        <Badge variant="outline" className="hidden gap-1 text-[10px] sm:inline-flex">
                          <WifiOff className="h-2.5 w-2.5" /> Offline
                        </Badge>
                      )}
                      <Badge variant="secondary" className="text-[10px] capitalize">
                        {item.verse}
                      </Badge>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </LocaleLink>
                </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-3 py-4 text-center text-xs text-muted-foreground">
              {isHi
                ? "कोई सीधा टूल नहीं मिला — /tools या /search पर सभी टूल्स और गाइड देखें।"
                : "No direct tool match. Browse all 150+ utilities on /tools or try broader keywords."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
