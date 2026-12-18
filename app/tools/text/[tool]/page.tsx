import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBack } from "@/components/site/page-back";
import { Card, CardContent } from "@/components/ui/card";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";
import { getToolFlags, isToolActive, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { ToolSeoContent } from "@/components/seo/tool-seo-content";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { TEXTVERSE_PATH, isTextverseTool, textverseTools, YOUTUBE_TITLE_SOURCE } from "@/lib/tools/textverse";
import { TEXTVERSE_DEPTH } from "@/lib/tools/textverse-depth";
import { TEXTVERSE_SEO } from "@/lib/tools/textverse-seo";
import { CharacterCounter } from "../character-counter";
import { HindiVoiceAndTtsTool, KrutiDevUnicodeTool, LetterApplicationMakerTool } from "../hindi-tools";
import { HtmlConverter, TextCleanup, TextCompare } from "../text-editors";
import { PasswordGenerator, PlaceholderText } from "../text-generators";

const components = {
  "text-cleanup": TextCleanup,
  "text-compare": TextCompare,
  "html-converter": HtmlConverter,
  "placeholder-text": PlaceholderText,
  "password-generator": PasswordGenerator,
  "character-limits": CharacterCounter,
  "kruti-dev-unicode": KrutiDevUnicodeTool,
  "hindi-voice-typing": HindiVoiceAndTtsTool,
  "letter-application-maker": LetterApplicationMakerTool,
};

export const dynamic = "force-dynamic";
export const dynamicParams = false;

type Props = { params: Promise<{ tool: string }> };

export function generateStaticParams() {
  return Object.keys(textverseTools).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props) {
  const { tool } = await params;
  if (!isTextverseTool(tool)) notFound();
  const { title, description, keywords } = textverseTools[tool];
  return buildMetadata({ title, description, keywords: [title, keywords], path: `${TEXTVERSE_PATH}/${tool}` });
}

export default async function TextToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isTextverseTool(tool)) notFound();
  if (!(await isToolActive("text", tool))) notFound();
  const flags = await getToolFlags();
  const { title, description, guide, example } = textverseTools[tool];
  const seoFaqs = TEXTVERSE_SEO[tool]?.faqs;
  const depth = TEXTVERSE_DEPTH[tool];
  const depthGuide = depth ? (seoFaqs?.length ? { ...depth, faqs: undefined } : depth) : undefined;
  const faqs = seoFaqs?.length ? seoFaqs : depth?.faqs;
  const Editor = components[tool];
  const toolJsonLd = utilityToolJsonLd({
    name: title,
    description,
    url: `${SITE.url}${TEXTVERSE_PATH}/${tool}`,
    hubTitle: "TextVerse",
    hubUrl: `${SITE.url}${TEXTVERSE_PATH}`,
    faqs,
  });
  return (
    <div className="container max-w-4xl space-y-8 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <PageBack href={TEXTVERSE_PATH} label="TextVerse" />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        <p className="text-sm text-muted-foreground">Your input and results stay on this device.</p>
        <ToolVisitorCount name={title} path={`${TEXTVERSE_PATH}/${tool}`} />
      </header>
      <ToolSearchPerformance path={`${TEXTVERSE_PATH}/${tool}`} />
      <Card><CardContent className="p-4 sm:p-6"><Editor /></CardContent></Card>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">How to use it</h2>
        <p className="text-sm text-muted-foreground">{guide}</p>
        <p className="text-sm text-muted-foreground">{example}</p>
        {tool === "character-limits" && <a className="text-sm text-primary hover:underline" href={YOUTUBE_TITLE_SOURCE}>YouTube video title requirements</a>}
      </section>
      {depthGuide ? <ToolSeoContent guide={depthGuide} /> : null}
      {seoFaqs?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          <dl className="space-y-3">
            {seoFaqs.map((faq) => (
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
      <nav className="flex flex-wrap gap-x-5 gap-y-2 border-t pt-4" aria-label="Related TextVerse tools">
        {isToolActiveInFlags(flags, "docverse", "word-counter") && (
          <Link href={`${DOCVERSE_PATH}/word-counter`} className="text-sm text-primary hover:underline">Word and Character Counter</Link>
        )}
        {Object.entries(textverseTools)
          .filter(([slug]) => slug !== tool && isToolActiveInFlags(flags, "text", slug))
          .map(([slug, entry]) => (
            <Link key={slug} href={`${TEXTVERSE_PATH}/${slug}`} className="text-sm text-primary hover:underline">{entry.title}</Link>
          ))}
      </nav>
    </div>
  );
}
