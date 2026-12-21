"use client";

import { DocumentPreview } from "@/components/tools/document-preview";

import { useState, type FormEvent } from "react";
import type { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";

import { openLocalPdf } from "./pdf-processing";

type LoadedPdf = { file: File; document: PDFDocument };

export function PdfOrganizer() {
  const [loaded, setLoaded] = useState<LoadedPdf | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [excluded, setExcluded] = useState<number[]>([]);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [output, setOutput] = useState<Blob | null>(null);
  const [name, setName] = useState("");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const url = useObjectUrl(output);
  const kept = order.length - excluded.length;
  const busy = Boolean(progress);

  async function readPdf(files: File[]) {
    if (!files.length || busy) return;
    setError("");
    setAnnouncement("");
    setOutput(null);
    setLoaded(null);
    setOrder([]);
    setExcluded([]);
    setRotations({});
    setProgress("Reading PDF");

    try {
      if (files.length !== 1) throw new Error("Choose one PDF file.");
      const [file] = files;
      const document = await openLocalPdf(file);
      setLoaded({ file, document });
      setOrder(document.getPageIndices());
      setName(`${file.name.replace(/\.pdf$/i, "")}-organized`);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The PDF could not be opened.");
    } finally {
      setProgress("");
    }
  }

  function move(index: number, direction: number) {
    const next = index + direction;
    const updated = [...order];
    [updated[index], updated[next]] = [updated[next], updated[index]];
    setOrder(updated);
    setOutput(null);
    setError("");
    setAnnouncement(`Page ${order[index] + 1} moved to position ${next + 1}.`);
  }

  async function generatePdf(event: FormEvent) {
    event.preventDefault();
    if (!loaded || !kept || busy) return;
    setError("");
    setProgress("Creating PDF");
    try {
      const { PDFDocument, PDFName, degrees } = await import("pdf-lib");
      const result = await PDFDocument.create();
      const indices = order.filter((page) => !excluded.includes(page));
      const sourcePages = loaded.document.getPages();
      for (const index of indices) {
        sourcePages[index].node.delete(PDFName.of("Annots"));
        sourcePages[index].node.delete(PDFName.of("AA"));
      }
      const pages = await result.copyPages(loaded.document, indices);
      for (const [index, page] of pages.entries()) {
        const angle = rotations[indices[index]];
        if (angle) page.setRotation(degrees((page.getRotation().angle + angle) % 360));
        result.addPage(page);
      }
      setOutput(new Blob([new Uint8Array(await result.save())], { type: "application/pdf" }));
    } catch {
      setError("The selected pages could not be exported. Try a different PDF.");
    } finally {
      setProgress("");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker accept=".pdf,application/pdf" hint="One unlocked PDF, up to 25 MB and 250 pages." disabled={busy} loading={progress === "Reading PDF"} preview={loaded?.file} onFiles={readPdf} />
        {loaded && (
          <form className="space-y-4" onSubmit={generatePdf}>
            <fieldset className="space-y-4" disabled={busy}>
              <legend className="mb-2 break-all font-medium">{loaded.file.name}</legend>
              <p className="text-sm text-muted-foreground">Use the controls to reorder or rotate pages. Untick pages to skip them.</p>
              <ol className="max-h-80 space-y-2 overflow-auto p-1" aria-label="PDF page order">
                {order.map((page, index) => (
                  <li key={page} className="flex items-center justify-between gap-2 rounded-lg border p-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={!excluded.includes(page)}
                        aria-label={`Keep page ${page + 1}`}
                        onChange={(e) => {
                          setExcluded(e.target.checked ? excluded.filter((item) => item !== page) : [...excluded, page]);
                          setOutput(null);
                          setError("");
                        }}
                      />
                      <span>Page {page + 1}{Boolean(rotations[page]) && <span className="ml-2 text-muted-foreground">+{rotations[page]}°</span>}</span>
                    </label>
                    <div className="flex gap-1">
                      <Button type="button" size="icon" variant="outline" aria-label={`Rotate page ${page + 1} clockwise`} onClick={() => {
                        const angle = ((rotations[page] ?? 0) + 90) % 360;
                        setRotations({ ...rotations, [page]: angle });
                        setOutput(null);
                        setError("");
                        setAnnouncement(`Page ${page + 1} rotation adjustment is ${angle} degrees.`);
                      }}>
                        <RotateCw aria-hidden="true" className="size-4" />
                      </Button>
                      <Button type="button" size="icon" variant="outline" disabled={index === 0} aria-label={`Move page ${page + 1} up`} onClick={() => move(index, -1)}>
                        <ArrowUp aria-hidden="true" className="size-4" />
                      </Button>
                      <Button type="button" size="icon" variant="outline" disabled={index === order.length - 1} aria-label={`Move page ${page + 1} down`} onClick={() => move(index, 1)}>
                        <ArrowDown aria-hidden="true" className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground">{kept} of {order.length} pages selected.</p>
              <label className="block space-y-2 text-sm font-medium">
                <span>Download filename</span>
                <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
              </label>
              <Button type="submit" loading={progress === "Creating PDF"} disabled={!kept}>Create PDF</Button>
            </fieldset>
          </form>
        )}
        <p role="status" className={progress ? "text-sm text-muted-foreground" : "sr-only"}>{progress || announcement}</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {output && <DocumentPreview blob={output} result />}
        {url && output && (
          <div className="flex flex-wrap items-center gap-3" aria-live="polite">
            <span className="text-sm text-muted-foreground">{kept} pages · {formatSize(output.size)}</span>
            <Button asChild><a href={url} download={downloadName(name, "pdf")}>Download PDF</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
