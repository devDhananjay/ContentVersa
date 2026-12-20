import {
  toolBreadcrumbJsonLd,
  toolFaqJsonLd,
  toolWebAppJsonLd,
} from "@/lib/tools/tools-seo";
import type { ToolDef } from "@/lib/tools/registry";
import { getHindiLegacyTool } from "@/lib/tools/hindi-legacy-tools";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { SITE } from "@/lib/seo";

export async function ToolJsonLd({ tool }: { tool: ToolDef }) {
  const hindi = await getRequestLocale() === "hi" ? getHindiLegacyTool(tool.slug) : undefined;
  const url = `${SITE.url}/hi/tools/${tool.slug}`;
  const blocks = hindi ? [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: hindi.title,
      description: hindi.description,
      url,
      inLanguage: "hi-IN",
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "होम", item: `${SITE.url}/hi` },
        { "@type": "ListItem", position: 2, name: "टूल्स", item: `${SITE.url}/hi/tools` },
        { "@type": "ListItem", position: 3, name: hindi.shortTitle, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hindi.guide.faqs?.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ] : [
    toolWebAppJsonLd(tool),
    toolFaqJsonLd(tool),
    toolBreadcrumbJsonLd(tool),
  ];
  return (
    <>
      {blocks.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </>
  );
}
