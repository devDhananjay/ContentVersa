"use client";

import { useToolAction } from "@/lib/tools/use-tool-action";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { Download, FileCheck2, FileDiff, FileText, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { DocumentPreview } from "@/components/tools/document-preview";
import { inspectImage } from "./image-processing";
import { openLocalPdf } from "./pdf-processing";

export function TextToPdfTool() {
  const action = useToolAction();
  const [title, setTitle] = useState("Document");
  const [body, setBody] = useState("");
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [fontSize, setFontSize] = useState(11);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const url = useObjectUrl(pdfBlob);

  async function generatePdf() {
    if (!body.trim()) {
      setErr("Enter some text to convert into PDF.");
      return;
    }
    setErr("");
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const [w, h] = pageSize === "a4" ? [595.28, 841.89] : [612, 792];
      const margin = 48;
      const maxLineWidth = w - margin * 2;
      const lineHeight = fontSize * 1.45;

      let page = doc.addPage([w, h]);
      let y = h - margin;

      if (title.trim()) {
        try {
          bold.encodeText(title.trim());
          page.drawText(title.trim(), { x: margin, y, size: fontSize + 5, font: bold, color: rgb(0.1, 0.1, 0.12) });
          y -= (fontSize + 5) * 1.6;
        } catch {
          // ignore non-latin title in standard Helvetica
        }
      }

      const paragraphs = body.replace(/\r\n/g, "\n").split("\n");
      for (const para of paragraphs) {
        if (!para.trim()) {
          y -= lineHeight * 0.7;
          if (y < margin) {
            page = doc.addPage([w, h]);
            y = h - margin;
          }
          continue;
        }
        const words = para.split(/\s+/);
        let line = "";
        for (const word of words) {
          const candidate = line ? `${line} ${word}` : word;
          let fits = true;
          try {
            fits = font.widthOfTextAtSize(candidate, fontSize) <= maxLineWidth;
          } catch {
            throw new Error("Standard PDF Helvetica supports Latin characters. For Devanagari/Hindi PDFs, use Print → Save as PDF from your browser.");
          }
          if (!fits && line) {
            page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.12, 0.12, 0.14) });
            y -= lineHeight;
            if (y < margin) {
              page = doc.addPage([w, h]);
              y = h - margin;
            }
            line = word;
          } else {
            line = candidate;
          }
        }
        if (line) {
          page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.12, 0.12, 0.14) });
          y -= lineHeight;
          if (y < margin) {
            page = doc.addPage([w, h]);
            y = h - margin;
          }
        }
      }

      const bytes = await doc.save();
      setPdfBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      trackToolEvent("tool_completed", { tool_slug: "text-to-pdf", module_hub: "docverse", format: "pdf" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not build PDF.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-medium space-y-1">
            <span>Document Title</span>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Page Size</span>
            <GlassSelect value={pageSize} onChange={(e) => setPageSize(e.target.value as "a4" | "letter")} className="h-10 w-full px-3 text-sm">
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">US Letter</option>
            </GlassSelect>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Font Size (pt)</span>
            <Input type="number" min="8" max="20" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value) || 11)} />
          </label>
        </div>
        <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Paste or type your document text…" />
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={action.loading} onClick={() => void action.run(generatePdf)}>Create PDF</Button>
          {url && pdfBlob && (
            <Button asChild variant="secondary">
              <a
                href={url}
                download={downloadName(title || "document", "pdf")}
                onClick={() => trackToolEvent("file_downloaded", { tool_slug: "text-to-pdf", module_hub: "docverse", format: "pdf" })}
              >
                <Download className="mr-1.5 h-4 w-4" /> Download PDF ({formatSize(pdfBlob.size)})
              </a>
            </Button>
          )}
        </div>
        {pdfBlob && <DocumentPreview blob={pdfBlob} result />}
      </CardContent>
    </Card>
  );
}

export function PdfMetadataPageSizeTool() {
  const read = useToolAction();
  const exportAction = useToolAction();
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [targetSize, setTargetSize] = useState<"keep" | "a4" | "letter" | "legal">("keep");
  const [stripMeta, setStripMeta] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const url = useObjectUrl(outBlob);

  async function onFiles(files: File[]) {
    setErr("");
    setOutBlob(null);
    const f = files[0];
    if (!f) return;
    try {
      const doc = await openLocalPdf(f);
      setFile(f);
      setPages(doc.getPageCount());
      setTitle(doc.getTitle() ?? "");
      setAuthor(doc.getAuthor() ?? "");
      setSubject(doc.getSubject() ?? "");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open PDF.");
    }
  }

  async function savePdf() {
    if (!file) return;
    setErr("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await openLocalPdf(file);
      const out = await PDFDocument.create({ updateMetadata: false });

      if (targetSize === "keep") {
        const copied = await out.copyPages(src, src.getPageIndices());
        for (const p of copied) out.addPage(p);
      } else {
        const dims: [number, number] =
          targetSize === "a4" ? [595.28, 841.89] : targetSize === "letter" ? [612, 792] : [612, 1008];
        for (const srcPage of src.getPages()) {
          const embedded = await out.embedPage(srcPage);
          const page = out.addPage(dims);
          const scale = Math.min(dims[0] / embedded.width, dims[1] / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawPage(embedded, {
            x: (dims[0] - drawW) / 2,
            y: (dims[1] - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      if (!stripMeta) {
        if (title) out.setTitle(title);
        if (author) out.setAuthor(author);
        if (subject) out.setSubject(subject);
      }
      const bytes = await out.save();
      setOutBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      trackToolEvent("tool_completed", { tool_slug: "pdf-metadata-size", module_hub: "docverse", format: "pdf" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to export PDF.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="application/pdf,.pdf"
          hint="Inspect or edit PDF Title/Author/Subject metadata, or convert page size to A4 / Letter / Legal locally."
          disabled={read.loading || exportAction.loading}
          loading={read.loading}
          preview={file}
          onFiles={(files) => void read.run(() => onFiles(files))}
        />
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {file && (
          <div className="space-y-4">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium">
              <Settings2 className="h-4 w-4 text-primary" /> {file.name} · {pages} pages · {formatSize(file.size)}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium space-y-1">
                <span>Title</span>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} disabled={stripMeta} />
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Author</span>
                <Input value={author} onChange={(e) => setAuthor(e.target.value)} disabled={stripMeta} />
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Subject</span>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} disabled={stripMeta} />
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Convert Page Size</span>
                <GlassSelect value={targetSize} onChange={(e) => setTargetSize(e.target.value as typeof targetSize)} className="h-10 w-full px-3 text-sm">
                  <option value="keep">Keep Original Page Dimensions</option>
                  <option value="a4">Standard A4 (210 × 297 mm)</option>
                  <option value="letter">US Letter (8.5 × 11 in)</option>
                  <option value="legal">Legal (8.5 × 14 in)</option>
                </GlassSelect>
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} />
              Strip Title / Author / Subject metadata on export
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={read.loading} loading={exportAction.loading} onClick={() => void exportAction.run(savePdf)}>Export Updated PDF</Button>
              {url && outBlob && (
                <Button asChild variant="secondary">
                  <a href={url} download={downloadName(file.name.replace(/\.pdf$/i, "") + "-updated", "pdf")}>
                    <Download className="mr-1.5 h-4 w-4" /> Download ({formatSize(outBlob.size)})
                  </a>
                </Button>
              )}
            </div>
            {outBlob && <DocumentPreview blob={outBlob} result />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

type FormFieldEntry = { name: string; kind: "text" | "checkbox"; value: string | boolean };

export function PdfFormFillerTool() {
  const read = useToolAction();
  const exportAction = useToolAction();
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<FormFieldEntry[]>([]);
  const [flatten, setFlatten] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const url = useObjectUrl(outBlob);

  async function onFiles(files: File[]) {
    setErr("");
    setOutBlob(null);
    setFields([]);
    const f = files[0];
    if (!f) return;
    try {
      const { PDFTextField, PDFCheckBox } = await import("pdf-lib");
      const doc = await openLocalPdf(f);
      const form = doc.getForm();
      const rawFields = form.getFields();
      if (!rawFields.length) {
        setErr("This PDF does not contain fillable AcroForm fields. Use Watermark, Number & Sign PDF to stamp text/signatures onto flat PDFs.");
        return;
      }
      const mapped: FormFieldEntry[] = [];
      for (const field of rawFields) {
        if (field instanceof PDFTextField) {
          mapped.push({ name: field.getName(), kind: "text", value: field.getText() ?? "" });
        } else if (field instanceof PDFCheckBox) {
          mapped.push({ name: field.getName(), kind: "checkbox", value: field.isChecked() });
        }
      }
      setFile(f);
      setFields(mapped);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read PDF form fields.");
    }
  }

  async function exportFilled() {
    if (!file) return;
    try {
      const { PDFTextField, PDFCheckBox } = await import("pdf-lib");
      const doc = await openLocalPdf(file);
      const form = doc.getForm();
      for (const entry of fields) {
        const f = form.getFieldMaybe(entry.name);
        if (f instanceof PDFTextField) f.setText(String(entry.value));
        if (f instanceof PDFCheckBox) {
          if (entry.value) f.check();
          else f.uncheck();
        }
      }
      if (flatten) form.flatten();
      const bytes = await doc.save();
      setOutBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      trackToolEvent("tool_completed", { tool_slug: "pdf-form-filler", module_hub: "docverse", format: "pdf" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to save filled PDF.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="application/pdf,.pdf"
          hint="Open a fillable AcroForm PDF locally, fill text & checkbox fields, and export or flatten."
          disabled={read.loading || exportAction.loading}
          loading={read.loading}
          preview={file}
          onFiles={(files) => void read.run(() => onFiles(files))}
        />
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {fields.length > 0 && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((f, idx) =>
                f.kind === "checkbox" ? (
                  <label key={f.name} className="flex items-center gap-2 rounded-lg border p-2.5 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(f.value)}
                      onChange={(e) => setFields((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.checked } : x)))}
                    />
                    <span>{f.name}</span>
                  </label>
                ) : (
                  <label key={f.name} className="text-xs font-medium space-y-1">
                    <span>{f.name}</span>
                    <Input
                      value={String(f.value)}
                      onChange={(e) => setFields((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))}
                    />
                  </label>
                ),
              )}
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} />
              Flatten form fields (make values permanent / non-editable)
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={read.loading} loading={exportAction.loading} onClick={() => void exportAction.run(exportFilled)}>Save Filled PDF</Button>
              {url && outBlob && (
                <Button asChild variant="secondary">
                  <a href={url} download={downloadName(file?.name.replace(/\.pdf$/i, "") + "-filled", "pdf")}>
                    <Download className="mr-1.5 h-4 w-4" /> Download Filled PDF
                  </a>
                </Button>
              )}
            </div>
            {outBlob && <DocumentPreview blob={outBlob} result />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ComparePdfsTool() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [diffLines, setDiffLines] = useState<Array<{ kind: "same" | "added" | "removed"; text: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const inputA = useRef<HTMLInputElement>(null);
  const inputB = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Files chosen before hydration stay in the inputs without firing the React change handler.
    const first = inputA.current?.files?.[0];
    const second = inputB.current?.files?.[0];
    if (first) setFileA(first);
    if (second) setFileB(second);
  }, []);

  async function extract(f: File): Promise<string> {
    const fd = new FormData();
    fd.append("file", f);
    const res = await fetch("/api/tools/pdf-extract", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Could not extract text from ${f.name}`);
    return String(data.text || "");
  }

  async function compare() {
    if (!fileA || !fileB) return;
    setBusy(true);
    setErr("");
    setDiffLines([]);
    try {
      const [txtA, txtB] = await Promise.all([extract(fileA), extract(fileB)]);
      const linesA = txtA.split(/\r?\n/).slice(0, 400);
      const linesB = txtB.split(/\r?\n/).slice(0, 400);
      const setA = new Set(linesA);
      const setB = new Set(linesB);
      const out: Array<{ kind: "same" | "added" | "removed"; text: string }> = [];
      for (const line of linesA) {
        if (!line.trim()) continue;
        out.push({ kind: setB.has(line) ? "same" : "removed", text: line });
      }
      for (const line of linesB) {
        if (!line.trim() || setA.has(line)) continue;
        out.push({ kind: "added", text: line });
      }
      setDiffLines(out);
      trackToolEvent("tool_completed", { tool_slug: "compare-pdfs", module_hub: "docverse" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Comparison failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="block space-y-1 text-xs font-medium">
              <span>Original PDF</span>
              <Input ref={inputA} type="file" accept="application/pdf,.pdf" onChange={(e) => setFileA(e.target.files?.[0] ?? null)} />
            </label>
            {fileA && <DocumentPreview blob={fileA} />}
          </div>
          <div className="space-y-2">
            <label className="block space-y-1 text-xs font-medium">
              <span>Revised PDF</span>
              <Input ref={inputB} type="file" accept="application/pdf,.pdf" onChange={(e) => setFileB(e.target.files?.[0] ?? null)} />
            </label>
            {fileB && <DocumentPreview blob={fileB} />}
          </div>
        </div>
        <Button type="button" onClick={compare} loading={busy} disabled={!fileA || !fileB} className="gap-1.5">
          {!busy && <FileDiff className="h-4 w-4" aria-hidden="true" />} {busy ? "Comparing…" : "Compare Two PDFs"}
        </Button>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {diffLines.length > 0 && (
          <div className="max-h-96 overflow-auto rounded-xl border p-3 font-mono text-xs space-y-1">
            {diffLines.map((l, i) => (
              <p
                key={i}
                className={
                  l.kind === "added"
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded"
                    : l.kind === "removed"
                      ? "bg-red-500/10 text-red-700 dark:text-red-300 px-2 py-0.5 rounded line-through"
                      : "text-muted-foreground px-2 py-0.5"
                }
              >
                {l.kind === "added" ? "+ " : l.kind === "removed" ? "- " : "  "}
                {l.text}
              </p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DocumentValidatorTool() {
  const action = useToolAction();
  const [minKb, setMinKb] = useState("20");
  const [maxKb, setMaxKb] = useState("200");
  const [reqW, setReqW] = useState("");
  const [reqH, setReqH] = useState("");
  const [source, setSource] = useState<File>();
  const [inspection, setInspection] = useState<{
    name: string;
    sizeBytes: number;
    mime: string;
    width?: number;
    height?: number;
    pages?: number;
    error?: string;
  } | null>(null);
  const selection = useRef(0);

  async function validateFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    const selected = ++selection.current;
    setSource(file);
    setInspection(null);
    let width: number | undefined;
    let height: number | undefined;
    let pages: number | undefined;
    let error: string | undefined;
    let mime = file.type || "unknown";

    try {
      if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") {
        const doc = await openLocalPdf(file);
        pages = doc.getPageCount();
        mime = "application/pdf";
      } else {
        const header = await inspectImage(file);
        width = header.width;
        height = header.height;
        mime = header.mime;
      }
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Invalid file.";
    }

    if (selected !== selection.current) return;
    setInspection({ name: file.name, sizeBytes: file.size, mime, width, height, pages, error });
    trackToolEvent("tool_completed", { tool_slug: "document-validator", module_hub: "docverse" });
  }

  const issues: string[] = [];
  if (inspection) {
    const { sizeBytes, width, height, error } = inspection;
    const minimum = Number(minKb);
    const maximum = Number(maxKb);
    if (minimum > 0 && maximum > 0 && minimum > maximum) {
      issues.push("Minimum file size cannot exceed the maximum.");
    } else {
      if (minimum > 0 && sizeBytes < Math.ceil(minimum * 1024)) {
        issues.push(`File size (${sizeBytes} bytes) is below minimum ${minimum} KB.`);
      }
      if (maximum > 0 && sizeBytes > Math.floor(maximum * 1024)) {
        issues.push(`File size (${sizeBytes} bytes) exceeds maximum ${maximum} KB.`);
      }
    }
    if (width !== undefined && reqW && Number(reqW) !== width) {
      issues.push(`Width is ${width} px (expected ${reqW} px).`);
    }
    if (height !== undefined && reqH && Number(reqH) !== height) {
      issues.push(`Height is ${height} px (expected ${reqH} px).`);
    }
    if (error) issues.push(error);
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-medium space-y-1">
            <span>Min Size (KB)</span>
            <Input type="number" min="0" value={minKb} onChange={(e) => setMinKb(e.target.value)} />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Max Size (KB)</span>
            <Input type="number" min="0" value={maxKb} onChange={(e) => setMaxKb(e.target.value)} />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Exact Width (px, optional)</span>
            <Input type="number" min="1" value={reqW} onChange={(e) => setReqW(e.target.value)} placeholder="e.g. 400" />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Exact Height (px, optional)</span>
            <Input type="number" min="1" value={reqH} onChange={(e) => setReqH(e.target.value)} placeholder="e.g. 400" />
          </label>
        </div>

        <FilePicker
          accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
          hint="Check exact KB size, image dimensions (px), or PDF page count against exam portal upload rules locally."
          disabled={action.loading}
          loading={action.loading}
          preview={source}
          onFiles={(files) => void action.run(() => validateFile(files))}
        />

        {inspection && (
          <div className={`rounded-xl border p-4 text-sm space-y-2 ${issues.length ? "border-amber-500/40 bg-amber-500/10" : "border-emerald-500/40 bg-emerald-500/10"}`}>
            <p className="inline-flex items-center gap-1.5 font-semibold">
              {issues.length ? <FileText className="h-4 w-4 text-amber-500" /> : <FileCheck2 className="h-4 w-4 text-emerald-500" />}
              {issues.length ? "Check failed — adjustment needed" : "Passes all configured limits"}
            </p>
            <p className="text-xs text-muted-foreground">
              {inspection.name} · {inspection.sizeBytes} bytes · {inspection.mime}
              {inspection.width && inspection.height ? ` · ${inspection.width} × ${inspection.height} px` : ""}
              {inspection.pages ? ` · ${inspection.pages} page(s)` : ""}
            </p>
            {issues.length > 0 && (
              <ul className="list-disc pl-5 text-xs text-destructive space-y-1">
                {issues.map((iss, i) => <li key={i}>{iss}</li>)}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
