import { ArrowUpRight } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import type { AppLocale } from "@/lib/i18n/config";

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
    <section aria-label={heading} className="mt-9 border-t border-border pt-6">
      <h2 className="mb-2 font-display text-xl font-bold tracking-tight">{heading}</h2>
      <ul className="divide-y divide-border">
        {articles.map(({ href, title, excerpt }) => (
          <li key={href}>
            <LocaleLink href={href} prefetch={false} className="group flex items-start justify-between gap-4 rounded-md py-4">
              <div>
                <p className="font-semibold leading-snug group-hover:underline">{title}</p>
                {excerpt && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{excerpt}</p>}
              </div>
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
