"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary, useLocale } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function HeaderSearch({ immersive = false }: { immersive?: boolean }) {
  const router = useRouter();
  const locale = useLocale();
  const { t } = useDictionary();
  const [query, setQuery] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    const path = next ? `/search?q=${encodeURIComponent(next)}` : "/search";
    router.push(withLocalePrefix(path, locale));
  }

  return (
    <>
      <form onSubmit={submit} className="relative hidden min-[1400px]:block" role="search">
        <Search aria-hidden="true" className={cn("pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2", immersive ? "text-white/70" : "text-muted-foreground")} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("common.search")}
          aria-label={t("common.search")}
          className={cn(
            "h-9 w-40 rounded-full border bg-background/80 pl-8 pr-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
            immersive && "border-white/20 bg-white/10 text-white placeholder:text-white/60",
          )}
        />
      </form>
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
