import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, FileCheck2, FileText, Image as ImageIcon, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { DOCVERSE_PATH, docverseTools, existingPdfTools } from "@/lib/tools/docverse";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "DocumentVerse by ContentVerse — compress images to 10/20/50/100 KB, make passport & stamp photos, mask Aadhaar, prepare govt exam documents, and edit PDFs privately in your browser.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "DocumentVerse — इमेज कंप्रेसर, पासपोर्ट फोटो, परीक्षा दस्तावेज़ और PDF टूल्स"
      : "DocumentVerse — Free Image, Passport Photo, Exam Docs & PDF Tools",
    description: isHi
      ? "ब्राउज़र में 10KB/20KB/50KB फोटो कंप्रेस करें, पासपोर्ट फोटो, सिग्नेचर, आधार मास्किंग, परीक्षा दस्तावेज़ और PDF टूल्स मुफ़्त उपयोग करें।"
      : PAGE_DESC,
    path: withLocalePrefix("/documentverse", locale),
    locale,
    alternates: buildHreflangAlternates("/documentverse"),
    keywords: [
      "DocumentVerse",
      "compress image to 20kb",
      "compress image to 50kb",
      "passport size photo maker",
      "signature resizer",
      "aadhaar masking tool",
      "exam photo signature maker",
      "merge split compress pdf",
    ],
  });
}

type ToolGroup = {
  id: string;
  title: string;
  subtitle: string;
  slugs: string[];
  extraLinks?: Array<{ title: string; path: string; description: string }>;
};

const TOOL_GROUPS: ToolGroup[] = [
  {
    id: "compress",
    title: "Image Compressors (Exact KB Targets)",
    subtitle: "Browser-side compression with before/after size comparison and batch ZIP download.",
    slugs: [
      "compress-image",
      "compress-image-10kb",
      "compress-image-20kb",
      "compress-image-30kb",
      "compress-image-50kb",
      "compress-image-100kb",
      "compress-image-200kb",
      "compress-image-500kb",
    ],
  },
  {
    id: "passport-exam",
    title: "Passport, Govt ID, Signature & Exam Document Maker",
    subtitle: "Prepared on your device with A4 / 4×6 print layouts, Aadhaar masking, and verified exam notices.",
    slugs: [
      "exam-documents",
      "passport-photo",
      "stamp-size-photo",
      "resize-signature",
      "signature-cropper",
      "signature-background-cleaner",
      "photo-signature-merge",
      "id-card-print-layout",
      "aadhaar-masking",
      "redact-image",
      "handwritten-declaration-resizer",
      "thumb-impression-resizer",
      "document-validator",
    ],
  },
  {
    id: "image-edit",
    title: "Image Resize, Crop, Format Conversion & EXIF Privacy",
    subtitle: "Resize in px/cm/mm, bulk resize with ZIP, convert JPG/PNG/WebP/SVG/HEIC, and strip EXIF/GPS.",
    slugs: [
      "resize-image",
      "bulk-image-resizer",
      "crop-image",
      "edit-image",
      "remove-background",
      "jpg-to-png",
      "png-to-jpg",
      "jpg-to-webp",
      "webp-to-jpg",
      "svg-to-png",
      "heic-to-jpg",
      "image-exif-metadata",
      "grayscale-dpi-aspect",
      "pixelate-image",
      "image-color-palette",
      "image-collage",
      "image-base64",
    ],
  },
  {
    id: "pdf",
    title: "PDF Suite (Browser-First & Privacy-Safe)",
    subtitle: "Merge, split, compress, rotate, extract, remove pages, watermark, number, fill forms, and inspect PDFs.",
    slugs: [
      "organize-pdf",
      "rotate-pdf",
      "remove-pdf-pages",
      "extract-pdf-pages",
      "edit-pdf",
      "pdf-page-numbers",
      "pdf-watermark",
      "pdf-preview",
      "scan-to-pdf",
      "text-to-pdf",
      "pdf-metadata-size",
      "pdf-form-filler",
      "compare-pdfs",
      "pdf-text-extract",
    ],
    extraLinks: existingPdfTools.map((p) => ({
      title: p.title,
      path: p.path,
      description: `Open ${p.title} locally in your browser.`,
    })),
  },
];

export default async function DocumentVerseHubPage() {
  const [locale, flags] = await Promise.all([getRequestLocale(), getToolFlags()]);
  const isHi = locale === "hi";
  const allDocItems = Object.entries(docverseTools).filter(([slug]) =>
    isToolActiveInFlags(flags, "docverse", slug),
  );

  const hubJsonLd = toolHubCollectionJsonLd({
    name: "DocumentVerse — Image, Passport, Exam Docs & PDF Suite",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/documentverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      ...existingPdfTools.map((p) => ({ name: p.title, url: `${SITE.url}${p.path}` })),
      ...allDocItems.map(([slug, tool]) => ({
        name: tool.title,
        url: `${SITE.url}${DOCVERSE_PATH}/${slug}`,
      })),
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.documentverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/documentverse", locale)}`)
    : null;
  const jsonLd = [...hubJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-10 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            {isHi ? "100% ब्राउज़र-आधारित गोपनीयता" : "100% Browser-First Privacy"}
          </Badge>
          <Badge variant="outline">
            {isHi ? "कोई लॉगिन आवश्यक नहीं" : "No Mandatory Sign-up"}
          </Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          DocumentVerse — {isHi ? "इमेज, पासपोर्ट, परीक्षा और PDF टूल्स" : "Image, Passport, Exam Docs & PDF Studio"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "SSC, UPSC, IBPS, NEET व सरकारी फ़ॉर्म के लिए फोटो/सिग्नेचर साइज़ करें, आधार मास्क करें, और बिना सर्वर पर फ़ाइल भेजे PDF व इमेज एडिट करें।"
            : "Compress photos to exact KB limits, create A4 & 4×6 passport/stamp sheets, clean signatures, mask Aadhaar locally, prepare verified exam uploads, and organize PDFs without uploading sensitive files."}
        </p>
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <a href="#compress" className="rounded-full border bg-background px-3 py-1.5 font-medium hover:border-primary">
            <ImageIcon className="mr-1 inline h-3.5 w-3.5 text-primary" /> Compress to KB
          </a>
          <a href="#passport-exam" className="rounded-full border bg-background px-3 py-1.5 font-medium hover:border-primary">
            <FileCheck2 className="mr-1 inline h-3.5 w-3.5 text-primary" /> Passport, Aadhaar &amp; Exams
          </a>
          <a href="#image-edit" className="rounded-full border bg-background px-3 py-1.5 font-medium hover:border-primary">
            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-primary" /> Resize &amp; Convert
          </a>
          <a href="#pdf" className="rounded-full border bg-background px-3 py-1.5 font-medium hover:border-primary">
            <FileText className="mr-1 inline h-3.5 w-3.5 text-primary" /> PDF Suite
          </a>
        </div>
        <ToolWorkspaceActions path="/documentverse" />
      </header>
      <ToolVisitorCount name="DocumentVerse" path="/documentverse" />
      <ToolSearchPerformance path={withLocalePrefix("/documentverse", locale)} />

      {TOOL_GROUPS.map((group) => {
        const activeSlugs = group.slugs.filter(
          (slug) => slug in docverseTools && isToolActiveInFlags(flags, "docverse", slug),
        );
        return (
          <section key={group.id} id={group.id} className="scroll-mt-24 space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight md:text-2xl">{group.title}</h2>
              <p className="text-sm text-muted-foreground">{group.subtitle}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.extraLinks?.map((item) => {
                const visual = resolveHubVisual(item.path);
                const Icon = visual.icon;
                return (
                  <Link
                    key={item.path}
                    href={withLocalePrefix(item.path, locale)}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Card className="h-full transition-colors group-hover:border-primary">
                      <CardHeader className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span aria-hidden="true" className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.boxClass}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <CardTitle className="min-w-0 flex-1 text-base leading-snug group-hover:text-primary">
                            {item.title}
                          </CardTitle>
                          <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                        </div>
                        <CardDescription>{item.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                );
              })}
              {activeSlugs.map((slug) => {
                const tool = docverseTools[slug as keyof typeof docverseTools];
                const href = `${DOCVERSE_PATH}/${slug}`;
                const visual = resolveHubVisual(href);
                const Icon = visual.icon;
                return (
                  <Link
                    key={slug}
                    href={withLocalePrefix(href, locale)}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Card className="h-full transition-colors group-hover:border-primary">
                      <CardHeader className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span aria-hidden="true" className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.boxClass}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <CardTitle className="min-w-0 flex-1 text-base leading-snug group-hover:text-primary">
                            {tool.title}
                          </CardTitle>
                          <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                        </div>
                        <CardDescription className="line-clamp-3">{tool.description}</CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="space-y-2 rounded-xl border bg-muted/20 p-5 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">
          Supported Formats &amp; Honest Engine Limitations
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>On-Device Processing:</strong> Image compression, resizing (px/cm/mm), cropping, passport/stamp sheets, signature cleaning, Aadhaar masking, EXIF removal, and PDF merge/split/organize/watermark/numbering/AcroForm tools run directly in your browser.
          </li>
          <li>
            <strong>Target KB Accuracy:</strong> When an exact KB target is impossible without violating fixed pixel dimensions or PNG lossless encoding, DocumentVerse displays the closest achievable file size honestly.
          </li>
          <li>
            <strong>Omitted Server-Only Operations:</strong> Faithful PDF ↔ Word/Excel/PowerPoint conversion, scanned image-only PDF OCR, and RC4/AES PDF encryption/unlocking require dedicated native engines (`LibreOffice`, `Tesseract`, `qpdf`) and are intentionally omitted here rather than producing unreliable placeholder output.
          </li>
        </ul>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.documentverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/documentverse" />
    </div>
  );
}
