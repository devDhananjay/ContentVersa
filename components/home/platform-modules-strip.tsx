"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowRight, BookOpen, Briefcase, Clapperboard, Compass, Film,
  Gem, Medal, PenLine, Sparkles, TrendingUp, Wallet, Wrench, type LucideIcon,
} from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import type { HomeModulePreviews } from "@/lib/home/module-previews";
import { cn } from "@/lib/utils";

const GROUPS = [
  { id: "live", label: "groupLive", description: "groupLiveSub" },
  { id: "verse", label: "groupVerse", description: "groupVerseSub" },
  { id: "tools", label: "groupTools", description: "groupToolsSub" },
  { id: "read", label: "groupRead", description: "groupReadSub" },
] as const;
type Group = (typeof GROUPS)[number]["id"];
type Filter = Group | "all";

type ModuleLink = { label: string; href: string };
type ModuleCard = {
  group: Group;
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: string;
  previewKey?: "sports" | "finance" | "gold";
  shortcuts?: ModuleLink[];
};

const MODULES: ModuleCard[] = [
  { group: "live", name: "modSportsName", description: "modSportsDesc", href: "/sports", icon: Medal,
    tone: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-200", previewKey: "sports" },
  { group: "live", name: "modFinanceName", description: "modFinanceDesc", href: "/finance", icon: TrendingUp,
    tone: "bg-primary/10 text-primary", previewKey: "finance" },
  { group: "live", name: "modJobsName", description: "modJobsDesc", href: "/jobs", icon: Briefcase,
    tone: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    shortcuts: [{ label: "moduleGovtJobs", href: "/jobs/govt" }, { label: "modulePrivateJobs", href: "/jobs/private" }] },
  { group: "verse", name: "modMoneyverseName", description: "modMoneyverseDesc", href: "/moneyverse", icon: Wallet,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    shortcuts: [{ label: "moduleScreenshot", href: "/moneyverse/screenshot-scan" }, { label: "moduleBankStatement", href: "/moneyverse/bank-statement-analyzer" }] },
  { group: "verse", name: "modGoldverseName", description: "modGoldverseDesc", href: "/goldverse", icon: Gem,
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300", previewKey: "gold",
    shortcuts: [{ label: "moduleHuid", href: "/huid-verification" }] },
  { group: "tools", name: "modAiName", description: "modAiDesc", href: "/ai", icon: Sparkles,
    tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    shortcuts: [{ label: "moduleBankPdf", href: "/ai?mode=bank-statement" }, { label: "moduleResume", href: "/ai?mode=resume" }, { label: "moduleScreenshot", href: "/ai?mode=screenshot" }] },
  { group: "tools", name: "modToolsName", description: "modToolsDesc", href: "/tools", icon: Wrench,
    tone: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    shortcuts: [{ label: "moduleIfsc", href: "/tools/ifsc-finder" }, { label: "moduleWeather", href: "/tools/weather" }, { label: "moduleEmi", href: "/tools/emi-calculator" }, { label: "moduleNearby", href: "/tools/nearby-places" }] },
  { group: "read", name: "modGuidesName", description: "modGuidesDesc", href: "/guides", icon: BookOpen,
    tone: "bg-primary/10 text-primary",
    shortcuts: [{ label: "moduleSchemes", href: "/guides/schemes" }, { label: "moduleTrending", href: "/guides/trending" }, { label: "moduleJobGuides", href: "/guides/jobs" }] },
  { group: "read", name: "modArticlesName", description: "modArticlesDesc", href: "/blogs", icon: Compass,
    tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
  { group: "read", name: "modReelsName", description: "modReelsDesc", href: "/reels", icon: Film,
    tone: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
  { group: "read", name: "modCineName", description: "modCineDesc", href: "/cineverse", icon: Clapperboard,
    tone: "bg-primary/10 text-primary" },
];

const FILTERS = [...GROUPS.map(({ id, label }) => ({ id, label })), { id: "all", label: "modulesEyebrow" }] as const;

function ModuleCardView({ module, previews, translate }: {
  module: ModuleCard;
  previews?: HomeModulePreviews;
  translate: (key: string) => string;
}) {
  const Icon = module.icon;
  const preview = module.previewKey && previews?.[module.previewKey];
  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border bg-card p-4 shadow-[var(--v2-shadow-sm)] transition-colors hover:border-primary/35 sm:p-5">
      <LocaleLink href={module.href} prefetch={false} className="grid flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
        <span className={cn("grid size-10 place-items-center rounded-xl", module.tone)}>
          <Icon aria-hidden="true" className="size-[1.125rem]" />
        </span>
        <div className="min-w-0">
          <h4 className="text-base font-semibold leading-snug group-hover:text-primary">{translate(module.name)}</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{translate(module.description)}</p>
          {preview && (
            <p className="mt-2 w-fit rounded-md bg-muted/75 px-2 py-1 text-xs leading-snug tabular-nums">
              {preview}
              {module.previewKey === "gold" && previews?.goldIndicative && ` · ${translate("moduleEstimate")}`}
            </p>
          )}
        </div>
        <ArrowRight aria-hidden="true" className="mt-1 size-4 text-muted-foreground group-hover:text-primary" />
      </LocaleLink>
      {module.shortcuts?.length ? (
        <ul className="mt-3 flex flex-wrap gap-1.5 border-t pt-3">
          {module.shortcuts.map(({ label, href }) => (
            <li key={href}>
              <LocaleLink href={href} prefetch={false} className="inline-flex min-h-8 items-center rounded-full border bg-background/70 px-2.5 text-xs font-medium hover:border-primary/45 hover:text-primary">
                {translate(label)}
              </LocaleLink>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export function PlatformModulesStrip({ previews }: { previews?: HomeModulePreviews }) {
  const { t } = useDictionary();
  const translate = (key: string) => t(`home.${key}`);
  const [filter, setFilter] = useState<Filter>("live");

  useEffect(() => {
    function syncHash() {
      const match = FILTERS.find(({ id }) => window.location.hash === `#modules-${id}`);
      if (match) setFilter(match.id);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  function select(next: Filter) {
    setFilter(next);
    const url = new URL(window.location.href);
    url.hash = `modules-${next}`;
    window.history.replaceState(window.history.state, "", url);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = FILTERS.length - 1;
    const next = { ArrowLeft: (index + last) % FILTERS.length, ArrowRight: (index + 1) % FILTERS.length, Home: 0, End: last }[
      event.key as "ArrowLeft" | "ArrowRight" | "Home" | "End"
    ];
    if (next === undefined) return;
    event.preventDefault();
    const id = FILTERS[next].id;
    select(id);
    document.getElementById(`module-filter-${id}`)?.focus();
  }

  return (
    <section id="explore-modules" aria-labelledby="platform-modules-heading" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-10 md:py-16">
      <div className="rounded-[1.75rem] border border-[#e5d9c7] bg-card p-4 shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] sm:p-7 md:p-8 dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              {t("home.modulesEyebrow")}
            </p>
            <h2 id="platform-modules-heading" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("home.modulesTitle")} <span className="text-[#94601f] dark:text-[#f0c992]">{t("home.modulesTitleBrand")}</span>
            </h2>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{t("home.modulesSub")}</p>
        <div role="tablist" aria-label={t("home.modulesEyebrow")} className="mt-5 flex flex-wrap gap-2 border-b pb-4">
          {FILTERS.map(({ id, label }, index) => (
            <button key={id} id={`module-filter-${id}`} type="button" role="tab" aria-selected={filter === id}
              aria-controls={`modules-${id}`} tabIndex={filter === id ? 0 : -1}
              onClick={() => select(id)} onKeyDown={(event) => navigateTabs(event, index)}
              className={cn("min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:text-sm",
                filter === id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/45 hover:text-foreground")}>
              {translate(label)}
            </button>
          ))}
        </div>
        <div id="modules-all" role={filter === "all" ? "tabpanel" : undefined}
          aria-labelledby={filter === "all" ? "module-filter-all" : undefined}
          className={cn("pt-5 scroll-mt-[calc(var(--site-header-offset)+1rem)]", filter === "all" && "space-y-5")}>
          {GROUPS.map((group) => (
            <div key={group.id} id={`modules-${group.id}`} hidden={filter !== "all" && filter !== group.id}
              role={filter === "all" ? undefined : "tabpanel"}
              aria-labelledby={filter === "all" ? undefined : `module-filter-${group.id}`}
              className="scroll-mt-[calc(var(--site-header-offset)+1rem)]">
              <h3 className="text-sm font-semibold text-muted-foreground">
                {translate(filter === "all" ? group.label : group.description)}
              </h3>
              <div className={cn(
                "mt-2.5 grid gap-2.5 md:grid-cols-2",
                group.id === "live" && "lg:grid-cols-3",
                group.id === "read" && "2xl:grid-cols-4",
              )}>
                {MODULES.filter((module) => module.group === group.id).map((module) => (
                  <ModuleCardView key={module.href} module={module} previews={previews} translate={translate} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <PenLine aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1 basis-48">
            <p className="font-semibold">{t("home.publishTitle")}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{t("home.publishSub")}</p>
          </div>
          <LocaleLink href="/dashboard/create" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background hover:bg-foreground/90">
            {t("home.publishCta")} <ArrowRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}
