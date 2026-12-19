import { ArrowRight } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getArticleNextSteps, localizeArticleNextStep } from "@/lib/seo/article-next-steps";
import type { AppLocale } from "@/lib/i18n/config";

export function ArticleNextSteps({
  category,
  isNews,
  locale,
}: {
  category?: string | null;
  isNews: boolean;
  locale: AppLocale;
}) {
  const isHi = locale === "hi";
  const steps = getArticleNextSteps(category, isNews).map((step) => localizeArticleNextStep(step, locale));

  return (
    <section className="mt-10 rounded-3xl border bg-card p-5 md:p-6" aria-labelledby="article-next-steps">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
        {isHi ? "आगे पढ़ें या इस्तेमाल करें" : "Keep going"}
      </p>
      <h2 id="article-next-steps" className="mt-1 font-display text-xl font-bold">
        {isHi ? "इस विषय से जुड़े गाइड और टूल" : "Guides and tools for this topic"}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {steps.map((step) => (
          <LocaleLink
            key={step.href}
            href={step.href}
            className="group rounded-2xl border border-border/70 bg-background/70 p-4 transition hover:border-primary/40"
          >
            <span className="flex items-center justify-between gap-3 text-sm font-semibold">
              {step.label}
              <ArrowRight aria-hidden="true" className="size-4 text-primary transition group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">{isHi ? "गाइड, टूल या हब खोलें" : step.hint}</span>
          </LocaleLink>
        ))}
      </div>
    </section>
  );
}
