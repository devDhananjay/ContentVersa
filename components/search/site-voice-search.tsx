"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VoiceSearchButton } from "@/components/search/voice-search-button";
import { SearchSuggestionList, useSiteSearchSuggestions } from "@/components/search/search-suggestions";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { useVoiceSearch } from "@/lib/hooks/use-voice-search";
import { cn } from "@/lib/utils";

type SiteVoiceSearchProps = {
  placeholder?: string;
  /** Where to navigate on submit / voice final. Default `/search`. */
  searchPath?: string;
  /** Live filter callback (e.g. news desk) — still navigates if `navigateOnSubmit`. */
  onQueryChange?: (query: string) => void;
  /** Auto-navigate when voice finishes. Default true. */
  navigateOnVoice?: boolean;
  navigateOnSubmit?: boolean;
  size?: "hero" | "bar";
  coloredBorder?: boolean;
  className?: string;
  inputClassName?: string;
  initialQuery?: string;
  /** Controlled query (e.g. news desk trending chips). */
  value?: string;
};

export function SiteVoiceSearch({
  placeholder = "Search…",
  searchPath = "/search",
  onQueryChange,
  navigateOnVoice = true,
  navigateOnSubmit = true,
  size = "bar",
  coloredBorder = false,
  className,
  inputClassName,
  initialQuery = "",
  value,
}: SiteVoiceSearchProps) {
  const router = useRouter();
  const locale = useLocale();
  const { t } = useDictionary();
  const [query, setQuery] = React.useState(value ?? initialQuery);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const searchBase = searchPath.split("?")[0] || "/search";
  const suggestionsEnabled = searchBase === "/search";
  const suggestions = useSiteSearchSuggestions(query, suggestionsEnabled);
  const { setOpen } = suggestions;

  React.useEffect(() => {
    setQuery(value ?? initialQuery);
  }, [value, initialQuery]);

  React.useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [setOpen]);

  const navigateTo = React.useCallback(
    (raw: string) => {
      const q = raw.trim();
      const path = q ? `${searchBase}?q=${encodeURIComponent(q)}` : searchBase;
      router.push(withLocalePrefix(path, locale));
    },
    [router, searchBase, locale]
  );

  const voice = useVoiceSearch({
    lang: locale === "hi" ? "hi-IN" : "en-IN",
    onFinal: (transcript) => {
      const q = transcript.trim();
      setQuery(q);
      onQueryChange?.(q);
      if (suggestionsEnabled) suggestions.remember(q);
      if (navigateOnVoice) navigateTo(q);
    },
  });

  const displayValue =
    voice.listening && voice.interim ? voice.interim : query;

  const isHero = size === "hero";
  const showColoredBorder = isHero || coloredBorder;

  function openActiveSuggestion() {
    const hit = suggestions.hits[suggestions.active];
    if (!hit) return false;
    suggestions.remember(query);
    setOpen(false);
    router.push(withLocalePrefix(hit.href, hit.locale ?? locale));
    return true;
  }

  return (
    <div ref={rootRef} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} className={cn("relative w-full", suggestions.open && "z-20", className)}>
      <form
        role="search"
        action={navigateOnSubmit ? withLocalePrefix(searchBase, locale) : undefined}
        onSubmit={(e) => {
          e.preventDefault();
          if (suggestions.open && suggestions.active >= 0 && openActiveSuggestion()) return;
          const q = query.trim();
          onQueryChange?.(q);
          setOpen(false);
          if (navigateOnSubmit) {
            if (suggestionsEnabled) suggestions.remember(q);
            navigateTo(q);
          }
        }}
        className={cn("relative group w-full", isHero && "mx-auto")}
      >
        {showColoredBorder ? (
          <div
            aria-hidden="true"
            data-search-colored-border=""
            className="pointer-events-none absolute -inset-[1.25px] overflow-hidden rounded-full opacity-80 transition-all duration-300 group-focus-within:-inset-[1.75px] group-focus-within:opacity-100 group-focus-within:shadow-[0_0_16px_-4px_rgba(139,92,246,0.3)]"
          >
            <div className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2">
              <div
                className="h-full w-full animate-[spin_6s_linear_infinite] motion-reduce:animate-none"
                style={{
                  background:
                    "conic-gradient(from 0deg, #F59E0B 0deg, #F43F5E 72deg, #8B5CF6 144deg, #0EA5E9 216deg, #10B981 288deg, #F59E0B 360deg)",
                }}
              />
            </div>
          </div>
        ) : null}
        <div className="relative z-[1] rounded-full bg-card dark:bg-[#191b24]">
          <Search
            className={cn(
              "absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground",
              isHero ? "left-4 h-4 w-4" : "h-4 w-4"
            )}
          />
          <Input
            name="q"
            value={displayValue}
            onChange={(e) => {
              const v = e.target.value;
              setQuery(v);
              if (suggestionsEnabled) suggestions.show();
              onQueryChange?.(v.trim());
            }}
            onKeyDown={suggestions.onKeyDown}
            onFocus={suggestionsEnabled ? suggestions.show : undefined}
            data-site-search-input=""
            maxLength={suggestionsEnabled ? 80 : undefined}
            placeholder={
              voice.listening ? "Listening… speak now" : placeholder
            }
            autoComplete="off"
            aria-label={t("common.search")}
            {...suggestions.combobox}
            className={cn(
              voice.listening && "ring-0",
              isHero
                ? "h-10 rounded-full bg-card pl-11 pr-36 text-base shadow-[0_1px_0_hsl(0_0%_100%/0.7)_inset,0_14px_36px_-20px_hsl(235_30%_20%/0.32)] backdrop-blur-xl transition-shadow focus-visible:shadow-[0_1px_0_hsl(0_0%_100%/0.7)_inset,0_16px_40px_-18px_hsl(var(--primary)/0.28)] sm:h-11 sm:pl-12 sm:pr-40 sm:text-sm dark:bg-[#191b24]"
                : "h-11 rounded-full pl-10 pr-36 text-base sm:text-sm",
              showColoredBorder && "border-transparent py-0 focus-visible:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 max-md:placeholder-shown:pb-0.5 max-md:placeholder:text-[13px]",
              inputClassName
            )}
          />
          <div
            className={cn(
              "absolute top-1/2 flex -translate-y-1/2 items-center gap-0.5",
              "right-1.5"
            )}
          >
            <VoiceSearchButton
              supported={voice.supported}
              listening={voice.listening}
              size="sm"
              onToggle={() => {
                if (voice.listening) voice.stop();
                else voice.start();
              }}
            />
            {isHero ? (
              <Button
                type="submit"
                size="sm"
                variant="default"
                className="h-8 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-transform hover:bg-foreground/90 active:scale-[0.98]"
              >
                {t("common.search")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="sm"
                variant="gradient"
                className="h-8 rounded-full px-3 text-xs"
              >
                {t("common.search")}
              </Button>
            )}
          </div>
        </div>
        {suggestionsEnabled && suggestions.open ? (
          <SearchSuggestionList suggestions={suggestions} query={query} />
        ) : null}
      </form>
      {voice.error ? (
        <p
          className={cn(
            "mt-2 text-xs text-destructive",
            isHero ? "text-center" : "text-left"
          )}
          role="status"
        >
          {voice.error}
        </p>
      ) : voice.listening ? (
        <p
          className={cn(
            "mt-2 text-xs text-muted-foreground",
            isHero ? "text-center" : "text-left"
          )}
          role="status"
        >
          Listening… speak your search
        </p>
      ) : null}
    </div>
  );
}
