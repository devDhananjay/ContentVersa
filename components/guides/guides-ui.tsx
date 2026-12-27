"use client";

import Link from "next/link";
import { LocaleLink } from "@/components/i18n/locale-link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Clapperboard,
  Flame,
  Landmark,
  Sparkles,
  Trophy,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  GUIDE_SECTIONS,
  getGuidesBySection,
  guideArticlePath,
  guideSectionPath,
  type GuideSection,
  type GuideSectionSlug,
} from "@/lib/guides/registry";
import { TOP_30_GUIDE_PATHS } from "@/lib/guides/top-30-topics";
import { EVERGREEN_PACK_PATHS } from "@/lib/guides/evergreen-pack-oct2026";
import { HIGH_CPC_PACK_PATHS } from "@/lib/guides/high-cpc-pack-oct2026";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { tf } from "@/lib/i18n/get-dictionary";
import {
  premiumArrow,
  premiumCard,
  premiumIcon,
} from "@/components/blog/premium-suggestion-panel";

const FEATURED_GUIDE_PATHS = [
  ...TOP_30_GUIDE_PATHS,
  ...EVERGREEN_PACK_PATHS,
  ...HIGH_CPC_PACK_PATHS,
];

const SECTION_ICONS: Record<GuideSectionSlug, LucideIcon> = {
  trending: Flame,
  cricket: Trophy,
  schemes: Landmark,
  jobs: Briefcase,
  "ai-tools": Sparkles,
  movies: Clapperboard,
  money: Wallet,
};

export function GuidesSectionGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {GUIDE_SECTIONS.map((section) => (
        <GuideSectionCard key={section.slug} section={section} />
      ))}
    </div>
  );
}

export function GuideSectionCard({ section }: { section: GuideSection }) {
  const { t } = useDictionary();
  const guides = getGuidesBySection(section.slug).slice(0, 2);
  const Icon = SECTION_ICONS[section.slug] ?? BookOpen;
  return (
    <LocaleLink
      href={guideSectionPath(section.slug)}
      prefetch={false}
      className={`${premiumCard} flex-col items-stretch gap-0 p-4 sm:p-5`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`${premiumIcon} size-11`}
          aria-hidden
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <Badge variant="neon" className="w-fit">
            {section.badge}
          </Badge>
          <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">
            {section.shortTitle}
          </h3>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {section.cardSubtext}
          </p>
        </div>
      </div>
      <p className="mt-3 flex-1 text-sm font-normal leading-relaxed text-muted-foreground">
        {section.description}
      </p>
      <ul className="mt-4 space-y-1.5 border-t border-[#ece4d8] pt-3 dark:border-white/10">
        {guides.map((g) => (
          <li key={g.slug} className="truncate text-xs font-medium text-foreground/80">
            {g.shortTitle}
          </li>
        ))}
      </ul>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#94601f] dark:text-[#e8bf87]">
        {t("guidesUi.openSection")} <ArrowRight aria-hidden="true" className={premiumArrow} />
      </span>
    </LocaleLink>
  );
}

export function GuideArticleList({ section }: { section: GuideSection }) {
  const { dict } = useDictionary();
  const guides = getGuidesBySection(section.slug);
  const Icon = SECTION_ICONS[section.slug] ?? BookOpen;
  return (
    <div className="grid grid-cols-1 gap-3">
      {guides.map((guide) => (
        <Link
          key={guide.slug}
          href={guideArticlePath(guide)}
          prefetch
          className={`${premiumCard} items-start gap-3.5 p-4 sm:p-5`}
        >
          <span
            className={`${premiumIcon} mt-0.5`}
            aria-hidden
          >
            <Icon className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {tf(dict, "guidesUi.minRead", { n: guide.readingMinutes })}
              </Badge>
              <span className="text-xs font-normal text-muted-foreground">
                {tf(dict, "guidesUi.updated", { date: guide.updatedLabel })}
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">
              {guide.title}
            </h3>
            <p className="mt-1.5 text-sm font-normal text-muted-foreground">
              {guide.description}
            </p>
          </span>
          <ArrowRight aria-hidden="true" className={`${premiumArrow} mt-1`} />
        </Link>
      ))}
    </div>
  );
}

export function TopThirtyGuidesGrid() {
  const { t } = useDictionary();
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold tracking-tight">
          {t("guidesUi.topGuides")}
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Pillar pages built for how people search — FASTag, EMI, SIP, tax, scams,
          schemes, ITR, term cover, PF withdrawal, and more. Each has FAQ schema
          and links to tools.
        </p>
      </div>
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FEATURED_GUIDE_PATHS.map((item) => (
          <li key={item.href}>
            <LocaleLink
              href={item.href}
              prefetch={false}
              className="flex gap-3 rounded-xl border border-border/60 bg-card p-3 text-sm text-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
              <span className="min-w-0 flex-1">
                <span className="font-medium leading-snug text-foreground">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {item.intent}
                </span>
              </span>
              <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            </LocaleLink>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function GuideRelatedHub({ section }: { section: GuideSection }) {
  const { t } = useDictionary();
  if (!section.relatedHub) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-foreground">
      <div>
        <p className="text-sm font-semibold text-foreground">
          {t("guidesUi.relatedHub")}
        </p>
        <p className="text-sm text-muted-foreground">
          Jump to fresh listings and tools for this topic.
        </p>
      </div>
      <Link href={section.relatedHub.href} prefetch>
        <Button size="sm" className="gap-2">
          {section.relatedHub.label} <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
