import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
import { getAdDensity } from "@/lib/ads/density";
import { ToolNextSteps } from "@/components/tools/tool-next-steps";
import { ToolRelatedLinks } from "@/components/tools/tool-related-links";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageBack } from "@/components/site/page-back";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { getDisabledToolPaths, getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { DOCVERSE_PATH, docverseTools, examDocumentSources, isDocverseTool } from "@/lib/tools/docverse";
import { DOCVERSE_SEO } from "@/lib/tools/docverse-seo";
import { DOCVERSE_DEPTH } from "@/lib/tools/docverse-depth";
import { ToolSeoContent } from "@/components/seo/tool-seo-content";
import { TEXTVERSE_PATH } from "@/lib/tools/textverse";
import { listActiveExamPresets } from "@/lib/tools/exam-preset-store";
import { BackgroundRemover } from "../background-remover";
import { DocumentScanner } from "../document-scanner";
import { ExamPreparation } from "../exam-preparation";
import { ImageBase64 } from "../image-base64";
import { ImageCollage } from "../image-collage";
import { ImageCropper } from "../image-cropper";
import { ImageEditor } from "../image-editor";
import { ImageRedactor } from "../image-redactor";
import { ImageTool } from "../image-tool";
import { ImageColorPaletteTool, ImageExifTool, ImageFilterDpiTool } from "../image-utilities";
import { PhotoSignature } from "../photo-signature";
import { PdfStamper } from "../pdf-stamper";
import { PdfOrganizer } from "../pdf-organizer";
import { PdfTextExtractor } from "../pdf-text-extractor";
import { PdfMetadataPageSizeTool, PdfFormFillerTool, ComparePdfsTool, DocumentValidatorTool, TextToPdfTool } from "../pdf-utilities";
import {
  AadhaarMaskingHelper,
  IdCardPrintLayout,
  PdfPreviewInspector,
  SignatureBackgroundCleaner,
} from "../docverse-phase1-tools";
import { WordCounter } from "../word-counter";
import { ToolFeedback } from "@/components/tools/tool-feedback";
import { ToolShareActions } from "@/components/tools/tool-share-actions";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";

type Props = { params: Promise<{ tool: string }> };

const PRIVATE_DOCUMENT_TOOLS = new Set(["aadhaar-masking", "redact-image", "id-card-print-layout"]);

const EXAM_HI_TITLE = "परीक्षा फोटो, सिग्नेचर व दस्तावेज़ तैयारी — UPSC, SSC, IBPS";
const EXAM_HI_DESCRIPTION =
  "आधिकारिक परीक्षा नोटिस के अनुसार फोटो, हस्ताक्षर, पात्रता आयु, दस्तावेज़ चेकलिस्ट और आवेदन रिमाइंडर तैयार करें — UPSC, CDS, NDA, SSC और बैंक परीक्षाएँ।";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(docverseTools).map((tool) => ({ tool }));
}

function docverseMetaCopy(tool: string, isHi: boolean) {
  const base = docverseTools[tool as keyof typeof docverseTools];
  const seo = DOCVERSE_SEO[tool];
  if (!seo) return { title: base.title, description: base.description, seo };
  const title =
    tool === "exam-documents" && isHi
      ? EXAM_HI_TITLE
      : isHi && seo.titleHi
        ? seo.titleHi
        : (seo.titleEnBoost ?? base.title);
  const description =
    tool === "exam-documents" && isHi
      ? EXAM_HI_DESCRIPTION
      : isHi && seo.descriptionHi
        ? seo.descriptionHi
        : (seo.descriptionEnBoost ?? base.description);
  return { title, description, seo };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  if (!isDocverseTool(tool)) notFound();
  const seo = DOCVERSE_SEO[tool];
  if (seo) {
    const locale = await getRequestLocale();
    const { title, description } = docverseMetaCopy(tool, locale === "hi");
    const enPath = `${DOCVERSE_PATH}/${tool}`;
    return buildMetadata({
      title,
      description,
      path: withLocalePrefix(enPath, locale),
      locale,
      alternates: buildHreflangAlternates(enPath),
      keywords: [
        ...seo.keywords,
        docverseTools[tool].title,
        "DocVerse",
        ...(tool === "exam-documents" ? ["exam photo resizer", "CDS NDA photo signature size", "UPSC SSC photo resizer"] : []),
      ],
    });
  }
  const { title, description } = docverseTools[tool];
  return buildMetadata({ title, description, path: `${DOCVERSE_PATH}/${tool}`, keywords: [title, "DocVerse"] });
}

export default async function DocverseToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isDocverseTool(tool)) notFound();
  const [flags, locale] = await Promise.all([getToolFlags(), getRequestLocale()]);
  if (!isToolActiveInFlags(flags, "docverse", tool)) notFound();
  const isHi = locale === "hi";
  const { title, description, guide } = docverseTools[tool];
  const seo = DOCVERSE_SEO[tool];
  const depth = DOCVERSE_DEPTH[tool];
  const depthGuide = depth
    ? { ...depth, relatedLinks: undefined, faqs: seo?.faqs?.length ? undefined : depth.faqs }
    : undefined;
  const relatedLinks = [
    ...(depth?.relatedLinks?.length
      ? depth.relatedLinks.filter(({ href }) => href !== `${DOCVERSE_PATH}/${tool}`)
      : Object.entries(docverseTools)
          .filter(([slug]) => slug !== tool && isToolActiveInFlags(flags, "docverse", slug))
          .slice(0, 6)
          .map(([slug, related]) => ({ href: `${DOCVERSE_PATH}/${slug}`, label: related.title }))),
    { href: "/guides", label: isHi ? "भारत गाइड्स" : "India guides" },
    ...(tool === "word-counter" ? [{ href: TEXTVERSE_PATH, label: "TextVerse" }] : []),
  ];
  const disabledRelated = new Set(getDisabledToolPaths(flags, relatedLinks.map(({ href }) => ({ path: href }))));
  const isExam = tool === "exam-documents";
  const presets = isExam ? await connection().then(listActiveExamPresets) : [];
  const meta = docverseMetaCopy(tool, isHi);

  const heading = isExam && isHi
    ? "परीक्षा आवेदन डेस्क — फोटो, हस्ताक्षर व चेकलिस्ट"
    : isHi && seo?.titleHi
      ? seo.titleHi
      : tool === "pdf-preview" && seo?.titleEnBoost
        ? seo.titleEnBoost
        : title;
  const subhead = isExam && isHi
    ? "आधिकारिक नोटिस के अनुसार सही साइज की फोटो, हस्ताक्षर, पात्रता जांच, दस्तावेज़ चेकलिस्ट और कैलेंडर रिमाइंडर एक जगह तैयार करें।"
    : isHi && seo?.descriptionHi
      ? seo.descriptionHi
      : tool === "pdf-preview" && seo?.descriptionEnBoost
        ? seo.descriptionEnBoost
        : description;
  const boosted = Boolean(seo);
  const usesServer = tool === "pdf-text-extract" || tool === "compare-pdfs";
  const ToolIcon = resolveHubVisual(`${DOCVERSE_PATH}/${tool}`).icon;
  const toolJsonLd = utilityToolJsonLd({
    name: meta.title,
    description: meta.description,
    url: `${SITE.url}${boosted ? withLocalePrefix(`${DOCVERSE_PATH}/${tool}`, locale) : `${DOCVERSE_PATH}/${tool}`}`,
    hubTitle: "DocVerse",
    hubUrl: `${SITE.url}${DOCVERSE_PATH}`,
    inLanguage: isHi && (seo?.titleHi || isExam) ? "hi-IN" : "en-IN",
    faqs: seo?.faqs,
  });

  const effectiveGuide = depthGuide ?? {
    intro: `${subhead} ${guide}`,
    sections: [
      {
        heading: isHi ? "उपयोग करने के चरण (Steps)" : "Steps",
        paragraphs: [
          isHi
            ? `ऊपर दिए गए ${heading} वर्कबेंच में अपनी फ़ाइल चुनें या ड्रैग-एंड-ड्रॉप करें।`
            : `Select or drag and drop your file into the ${heading} workbench above.`,
          isHi
            ? "अपनी आवश्यकता के अनुसार विकल्प चुनें, प्रीव्यू देखें और तैयार फ़ाइल डाउनलोड करें।"
            : "Adjust the available settings, review the live preview, and download the final file.",
        ],
      },
      {
        heading: isHi ? "गुणवत्ता और सुझाव (Quality & tips)" : "Quality & tips",
        paragraphs: [
          isHi
            ? "बेहतर परिणाम के लिए साफ़ और उच्च-रिज़ॉल्यूशन मूल फ़ाइल का उपयोग करें।"
            : "Start with a clear, high-resolution source file for the sharpest output.",
          isHi
            ? "किसी भी सरकारी या परीक्षा पोर्टल पर अपलोड करने से पहले फ़ाइल का आकार (KB/MB) और फ़ॉर्मेट ज़रूर जाँचें।"
            : "Verify the final file size (KB/MB), dimensions, and format before uploading to any portal.",
        ],
      },
      {
        heading: isHi ? "गोपनीयता (Privacy)" : "Privacy",
        paragraphs: [
          usesServer
            ? isHi
              ? "टेक्स्ट एक्सट्रैक्शन केवल आवश्यक प्रोसेसिंग के लिए सुरक्षित रूप से किया जाता है और आपकी फ़ाइलें सहेजी नहीं जातीं।"
              : "Text processing runs securely only to complete your request and your files are not stored."
            : isHi
              ? "आपकी फ़ाइलें पूरी तरह आपके डिवाइस/ब्राउज़र में प्रोसेस होती हैं — कोई भी दस्तावेज़ सर्वर पर अपलोड नहीं होता।"
              : "Your files stay on this device and are processed locally in your browser — nothing is uploaded or stored.",
        ],
      },
    ],
    examples: [
      {
        title: isHi ? "आधिकारिक फॉर्म के लिए तैयारी" : "Preparing files for official portals",
        body: isHi
          ? `${heading} की मदद से दस्तावेज़ को पोर्टल की तय सीमा के अनुसार तैयार करें और डाउनलोड के बाद प्रीव्यू अवश्य जाँचें।`
          : `Use ${heading} to prepare your document to match portal requirements, then inspect the downloaded output before submitting.`,
      },
      {
        title: isHi ? "तेज़ और सुरक्षित वर्कफ़्लो" : "Fast, private workflow",
        body: isHi
          ? "बिना लॉगिन या वॉटरमार्क के तुरंत फ़ाइल तैयार करें और ज़रूरत हो तो संबंधित DocVerse टूल से आगे एडिट करें।"
          : "Process your file without watermarks or sign-up, and chain with related DocVerse tools below if additional edits are needed.",
      },
    ],
    faqs: seo?.faqs?.length
      ? seo.faqs
      : [
          {
            q: isHi ? `क्या ${heading} मुफ़्त और सुरक्षित है?` : `Is ${heading} free and private?`,
            a: usesServer
              ? isHi
                ? "हाँ, यह टूल मुफ़्त है और केवल आवश्यक टेक्स्ट प्रोसेसिंग के बाद डेटा नहीं सहेजता।"
                : "Yes, it is free to use and does not permanently store your documents."
              : isHi
                ? "हाँ, यह 100% मुफ़्त है और आपकी फ़ाइलें आपके ब्राउज़र से बाहर नहीं जातीं।"
                : "Yes, it is 100% free and processes files locally inside your browser.",
          },
          {
            q: isHi ? "आउटपुट डाउनलोड करने के बाद क्या जाँचें?" : "What should I check before uploading the result?",
            a: isHi
              ? "डाउनलोड की गई फ़ाइल को खोलकर पठनीयता, फ़ाइल साइज (KB) और फ़ॉर्मेट की पुष्टि करें।"
              : "Open the downloaded file to confirm readability, exact file size (KB/MB), and format compatibility.",
          },
        ],
  };

  const adEligible = !PRIVATE_DOCUMENT_TOOLS.has(tool);
  const fullGuideAds = adEligible && getAdDensity() !== "minimal";

  return (
    <div className="container max-w-5xl space-y-5 py-5 sm:space-y-7 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <PageBack href={withLocalePrefix(DOCVERSE_PATH, locale)} label="DocVerse" />
      <ToolWorkspaceHeader
        title={heading}
        description={subhead}
        path={`${DOCVERSE_PATH}/${tool}`}
        category="DocVerse"
        icon={<ToolIcon />}
        detail={(
          <p>{usesServer
            ? isHi ? "PDF में लिखे टेक्स्ट की प्रोसेसिंग सर्वर पर होती है।" : "Selectable PDF text is processed on the server."
            : isHi ? "फ़ाइल की प्रोसेसिंग इसी डिवाइस पर होती है।" : "File processing stays on this device."}</p>
        )}
      />
      <div className="tool-workspace-body space-y-6">
        {isExam ? (
          <>
            <ExamPreparation presets={presets} />
            <section className="space-y-4 rounded-xl border p-5">
              <h2 className="text-xl font-semibold">
                {isHi ? "अपना आधिकारिक परीक्षा नोटिस खोजें" : "Find your official exam notice"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isHi
                  ? "अपनी परीक्षा के आधिकारिक नोटिस में फोटो, हस्ताक्षर और लाइव फोटो निर्देश अवश्य जांचें।"
                  : guide}
              </p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {examDocumentSources.map(([label, url, note]) => (
                  <li key={url} className="rounded-lg border p-3 text-sm">
                    <a className="font-medium text-primary hover:underline" target="_blank" rel="noopener noreferrer" href={url}>{label}</a>
                    {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <>
            {tool === "organize-pdf" || tool === "rotate-pdf" || tool === "remove-pdf-pages" || tool === "extract-pdf-pages" ? <PdfOrganizer />
              : tool === "edit-pdf" || tool === "pdf-page-numbers" || tool === "pdf-watermark" ? <PdfStamper />
              : tool === "pdf-preview" ? <PdfPreviewInspector />
              : tool === "scan-to-pdf" ? <DocumentScanner />
              : tool === "pdf-text-extract" ? <PdfTextExtractor />
              : tool === "photo-signature-merge" ? <PhotoSignature />
              : tool === "word-counter" ? <WordCounter />
              : tool === "edit-image" ? <ImageEditor />
              : tool === "crop-image" || tool === "signature-cropper" ? <ImageCropper />
              : tool === "remove-background" ? <BackgroundRemover />
              : tool === "redact-image" ? <ImageRedactor />
              : tool === "aadhaar-masking" ? <AadhaarMaskingHelper />
              : tool === "signature-background-cleaner" ? <SignatureBackgroundCleaner />
              : tool === "id-card-print-layout" ? <IdCardPrintLayout />
              : tool === "image-collage" ? <ImageCollage />
              : tool === "image-base64" ? <ImageBase64 />
              : tool === "image-exif-metadata" ? <ImageExifTool />
              : tool === "image-color-palette" ? <ImageColorPaletteTool />
              : tool === "pixelate-image" ? <ImageFilterDpiTool defaultMode="pixelate" />
              : tool === "grayscale-dpi-aspect" ? <ImageFilterDpiTool defaultMode="grayscale" />
              : tool === "compress-image-10kb" ? <ImageTool mode="compress-image" presetTargetKb={10} analyticsSlug={tool} />
              : tool === "compress-image-20kb" ? <ImageTool mode="compress-image" presetTargetKb={20} analyticsSlug={tool} />
              : tool === "compress-image-30kb" ? <ImageTool mode="compress-image" presetTargetKb={30} analyticsSlug={tool} />
              : tool === "compress-image-50kb" ? <ImageTool mode="compress-image" presetTargetKb={50} analyticsSlug={tool} />
              : tool === "compress-image-100kb" ? <ImageTool mode="compress-image" presetTargetKb={100} analyticsSlug={tool} />
              : tool === "compress-image-200kb" ? <ImageTool mode="compress-image" presetTargetKb={200} analyticsSlug={tool} />
              : tool === "compress-image-500kb" ? <ImageTool mode="compress-image" presetTargetKb={500} analyticsSlug={tool} />
              : tool === "jpg-to-png" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/png" analyticsSlug={tool} />
              : tool === "png-to-jpg" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/jpeg" analyticsSlug={tool} />
              : tool === "jpg-to-webp" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/webp" analyticsSlug={tool} />
              : tool === "webp-to-jpg" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/jpeg" analyticsSlug={tool} />
              : tool === "svg-to-png" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/png" allowExtendedInput analyticsSlug={tool} />
              : tool === "heic-to-jpg" ? <ImageTool mode="compress-image" presetTargetKb={12288} presetMime="image/jpeg" allowExtendedInput analyticsSlug={tool} />
              : tool === "bulk-image-resizer" ? <ImageTool mode="resize-image" bulkResize analyticsSlug={tool} />
              : tool === "stamp-size-photo" ? <ImageTool mode="passport-photo" stampPreset analyticsSlug={tool} />
              : tool === "text-to-pdf" ? <TextToPdfTool />
              : tool === "pdf-metadata-size" ? <PdfMetadataPageSizeTool />
              : tool === "pdf-form-filler" ? <PdfFormFillerTool />
              : tool === "compare-pdfs" ? <ComparePdfsTool />
              : tool === "document-validator" ? <DocumentValidatorTool />
              : tool === "handwritten-declaration-resizer" ? <ImageTool mode="resize-image" examSpec={{ width: 800, height: 400, minKb: 50, maxKb: 100, format: "image/jpeg", instructions: "Default 800×400 px JPG (50–100 KB). Always verify against your specific notification." }} analyticsSlug={tool} />
              : tool === "thumb-impression-resizer" ? <ImageTool mode="resize-image" examSpec={{ width: 240, height: 240, minKb: 20, maxKb: 50, format: "image/jpeg", instructions: "Default 240×240 px JPG (20–50 KB). Always verify against your specific notification." }} analyticsSlug={tool} />
              : <ImageTool mode={tool} />}
            <section className="space-y-2">
              <h2 className="text-xl font-semibold">{isHi && tool === "pdf-preview" ? "PDF का प्रीव्यू कैसे देखें" : "How to use it"}</h2>
              <p className="text-sm text-muted-foreground">
                {tool === "pdf-preview"
                  ? isHi
                    ? "25 MB तक की बिना पासवर्ड वाली PDF चुनें। प्रीव्यू अपने आप खुल जाएगा। पिछले और अगले पेज के बटन से पेज बदलें। ऊपर कुल पेज और पहले पेज का आकार मिलीमीटर में देखें।"
                    : "Choose an unlocked PDF up to 25 MB. The preview opens automatically. Use Previous page and Next page to review the document. The inspector shows the total page count and first-page dimensions in millimetres."
                  : guide}
              </p>
            </section>
          </>
        )}
      </div>
      <ToolNextSteps path={`${DOCVERSE_PATH}/${tool}`} />
      <ToolSearchPerformance path={boosted ? withLocalePrefix(`${DOCVERSE_PATH}/${tool}`, locale) : `${DOCVERSE_PATH}/${tool}`} />
      {adEligible && <BandAd slotKey="horizontal" placement="docverse-after-tool" />}
      <ToolGuideLayout rail={fullGuideAds}>
        <ToolSeoContent
          guide={effectiveGuide}
          hrefFor={(p) => withLocalePrefix(p, locale)}
          showGuideAd={fullGuideAds}
        />
      </ToolGuideLayout>
      {fullGuideAds && <HubAdSense className="!px-0" />}
      {seo?.faqs?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently asked questions"}</h2>
          <dl className="space-y-3">
            {seo.faqs.map((faq) => (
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
      <ToolVisitorCount name={heading} path={`${DOCVERSE_PATH}/${tool}`} />
      <ToolShareActions title={heading} path={withLocalePrefix(`${DOCVERSE_PATH}/${tool}`, locale)} />
      <ToolFeedback toolSlug={tool} moduleHub="docverse" />
      <ToolRelatedLinks
        links={relatedLinks.filter(({ href }) => !disabledRelated.has(href))}
        title={isHi ? "संबंधित टूल और गाइड" : "Related tools and guides"}
        hrefFor={(href) => withLocalePrefix(href, locale)}
      />
      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
