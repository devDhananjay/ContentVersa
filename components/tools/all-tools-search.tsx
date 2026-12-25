"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { VoiceSearchButton } from "@/components/search/voice-search-button";
import { Input } from "@/components/ui/input";
import { useVoiceSearch } from "@/lib/hooks/use-voice-search";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { AppLocale } from "@/lib/i18n/config";
import { getUnifiedToolCatalog, searchToolCatalog } from "@/lib/tools/catalog";

export function AllToolsSearch({ locale, disabledPaths }: { locale: AppLocale; disabledPaths: string[] }) {
  const isHi = locale === "hi";
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const lastRecorded = useRef("");
  const voice = useVoiceSearch({
    lang: isHi ? "hi-IN" : "en-IN",
    onFinal: (transcript) => setQuery(transcript.trim()),
  });
  const term = (voice.listening && voice.interim ? voice.interim : query).trim().normalize("NFC");
  const available = useMemo(() => {
    const disabled = new Set(disabledPaths);
    return getUnifiedToolCatalog().filter(({ path }) => !disabled.has(path));
  }, [disabledPaths]);
  const results = useMemo(
    () => term ? searchToolCatalog(term, available.length, available) : [],
    [term, available],
  );
  const resultCount = results.length;

  const recordSearch = useCallback(() => {
    if (!term || lastRecorded.current === term) return;
    lastRecorded.current = term;
    trackToolEvent(resultCount ? "search_performed" : "search_no_results", {
      module_hub: "all-tools",
      tool_slug: "tools/all",
      result_count: resultCount,
    });
  }, [term, resultCount]);

  useEffect(() => {
    if (!term) lastRecorded.current = "";
    if (term.length < 2) return;
    const timer = window.setTimeout(recordSearch, 600);
    return () => window.clearTimeout(timer);
  }, [term, recordSearch]);

  const status = resultCount
    ? (isHi ? `${resultCount} टूल मिले` : `${resultCount} ${resultCount === 1 ? "tool" : "tools"} found`)
    : (isHi ? "कोई टूल नहीं मिला। दूसरा शब्द लिखें या नीचे कोई श्रेणी चुनें।" : "No matching tools. Try a different term or choose a category below.");

  return (
    <div className="space-y-3">
      <label htmlFor="catalog-search" className="block text-sm font-semibold">
        {isHi ? "सभी टूल में खोजें" : "Search all tools"}
      </label>
      <div className="relative max-w-2xl">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
        <Input
          id="catalog-search"
          ref={inputRef}
          type="search"
          value={query}
          maxLength={120}
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={
            voice.listening
              ? (isHi ? "बोलें… सुन रहा हूँ" : "Listening… speak tool name")
              : (isHi ? "जैसे 20 KB फोटो, पीडीएफ जोड़ना या GST इनवॉइस" : "Try 20 KB photo, PDF merge, or GST invoice")
          }
          className="h-12 bg-background pl-9 pr-24 [&::-webkit-search-cancel-button]:appearance-none"
        />
        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
          {query && (
            <button
              type="button"
              aria-label={isHi ? "खोज साफ़ करें" : "Clear search"}
              className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
          <VoiceSearchButton
            supported={voice.supported}
            listening={voice.listening}
            size="sm"
            onToggle={() => (voice.listening ? voice.stop() : voice.start())}
          />
        </div>
      </div>
      <p role="status" className={term ? "text-sm text-muted-foreground" : "sr-only"}>{term ? status : ""}</p>
      {resultCount > 0 && (
        <ul aria-label={isHi ? "खोज के परिणाम" : "Search results"} className="max-h-80 space-y-1 overflow-y-auto rounded-xl border border-border/70 bg-background p-2">
          {results.map(({ path, name, slug, description }) => (
            <li key={path}>
              <LocaleLink
                href={path}
                locale={locale}
                prefetch={false}
                onClick={() => {
                  recordSearch();
                  trackToolEvent("search_result_clicked", { module_hub: "all-tools", tool_slug: slug });
                }}
                className="group flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="min-w-0 space-y-0.5">
                  <span className="block text-sm font-semibold group-hover:text-primary">{name}</span>
                  <span className="block text-xs text-muted-foreground">{description}</span>
                </span>
                <ArrowRight aria-hidden="true" className="ml-auto size-4 shrink-0 text-primary" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
