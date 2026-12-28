import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  ListChecks,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { ToolRelatedLinks } from "@/components/tools/tool-related-links";
import type { ToolGuide } from "@/lib/tools/tool-guide-types";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";

function pickSectionIcon(heading: string): LucideIcon {
  const h = heading.toLowerCase();
  if (h.includes("step") || h.includes("how to") || h.includes("चरण")) return ListChecks;
  if (h.includes("privacy") || h.includes("safe") || h.includes("security") || h.includes("गोपनीयता")) return ShieldCheck;
  if (h.includes("not guarantee") || h.includes("limit") || h.includes("caution") || h.includes("avoid") || h.includes("error")) return AlertTriangle;
  if (h.includes("quality") || h.includes("tip") || h.includes("best") || h.includes("गुणवत्ता")) return Sparkles;
  return BookOpen;
}

type Props = {
  guide: ToolGuide;
  /** Optional heading override for the intro block */
  title?: string;
  /** Locale-aware link prefixer; defaults to identity */
  hrefFor?: (path: string) => string;
  className?: string;
  showGuideAd?: boolean;
};

/**
 * Shared on-page SEO body for tool hubs and high-intent landings.
 * Renders intro, how-to sections, examples, related links, and FAQs.
 * Keep the interactive workbench above this component.
 */
export function ToolSeoContent({ guide, title, hrefFor = (p) => p, className, showGuideAd = false }: Props) {
  return (
    <div className={className ?? "space-y-8"}>
      <section className="rounded-2xl border border-[#e5d9c7] bg-gradient-to-br from-[hsl(var(--saffron)/0.08)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <div className="flex items-start gap-3">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#20212b] text-[#f4c98d] shadow-sm dark:bg-[#f0c992] dark:text-[#20212b]"
            aria-hidden="true"
          >
            <BookOpen className="size-4" />
          </span>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
              {title ?? "How to get the best result"}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{guide.intro}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {guide.sections.map((section) => {
          const SectionIcon = pickSectionIcon(section.heading);
          return (
            <section
              key={section.heading}
              className="flex flex-col space-y-2.5 rounded-2xl border border-border/75 bg-card p-5 shadow-sm transition-colors hover:border-[#d8b98e]/80 dark:hover:border-white/20"
            >
              <h3 className="flex items-center gap-2 font-display text-base font-bold tracking-tight sm:text-lg">
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#94601f]/10 text-[#94601f] dark:bg-[#f0c992]/15 dark:text-[#e8bf87]"
                  aria-hidden="true"
                >
                  <SectionIcon className="size-4" />
                </span>
                <span>{section.heading}</span>
              </h3>
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 48)} className="text-sm leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
              {section.bullets?.length ? (
                <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>

      {showGuideAd && <InlineDisplayAd placement="tool-guide-break" />}

      {guide.examples?.length ? (
        <section className="space-y-3.5">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight sm:text-xl">
            <Sparkles className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Worked examples</span>
          </h3>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {guide.examples.map((ex) => (
              <article
                key={ex.title}
                className="rounded-2xl border border-[#e5d9c7]/90 bg-gradient-to-br from-card to-muted/25 p-5 shadow-sm transition-colors hover:border-[#d8b98e] dark:border-white/10"
              >
                <h4 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{ex.title}</span>
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ex.body}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {guide.relatedLinks && <ToolRelatedLinks links={guide.relatedLinks} hrefFor={hrefFor} />}

      {guide.faqs?.length ? (
        <section className="space-y-3.5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight sm:text-xl">
            <HelpCircle className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Frequently asked questions</span>
          </h2>
          <dl className="space-y-2.5">
            {guide.faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-sm transition-colors hover:border-[#d8b98e]/80 dark:hover:border-white/20"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  <dt className="text-sm font-semibold sm:text-base">{faq.q}</dt>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <dd className="mt-2.5 border-t border-border/50 pt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </dd>
              </details>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}

/** FAQPage JSON-LD fragment for hub pages that also render ToolSeoContent FAQs. */
export function toolGuideFaqJsonLd(faqs: NonNullable<ToolGuide["faqs"]>, pageUrl: string) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: pageUrl,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
