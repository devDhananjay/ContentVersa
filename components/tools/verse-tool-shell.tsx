import Link from "next/link";
import { notFound } from "next/navigation";
import { Server, ShieldCheck } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PageBack } from "@/components/site/page-back";
import { RelatedToolsNav } from "@/components/tools/related-tools-nav";
import { TopicClusterLinks } from "@/components/seo/topic-cluster-links";
import { getTopicClusterForTool } from "@/lib/seo/topic-clusters";
import { ToolFeedback } from "@/components/tools/tool-feedback";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE } from "@/lib/seo";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import type { VerseToolMeta } from "@/lib/tools/verse-types";

export async function VerseToolShell({
  tool,
  hubTitle,
  hubPath,
  related,
  children,
}: {
  tool: VerseToolMeta;
  hubTitle: string;
  hubPath: string;
  related: Array<{ slug: string; title: string }>;
  children: React.ReactNode;
}) {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, tool.hub, tool.slug)) {
    notFound();
  }
  const activeRelated = related
    .filter((r) => isToolActiveInFlags(flags, tool.hub, r.slug))
    .map((r) => ({ slug: r.slug, title: r.title }));
  const canonicalUrl = `${SITE.url}${hubPath}/${tool.slug}`;
  const visual = resolveHubVisual(`${hubPath}/${tool.slug}`);
  const ToolHeaderIcon = visual.icon;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: canonicalUrl,
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
        { "@type": "ListItem", position: 3, name: hubTitle, item: `${SITE.url}${hubPath}` },
        { "@type": "ListItem", position: 4, name: tool.title, item: canonicalUrl },
      ],
    },
    ...(tool.faqs?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: tool.faqs.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ]
      : []),
  ];

  return (
    <div className="container max-w-4xl space-y-8 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={hubPath} label={hubTitle} />

      <header className="space-y-2.5">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <Link href="/tools" className="hover:underline">Tools</Link>
          {" / "}
          <Link href={hubPath} className="hover:underline">{hubTitle}</Link>
          {" / "}
          <span className="text-foreground">{tool.title}</span>
        </nav>
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={`mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${visual.boxClass}`}
          >
            <ToolHeaderIcon className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              {tool.title}
            </h1>
            <p className="text-muted-foreground">{tool.description}</p>
          </div>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          {tool.processing === "server" ? (
            <Server className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          )}
          <span>
            {tool.processing === "server"
              ? "Processed securely on request without storing your inputs."
              : "Processed locally in your browser — no login required."}
            {" · "}Last reviewed <time dateTime={tool.lastUpdated}>{tool.lastUpdated}</time>
          </span>
        </p>
        <ToolVisitorCount name={tool.title} path={`${hubPath}/${tool.slug}`} />
      </header>

      <ToolSearchPerformance path={`${hubPath}/${tool.slug}`} />
      {children}

      {tool.adEligible !== false && <BandAd slotKey="horizontal" />}

      {tool.ymylKind && <YmylDisclaimer kind={tool.ymylKind} />}

      {tool.disclaimer && (
        <aside className="rounded-xl border border-border/60 bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Important note:</strong> {tool.disclaimer}
        </aside>
      )}

      {(tool.formula || tool.assumptions?.length) && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">How this calculation works</h2>
          {tool.formula && (
            <p className="rounded-lg border bg-muted/30 px-4 py-3 font-mono text-xs sm:text-sm">
              {tool.formula}
            </p>
          )}
          {tool.assumptions?.length ? (
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {tool.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </section>
      )}

      {tool.examples?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Worked examples</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {tool.examples.map((ex) => (
              <Card key={ex.title}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{ex.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {ex.body}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {tool.adEligible !== false && <HubAdSense className="!px-0" />}

      {tool.faqs?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          <div className="space-y-3">
            {tool.faqs.map((faq) => (
              <Card key={faq.q}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{faq.q}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {faq.a}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {tool.sources?.length ? (
        <section className="space-y-2 text-xs text-muted-foreground">
          <h2 className="text-sm font-semibold text-foreground">Official references</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {tool.sources.map((src) => (
              <li key={src.href}>
                <a href={src.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RelatedToolsNav hubTitle={hubTitle} hubPath={hubPath} items={activeRelated} />
      {(() => {
        const cluster = getTopicClusterForTool(tool.slug);
        return cluster ? <TopicClusterLinks cluster={cluster} currentHref={`${hubPath}/${tool.slug}`} /> : null;
      })()}
      <ToolFeedback toolSlug={tool.slug} moduleHub={tool.hub} />
    </div>
  );
}
