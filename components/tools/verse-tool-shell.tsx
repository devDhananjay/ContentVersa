import { ToolNextSteps } from "@/components/tools/tool-next-steps";
import { notFound } from "next/navigation";
import { AlertCircle, BookOpen, Calculator, ArrowRight, HelpCircle, Server, ShieldCheck, Sparkles } from "lucide-react";
import { ToolWorkspaceHeader } from "./tool-workspace-header";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { getAdDensity } from "@/lib/ads/density";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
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
import {
  MAX_ADDITIONAL_RELATED_TOOLS,
  MAX_RELATED_TOOLS,
  selectRelatedTools,
} from "@/lib/tools/select-related-tools";
import { ToolDetailedGuide } from "./tool-detailed-guide";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import type { VerseToolMeta } from "@/lib/tools/verse-types";

export async function VerseToolShell({
  tool,
  hubTitle,
  hubPath,
  related,
  moreRelated,
  children,
  locale = "en",
}: {
  tool: VerseToolMeta;
  hubTitle: string;
  hubPath: string;
  related: Array<{ slug: string; title: string }>;
  moreRelated?: Array<{ slug: string; title: string }>;
  children: React.ReactNode;
  locale?: AppLocale;
}) {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, tool.hub, tool.slug)) {
    notFound();
  }
  // ORIGINAL FULL TOOL SUGGESTIONS — saved for restoration after increasing server RAM.
  // To restore: replace the limited selection below with the commented code,
  // and replace the current <RelatedToolsNav> with the commented one below.
  // For Business and Finance, the original pages showed only their curated lists.
  // To show every tool there too, pass moreRelated (the full category list) as related.
  //
  // const activeRelated = related
  //   .filter((r) => isToolActiveInFlags(flags, tool.hub, r.slug))
  //   .map((r) => ({ slug: r.slug, title: r.title }));
  //
  // <RelatedToolsNav hubTitle={hubTitle} hubPath={hubPath} items={activeRelated} />

  const availableRelated = related.filter((r) =>
    isToolActiveInFlags(flags, tool.hub, r.slug)
  );
  const totalLimit = MAX_RELATED_TOOLS + MAX_ADDITIONAL_RELATED_TOOLS;
  let selectedRelated: typeof availableRelated;
  if (moreRelated) {
    // Preserve the curated suggestions used by Business and Finance.
    const seen = new Set([tool.slug, ...availableRelated.map((r) => r.slug)]);
    const extra = moreRelated.filter((r) => {
      if (seen.has(r.slug) || !isToolActiveInFlags(flags, tool.hub, r.slug)) return false;
      seen.add(r.slug);
      return true;
    });
    const primary = availableRelated.slice(0, totalLimit);
    selectedRelated = [
      ...primary,
      ...selectRelatedTools(tool, extra, totalLimit - primary.length),
    ];
  } else {
    selectedRelated = selectRelatedTools(tool, availableRelated, totalLimit);
  }
  const activeRelated = selectedRelated.slice(0, MAX_RELATED_TOOLS).map((r) => ({
    slug: r.slug,
    title: r.title,
  }));
  const additionalRelated = selectedRelated.slice(MAX_RELATED_TOOLS).map((r) => ({
    slug: r.slug,
    title: r.title,
  }));
  const detailLocale = locale === "hi" ? "hi" : await getRequestLocale();
  const hi = locale === "hi";
  const toolsLabel = hi ? "टूल्स" : "Tools";
  const toolsPath = withLocalePrefix("/tools", locale);
  const localizedHub = withLocalePrefix(hubPath, locale);
  const canonicalPath = withLocalePrefix(`${hubPath}/${tool.slug}`, locale);
  const canonicalUrl = `${SITE.url}${canonicalPath}`;
  const visual = resolveHubVisual(`${hubPath}/${tool.slug}`);
  const ToolHeaderIcon = visual.icon;
  const effectiveFaqs =
    tool.faqs?.length
      ? tool.faqs
      : [
          {
            q: hi ? `${tool.title} का उपयोग कैसे करें?` : `How does ${tool.title} work?`,
            a: hi
              ? `${tool.description} बस ऊपर दिए गए फ़ील्ड में अपने मान दर्ज करें — परिणाम तुरंत स्क्रीन पर दिख जाते हैं।`
              : `${tool.description} Enter your values in the inputs above to see instant results, charts, and shareable summaries.`,
          },
          {
            q: hi ? "क्या मेरा डेटा सुरक्षित है?" : "Is my data stored or sent to any server?",
            a:
              tool.processing === "server"
                ? hi
                  ? "यह टूल केवल आवश्यक गणना के लिए सुरक्षित सर्वर प्रोसेसिंग का उपयोग करता है और आपकी व्यक्तिगत जानकारी स्थायी रूप से सहेजता नहीं है।"
                  : "This tool uses secure server processing only to compute your request and does not permanently store personal inputs."
                : hi
                  ? "नहीं। सभी गणनाएँ पूरी तरह आपके ब्राउज़र में लोकल रूप से होती हैं; कोई भी डेटा सर्वर पर नहीं भेजा जाता।"
                  : "No. Calculations run 100% locally in your browser — your inputs are never uploaded or stored on any server.",
          },
          {
            q: hi ? "क्या मैं परिणाम साझा या प्रिंट कर सकता हूँ?" : "Can I share, export, or print the result?",
            a: hi
              ? "हाँ, आप परिणाम को कॉपी कर सकते हैं, WhatsApp पर भेज सकते हैं, शेयर लिंक बना सकते हैं, CSV डाउनलोड कर सकते हैं या प्रिंट / PDF के रूप में सहेज सकते हैं।"
              : "Yes. You can copy the summary, generate a shareable URL, send results on WhatsApp, download a CSV report, or print/save as PDF.",
          },
        ];

  const adEligible = tool.adEligible !== false;
  const fullGuideAds = adEligible && getAdDensity() !== "minimal";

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
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: effectiveFaqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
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

      {adEligible && <BandAd slotKey="horizontal" placement="tool-after-workspace" />}

      {tool.ymylKind && <YmylDisclaimer kind={tool.ymylKind} />}

      {tool.disclaimer && (
        <aside className="flex items-start gap-2.5 rounded-xl border border-[#e5d9c7] bg-[#faf7f1]/70 p-4 text-xs leading-relaxed text-muted-foreground dark:border-white/10 dark:bg-muted/30">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          <p><strong className="text-foreground">Important note:</strong> {tool.disclaimer}</p>
        </aside>
      )}

      {(tool.formula || tool.assumptions?.length) && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
            <Calculator className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>{hi ? "गणना कैसे होती है" : "How this calculation works"}</span>
          </h2>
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
          <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
            <Sparkles className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Worked examples</span>
          </h2>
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

      <ToolGuideLayout rail={fullGuideAds}>
        <ToolDetailedGuide
          tool={tool}
          hubTitle={hubTitle}
          hubPath={hubPath}
          locale={detailLocale}
          showGuideAd={fullGuideAds}
        />
      </ToolGuideLayout>

      {fullGuideAds && <HubAdSense className="!px-0" />}

      {effectiveFaqs.length ? (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
            <HelpCircle className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>{hi ? "अक्सर पूछे जाने वाले प्रश्न (FAQs)" : "Frequently asked questions"}</span>
          </h2>
          <div className="space-y-3">
            {effectiveFaqs.map((faq) => (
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
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BookOpen className="size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Official references</span>
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {tool.sources.map((src) => (
              <li key={src.href}>
                <a href={src.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  {src.label}
                  <ArrowRight className="size-3 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RelatedToolsNav
        hubTitle={hubTitle}
        hubPath={hubPath}
        items={activeRelated}
        additionalItems={additionalRelated}
        showViewAll
      />
      {(() => {
        const cluster = getTopicClusterForTool(tool.slug);
        return cluster ? <TopicClusterLinks cluster={cluster} currentHref={`${hubPath}/${tool.slug}`} /> : null;
      })()}
      <ToolVisitorCount name={tool.title} path={`${hubPath}/${tool.slug}`} />
      <ToolShareActions title={tool.title} path={canonicalPath} />
      <ToolFeedback toolSlug={tool.slug} moduleHub={tool.hub} />
      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
