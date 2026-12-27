"use client";

import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { ToolRelatedIcon } from "@/components/tools/tool-related-links";
import {
  PremiumSuggestionHeader,
  premiumArrow,
  premiumCard,
  premiumIcon,
  premiumPanel,
} from "@/components/blog/premium-suggestion-panel";
import {
  TOPIC_CLUSTERS,
  getTopicClusterLinks,
  type TopicCluster,
} from "@/lib/seo/topic-clusters";

/** Crawlable internal links for a hand-curated topic cluster. */
export function TopicClusterLinks({
  cluster,
  currentHref,
  heading,
}: {
  cluster: TopicCluster;
  currentHref?: string;
  heading?: string;
}) {
  const { t } = useDictionary();
  const headingText = heading ?? t("topicUi.inThisTopic");
  const links = getTopicClusterLinks(cluster, currentHref);
  if (!links.length) return null;

  return (
    <section className={premiumPanel} aria-label={`${headingText}: ${cluster.title}`}>
      <PremiumSuggestionHeader
        title={`${headingText}: ${cluster.title}`}
        description={cluster.description}
        icon={Layers}
        eyebrow={t("topicUi.inThisTopic")}
      />
      <ul className="flex flex-wrap gap-2.5 p-4 sm:p-6">
        <li>
          <Link
            href={cluster.pillarHref}
            prefetch={false}
            className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-[#20212b] bg-[#20212b] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#343542] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-[#f0c992]/40 dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]"
          >
            <ToolRelatedIcon href={cluster.pillarHref} className="size-3.5 shrink-0 text-[#f4c98d] dark:text-[#20212b]" />
            {cluster.pillarLabel}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
          </Link>
        </li>
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              prefetch={false}
              className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] px-4 py-2 text-xs font-semibold text-foreground/85 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:text-foreground hover:shadow-[0_6px_16px_-10px_rgba(112,76,32,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none dark:border-white/10 dark:from-white/[0.05] dark:to-white/[0.02] dark:hover:border-[#d8b98e]/50"
            >
              <ToolRelatedIcon href={link.href} className="size-3.5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Compact strip of all clusters — for hubs like /guides and /tools. */
export function TopicClustersHubStrip({
  title = "Topic clusters",
  subtitle = "Hand-picked pillars with tools, guides, and related reading — not doorway pages.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const { t } = useDictionary();

  return (
    <section className={premiumPanel} aria-label={title}>
      <PremiumSuggestionHeader
        title={title}
        description={subtitle}
        icon={Layers}
        eyebrow={t("topicUi.inThisTopic")}
      />
      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        {TOPIC_CLUSTERS.map((c) => (
          <Link
            key={c.id}
            href={c.pillarHref}
            prefetch={false}
            className={`${premiumCard} flex-col items-start gap-3 p-4`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className={premiumIcon} aria-hidden="true">
                <ToolRelatedIcon href={c.pillarHref} className="size-[18px]" />
              </span>
              <ArrowRight className={premiumArrow} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">
                {c.title}
              </p>
              <p className="mt-1.5 text-xs font-normal leading-relaxed text-muted-foreground line-clamp-2">
                {c.description}
              </p>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94601f] dark:text-[#e8bf87]">
              {t("topicUi.openPillar")}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
