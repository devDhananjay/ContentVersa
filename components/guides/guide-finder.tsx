"use client";

import { useState } from "react";
import { ArrowRight, Clock3, Search } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { Input } from "@/components/ui/input";
import { scoreSearchHaystack } from "@/lib/search/smart-match";

export type GuideFinderItem = {
  href: string;
  title: string;
  keywords: string;
  minutes: number;
  topic: string;
};

const suggestions = [
  { query: "SIP", hi: "SIP" },
  { query: "Government schemes", hi: "सरकारी योजनाएँ" },
  { query: "SSC", hi: "SSC" },
  { query: "OTT", hi: "OTT" },
];

export function GuideFinder({ guides, featured, hi }: { guides: GuideFinderItem[]; featured: GuideFinderItem[]; hi: boolean }) {
  const [query, setQuery] = useState("");
  const search = query.trim();
  const matches = search ? guides.map((guide) => ({
    guide, score: scoreSearchHaystack(guide.keywords, search) + scoreSearchHaystack(guide.title, search),
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score) : [];
  const visible = search ? matches.slice(0, 6).map(({ guide }) => guide) : featured;

  return (
    <section aria-labelledby="guide-finder-heading" className="rounded-3xl border bg-card p-4 shadow-[var(--v2-shadow-md)] sm:p-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-8">
        <div className="space-y-3">
          <label id="guide-finder-heading" htmlFor="guide-finder" className="block font-display text-2xl font-semibold tracking-tight">
            {hi ? "गाइड खोजें" : "Find a guide"}
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="guide-finder" type="search" maxLength={80} className="h-12 bg-muted/25 pl-10"
              placeholder={hi ? "विषय, योजना या परीक्षा" : "Search by topic, scheme or exam"} value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button key={item.query} type="button" aria-pressed={search === item.query} onClick={() => setQuery(item.query)}
                className="min-h-11 rounded-full border bg-background px-3 text-sm font-medium hover:border-foreground/40 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                {hi ? item.hi : item.query}
              </button>
            ))}
          </div>
          <p className="sr-only" role="status">{search ? `${matches.length} ${hi ? "गाइड मिले" : "matching guides"}` : ""}</p>
        </div>
        <div className="min-w-0 rounded-2xl border bg-muted/20 px-3 sm:px-4">
          <h2 className="pt-3 text-sm font-semibold">{search ? (hi ? "खोज के नतीजे" : "Matching guides") : (hi ? "पढ़ना शुरू करें" : "Start reading")}</h2>
          {visible.length ? (
            <ul className="divide-y divide-border/70">
              {visible.map((guide) => (
                <li key={guide.href}>
                  <LocaleLink href={guide.href} prefetch={false} className="group flex min-h-14 min-w-0 items-center gap-3 rounded-lg py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold group-hover:underline">{guide.title}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        {guide.topic}
                        <span className="inline-flex items-center gap-1"><Clock3 aria-hidden="true" className="size-3" />{guide.minutes} {hi ? "मिनट" : "min"}</span>
                      </p>
                    </div>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                  </LocaleLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className="pb-3 pt-2 text-sm text-muted-foreground">
              <p>{hi ? "मेल खाती गाइड नहीं मिली। कोई दूसरा विषय खोजें।" : "No matching guides. Try a shorter topic."}</p>
              <button type="button" className="min-h-11 font-semibold text-foreground underline underline-offset-4" onClick={() => setQuery("")}>
                {hi ? "खोज हटाएँ" : "Clear search"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
