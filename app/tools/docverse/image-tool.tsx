"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, Download, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { DocverseTool } from "@/lib/tools/docverse";
import type { ExamImageSpec } from "@/lib/tools/exam-preset";
import { createZipBlob } from "@/lib/tools/zip-store";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { waitForToolPaint } from "@/lib/tools/use-tool-action";
import { IMAGE_TYPES, checkImageSize, drawImage, embedImageDpi, encodeImage, makePhotoSheet, openExtendedImage, openImage, type Fit, type ImageMime } from "./image-processing";

type Mode = Extract<DocverseTool, "compress-image" | "resize-image" | "passport-photo" | "resize-signature">;
type Result = {
  file: File;
  originalPreview: Blob;
  blob: Blob;
  width: number;
  height: number;
  status?: string;
  outsideLimits: boolean;
};
const selectClass = "h-10 w-full px-3 text-sm";
const presets = [10, 20, 30, 50, 100, 200, 500];
const imageErrorsHi: Record<string, string> = {
  "Choose an image up to 12 MB.": "12 MB तक की इमेज चुनें।",
  "Choose a valid JPG, PNG or WebP image.": "वैध JPG, PNG या WebP इमेज चुनें।",
  "This image could not be opened.": "इमेज नहीं खुल सकी। दूसरी फ़ाइल चुनें।",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-1.5 text-sm font-medium"><span>{label}</span>{children}</label>;
}

function ImageResult({
  result,
  name,
  enforceLimits,
  isHi,
  analyticsSlug,
  listingCheck,
  onDownloaded,
}: {
  result: Result;
  name: string;
  enforceLimits: boolean;
  isHi: boolean;
  analyticsSlug: string;
  listingCheck?: boolean;
  onDownloaded?: () => void;
}) {
  const url = useObjectUrl(result.blob);
  const originalUrl = useObjectUrl(result.originalPreview);
  const [splitCompare, setSplitCompare] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const extension = result.blob.type === "image/jpeg" ? "jpg" : result.blob.type.split("/")[1];

  const savingsPct =
    result.file.size > 0
      ? Math.round(((result.file.size - result.blob.size) / result.file.size) * 100)
      : 0;

  return (
    <li className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-3 sm:flex-row sm:items-center sm:p-4">
      <div className="w-full min-w-0 space-y-2 sm:w-auto sm:shrink-0">
        {splitCompare && originalUrl && url ? (
          <div className="space-y-1.5">
            <div className="relative h-44 w-full overflow-hidden rounded-lg border bg-white sm:w-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Processed" className="h-full w-full object-contain" />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={originalUrl} alt="Original" className="h-full w-full object-contain" />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary shadow"
                style={{ left: `${splitPct}%` }}
              />
              <span className="pointer-events-none absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {isHi ? "पहले" : "Before"}
              </span>
              <span className="pointer-events-none absolute right-1.5 top-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                {isHi ? "बाद में" : "After"}
              </span>
            </div>
            <input
              type="range"
              aria-label={isHi ? "पहले और बाद की तुलना स्लाइडर" : "Before and after comparison slider"}
              min={0}
              max={100}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-primary"
            />
          </div>
        ) : (
          <div className="flex w-full min-w-0 gap-2 sm:w-auto sm:shrink-0">
            {originalUrl && (
              <figure className="space-y-1 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={originalUrl}
                  alt={isHi ? `${result.file.name} की मूल इमेज` : `Original image of ${result.file.name}`}
                  className="h-24 w-28 max-w-full rounded border bg-white object-contain"
                />
                <figcaption className="text-xs text-muted-foreground">{isHi ? "पहले" : "Before"}</figcaption>
              </figure>
            )}
            {url && (
              <figure className="space-y-1 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={isHi ? `${result.file.name} की प्रोसेस की गई इमेज` : `Processed preview of ${result.file.name}`} className="h-24 w-28 max-w-full rounded border bg-white object-contain" />
                <figcaption className="text-xs text-muted-foreground">{isHi ? "बाद में" : "After"}</figcaption>
              </figure>
            )}
          </div>
        )}
        {originalUrl && url && (
          <button
            type="button"
            onClick={() => setSplitCompare((v) => !v)}
            className="text-xs font-medium text-primary underline-offset-2 hover:underline"
          >
            {splitCompare
              ? isHi ? "सामान्य प्रीव्यू देखें" : "Side-by-side thumbnails"
              : isHi ? "स्प्लिट स्लाइडर तुलना" : "Split slider compare"}
          </button>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="break-all font-medium">{result.file.name}</p>
        <p>
          {formatSize(result.file.size)} → {formatSize(result.blob.size)} · {extension.toUpperCase()} · {result.width} × {result.height} px
          {savingsPct > 0 && (
            <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              -{savingsPct}%
            </span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          {isHi ? "डाउनलोड का सटीक आकार" : "Exact download size"}{" "}
          {result.blob.size.toLocaleString(isHi ? "hi-IN" : "en-IN")} {isHi ? "बाइट" : "bytes"}
        </p>
        {result.status && <p className="text-muted-foreground">{result.status}</p>}
        {listingCheck && (
          <p className="text-xs text-muted-foreground">
            {isHi ? "Amazon India तकनीकी जाँच:" : "Amazon India technical check:"}{" "}
            {Math.max(result.width, result.height) < 500 || Math.max(result.width, result.height) > 10000
              ? (isHi ? "सबसे लंबी भुजा 500–10,000 px होनी चाहिए।" : "Longest side must be 500–10,000 px.")
              : result.blob.type === "image/jpeg" || result.blob.type === "image/png"
                ? (isHi ? "आकार और फ़ाइल फ़ॉर्मैट स्वीकार्य हैं।" : "Dimensions and file format meet the technical check.")
                : (isHi ? "इस टूल में JPG या PNG आउटपुट चुनें।" : "Choose JPG or PNG output in this tool.")}
          </p>
        )}
      </div>
      {url && (!enforceLimits || !result.outsideLimits) && (
        <Button asChild>
          <a
            href={url}
            download={downloadName(name, extension)}
            onClick={() => {
              trackToolEvent("file_downloaded", {
                tool_slug: analyticsSlug,
                module_hub: "docverse",
                format: extension,
              });
              onDownloaded?.();
            }}
          >
            {isHi ? "इमेज डाउनलोड करें" : "Download image"}
          </a>
        </Button>
      )}
    </li>
  );
}

export function ImageTool({
  mode,
  examSpec,
  analyticsSlug,
  presetTargetKb,
  presetMime,
  allowExtendedInput = false,
  bulkResize = false,
  stampPreset = false,
  onCompleted,
}: {
  mode: Mode;
  examSpec?: ExamImageSpec;
  analyticsSlug?: string;
  presetTargetKb?: number;
  presetMime?: ImageMime;
  allowExtendedInput?: boolean;
  bulkResize?: boolean;
  stampPreset?: boolean;
  onCompleted?: () => void;
}) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const toolSlug = analyticsSlug ?? mode;
  const compress = mode === "compress-image";
  const compactPreset = compress && /^compress-image-\d+kb$/.test(toolSlug);
  const passport = mode === "passport-photo";
  const signature = mode === "resize-signature";
  const resize = mode === "resize-image";
  const allowMultiple = compress || bulkResize;
  const fixedDimensions = !examSpec || examSpec.width != null;
  const allowDownscale = compress || !fixedDimensions;
  const defaultName = examSpec ? (signature ? "signature" : "photo") : "";
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [listingCheck, setListingCheck] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState("");
  const [processedCount, setProcessedCount] = useState(0);
  const operationInFlight = useRef(false);
  const [name, setName] = useState(defaultName);
  const [target, setTarget] = useState(
    examSpec ? String(examSpec.maxKb) : presetTargetKb ? String(presetTargetKb) : compress ? "100" : "",
  );
  const [minimum, setMinimum] = useState(examSpec?.minKb != null ? String(examSpec.minKb) : "");
  const [width, setWidth] = useState(
    examSpec?.width != null ? String(examSpec.width) : stampPreset ? "2.0" : passport ? "3.5" : signature ? "300" : "800",
  );
  const [height, setHeight] = useState(
    examSpec?.height != null ? String(examSpec.height) : stampPreset ? "2.5" : passport ? "4.5" : signature ? "100" : "600",
  );
  const [unit, setUnit] = useState(passport ? "cm" : "px");
  const [dpi, setDpi] = useState("300");
  const [fit, setFit] = useState<Fit>(examSpec && resize ? "cover" : "contain");
  const [mime, setMime] = useState<ImageMime>(examSpec?.format ?? presetMime ?? "image/jpeg");
  const [quality, setQuality] = useState(examSpec ? 100 : 90);
  const [focusX, setFocusX] = useState(50);
  const [focusY, setFocusY] = useState(50);
  const [passportName, setPassportName] = useState("");
  const [passportDate, setPassportDate] = useState("");
  const [passportBackground, setPassportBackground] = useState("#ffffff");
  const [sheetPaper, setSheetPaper] = useState<"a4" | "4x6">("a4");
  const [sheetCopies, setSheetCopies] = useState("8");
  const [sheet, setSheet] = useState<Blob | null>(null);
  const [archive, setArchive] = useState<{ results: Result[]; prefix: string; blob: Blob } | null>(null);
  const [archiveFailed, setArchiveFailed] = useState(false);
  const sheetUrl = useObjectUrl(sheet);
  const prefix = name.trim();
  const zipUrl = useObjectUrl(archive?.results === results && archive.prefix === prefix ? archive.blob : null);
  const usableCount = results.filter((result) => !examSpec || !result.outsideLimits).length;
  const busy = Boolean(progress);

  useEffect(() => {
    if (usableCount < 2) return;
    let active = true;
    setArchiveFailed(false);
    const timer = window.setTimeout(() => {
      const entries = results.flatMap((result, index) => {
        if (examSpec && result.outsideLimits) return [];
        const extension = result.blob.type === "image/jpeg" ? "jpg" : result.blob.type.split("/")[1];
        const originalName = result.file.name.replace(/\.[^.]+$/, "");
        const filename = prefix ? `${prefix}-${index + 1}.${extension}` : `${originalName}-edited.${extension}`;
        return [{ name: filename, blob: result.blob }];
      });
      createZipBlob(entries).then((blob) => {
        if (active) setArchive({ results, prefix, blob });
      }).catch(() => {
        if (active) setArchiveFailed(true);
      });
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [examSpec, prefix, results, usableCount]);

  function clearResults() {
    setResults([]);
    setErrors([]);
    setSheet(null);
    setArchive(null);
    setArchiveFailed(false);
  }

  function resetAll() {
    setFiles([]);
    clearResults();
    setName(defaultName);
    setTarget(examSpec ? String(examSpec.maxKb) : presetTargetKb ? String(presetTargetKb) : compress ? "100" : "");
    setMime(examSpec?.format ?? presetMime ?? "image/jpeg");
  }

  function selectFiles(chosen: File[]) {
    clearResults();
    if (!chosen.length) return;
    if (chosen.length > (allowMultiple ? 15 : 1)) {
      setFiles([]);
      setErrors([
        allowMultiple
          ? isHi ? "एक बार में अधिकतम 15 इमेज चुनें।" : "Choose up to 15 images at a time."
          : isHi ? "कृपया एक इमेज चुनें।" : "Choose one image.",
      ]);
      return;
    }
    setFiles(chosen);
    setName(defaultName);
  }

  async function processImages(event: FormEvent) {
    event.preventDefault();
    if (operationInFlight.current || !files.length) return;
    operationInFlight.current = true;
    setProcessedCount(0);
    setProgress(isHi ? "फ़ाइलें तैयार हो रही हैं…" : "Preparing images…");
    clearResults();
    const bytesPerKb = compress ? 1000 : 1024;
    const maxBytes = target ? Math.floor(Number(target) * bytesPerKb) : undefined;
    const minBytes = minimum ? Math.ceil(Number(minimum) * bytesPerKb) : 0;
    const scale = unit === "px" ? 1 : Number(dpi) / (unit === "cm" ? 2.54 : unit === "mm" ? 25.4 : 1);
    const dimensions = { width: Math.round(Number(width) * scale), height: Math.round(Number(height) * scale) };
    const completed: Result[] = [];
    const failures: string[] = [];
    const startedAt = performance.now();
    const analytics = { tool_slug: toolSlug, module_hub: "docverse" };
    let succeeded = false;
    trackToolEvent("tool_started", analytics);

    try {
      if (!allowDownscale) checkImageSize(dimensions.width, dimensions.height);
      if ((maxBytes !== undefined && (!Number.isSafeInteger(maxBytes) || maxBytes <= 0)) ||
          !Number.isSafeInteger(minBytes) || minBytes < 0) {
        throw new Error(isHi ? "KB में वैध फ़ाइल आकार डालें।" : "Enter a valid file size in KB.");
      }
      if (maxBytes != null && minBytes > maxBytes) {
        throw new Error(isHi ? "न्यूनतम आकार अधिकतम आकार से कम या बराबर होना चाहिए।" : "Minimum size must be at or below maximum size.");
      }
      await waitForToolPaint();
      for (const [index, file] of files.entries()) {
        setProcessedCount(index);
        setProgress(isHi ? `${index + 1} / ${files.length} प्रोसेस हो रहा है` : `Processing ${index + 1} of ${files.length}`);
        try {
          const bitmap = allowExtendedInput ? await openExtendedImage(file) : await openImage(file);
          try {
            const previewScale = Math.min(1, 240 / Math.max(bitmap.width, bitmap.height));
            const previewCanvas = drawImage(bitmap, {
              width: Math.max(1, Math.round(bitmap.width * previewScale)),
              height: Math.max(1, Math.round(bitmap.height * previewScale)),
            }, "stretch", null);
            const originalPreview = await encodeImage(previewCanvas, "image/png", 1).finally(() => {
              previewCanvas.width = 0;
              previewCanvas.height = 0;
            });
            let size = allowDownscale ? { width: bitmap.width, height: bitmap.height } : dimensions;
            const modeFit = compress ? "stretch" : passport ? "cover" : signature ? "contain" : fit;
            const background = passport ? passportBackground : mime === "image/jpeg" || signature ? "#fff" : null;
            const focus = { x: focusX / 100, y: focusY / 100 };
            const caption = passport ? [passportName.trim(), passportDate].filter(Boolean).join(" · ") : "";
            let blob: Blob;
            for (;;) {
              const canvas = drawImage(bitmap, size, modeFit, background, focus, signature ? 0.05 : 0, caption);
              try {
                blob = await encodeImage(canvas, mime, quality / 100, maxBytes, minBytes);
              } finally {
                canvas.width = 0;
                canvas.height = 0;
              }
              if (!allowDownscale || maxBytes == null || blob.size <= maxBytes || Math.max(size.width, size.height) <= 16) break;
              const factor = Math.min(0.86, Math.max(0.5, Math.sqrt(maxBytes / blob.size) * 0.9));
              size = { width: Math.max(1, Math.floor(size.width * factor)), height: Math.max(1, Math.floor(size.height * factor)) };
            }
            if (unit !== "px" && Number(dpi) > 0) {
              blob = await embedImageDpi(blob, Number(dpi));
            }
            const status = maxBytes != null && blob.size > maxBytes
              ? (isHi ? "न्यूनतम संभव आकार तैयार — अधिकतम KB सीमा से थोड़ा अधिक है।" : "Closest achievable size exported — exceeds the maximum KB target.")
              : blob.size < minBytes
                ? (isHi ? "न्यूनतम KB सीमा से कम है।" : "Closest achievable size exported — falls below the minimum KB target.")
                : maxBytes != null || minBytes
                  ? (isHi ? "आउटपुट निर्धारित साइज सीमा के भीतर है।" : "Output meets the specified size limits.")
                  : undefined;
            const outsideLimits = (maxBytes != null && blob.size > maxBytes) || blob.size < minBytes;
            completed.push({ file, originalPreview, blob, ...size, status, outsideLimits });
          } finally {
            bitmap.close();
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : "Could not process this file.";
          const displayMessage = isHi
            ? imageErrorsHi[message] ?? "फ़ाइल प्रोसेस नहीं हो सकी। फ़ॉर्मेट जाँचें या दूसरी इमेज चुनें।"
            : message;
          failures.push(`${file.name}: ${displayMessage}`);
        }
      }
      setResults(completed);
      if (completed.length > 0 && completed.some((item) => !item.outsideLimits)) {
        succeeded = true;
        onCompleted?.();
      }
    } catch (error) {
      failures.push(error instanceof Error ? error.message : (isHi ? "चुनी गई फ़ाइलें प्रोसेस नहीं हो सकीं।" : "Could not process the selected files."));
    } finally {
      trackToolEvent(succeeded ? "tool_completed" : "tool_failed", {
        ...analytics,
        duration_ms: performance.now() - startedAt,
      });
      setErrors(failures);
      setProgress("");
      operationInFlight.current = false;
    }
  }

  async function generateSheet() {
    if (!passport || busy || !results[0]) return;
    const millimetresPerUnit = unit === "cm" ? 10 : unit === "mm" ? 1 : 25.4;
    setProgress(`Creating ${sheetPaper.toUpperCase()} sheet`);
    setErrors([]);
    try {
      await waitForToolPaint();
      setSheet(
        await makePhotoSheet(
          results[0].blob,
          Number(width) * millimetresPerUnit,
          Number(height) * millimetresPerUnit,
          sheetPaper,
          Number(sheetCopies) || undefined,
        ),
      );
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "The photo sheet could not be created."]);
    } finally {
      setProgress("");
    }
  }

  const sizeOptions = (
    <div className="space-y-2">
      <Field label={isHi ? "अधिकतम आकार (KB)" : "Maximum size per image (KB)"}>
        <Input type="number" min="1" max="12288" step="0.1" value={target} onChange={(e) => setTarget(e.target.value)} required />
      </Field>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button key={preset} type="button" size="sm" variant={Number(target) === preset ? "default" : "outline"} aria-pressed={Number(target) === preset} onClick={() => { setTarget(String(preset)); clearResults(); }}>
            {preset} KB
          </Button>
        ))}
      </div>
    </div>
  );
  const formatOptions = (
    <div className="grid gap-3 sm:grid-cols-2">
      {!passport && (
        <Field label={isHi ? "आउटपुट फ़ॉर्मेट" : "Output format"}>
          <GlassSelect aria-label="Output format" className={selectClass} value={mime} disabled={Boolean(examSpec)} onChange={(e) => setMime(e.target.value as ImageMime)}>
            {Object.entries(IMAGE_TYPES).map(([type, label]) => <option key={type} value={type}>{label}</option>)}
          </GlassSelect>
        </Field>
      )}
      {mime !== "image/png" && (
        <Field label={isHi ? `इमेज क्वालिटी (${quality}%)` : `Image quality (${quality}%)`}>
          <input className="w-full accent-primary" type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </Field>
      )}
    </div>
  );
  const processingImages = busy && operationInFlight.current;
  const actions = (
    <div className="flex flex-wrap gap-2">
      <Button type="submit" className="min-h-11 gap-2 px-4" disabled={busy || !files.length} loading={processingImages}>
        {processingImages
          ? compress
            ? isHi ? "इमेज कंप्रेस हो रही हैं…" : "Compressing images…"
            : isHi ? "प्रीव्यू तैयार हो रहा है…" : "Creating preview…"
          : compress
          ? isHi ? "इमेज कंप्रेस करें" : "Compress images"
          : isHi ? "प्रीव्यू तैयार करें" : "Create preview"}
        {!processingImages && <ArrowRight className="size-4" aria-hidden="true" />}
      </Button>
      <Button type="button" variant="outline" className={compactPreset ? "min-h-11 max-sm:hidden" : "min-h-11"} disabled={busy} onClick={resetAll}>
        {isHi ? "रीसेट करें" : "Reset"}
      </Button>
    </div>
  );

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className={compactPreset ? "grid items-start gap-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : "space-y-4"}>
          <div className="space-y-3">
            <FilePicker
              accept={allowExtendedInput ? "image/jpeg,image/png,image/webp,image/svg+xml,image/bmp,.heic,.tif,.tiff" : "image/jpeg,image/png,image/webp"}
              hint={
                allowExtendedInput
                  ? isHi
                    ? "JPG, PNG, WebP, SVG या BMP चुनें। HEIC और TIFF के लिए ब्राउज़र सपोर्ट ज़रूरी है। प्रति फ़ाइल अधिकतम 12 MB।"
                    : "Choose JPG, PNG, WebP, SVG or BMP. HEIC and TIFF require browser support. Up to 12 MB per file."
                  : isHi
                    ? "JPG, PNG या WebP चुनें। अधिकतम 12 MB और 16 मेगापिक्सल प्रति इमेज।"
                    : "JPG, PNG or WebP. Up to 12 MB and 16 megapixels per image."
              }
              multiple={allowMultiple}
              disabled={busy}
              label={isHi ? allowMultiple ? "इमेज चुनें या यहाँ छोड़ें" : "एक इमेज चुनें या यहाँ छोड़ें" : undefined}
              preview={files}
              onFiles={selectFiles}
            />
            {files.length > 0 && (
              <ul aria-label={isHi ? "चुनी गई फ़ाइलें" : "Selected files"} className="max-h-48 space-y-1.5 overflow-y-auto">
                {files.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="flex min-w-0 items-center gap-2 rounded-xl border bg-card pl-3">
                    <ImageIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-sm" title={file.name}>{file.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{formatSize(file.size)}</span>
                    <Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={isHi ? `${file.name} हटाएँ` : `Remove ${file.name}`}
                      onClick={() => { setFiles((prev) => prev.filter((_, fileIndex) => index !== fileIndex)); clearResults(); }}>
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <form className={compactPreset ? "rounded-2xl border bg-muted/20 p-4 sm:p-5" : "space-y-4"} onSubmit={processImages} onChange={clearResults}>
            <fieldset className="space-y-4" disabled={busy}>
              {compactPreset ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:block sm:space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">{isHi ? "अधिकतम आकार" : "Maximum size"}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-2.5 font-display text-2xl font-bold sm:text-3xl tabular-nums tracking-tight">
                        {target || "—"} KB <span className="rounded-full border bg-card px-2.5 py-1 font-sans text-xs font-medium tracking-normal">{IMAGE_TYPES[mime]}</span>
                      </p>
                    </div>
                    {actions}
                  </div>
                  <details open className="rounded-xl border px-3 py-2" onInvalid={(event) => { event.currentTarget.open = true; }}>
                    <summary className="cursor-pointer py-1.5 text-sm font-medium text-primary">
                      {isHi ? "आकार, फ़ॉर्मेट और क्वालिटी बदलें" : "Adjust size, format and quality"}
                    </summary>
                    <div className="space-y-3 py-2">
                      {sizeOptions}
                      {formatOptions}
                      <Button type="button" variant="outline" className="min-h-11 sm:hidden" disabled={busy} onClick={resetAll}>
                        {isHi ? "रीसेट करें" : "Reset"}
                      </Button>
                    </div>
                  </details>
                </>
              ) : compress ? sizeOptions : fixedDimensions ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label={isHi ? "चौड़ाई (Width)" : "Width"}><Input type="number" min={unit === "px" ? 1 : 0.01} step={unit === "px" ? 1 : 0.01} value={width} readOnly={Boolean(examSpec)} required onChange={(e) => setWidth(e.target.value)} /></Field>
                  <Field label={isHi ? "ऊंचाई (Height)" : "Height"}><Input type="number" min={unit === "px" ? 1 : 0.01} step={unit === "px" ? 1 : 0.01} value={height} readOnly={Boolean(examSpec)} required onChange={(e) => setHeight(e.target.value)} /></Field>
                  {!signature && !examSpec && (
                    <Field label={isHi ? "इकाई (Unit)" : "Dimensions unit"}>
                      <GlassSelect aria-label="Dimensions unit" className={selectClass} value={unit} onChange={(e) => setUnit(e.target.value)}>
                        {resize && <option value="px">Pixels (px)</option>}
                        <option value="cm">Centimetres (cm)</option>
                        <option value="mm">Millimetres (mm)</option>
                        <option value="in">Inches (in)</option>
                      </GlassSelect>
                    </Field>
                  )}
                  {unit !== "px" && <Field label="DPI for conversion"><Input type="number" min="36" max="1200" value={dpi} required onChange={(e) => setDpi(e.target.value)} /></Field>}
                </div>
              ) : <p className="text-sm text-muted-foreground">{isHi ? "यह प्रीसेट इमेज का अनुपात बनाए रखता है और फ़ाइल साइज सीमा पूरी करने के लिए आवश्यकतानुसार डाइमेंशन कम करता है।" : "This preset keeps the image proportions and reduces dimensions if needed to meet the file-size limit."}</p>}
              {resize && fixedDimensions && (
                <Field label={isHi ? "इमेज फ़िट करने का तरीका" : "How to fit the image"}>
                  <GlassSelect aria-label="How to fit the image" className={selectClass} value={fit} onChange={(e) => setFit(e.target.value as Fit)}>
                    <option value="contain">{isHi ? "पैडिंग के साथ फ़िट करें (Contain)" : "Fit with padding"}</option>
                    <option value="cover">{isHi ? "फ़्रेम भरने के लिए क्रॉप करें (Cover)" : "Crop to fill"}</option>
                    <option value="stretch">{isHi ? "साइज के अनुसार स्ट्रेच करें (Stretch)" : "Stretch to size"}</option>
                  </GlassSelect>
                </Field>
              )}
              {passport && (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={`Horizontal crop position (${focusX}%)`}><input className="w-full accent-primary" type="range" value={focusX} onChange={(e) => setFocusX(Number(e.target.value))} /></Field>
                    <Field label={`Vertical crop position (${focusY}%)`}><input className="w-full accent-primary" type="range" value={focusY} onChange={(e) => setFocusY(Number(e.target.value))} /></Field>
                    <Field label="Name on photo (optional)"><Input maxLength={60} value={passportName} onChange={(e) => setPassportName(e.target.value)} /></Field>
                    <Field label="Date on photo (optional)"><Input type="date" value={passportDate} onChange={(e) => setPassportDate(e.target.value)} /></Field>
                  </div>
                  <Field label="Fill behind a transparent portrait">
                    <GlassSelect aria-label="Fill behind a transparent portrait" className={selectClass} value={passportBackground} onChange={(e) => setPassportBackground(e.target.value)}>
                      <option value="#ffffff">White</option>
                      <option value="#9ac4ec">Light blue</option>
                    </GlassSelect>
                  </Field>
                  <p className="text-xs text-muted-foreground">Add a name or date only if the application requires it. The fill color shows through transparent areas.</p>
                </div>
              )}
              {!compress && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={isHi ? "न्यूनतम साइज (KB, वैकल्पिक)" : "Minimum size (KB, optional)"}><Input type="number" min="0.1" max="12288" step="0.1" value={minimum} readOnly={Boolean(examSpec)} onChange={(e) => setMinimum(e.target.value)} /></Field>
                  <Field label={isHi ? "अधिकतम साइज (KB, वैकल्पिक)" : "Maximum size (KB, optional)"}><Input type="number" min="0.1" max="12288" step="0.1" value={target} readOnly={Boolean(examSpec)} onChange={(e) => setTarget(e.target.value)} /></Field>
                </div>
              )}
              {!compactPreset && formatOptions}
              {!compactPreset && actions}
            </fieldset>
          </form>
        </div>
        {progress && (
          <div className="space-y-2 rounded-xl border bg-muted/30 p-3">
            <p role="status" className="text-sm font-medium">{progress}</p>
            {operationInFlight.current && <progress className="block h-1.5 w-full accent-primary" value={processedCount} max={files.length} aria-label={isHi ? "प्रोसेसिंग प्रगति" : "Image processing progress"} />}
          </div>
        )}
        {errors.length > 0 && <ul role="alert" className="space-y-1 break-words text-sm text-destructive">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
        {results.length > 0 && (
          <section aria-label="Results" className="space-y-4 border-t pt-4" aria-live="polite">
            <div className="flex items-center gap-2">
              <Check className="size-5 shrink-0 text-foreground" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold">{isHi ? "नतीजे" : "Results"}</h2>
              <span className="text-sm text-muted-foreground">{isHi ? `${results.length} फ़ाइलें प्रोसेस हुईं` : `${results.length} of ${files.length} processed`}</span>
            </div>
            {archiveFailed && <p role="status" className="text-sm text-muted-foreground">{isHi ? "ZIP नहीं बना। फ़ाइलें अलग-अलग डाउनलोड करें।" : "The ZIP couldn’t be created. Individual downloads are available below."}</p>}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Field label={results.length > 1 ? (isHi ? "फ़ाइलनाम प्रीफ़िक्स (वैकल्पिक)" : "Download filename prefix (optional)") : (isHi ? "डाउनलोड फ़ाइलनाम (वैकल्पिक)" : "Download filename (optional)")}>
                <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
              </Field>
              {zipUrl && results.length > 1 && (
                <Button asChild variant="secondary">
                  <a
                    href={zipUrl}
                    download={downloadName(name ? `${name}-batch` : "contentverse-images", "zip")}
                    onClick={() => trackToolEvent("file_downloaded", { tool_slug: toolSlug, module_hub: "docverse", format: "zip" })}
                  >
                    <Download className="size-4" aria-hidden="true" />
                    {examSpec
                      ? isHi ? "सीमा के अंदर वाली इमेज ZIP में डाउनलोड करें" : "Download in-range images as ZIP"
                      : isHi ? `सभी ${results.length} इमेज ZIP में डाउनलोड करें` : `Download all (${results.length}) as ZIP`}
                  </a>
                </Button>
              )}
            </div>
            <ul className="space-y-3">
              {results.map((result, index) => {
                const baseName = result.file.name.replace(/\.[^.]+$/, "");
                const output = prefix ? (results.length > 1 ? `${prefix}-${index + 1}` : prefix) : `${baseName}-edited`;
                return <ImageResult key={index} result={result} name={output} enforceLimits={Boolean(examSpec)} isHi={isHi} analyticsSlug={toolSlug} listingCheck={bulkResize && listingCheck} />;
              })}
            </ul>
            {bulkResize && (
              <div className="space-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={listingCheck} onChange={(event) => setListingCheck(event.target.checked)} />
                  {isHi ? "Amazon India के लिए आकार और फ़ॉर्मैट जाँचें" : "Check dimensions and format for Amazon India"}
                </label>
                {listingCheck && (
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "कैटेगरी, बैकग्राउंड और स्टाइल के नियम अलग से जाँचें।" : "Check category, background and composition requirements separately."}{" "}
                    <a href="https://sellercentral.amazon.in/help/hub/reference/external/G200421970?locale=en-IN" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      {isHi ? "Amazon India की गाइड" : "Amazon India guide"}
                    </a>
                  </p>
                )}
              </div>
            )}
            {passport && (
              <div className="space-y-3 rounded-lg border p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Printable sheet size">
                    <GlassSelect aria-label="Printable sheet size" className={selectClass} value={sheetPaper} onChange={(e) => setSheetPaper(e.target.value as "a4" | "4x6")}>
                      <option value="a4">A4 Sheet (210 × 297 mm)</option>
                      <option value="4x6">4 × 6 inch Photo Paper (101.6 × 152.4 mm)</option>
                    </GlassSelect>
                  </Field>
                  <Field label="Copies on sheet (max)">
                    <Input type="number" min="1" max="100" value={sheetCopies} onChange={(e) => setSheetCopies(e.target.value)} />
                  </Field>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" disabled={busy} loading={busy && !processingImages} onClick={generateSheet}>
                    Create {sheetPaper.toUpperCase()} photo sheet
                  </Button>
                  {sheetUrl && (
                    <Button asChild>
                      <a
                        href={sheetUrl}
                        download={downloadName(name ? `${name}-${sheetPaper}` : `passport-photos-${sheetPaper}`, "pdf")}
                        onClick={() => trackToolEvent("file_downloaded", { tool_slug: toolSlug, module_hub: "docverse", format: "pdf" })}
                      >
                        Download {sheetPaper.toUpperCase()} PDF
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  );
}
