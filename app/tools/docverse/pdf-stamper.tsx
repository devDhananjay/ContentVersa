"use client";

import { DocumentPreview } from "@/components/tools/document-preview";

import { useState } from "react";
import type { PDFDocument } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FilePicker, downloadName, useObjectUrl } from "./file-controls";
import { drawImage, encodeImage, openImage } from "./image-processing";
import { openLocalPdf, stampPdf } from "./pdf-processing";

export function PdfStamper() {
  const [document, setDocument] = useState<PDFDocument | null>(null);
  const [source, setSource] = useState<File>();
  const [signature, setSignature] = useState<File>();
  const [signaturePage, setSignaturePage] = useState("1");
  const [watermark, setWatermark] = useState("");
  const [pageNumbers, setPageNumbers] = useState(false);
  const [start, setStart] = useState("1");
  const [clearProperties, setClearProperties] = useState(false);
  const [name, setName] = useState("");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [output, setOutput] = useState<Blob | null>(null);
  const url = useObjectUrl(output);
  const pages = document?.getPageCount() ?? 0;

  function clearResult() {
    setOutput(null);
    setError("");
  }

  async function load(files: File[]) {
    clearResult();
    setDocument(null);
    setSource(undefined);
    if (files.length !== 1) return setError("Choose one PDF.");
    setProgress("Reading PDF");
    try {
      setDocument(await openLocalPdf(files[0]));
      setSource(files[0]);
      setName(files[0].name.replace(/\.pdf$/i, "") + "-edited");
      setSignaturePage("1");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The PDF could not be opened.");
    } finally {
      setProgress("");
    }
  }

  async function create() {
    if (!document || progress) return;
    clearResult();
    setProgress("Creating PDF");
    try {
      let image: Blob | undefined;
      if (signature) {
        const bitmap = await openImage(signature);
        try {
          const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
          const canvas = drawImage(bitmap, { width: Math.max(1, Math.round(bitmap.width * scale)), height: Math.max(1, Math.round(bitmap.height * scale)) }, "contain", null);
          try {
            image = await encodeImage(canvas, "image/png", 1);
          } finally {
            canvas.width = 0;
            canvas.height = 0;
          }
        } finally {
          bitmap.close();
        }
      }
      setOutput(await stampPdf(document, {
        watermark: watermark.trim(), pageNumbers, start: Number(start), clearProperties,
        signature: image ? { image, page: Number(signaturePage) } : undefined,
      }));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The PDF could not be exported.");
    } finally {
      setProgress("");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker accept=".pdf,application/pdf" hint="One unlocked PDF, up to 25 MB and 250 pages." disabled={Boolean(progress)} loading={progress === "Reading PDF"} preview={source} onFiles={load} />
        {document && (
          <form className="space-y-4" onChange={clearResult} onSubmit={(event) => { event.preventDefault(); void create(); }}>
            <fieldset className="space-y-4" disabled={Boolean(progress)}>
              <p className="text-sm text-muted-foreground">{pages} {pages === 1 ? "page" : "pages"} loaded</p>
              <label className="block space-y-2 text-sm font-medium"><span>Watermark text (optional)</span><Input value={watermark} maxLength={80} onChange={(event) => setWatermark(event.target.value)} /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pageNumbers} onChange={(event) => setPageNumbers(event.target.checked)} /> Add page numbers</label>
              {pageNumbers && <label className="block max-w-xs space-y-2 text-sm font-medium"><span>First page number</span><Input type="number" min="1" max="9999" required value={start} onChange={(event) => setStart(event.target.value)} /></label>}
              <FilePicker accept="image/jpeg,image/png,image/webp" hint="Optional handwritten signature image. It appears in the lower-right corner of the selected page." disabled={Boolean(progress)} preview={signature} onFiles={(files) => {
                clearResult();
                setSignature(files.length === 1 ? files[0] : undefined);
                if (files.length > 1) setError("Choose one signature image.");
              }} />
              {signature && (
                <div className="flex flex-wrap items-end gap-2">
                  <label className="block space-y-2 text-sm font-medium"><span>Signature page</span><Input type="number" min="1" max={pages} required value={signaturePage} onChange={(event) => setSignaturePage(event.target.value)} /></label>
                  <Button type="button" variant="outline" onClick={() => { setSignature(undefined); clearResult(); }}>Clear signature</Button>
                </div>
              )}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={clearProperties} onChange={(event) => setClearProperties(event.target.checked)} /> Remove document properties</label>
              <Button type="submit" loading={Boolean(progress)} disabled={!watermark.trim() && !pageNumbers && !signature && !clearProperties}>Create PDF</Button>
            </fieldset>
          </form>
        )}
        {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {output && <DocumentPreview blob={output} result />}
        {url && (
          <div className="space-y-3">
            <label className="block space-y-2 text-sm font-medium"><span>Download filename</span><Input value={name} maxLength={100} onChange={(event) => setName(event.target.value)} /></label>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">Open PDF preview</a></Button>
              <Button asChild><a href={url} download={downloadName(name, "pdf")}>Download PDF</a></Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
