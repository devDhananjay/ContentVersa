import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools, existingPdfTools } from "@/lib/tools/docverse";

export const metadata = buildMetadata({
  title: "PDF Tools | Merge, Split, Compress, Organize, Sign & Extract",
  description: "Free browser-based PDF tools: organize pages, watermark, number, sign, scan to PDF, extract text, merge, split and compress.",
  path: "/tools/pdf",
  keywords: ["PDF tools", "organize PDF", "scan to PDF", "extract PDF text", "merge PDF", "compress PDF"],
});

export default function PdfToolsHubPage() {
  const docPdfSlugs = [
    "organize-pdf",
    "edit-pdf",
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
      description="Organize pages, add watermarks and page numbers, scan documents to PDF, extract text, or merge, split and compress PDFs."
      basePath={DOCVERSE_PATH}
      tools={docPdfSlugs.map((slug) => ({ slug, ...docverseTools[slug] }))}
      extraLinks={existingPdfTools}
    />
  );
}
