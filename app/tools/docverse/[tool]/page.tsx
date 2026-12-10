import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { isToolActive } from "@/lib/tools/feature-flags";
import { DOCVERSE_PATH, docverseTools, examDocumentSources, isDocverseTool } from "@/lib/tools/docverse";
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
import { PhotoSignature } from "../photo-signature";
import { PdfStamper } from "../pdf-stamper";
import { PdfOrganizer } from "../pdf-organizer";
import { PdfTextExtractor } from "../pdf-text-extractor";
import { WordCounter } from "../word-counter";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(docverseTools).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  if (!isDocverseTool(tool)) notFound();
  const { title, description } = docverseTools[tool];
  return buildMetadata({ title, description, path: `${DOCVERSE_PATH}/${tool}`, keywords: [title, "DocVerse"] });
}

export default async function DocverseToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isDocverseTool(tool)) notFound();
  if (!(await isToolActive("docverse", tool))) notFound();
  const { title, description, guide } = docverseTools[tool];
  const isExam = tool === "exam-documents";
  const presets = isExam ? await connection().then(listActiveExamPresets) : [];

  return (
    <div className="container max-w-4xl space-y-8 py-8 md:py-10">
      <PageBack href={DOCVERSE_PATH} label="DocVerse" />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        {!isExam && tool !== "pdf-text-extract" && (
          <p className="text-sm text-muted-foreground">Your files and text are processed on this device.</p>
        )}
      </header>
      {isExam ? (
        <>
          <ExamPreparation presets={presets} />
          <section className="space-y-4 rounded-xl border p-5">
            <h2 className="text-xl font-semibold">Find your official exam notice</h2>
            <p className="text-sm text-muted-foreground">{guide}</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {examDocumentSources.map(([label, url]) => (
                <li key={url}><a className="text-primary hover:underline" href={url}>{label}</a></li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <>
          {tool === "organize-pdf" ? <PdfOrganizer /> : tool === "edit-pdf" ? <PdfStamper /> : tool === "scan-to-pdf" ? <DocumentScanner /> : tool === "pdf-text-extract" ? <PdfTextExtractor /> : tool === "photo-signature-merge" ? <PhotoSignature /> : tool === "word-counter" ? <WordCounter /> : tool === "edit-image" ? <ImageEditor /> : tool === "crop-image" ? <ImageCropper /> : tool === "remove-background" ? <BackgroundRemover /> : tool === "redact-image" ? <ImageRedactor /> : tool === "image-collage" ? <ImageCollage /> : tool === "image-base64" ? <ImageBase64 /> : <ImageTool mode={tool} />}
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">How to use it</h2>
            <p className="text-sm text-muted-foreground">{guide}</p>
          </section>
        </>
      )}
      <nav className="flex flex-wrap gap-x-5 gap-y-2 border-t pt-4" aria-label="Related DocVerse tools">
        {Object.entries(docverseTools).filter(([slug]) => slug !== tool).map(([slug, related]) => (
          <Link key={slug} href={`${DOCVERSE_PATH}/${slug}`} className="text-sm text-primary hover:underline">{related.title}</Link>
        ))}
        {tool === "word-counter" && <Link href={TEXTVERSE_PATH} className="text-sm text-primary hover:underline">TextVerse</Link>}
      </nav>
    </div>
  );
}
