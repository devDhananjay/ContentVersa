"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { SiteSearchHit } from "@/lib/search/site-search";

export function useSiteSearchSuggestions(query: string, enabled: boolean) {
  const [hits, setHits] = React.useState<SiteSearchHit[]>([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);

  React.useEffect(() => {
    const q = query.trim();
    if (!enabled || q.length < 2) {
      setHits([]);
      setOpen(false);
      setActive(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/site-search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { hits: [] }))
        .then((payload: { hits?: SiteSearchHit[] }) => {
          const next = Array.isArray(payload.hits) ? payload.hits : [];
          setHits(next);
          setOpen(next.length > 0);
          setActive(-1);
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setHits([]);
            setOpen(false);
          }
        });
    }, 160);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [enabled, query]);

  return { hits, open, setOpen, active, setActive };
}

export function SearchSuggestionList({
  hits,
  active,
  query,
  onPick,
  className,
}: {
  hits: SiteSearchHit[];
  active: number;
  query: string;
  onPick: () => void;
  className?: string;
}) {
  const locale = useLocale();
  const { t } = useDictionary();
  const router = useRouter();
  if (!hits.length) return null;

  return (
    <div
      role="listbox"
      className={cn(
        "absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 overflow-hidden rounded-2xl border border-border/70 bg-card text-left shadow-[var(--v2-shadow-md)]",
        className,
      )}
    >
      {hits.map((hit, index) => (
        <LocaleLink
          key={`${hit.type}-${hit.href}-${hit.title}`}
          href={hit.href}
          role="option"
          aria-selected={index === active}
          onClick={onPick}
          className={cn(
            "flex flex-col gap-0.5 border-b border-border/50 px-3 py-2.5 last:border-b-0",
            index === active ? "bg-muted" : "hover:bg-muted/70",
          )}
        >
          <span className="flex items-center justify-between gap-3">
            <span className="truncate text-sm font-medium text-foreground">{hit.title}</span>
            {hit.badge ? (
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {hit.badge}
              </span>
            ) : null}
          </span>
          {hit.description ? (
            <span className="line-clamp-1 text-xs text-muted-foreground">{hit.description}</span>
          ) : null}
        </LocaleLink>
      ))}
      <button
        type="button"
        className="w-full px-3 py-2 text-left text-xs font-medium text-primary hover:bg-muted/70"
        onClick={() => {
          onPick();
          router.push(withLocalePrefix(`/search?q=${encodeURIComponent(query.trim())}`, locale));
        }}
      >
        {t("hubs.searchSeeAll")}
      </button>
    </div>
  );
}
