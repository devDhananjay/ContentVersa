"use client";

import { ArrowRight, Compass, Newspaper } from "lucide-react";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { ToolRelatedIcon } from "@/components/tools/tool-related-links";
import { cn } from "@/lib/utils";
import {
  getRelatedHubLinks,
  type RelatedHubId,
} from "@/lib/seo/related-hubs";

const RELATED_NEWS: Partial<Record<RelatedHubId, { category: string; en: string; hi: string }>> = {
  finance: { category: "business", en: "Read business news", hi: "कारोबार की ख़बरें पढ़ें" },
  sports: { category: "sports", en: "Read sports news", hi: "खेल की ख़बरें पढ़ें" },
  cineverse: { category: "entertainment", en: "Read entertainment news", hi: "मनोरंजन की ख़बरें पढ़ें" },
};

type Props = {
  current: RelatedHubId;
  title?: string;
  className?: string;
  /** Wrap in site container (for hub pages without their own container). */
  contained?: boolean;
  /** Show a Multiplex (recommended-style) ad under the links. */
  multiplex?: boolean;
};

/** Crawlable cross-hub links — strengthens internal PageRank between modules. */
export function RelatedHubs({
  current,
  title,
  className,
  contained = false,
  multiplex = true,
}: Props) {
  const { t, locale } = useDictionary();
  const relatedNews = RELATED_NEWS[current];
  const links = getRelatedHubLinks(current);
  if (links.length === 0) return null;
  const heading = title ?? t("hubs.relatedTitle");

  const nav = (
    <nav
      aria-label={heading}
      className={cn("rounded-[1.75rem] border border-[#e5d9c7] bg-card p-6 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] md:p-8 dark:border-white/10 dark:shadow-[0_14px_40px_-28px_rgba(0,0,0,0.75)]", className)}
    >
      <h2 className="mb-4 flex items-center gap-2.5 font-display text-lg font-bold">
        <Compass className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
        <span>{heading}</span>
      </h2>
      <div className="flex flex-wrap gap-2">
        {relatedNews && (
          <LocaleLink
            href={`/news?category=${relatedNews.category}`}
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ece4d8] bg-background px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-[#d8b98e] dark:border-white/10"
          >
            <Newspaper className="size-3.5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            {locale === "hi" ? relatedNews.hi : relatedNews.en}
            <ArrowRight className="size-3.5 opacity-60" aria-hidden />
          </LocaleLink>
        )}
        {links.map((link) => (
          <LocaleLink
            key={link.href}
            href={link.href}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium hover:border-neon-purple/40 hover:text-neon-purple transition-colors"
          >
            <ToolRelatedIcon href={link.href} className="size-4 shrink-0" />
            {link.label}
            <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden />
          </LocaleLink>
        ))}
      </div>
      {multiplex ? <MultiplexAd className="mt-6" /> : null}
    </nav>
  );

  if (contained) {
    return <div className="container py-8 md:py-10">{nav}</div>;
  }
  return nav;
}
