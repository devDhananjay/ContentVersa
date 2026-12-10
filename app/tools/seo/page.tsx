import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { existingSeoLinks, seoTools, SEO_TOOLS_PATH } from "@/lib/tools/seo-tools";

export const metadata = buildMetadata({
  title: "SEO & Digital Marketing Tools | Meta Preview, UTM, Sitemap & Schema",
  description: "Free browser-side SEO tools: Meta & Google SERP preview, UTM builder, Robots.txt & XML sitemap generator, JSON-LD schema builder, heading and alt-text checker.",
  path: SEO_TOOLS_PATH,
  keywords: ["SEO tools", "UTM builder", "schema generator", "meta preview", "robots.txt generator"],
});

export default function SeoHubPage() {
  return (
    <VerseHubPage
      title="SEO & Digital Marketing Toolkit"
      description="Preview search snippets, build GA4 UTM links, generate robots.txt, XML sitemaps and JSON-LD schema without fabricated metrics."
      basePath={SEO_TOOLS_PATH}
      tools={seoTools}
      extraLinks={existingSeoLinks}
    />
  );
}
