import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
import { getAdDensity } from "@/lib/ads/density";
import { ToolNextSteps } from "@/components/tools/tool-next-steps";
import { ToolRelatedLinks } from "@/components/tools/tool-related-links";
import { ToolShareActions } from "@/components/tools/tool-share-actions";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { notFound } from "next/navigation";
import { PageBack } from "@/components/site/page-back";
import { Card, CardContent } from "@/components/ui/card";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent } from "@/components/seo/tool-seo-content";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { TEXTVERSE_PATH, isTextverseTool, textverseTools, YOUTUBE_TITLE_SOURCE } from "@/lib/tools/textverse";
import { TEXTVERSE_DEPTH } from "@/lib/tools/textverse-depth";
import { TEXTVERSE_SEO } from "@/lib/tools/textverse-seo";
import { CharacterCounter } from "../character-counter";
import { KrutiDevUnicodeTool, LetterApplicationMakerTool } from "../hindi-tools";
import { VoiceWorkspace } from "../voice-workspace";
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
  "voice-to-text": VoiceWorkspace,
  "letter-application-maker": LetterApplicationMakerTool,
};

export const dynamic = "force-dynamic";
export const dynamicParams = false;

type Props = { params: Promise<{ tool: string }> };
const voiceHindi = {
  title: "वॉइस टू टेक्स्ट ऑनलाइन — हिंदी वॉइस टाइपिंग और ऑडियो से टेक्स्ट",
  description: "हिंदी, इंग्लिश और अन्य भाषाओं में बोलकर लिखें या ऑडियो से टेक्स्ट बनाएं। ट्रांसक्रिप्ट एडिट करें, कॉपी करें या TXT डाउनलोड करें।",
  guide: "लाइव डिक्टेशन के लिए भाषा चुनें और माइक की अनुमति दें। रिकॉर्ड या अपलोड मोड में ऑडियो इसी डिवाइस पर टेक्स्ट में बदलता है।",
  example: "हिंदी नोट्स बोलकर लिखें, फिर नाम और तारीखें एडिट करके TXT डाउनलोड करें।",
};


export function generateStaticParams() {
  return Object.keys(textverseTools).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props) {
  const { tool } = await params;
  if (!isTextverseTool(tool)) notFound();
  const entry = textverseTools[tool];
  const voice = tool === "voice-to-text";
  const locale = voice ? await getRequestLocale() : "en";
  const { title, description } = locale === "hi" ? voiceHindi : entry;
  const path = `${TEXTVERSE_PATH}/${tool}`;
  return buildMetadata({
    title, description, keywords: [title, entry.keywords], path: withLocalePrefix(path, locale), locale,
    alternates: voice ? buildHreflangAlternates(path) : undefined,
  });
}

export default async function TextToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isTextverseTool(tool)) notFound();
  const [flags, locale] = await Promise.all([getToolFlags(), getRequestLocale()]);
  if (!isToolActiveInFlags(flags, "text", tool)) notFound();
  const voiceHi = tool === "voice-to-text" && locale === "hi";
  const { title, description, guide, example } = voiceHi ? voiceHindi : textverseTools[tool];
  const seoFaqs = TEXTVERSE_SEO[tool]?.faqs;
  const depth = TEXTVERSE_DEPTH[tool];
  const depthGuide = depth ? (seoFaqs?.length ? { ...depth, faqs: undefined } : depth) : undefined;
  const relatedLinks = [
    ...(isToolActiveInFlags(flags, "docverse", "word-counter")
      ? [{ href: `${DOCVERSE_PATH}/word-counter`, label: "Word and Character Counter" }]
      : []),
    ...Object.entries(textverseTools)
      .filter(([slug]) => slug !== tool && isToolActiveInFlags(flags, "text", slug))
      .map(([slug, entry]) => ({ href: `${TEXTVERSE_PATH}/${slug}`, label: entry.title })),
  ];
  const hrefFor = (href: string) => withLocalePrefix(href, locale);
  const faqs = seoFaqs?.length ? seoFaqs : depth?.faqs;
  const fullGuideAds = getAdDensity() !== "minimal" && Boolean(depthGuide?.sections.length);
  const Editor = components[tool];
  const ToolIcon = resolveHubVisual(`${TEXTVERSE_PATH}/${tool}`).icon;
  const toolJsonLd = utilityToolJsonLd({
    name: title,
    description,
    url: `${SITE.url}${voiceHi ? "/hi" : ""}${TEXTVERSE_PATH}/${tool}`,
    hubTitle: "TextVerse",
    hubUrl: `${SITE.url}${TEXTVERSE_PATH}`,
    faqs,
  });
  return (
    <div className="container max-w-5xl space-y-5 py-5 sm:space-y-7 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <PageBack href={TEXTVERSE_PATH} label="TextVerse" />
      <ToolWorkspaceHeader
        title={title}
        description={description}
        path={`${TEXTVERSE_PATH}/${tool}`}
        category="TextVerse"
        icon={<ToolIcon />}
        detail={tool === "voice-to-text" ? (voiceHi ? "लाइव डिक्टेशन या अपनी ऑडियो फ़ाइल से शुरू करें।" : "Start live dictation or transcribe a short audio file.") : "Your input and results stay on this device."}
      />
      <div className="tool-workspace-body">
        <Card><CardContent className="p-4 sm:p-6"><Editor /></CardContent></Card>
      </div>
      <ToolNextSteps path={`${TEXTVERSE_PATH}/${tool}`} />
      <ToolSearchPerformance path={`${TEXTVERSE_PATH}/${tool}`} />
      <BandAd slotKey="horizontal" placement="text-after-editor" />
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">How to use it</h2>
        <p className="text-sm text-muted-foreground">{guide}</p>
        <p className="text-sm text-muted-foreground">{example}</p>
        {tool === "character-limits" && <a className="text-sm text-primary hover:underline" href={YOUTUBE_TITLE_SOURCE}>YouTube video title requirements</a>}
      </section>
      {depthGuide && (
        <ToolGuideLayout rail={fullGuideAds}>
          <ToolSeoContent guide={depthGuide} hrefFor={hrefFor} showGuideAd={fullGuideAds} />
        </ToolGuideLayout>
      )}
      {fullGuideAds && <HubAdSense className="!px-0" />}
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
      {fullGuideAds && <BandAd compact placement="tool-mobile-after-guide" className="xl:hidden" />}
      <ToolVisitorCount name={title} path={`${TEXTVERSE_PATH}/${tool}`} />
      <ToolShareActions title={title} path={hrefFor(`${TEXTVERSE_PATH}/${tool}`)} />
      <ToolRelatedLinks
        title={locale === "hi" ? "TextVerse के संबंधित टूल" : "Related TextVerse tools"}
        links={relatedLinks}
        hrefFor={hrefFor}
      />
      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
