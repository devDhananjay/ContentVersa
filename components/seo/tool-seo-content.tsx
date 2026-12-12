import Link from "next/link";
import type { ToolGuide } from "@/lib/tools/tool-guide-types";

type Props = {
  guide: ToolGuide;
  /** Optional heading override for the intro block */
  title?: string;
  /** Locale-aware link prefixer; defaults to identity */
  hrefFor?: (path: string) => string;
  className?: string;
};

/**
 * Shared on-page SEO body for tool hubs and high-intent landings.
 * Renders intro, how-to sections, examples, related links, and FAQs.
 * Keep the interactive workbench above this component.
 */
export function ToolSeoContent({ guide, title, hrefFor = (p) => p, className }: Props) {
  return (
    <div className={className ?? "space-y-8"}>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">
          {title ?? "How to get the best result"}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{guide.intro}</p>
      </section>

      {guide.sections.map((section) => (
        <section key={section.heading} className="space-y-2">
          <h3 className="text-lg font-semibold tracking-tight">{section.heading}</h3>
          {section.paragraphs.map((p) => (
            <p key={p.slice(0, 48)} className="text-sm leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
          {section.bullets?.length ? (
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {guide.examples?.length ? (
        <section className="space-y-3">
          <h3 className="text-lg font-semibold tracking-tight">Worked examples</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {guide.examples.map((ex) => (
              <article key={ex.title} className="rounded-xl border bg-muted/20 p-4">
                <h4 className="text-sm font-semibold">{ex.title}</h4>
                <p className="mt-1.5 text-sm text-muted-foreground">{ex.body}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {guide.relatedLinks?.length ? (
        <nav aria-label="Related tools and guides" className="flex flex-wrap gap-x-4 gap-y-2 border-t pt-4">
          {guide.relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={hrefFor(link.href)}
              className="text-sm font-medium text-primary hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}

      {guide.faqs?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">Frequently asked questions</h2>
          <dl className="space-y-3">
            {guide.faqs.map((faq) => (
              <details key={faq.q} className="rounded-lg border p-4">
                <summary className="cursor-pointer font-medium">
                  <dt className="inline">{faq.q}</dt>
                </summary>
                <dd className="mt-2 text-sm text-muted-foreground">{faq.a}</dd>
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
