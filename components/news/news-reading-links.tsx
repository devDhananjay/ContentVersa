import { ArrowRight, Newspaper } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import type { AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import {
  PremiumSuggestionHeader, premiumArrow, premiumCard, premiumIcon, premiumPanel,
} from "@/components/blog/premium-suggestion-panel";

export function NewsReadingLinks({ articles, related, locale = "en" }: {
  articles: { href: string; title: string; excerpt?: string | null }[];
  related: boolean;
  locale?: AppLocale;
}) {
  if (!articles.length) return null;
  const heading = locale === "hi"
    ? (related ? "इस विषय पर और खबरें" : "और ताज़ा खबरें")
    : (related ? "Related news" : "More news");
  return (
    <section aria-label={heading} className={`mt-9 ${premiumPanel}`}>
      <PremiumSuggestionHeader
        title={heading}
        icon={Newspaper}
        hi={locale === "hi"}
        eyebrow={locale === "hi" ? "आगे पढ़ें" : "Continue reading"}
      />
      <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
        {articles.map(({ href, title, excerpt }, index) => (
          <li
            key={href}
            className={`min-w-0 ${articles.length % 2 === 1 && index === articles.length - 1 ? "sm:col-span-2" : ""}`}
          >
            <LocaleLink href={href} prefetch={false} className={cn(premiumCard, "grid min-h-24 grid-cols-[2rem_minmax(0,1fr)_1rem] gap-x-2.5 gap-y-2 p-3 sm:flex sm:gap-3 sm:p-4")}>
              <span className={cn(premiumIcon, "size-8 rounded-lg sm:size-10 sm:rounded-xl")} aria-hidden="true">
                <Newspaper className="size-4 sm:size-[18px]" />
              </span>
              <span className="contents sm:block sm:min-w-0 sm:flex-1 [overflow-wrap:anywhere]">
                <span className="block min-w-0 font-display text-base font-semibold leading-snug text-foreground transition-colors [overflow-wrap:anywhere] group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]">{title}</span>
                {excerpt && <span className="col-span-3 row-start-2 line-clamp-2 text-sm font-normal leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:mt-1.5">{excerpt}</span>}
              </span>
              <ArrowRight className={cn(premiumArrow, "col-start-3 row-start-1")} aria-hidden />
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
