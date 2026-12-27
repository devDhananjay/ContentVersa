import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ArrowRight, BookOpen, BriefcaseBusiness, ChartNoAxesCombined, Clapperboard, FileText,
  Film, Landmark, LayoutGrid, Search, SlidersHorizontal, Trophy, Wrench,
} from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { SiteVoiceSearch } from "@/components/search/site-voice-search";
import { LocaleLink } from "@/components/i18n/locale-link";
import { MAX_SITE_QUERY_LENGTH, searchSite, type SiteSearchHit } from "@/lib/search/site-search";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  return buildMetadata({
    title: `${t(dict, "hubs.searchTitle")} | ContentVerse India`,
    description: t(dict, "hubs.searchSub"),
    path: withLocalePrefix("/search", locale),
    keywords: ["ContentVerse search", "HUID", "SIP calculator", "India guides"],
    alternates: buildHreflangAlternates("/search"),
    noIndex: true,
  });
}

function HitCard({ hit, featured = false }: { hit: SiteSearchHit; featured?: boolean }) {
  return (
    <LocaleLink
      href={hit.href}
      locale={hit.locale}
      prefetch={false}
      className={cn(
        "group flex min-w-0 items-start justify-between gap-3 rounded-2xl border bg-card p-4 shadow-[var(--v2-shadow-sm)] transition-colors hover:border-primary/50 sm:p-5",
        featured && "border-primary/40 bg-primary/[0.06]",
      )}
    >
      <div className="min-w-0">
        {hit.badge && (
          <span className="mb-2 inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {hit.badge}
          </span>
        )}
        <h3 className="break-words text-base font-semibold leading-snug group-hover:text-primary">{hit.title}</h3>
        {hit.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{hit.description}</p>}
      </div>
      <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
    </LocaleLink>
  );
}

const SEARCH_GROUPS = [
  { id: "tools", label: "hubs.searchSectionTools", types: ["tool"], icon: Wrench },
  { id: "guides", label: "hubs.searchSectionGuides", types: ["guide"], icon: BookOpen },
  { id: "articles", label: "hubs.searchSectionArticles", types: ["blog"], icon: FileText },
  { id: "jobs", label: "hubs.searchSectionJobs", types: ["job"], icon: BriefcaseBusiness },
  { id: "schemes", label: "hubs.searchSectionSchemes", types: ["scheme"], icon: Landmark },
  { id: "movies", label: "hubs.searchMovies", types: ["movie"], icon: Film },
  { id: "sports", label: "hubs.searchSports", types: ["sport"], icon: Trophy },
  { id: "stocks", label: "hubs.searchStocks", types: ["stock"], icon: ChartNoAxesCombined },
  { id: "reels", label: "hubs.searchReels", types: ["reel"], icon: Clapperboard },
  { id: "pages", label: "hubs.searchSectionPages", types: ["page", "hub"], icon: LayoutGrid },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; type?: string | string[] }>;
}) {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, MAX_SITE_QUERY_LENGTH) : "";

  return (
    <div className="container max-w-5xl pb-16 pt-7 md:pt-10">
      <PageBack href="/" label={t(dict, "common.home")} className="mb-7" />
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {t(dict, "hubs.searchTitle")}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground sm:text-base">{t(dict, "hubs.searchSub")}</p>
      <div className="mt-7 max-w-2xl">
        <SiteVoiceSearch size="hero" initialQuery={q} placeholder={t(dict, "hubs.searchPlaceholder")} />
      </div>

      {q.length >= 2 ? (
        <Suspense key={q} fallback={<p role="status" className="mt-7 text-sm text-muted-foreground">{t(dict, "hubs.searchLoading")}</p>}>
          <SearchResults q={q} type={params.type} locale={locale} />
        </Suspense>
      ) : (
        <div className="mt-8 flex flex-wrap gap-2">
          {t(dict, "hubs.searchExamples").split("|").map((term) => (
            <LocaleLink key={term} href={`/search?q=${encodeURIComponent(term)}`} prefetch={false}
              className="rounded-full border bg-card px-3 py-2 text-sm hover:border-primary/50 hover:text-primary">
              {term}
            </LocaleLink>
          ))}
        </div>
      )}
    </div>
  );
}

async function SearchResults({ q, type, locale }: { q: string; type?: string | string[]; locale: AppLocale }) {
  const dict = getDictionary(locale);
  const result = await searchSite(q, { locale });
  const groups = SEARCH_GROUPS.map((group) => ({
    ...group, hits: result.ranked.filter((hit) => group.types.includes(hit.type)),
  })).filter((group) => group.hits.length > 0);
  const active = groups.find((group) => group.id === type);
  const best = active ? undefined : result.best;
  const hits = (active?.hits ?? result.ranked).filter((hit) => hit.href !== best?.href);
  const filters = [{ id: "", label: "hubs.searchAll", hits: result.ranked, icon: SlidersHorizontal }, ...groups];

  return result.total > 0 ? (
    <>
      <nav aria-label={t(dict, "hubs.searchFilters")} className="mt-7 flex flex-wrap gap-2 border-b pb-5">
        {filters.map(({ id, label, hits: matches, icon: Icon }) => {
          const selected = (active?.id ?? "") === id;
          const search = new URLSearchParams({ q });
          if (id) search.set("type", id);
          return (
            <LocaleLink key={id} href={`/search?${search}`} prefetch={false} scroll={false}
              aria-current={selected ? "page" : undefined}
              className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                selected ? "border-primary/50 bg-primary/10 text-primary" : "bg-card hover:border-primary/50 hover:text-primary")}>
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
              {t(dict, label)}
              <span className="tabular-nums opacity-75">{matches.length}</span>
            </LocaleLink>
          );
        })}
      </nav>
      <p className="mt-5 break-words text-sm text-muted-foreground">“{result.query}”</p>
      {best && (
        <section className="mt-4">
          <h2 className="mb-2.5 text-sm font-semibold">{t(dict, "hubs.searchBest")}</h2>
          <HitCard hit={best} featured />
        </section>
      )}
      {hits.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2.5 text-sm font-semibold">{t(dict, active?.label ?? "hubs.searchMore")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {hits.map((hit) => <HitCard key={hit.href} hit={hit} />)}
          </div>
        </section>
      )}
    </>
  ) : (
    <div className="mt-8 rounded-3xl border bg-card px-5 py-12 text-center">
      <Search aria-hidden="true" className="mx-auto mb-3 size-6 text-primary" />
      <p className="font-display text-2xl font-semibold">{t(dict, "common.emptySearch")}</p>
      <p className="mt-2 text-sm text-muted-foreground">{t(dict, "hubs.searchEmptyHint")}</p>
    </div>
  );
}
