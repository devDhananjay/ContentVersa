import { ToolNextSteps } from "@/components/tools/tool-next-steps";
import { notFound } from "next/navigation";
import { Server, ShieldCheck } from "lucide-react";
import { ToolWorkspaceHeader } from "./tool-workspace-header";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PageBack } from "@/components/site/page-back";
import { RelatedToolsNav } from "@/components/tools/related-tools-nav";
import { TopicClusterLinks } from "@/components/seo/topic-cluster-links";
import { getTopicClusterForTool } from "@/lib/seo/topic-clusters";
import { ToolFeedback } from "@/components/tools/tool-feedback";
import { ToolShareActions } from "@/components/tools/tool-share-actions";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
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
  locale = "en",
}: {
  tool: VerseToolMeta;
  hubTitle: string;
  hubPath: string;
  related: Array<{ slug: string; title: string }>;
  children: React.ReactNode;
  locale?: AppLocale;
}) {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, tool.hub, tool.slug)) {
    notFound();
  }
  const activeRelated = related
    .filter((r) => isToolActiveInFlags(flags, tool.hub, r.slug))
    .map((r) => ({ slug: r.slug, title: r.title }));
  const hi = locale === "hi";
  const toolsLabel = hi ? "टूल्स" : "Tools";
  const toolsPath = withLocalePrefix("/tools", locale);
  const localizedHub = withLocalePrefix(hubPath, locale);
  const canonicalPath = withLocalePrefix(`${hubPath}/${tool.slug}`, locale);
  const canonicalUrl = `${SITE.url}${canonicalPath}`;
  const visual = resolveHubVisual(`${hubPath}/${tool.slug}`);
  const ToolHeaderIcon = visual.icon;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: canonicalUrl,
      inLanguage: locale,
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: hi ? "होम" : "Home", item: hi ? `${SITE.url}/hi` : SITE.url },
        { "@type": "ListItem", position: 2, name: toolsLabel, item: `${SITE.url}${toolsPath}` },
        { "@type": "ListItem", position: 3, name: hubTitle, item: `${SITE.url}${localizedHub}` },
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
    <div className="container max-w-5xl space-y-5 py-5 sm:space-y-7 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={hubPath} label={hubTitle} />

      <ToolWorkspaceHeader
        title={tool.title}
        description={tool.description}
        path={canonicalPath}
        category={hubTitle}
        icon={<ToolHeaderIcon />}
        detail={(
          <p className="inline-flex items-start gap-1.5">
            {tool.processing === "server" ? <Server className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
            <span>
              {tool.processing === "server"
                ? hi ? "इस काम के लिए सर्वर की ज़रूरत है।" : "Uses the server to complete this action."
                : hi ? "गणना आपके ब्राउज़र में होती है। लॉगिन की ज़रूरत नहीं है।" : "Processed locally in your browser."}
              {" · "}{hi ? "आख़िरी समीक्षा" : "Last reviewed"} <time dateTime={tool.lastUpdated}>{tool.lastUpdated}</time>
            </span>
          </p>
        )}
      />
      <div className="tool-workspace-body space-y-5">{children}</div>
      <ToolNextSteps path={`${hubPath}/${tool.slug}`} />
      <ToolSearchPerformance path={`${hubPath}/${tool.slug}`} />

      {tool.adEligible !== false && <BandAd slotKey="horizontal" />}

      {tool.ymylKind && <YmylDisclaimer kind={tool.ymylKind} />}

      {tool.disclaimer && (
        <aside className="rounded-xl border border-border/60 bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Important note:</strong> {tool.disclaimer}
        </aside>
      )}

      {(tool.formula || tool.assumptions?.length) && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{hi ? "गणना कैसे होती है" : "How this calculation works"}</h2>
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
      <ToolVisitorCount name={tool.title} path={`${hubPath}/${tool.slug}`} />
      <ToolShareActions title={tool.title} path={canonicalPath} />
      <ToolFeedback toolSlug={tool.slug} moduleHub={tool.hub} />
    </div>
  );
}
