"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Briefcase, ClipboardList, FileCheck2, Landmark } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import type { GovtJobsData } from "@/lib/jobs/data";
import { officialPortalsForCategory } from "@/lib/jobs/official-portals";
import type { SarkariListing } from "@/lib/jobs/types";
import { cn } from "@/lib/utils";

type Feed = Pick<GovtJobsData, "listings" | "source">;
type Category = "jobs" | "results" | "admit-cards";

const SECTIONS = [
  { id: "jobs", title: "jobsBrowseJobs", description: "jobsBrowseJobsDesc", href: "/jobs/govt", icon: Briefcase,
    tone: "bg-amber-500/10 text-amber-800 dark:text-amber-300" },
  { id: "results", title: "jobsOpenResults", description: "jobsBrowseResultsDesc", href: "/results", icon: ClipboardList,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  { id: "admit-cards", title: "jobsBrowseAdmit", description: "jobsBrowseAdmitDesc", href: "/jobs/govt?cat=admit-cards", icon: FileCheck2,
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
] as const;

const GUIDE = {
  title: "jobsBrowseGuide", description: "jobsBrowseGuideDesc", href: "/guides/jobs/how-to-read-sarkari-job-notification",
  icon: BookOpen, tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
};

function normalizeListing({ link, title, last_date }: SarkariListing) {
  if (!link?.trim() || !title?.trim()) return null;

  try {
    const url = new URL(link.trim(), "https://contentverse.co.in");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    if (!link.trim().startsWith("/") && !/^https?:\/\//i.test(link.trim())) return null;
    const host = url.hostname.replace(/^www\./, "");
    const external = host !== "contentverse.co.in";
    return {
      title: title.replace(/\s*\(official\)\s*$/i, "").trim(),
      href: external ? url.href : `${url.pathname}${url.search}${url.hash}`,
      host, external, date: last_date?.trim(),
    };
  } catch {
    return null;
  }
}

function visibleListings(listings: SarkariListing[]) {
  const seen = new Set<string>();
  return listings.flatMap((item) => {
    const row = normalizeListing(item);
    if (!row?.title || seen.has(row.href + row.title)) return [];
    seen.add(row.href + row.title);
    return [row];
  }).slice(0, 3);
}

function PortalList({ category, feed }: { category: Category; feed?: Feed | null }) {
  const { t } = useDictionary();
  const listings = visibleListings(feed?.listings ?? []);
  const fallback = !listings.length || feed?.source === "portals";
  const rows = fallback ? visibleListings(officialPortalsForCategory(category)) : listings;

  return (
    <div id="sarkari-listings">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {t(fallback ? "home.jobsOfficialSources" : feed?.source === "cache" ? "home.jobsCachedSources" : "home.jobsFeedSources")}
      </p>
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {rows.map((row) => {
          const className = "group flex min-h-16 items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-3.5";
          const content = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-semibold leading-snug group-hover:text-primary">{row.title}</span>
                <span className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-xs leading-snug text-muted-foreground">
                  {row.external && (
                    <span className="break-all">{t(fallback ? "home.jobsOfficialSite" : "home.jobsExternalSite")} · {row.host}</span>
                  )}
                  {row.date && <span>{t(category === "jobs" ? "home.jobsLastDate" : "home.jobsListedDate")} {row.date}</span>}
                </span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:text-primary motion-safe:group-hover:translate-x-0.5" />
            </>
          );
          return (
            <li key={row.href + row.title}>
              {row.external ? <a href={row.href} className={className}>{content}</a>
                : <LocaleLink href={row.href} prefetch={false} className={className}>{content}</LocaleLink>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function JobsResultsSection({ jobs, results }: { jobs: Feed | null; results: Feed | null }) {
  const { t } = useDictionary();
  const [category, setCategory] = useState<Category>("jobs");

  return (
    <section id="home-jobs" aria-labelledby="home-jobs-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-10 md:py-14">
      <div className="overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eadfce] bg-amber-500/[0.055] p-5 sm:p-7 dark:border-white/10">
          <div className="flex min-w-0 flex-1 items-start gap-3.5 max-[400px]:basis-full">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-300 sm:size-12">
              <Landmark aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id="home-jobs-title" className="text-balance font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {t("home.jobsTitleBefore")} {t("home.jobsTitleAccent")}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t("home.jobsDesc")}</p>
            </div>
          </div>
          <LocaleLink href="/jobs" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border bg-card px-4 text-sm font-semibold hover:border-primary/45 hover:text-primary">
            {t("home.jobsOpenJobs")} <ArrowRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </div>
        <div className="grid gap-5 p-4 sm:p-7 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-7">
          <div>
            <h3 className="mb-2.5 text-sm font-semibold">{t("home.jobsQuickLinks")}</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {[...SECTIONS, GUIDE].map(({ title, description, href, icon: Icon, tone }) => (
                <li key={href} className="min-w-0">
                  <LocaleLink href={href} prefetch={false} className="group flex h-full min-h-[4.5rem] items-center gap-2.5 rounded-xl border bg-background/60 p-3 hover:border-primary/40 hover:bg-muted/45">
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}>
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-snug group-hover:text-primary">{t(`home.${title}`)}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{t(`home.${description}`)}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 rounded-2xl border bg-muted/40 p-3 sm:p-4">
            <h3 className="text-sm font-semibold">{t("home.jobsPortalDirectory")}</h3>
            <div role="group" aria-label={t("home.jobsPortalDirectory")} className="mb-3 mt-2.5 flex flex-wrap gap-1.5">
              {SECTIONS.map(({ id, title }) => (
                <button key={id} type="button" aria-pressed={category === id} aria-controls="sarkari-listings"
                  onClick={() => setCategory(id)}
                  className={cn("min-h-9 rounded-full border px-2.5 text-xs font-semibold transition-colors",
                    category === id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/45 hover:text-primary")}>
                  {t(`home.${title}`)}
                </button>
              ))}
            </div>
            <PortalList category={category} feed={category === "jobs" ? jobs : category === "results" ? results : null} />
          </div>
        </div>
      </div>
    </section>
  );
}
