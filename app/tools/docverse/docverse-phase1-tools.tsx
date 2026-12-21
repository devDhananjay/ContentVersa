"use client";

import { useToolAction } from "@/lib/tools/use-tool-action";

import { PdfPagePreview } from "@/components/tools/pdf-page-preview";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { Download, Eye, FileText, Printer, ShieldAlert, ShieldCheck, Sparkles, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { useLocale } from "@/components/i18n/use-dictionary";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { encodeImage, openImage, type ImageMime } from "./image-processing";
import { openLocalPdf } from "./pdf-processing";

export function SignatureBackgroundCleaner() {
  const action = useToolAction();
  const [file, setFile] = useState<File | null>(null);
  const [threshold, setThreshold] = useState(175);
  const [darknessBoost, setDarknessBoost] = useState(35);
  const [bgMode, setBgMode] = useState<"white" | "transparent">("white");
  const [outMime, setOutMime] = useState<ImageMime>("image/jpeg");
  const [maxKb, setMaxKb] = useState("20");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const origUrl = useObjectUrl(file);
  const outUrl = useObjectUrl(outBlob);

  async function processSignature() {
    if (!file) return;
    setErr("");
    try {
      const bmp = await openImage(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.drawImage(bmp, 0, 0);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = img.data;
        const effectiveMime: ImageMime = bgMode === "transparent" ? "image/png" : outMime;
        const boost = 1 + darknessBoost / 100;

        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum >= threshold || d[i + 3] < 20) {
            if (bgMode === "transparent") {
              d[i + 3] = 0;
            } else {
              d[i] = 255;
              d[i + 1] = 255;
              d[i + 2] = 255;
              d[i + 3] = 255;
            }
          } else {
            // Preserve ink hue while deepening dark strokes against paper glare
            const factor = Math.max(0.15, (lum / threshold) / boost);
            d[i] = Math.min(255, Math.round(d[i] * factor));
            d[i + 1] = Math.min(255, Math.round(d[i + 1] * factor));
            d[i + 2] = Math.min(255, Math.round(d[i + 2] * factor));
            d[i + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
        const maxBytes = Number(maxKb) > 0 && effectiveMime !== "image/png" ? Math.round(Number(maxKb) * 1024) : undefined;
        const blob = await encodeImage(canvas, effectiveMime, 0.92, maxBytes);
        canvas.width = 0;
        canvas.height = 0;
        setOutBlob(blob);
        trackToolEvent("tool_completed", { tool_slug: "signature-background-cleaner", module_hub: "docverse", format: effectiveMime.split("/")[1] });
      } finally {
        bmp.close();
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not clean signature background.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="Upload a photo of your signature on white or lined paper. Runs 100% locally in your browser."
          disabled={action.loading}
          onFiles={(files) => {
            setFile(files[0] ?? null);
            setOutBlob(null);
            setErr("");
          }}
        />
        {file && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-medium space-y-1">
                <span>Paper Whiten Threshold ({threshold})</span>
                <input type="range" min="110" max="245" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-primary" />
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Ink Contrast Boost ({darknessBoost}%)</span>
                <input type="range" min="0" max="100" value={darknessBoost} onChange={(e) => setDarknessBoost(Number(e.target.value))} className="w-full accent-primary" />
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Background</span>
                <GlassSelect value={bgMode} onChange={(e) => setBgMode(e.target.value as "white" | "transparent")} className="h-10 w-full px-3 text-sm">
                  <option value="white">Pure White (#FFFFFF — Govt Forms)</option>
                  <option value="transparent">Transparent (PNG — Digital Signing)</option>
                </GlassSelect>
              </label>
              <label className="text-xs font-medium space-y-1">
                <span>Max File Size (KB, optional)</span>
                <Input type="number" min="2" max="2048" value={maxKb} onChange={(e) => setMaxKb(e.target.value)} disabled={bgMode === "transparent"} />
              </label>
            </div>
            {bgMode === "white" && (
              <label className="block max-w-xs text-xs font-medium space-y-1">
                <span>Output Format</span>
                <GlassSelect value={outMime} onChange={(e) => setOutMime(e.target.value as ImageMime)} className="h-10 w-full px-3 text-sm">
                  <option value="image/jpeg">JPG (Standard Exam Portals)</option>
                  <option value="image/png">PNG (Lossless)</option>
                  <option value="image/webp">WebP</option>
                </GlassSelect>
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="button" loading={action.loading} onClick={() => void action.run(processSignature)}>
                <Sparkles className="mr-1.5 h-4 w-4" /> Clean Signature Background
              </Button>
              {outUrl && outBlob && (
                <Button asChild variant="secondary">
                  <a
                    href={outUrl}
                    download={downloadName("signature-clean", outBlob.type === "image/png" ? "png" : outBlob.type === "image/webp" ? "webp" : "jpg")}
                    onClick={() => trackToolEvent("file_downloaded", { tool_slug: "signature-background-cleaner", module_hub: "docverse" })}
                  >
                    <Download className="mr-1.5 h-4 w-4" /> Download ({formatSize(outBlob.size)})
                  </a>
                </Button>
              )}
            </div>
            {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              {origUrl && (
                <div className="rounded-lg border p-3 text-xs space-y-1.5">
                  <p className="font-medium text-muted-foreground">Original ({formatSize(file.size)})</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={origUrl} alt="Original signature" className="max-h-40 w-full rounded border object-contain bg-muted/20" />
                </div>
              )}
              {outUrl && outBlob && (
                <div className="rounded-lg border p-3 text-xs space-y-1.5">
                  <p className="font-medium text-emerald-600 dark:text-emerald-400">Cleaned ({formatSize(outBlob.size)})</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={outUrl} alt="Cleaned signature" className="max-h-40 w-full rounded border object-contain bg-[repeating-conic-gradient(#e5e7eb_0%_25%,transparent_0%_50%)_50%/16px_16px]" />
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function IdCardPrintLayout() {
  const action = useToolAction();
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [paper, setPaper] = useState<"a4" | "4x6">("a4");
  const [cardPreset, setCardPreset] = useState<"cr80" | "aadhaar_long">("cr80");
  const [sheetBlob, setSheetBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const sheetUrl = useObjectUrl(sheetBlob);

  async function buildSheet() {
    if (!frontFile) {
      setErr("Upload the front image of your ID card.");
      return;
    }
    setErr("");
    try {
      const { PDFDocument, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const mmToPt = 72 / 25.4;
      const [pageW, pageH] = paper === "a4" ? [210 * mmToPt, 297 * mmToPt] : [101.6 * mmToPt, 152.4 * mmToPt];
      const page = doc.addPage([pageW, pageH]);

      // Standard CR80 = 85.6 × 54 mm; Long horizontal strip = 88 × 56 mm
      const cardW = (cardPreset === "cr80" ? 85.6 : 88) * mmToPt;
      const cardH = (cardPreset === "cr80" ? 54 : 56) * mmToPt;

      async function rasterizeJpg(f: File) {
        const bmp = await openImage(f);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = Math.min(1800, bmp.width);
          canvas.height = Math.round((canvas.width / bmp.width) * bmp.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable.");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
          const blob = await encodeImage(canvas, "image/jpeg", 0.94);
          canvas.width = 0;
          canvas.height = 0;
          return new Uint8Array(await blob.arrayBuffer());
        } finally {
          bmp.close();
        }
      }

      const frontImg = await doc.embedJpg(await rasterizeJpg(frontFile));
      const backImg = backFile ? await doc.embedJpg(await rasterizeJpg(backFile)) : null;

      const x1 = (pageW - (paper === "a4" && backImg ? cardW * 2 + 12 * mmToPt : cardW)) / 2;
      const topY = pageH - 22 * mmToPt - cardH;

      page.drawRectangle({ x: x1 - 1, y: topY - 1, width: cardW + 2, height: cardH + 2, borderWidth: 0.6, borderColor: rgb(0.6, 0.6, 0.6) });
      page.drawImage(frontImg, { x: x1, y: topY, width: cardW, height: cardH });

      if (backImg) {
        const bx = paper === "a4" ? x1 + cardW + 12 * mmToPt : x1;
        const by = paper === "a4" ? topY : topY - cardH - 12 * mmToPt;
        page.drawRectangle({ x: bx - 1, y: by - 1, width: cardW + 2, height: cardH + 2, borderWidth: 0.6, borderColor: rgb(0.6, 0.6, 0.6) });
        page.drawImage(backImg, { x: bx, y: by, width: cardW, height: cardH });
      }

      const bytes = await doc.save();
      setSheetBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      trackToolEvent("tool_completed", { tool_slug: "id-card-print-layout", module_hub: "docverse", format: "pdf" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not generate ID print layout.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Front Side Image (Required)</p>
            <FilePicker accept="image/jpeg,image/png,image/webp" hint="Front of ID card (cropped)" disabled={action.loading} preview={frontFile} onFiles={(f) => { setFrontFile(f[0] ?? null); setSheetBlob(null); }} />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Back Side Image (Optional)</p>
            <FilePicker accept="image/jpeg,image/png,image/webp" hint="Back of ID card (optional)" disabled={action.loading} preview={backFile} onFiles={(f) => { setBackFile(f[0] ?? null); setSheetBlob(null); }} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium space-y-1">
            <span>Print Paper Size</span>
            <GlassSelect value={paper} onChange={(e) => setPaper(e.target.value as "a4" | "4x6")} className="h-10 w-full px-3 text-sm">
              <option value="a4">A4 Sheet (210 × 297 mm — side by side)</option>
              <option value="4x6">4 × 6 inch Photo Paper (stacked)</option>
            </GlassSelect>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Card Standard Size</span>
            <GlassSelect value={cardPreset} onChange={(e) => setCardPreset(e.target.value as "cr80" | "aadhaar_long")} className="h-10 w-full px-3 text-sm">
              <option value="cr80">Standard CR80 Smart Card (85.6 × 54 mm)</option>
              <option value="aadhaar_long">Slightly Wider Margin (88 × 56 mm)</option>
            </GlassSelect>
          </label>
        </div>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={action.loading} onClick={() => void action.run(buildSheet)} disabled={!frontFile}>
            <Printer className="mr-1.5 h-4 w-4" /> Create Print-Ready PDF
          </Button>
          {sheetUrl && sheetBlob && (
            <Button asChild variant="secondary">
              <a href={sheetUrl} download={downloadName(`id-card-print-${paper}`, "pdf")} onClick={() => trackToolEvent("file_downloaded", { tool_slug: "id-card-print-layout", module_hub: "docverse", format: "pdf" })}>
                <Download className="mr-1.5 h-4 w-4" /> Download PDF ({formatSize(sheetBlob.size)})
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

type Rect = { x: number; y: number; w: number; h: number };

export function AadhaarMaskingHelper() {
  const action = useToolAction();
  const [file, setFile] = useState<File | null>(null);
  const [boxes, setBoxes] = useState<Rect[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [previewBox, setPreviewBox] = useState<Rect | null>(null);
  const [imgDims, setImgDims] = useState<{ w: number; h: number } | null>(null);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revision = useRef(0);
  const outUrl = useObjectUrl(outBlob);

  useEffect(() => {
    let active = true;
    async function render() {
      if (!file || !canvasRef.current) return;
      try {
        const bmp = await openImage(file);
        if (!active) { bmp.close(); return; }
        const c = canvasRef.current;
        c.width = bmp.width;
        c.height = bmp.height;
        setImgDims({ w: bmp.width, h: bmp.height });
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(bmp, 0, 0);
        bmp.close();
        ctx.fillStyle = "#09090b";
        for (const r of boxes) ctx.fillRect(r.x, r.y, r.w, r.h);
        if (previewBox) {
          ctx.fillStyle = "rgba(220, 38, 38, 0.55)";
          ctx.fillRect(previewBox.x, previewBox.y, previewBox.w, previewBox.h);
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not render image.");
      }
    }
    void render();
    return () => { active = false; };
  }, [file, boxes, previewBox]);

  function pointerCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  }

  function invalidateExport() {
    revision.current += 1;
    setOutBlob(null);
  }

  async function exportMasked() {
    if (!file || !boxes.length) return;
    const current = revision.current;
    setErr("");
    try {
      const bitmap = await openImage(file);
      const output = document.createElement("canvas");
      output.width = bitmap.width;
      output.height = bitmap.height;
      try {
        const context = output.getContext("2d");
        if (!context) throw new Error("Could not create an export canvas.");
        context.drawImage(bitmap, 0, 0);
        context.fillStyle = "#09090b";
        for (const box of boxes) context.fillRect(box.x, box.y, box.w, box.h);
        const blob = await encodeImage(output, "image/png", 1);
        if (current !== revision.current) return;
        setOutBlob(blob);
        trackToolEvent("tool_completed", { tool_slug: "aadhaar-masking", module_hub: "docverse", format: "png" });
      } finally {
        bitmap.close();
        output.width = 0;
        output.height = 0;
      }
    } catch (cause) {
      if (current === revision.current) {
        setErr(cause instanceof Error ? cause.message : "Could not export masked image.");
      }
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-foreground space-y-1">
          <p className="font-semibold inline-flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-amber-500" /> Privacy-First Aadhaar Masking (100% On-Device)
          </p>
          <p className="text-muted-foreground">
            Your ID image never leaves your browser. Per UIDAI Masked Aadhaar guidance, drag black boxes over the first 8 digits of your 12-digit Aadhaar number (and QR code if needed) leaving only the last 4 digits visible. Exporting creates a flattened PNG with EXIF metadata stripped.
          </p>
        </div>

        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="Upload an Aadhaar card / ID image (JPG, PNG, WebP). Never sent to any server."
          disabled={false}
          onFiles={(f) => {
            setFile(f[0] ?? null);
            setBoxes([]);
            invalidateExport();
            setErr("");
          }}
        />
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {file && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => { setBoxes((b) => b.slice(0, -1)); invalidateExport(); }} disabled={!boxes.length}>
                <Undo2 className="mr-1.5 h-3.5 w-3.5" /> Undo Mask ({boxes.length})
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => { setBoxes([]); invalidateExport(); }} disabled={!boxes.length}>
                Clear Masks
              </Button>
              <Button type="button" size="sm" loading={action.loading} onClick={() => void action.run(exportMasked)} disabled={!boxes.length}>
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" /> Permanently Mask & Flatten PNG
              </Button>
              {outUrl && outBlob && (
                <Button asChild size="sm" variant="secondary">
                  <a href={outUrl} download={downloadName("masked-id", "png")} onClick={() => trackToolEvent("file_downloaded", { tool_slug: "aadhaar-masking", module_hub: "docverse", format: "png" })}>
                    <Download className="mr-1.5 h-3.5 w-3.5" /> Download Masked PNG ({formatSize(outBlob.size)})
                  </a>
                </Button>
              )}
            </div>
            {imgDims && <p className="text-xs text-muted-foreground">Drag across the image below to draw permanent black mask boxes ({imgDims.w} × {imgDims.h} px).</p>}
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const p = pointerCoords(e);
                setDragStart(p);
                setPreviewBox({ x: p.x, y: p.y, w: 0, h: 0 });
              }}
              onPointerMove={(e) => {
                if (!dragStart) return;
                const p = pointerCoords(e);
                setPreviewBox({
                  x: Math.min(dragStart.x, p.x),
                  y: Math.min(dragStart.y, p.y),
                  w: Math.abs(p.x - dragStart.x),
                  h: Math.abs(p.y - dragStart.y),
                });
              }}
              onPointerUp={() => {
                if (previewBox && previewBox.w > 4 && previewBox.h > 4) {
                  setBoxes((b) => [...b, previewBox]);
                  invalidateExport();
                }
                setDragStart(null);
                setPreviewBox(null);
              }}
              className="h-auto max-h-[460px] w-auto max-w-full cursor-crosshair rounded-lg border touch-none bg-muted/20"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PdfPreviewInspector() {
  const action = useToolAction();
  const hi = useLocale() === "hi";
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<{ pages: number; title?: string; author?: string; firstPageMm: string } | null>(null);
  const [err, setErr] = useState("");
  const previewUrl = useObjectUrl(file);

  async function inspect(files: File[]) {
    setErr("");
    setInfo(null);
    const f = files[0];
    setFile(f ?? null);
    if (!f) return;
    try {
      const doc = await openLocalPdf(f);
      const first = doc.getPage(0);
      const { width, height } = first.getSize();
      const ptToMm = 25.4 / 72;
      setInfo({
        pages: doc.getPageCount(),
        title: doc.getTitle(),
        author: doc.getAuthor(),
        firstPageMm: `${Math.round(width * ptToMm)} × ${Math.round(height * ptToMm)} mm`,
      });
      trackToolEvent("tool_completed", { tool_slug: "pdf-preview", module_hub: "docverse", format: "pdf" });
    } catch (e) {
      setErr(hi ? "यह PDF नहीं खुल सकी। बिना पासवर्ड वाली PDF चुनें।" : e instanceof Error ? e.message : "Could not inspect PDF.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="application/pdf,.pdf"
          hint={hi
            ? "बिना पासवर्ड वाली PDF चुनें। प्रीव्यू, पेजों की संख्या और पेज का आकार यहीं देखें। फ़ाइल अपलोड नहीं होती।"
            : "Preview an unlocked PDF locally, inspect page dimensions and metadata without uploading."}
          disabled={action.loading}
          loading={action.loading}
          onFiles={(files) => void action.run(() => inspect(files))}
        />
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {file && info && previewUrl && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">{hi ? "पेज" : "Pages"}</p>
                <p className="font-semibold text-sm">{info.pages}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">{hi ? "फ़ाइल का आकार" : "File Size"}</p>
                <p className="font-semibold text-sm">{formatSize(file.size)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">{hi ? "पहले पेज का आकार" : "Page 1 Size"}</p>
                <p className="font-semibold text-sm">{info.firstPageMm}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-muted-foreground">{hi ? "शीर्षक" : "Title"}</p>
                <p className="font-semibold text-sm truncate">{info.title || (hi ? "बिना शीर्षक" : "Untitled")}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <Eye className="mr-1.5 h-4 w-4" /> {hi ? "नए टैब में पूरा प्रीव्यू खोलें" : "Open Full Tab Preview"}
                </a>
              </Button>
              <Button asChild size="sm">
                <a href={previewUrl} download={file.name}>
                  <FileText className="mr-1.5 h-4 w-4" /> {hi ? "कॉपी डाउनलोड करें" : "Download Copy"}
                </a>
              </Button>
            </div>
            <PdfPagePreview source={file} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
