"use client";

import { DocumentPreview } from "@/components/tools/document-preview";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { drawEditedImage, encodeImage, openImage } from "./image-processing";

type ScanFilter = "original" | "enhanced" | "bw";

export function DocumentScanner() {
  const [files, setFiles] = useState<File[]>([]);
  const [filter, setFilter] = useState<ScanFilter>("enhanced");
  const [name, setName] = useState("scanned-document");
  const [output, setOutput] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = useObjectUrl(output);

  async function buildPdf(event: FormEvent) {
    event.preventDefault();
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    setOutput(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const pageW = 595.28; // A4 pt
      const pageH = 841.89;
      const margin = 24;

      for (const file of files) {
        const bitmap = await openImage(file);
        try {
          const canvas = drawEditedImage(bitmap, {
            rotation: 0,
            flipX: false,
            flipY: false,
            brightness: filter === "original" ? 100 : 112,
            contrast: filter === "original" ? 100 : filter === "enhanced" ? 135 : 165,
            background: "#ffffff",
          });
          if (filter === "bw") {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
              for (let i = 0; i < img.data.length; i += 4) {
                const lum = 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
                const v = lum > 145 ? 255 : Math.max(0, lum * 0.7);
                img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
              }
              ctx.putImageData(img, 0, 0);
            }
          }
          const jpg = await encodeImage(canvas, "image/jpeg", 0.88);
          canvas.width = 0;
          canvas.height = 0;
          const embedded = await pdf.embedJpg(await jpg.arrayBuffer());
          const page = pdf.addPage([pageW, pageH]);
          const scale = Math.min((pageW - margin * 2) / embedded.width, (pageH - margin * 2) / embedded.height);
          const w = embedded.width * scale;
          const h = embedded.height * scale;
          page.drawImage(embedded, {
            x: (pageW - w) / 2,
            y: (pageH - h) / 2,
            width: w,
            height: h,
          });
        } finally {
          bitmap.close();
        }
      }
      setOutput(new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create scanned PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          multiple
          accept="image/jpeg,image/png,image/webp"
          hint="Upload 1 to 15 photos of pages or receipts. Each page is fitted onto A4."
          disabled={busy}
          preview={files}
          onFiles={(chosen) => {
            setOutput(null);
            setError("");
            if (chosen.length > 15) {
              setFiles([]);
              setError("Choose up to 15 images at a time.");
              return;
            }
            setFiles(chosen);
          }}
        />
        {files.length > 0 && <p className="text-sm text-muted-foreground">{files.length} page image(s) queued</p>}
        <form onSubmit={buildPdf} className="space-y-4">
          <label className="block max-w-xs space-y-1.5 text-sm font-medium">
            <span>Document tone</span>
            <GlassSelect aria-label="Document tone" value={filter} onChange={(e) => setFilter(e.target.value as ScanFilter)} className="h-10 w-full px-3">
              <option value="enhanced">Enhanced document contrast</option>
              <option value="bw">Black &amp; white crisp scan</option>
              <option value="original">Original photo color</option>
            </GlassSelect>
          </label>
          <Button type="submit" loading={busy} disabled={!files.length || busy}>{busy ? "Creating PDF..." : "Create scanned PDF"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {url && output && (
          <div className="space-y-3 border-t pt-4">
            <DocumentPreview blob={output} result />
            <p className="text-sm">PDF ready · {formatSize(output.size)}</p>
            <label className="block max-w-sm space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">Preview PDF</a></Button>
              <Button asChild><a href={url} download={downloadName(name, "pdf")}>Download PDF</a></Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
