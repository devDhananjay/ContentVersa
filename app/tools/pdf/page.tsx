import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools, existingPdfTools } from "@/lib/tools/docverse";

export const metadata = buildMetadata({
  title: "PDF Tools India | Rotate, Extract, Watermark, Compress, Merge",
  description:
    "Free browser PDF tools: rotate, remove or extract pages, add page numbers and watermarks, scan to PDF, text to PDF, merge, split and compress — processed locally on your device.",
  path: "/tools/pdf",
  keywords: [
    "PDF tools",
    "rotate PDF",
    "extract PDF pages",
    "PDF watermark",
    "page numbers PDF",
    "पीडीएफ साइज कम करना",
    "merge PDF",
    "compress PDF",
  ],
});

export default function PdfToolsHubPage() {
  const docPdfSlugs = [
    "organize-pdf",
    "rotate-pdf",
    "remove-pdf-pages",
    "extract-pdf-pages",
    "edit-pdf",
    "pdf-page-numbers",
    "pdf-watermark",
    "pdf-preview",
    "scan-to-pdf",
    "pdf-text-extract",
    "text-to-pdf",
    "pdf-metadata-size",
    "pdf-form-filler",
    "compare-pdfs",
    "document-validator",
  ] as const;
  return (
    <VerseHubPage
      title="PDF Tools"
      description="Convert photos to PDF, organize pages, add watermarks and page numbers, scan documents, or merge, split and compress PDFs."
      basePath={DOCVERSE_PATH}
      tools={docPdfSlugs.map((slug) => ({ slug, ...docverseTools[slug] }))}
      extraLinks={existingPdfTools}
    />
  );
}
