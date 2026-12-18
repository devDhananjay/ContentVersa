"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { DocverseTool } from "@/lib/tools/docverse";
import type { ExamImageSpec } from "@/lib/tools/exam-preset";
import { createZipBlob } from "@/lib/tools/zip-store";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { IMAGE_TYPES, checkImageSize, drawImage, embedImageDpi, encodeImage, makePhotoSheet, openExtendedImage, openImage, type Fit, type ImageMime } from "./image-processing";

type Mode = Extract<DocverseTool, "compress-image" | "resize-image" | "passport-photo" | "resize-signature">;
type Result = {
  file: File;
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
  const extension = result.blob.type === "image/jpeg" ? "jpg" : result.blob.type.split("/")[1];

  const savingsPct =
    result.file.size > 0
      ? Math.round(((result.file.size - result.blob.size) / result.file.size) * 100)
      : 0;

  return (
    <li className="flex flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt={`Processed preview of ${result.file.name}`} className="h-24 w-28 rounded border bg-white object-contain" />}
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
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const sheetUrl = useObjectUrl(sheet);
  const zipUrl = useObjectUrl(zipBlob);
  const busy = Boolean(progress);

  function clearResults() {
    setResults([]);
    setErrors([]);
    setSheet(null);
    setZipBlob(null);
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
    if (busy || !files.length) return;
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
      for (const [index, file] of files.entries()) {
        setProgress(isHi ? `${index + 1} / ${files.length} प्रोसेस हो रहा है` : `Processing ${index + 1} of ${files.length}`);
        try {
          const bitmap = allowExtendedInput ? await openExtendedImage(file) : await openImage(file);
          try {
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
            completed.push({ file, blob, ...size, status, outsideLimits });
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
      if (completed.length > 1) {
        const zipEntries = completed.map((res, idx) => {
          const baseName = res.file.name.replace(/\.[^.]+$/, "");
          const ext = res.blob.type === "image/jpeg" ? "jpg" : res.blob.type.split("/")[1];
          const fname = name ? `${name}-${idx + 1}.${ext}` : `${baseName}-edited.${ext}`;
          return { name: fname, blob: res.blob };
        });
        setZipBlob(await createZipBlob(zipEntries));
      }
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
    }
  }

  async function generateSheet() {
    if (!passport || busy || !results[0]) return;
    const millimetresPerUnit = unit === "cm" ? 10 : unit === "mm" ? 1 : 25.4;
    setProgress(`Creating ${sheetPaper.toUpperCase()} sheet`);
    setErrors([]);
    try {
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
  const actions = (
    <div className="flex flex-wrap gap-2">
      <Button type="submit" className={compactPreset ? "min-h-11" : undefined} disabled={busy || !files.length}>
        {compress
          ? isHi ? "इमेज कंप्रेस करें" : "Compress images"
          : isHi ? "प्रीव्यू तैयार करें" : "Create preview"}
      </Button>
      <Button type="button" variant="outline" disabled={busy} onClick={resetAll}>
        {isHi ? "रीसेट करें" : "Reset"}
      </Button>
    </div>
  );

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <FilePicker
          accept={allowExtendedInput ? "image/jpeg,image/png,image/webp,image/svg+xml,image/bmp" : "image/jpeg,image/png,image/webp"}
          hint={
            isHi
              ? "JPG, PNG या WebP चुनें। अधिकतम 12 MB और 16 मेगापिक्सल प्रति इमेज।"
              : "JPG, PNG or WebP. Up to 12 MB and 16 megapixels per image."
          }
          multiple={allowMultiple}
          disabled={busy}
          label={isHi ? allowMultiple ? "इमेज चुनें या यहाँ छोड़ें" : "एक इमेज चुनें या यहाँ छोड़ें" : undefined}
          onFiles={selectFiles}
        />
        {files.length > 0 && <p className="break-all text-sm text-muted-foreground">{files.map((file) => file.name).join(", ")}</p>}
        <form className="space-y-4" onSubmit={processImages} onChange={clearResults}>
          <fieldset className="space-y-4" disabled={busy}>
            {compactPreset ? (
              <>
                <p className="text-sm font-medium">
                  {isHi ? "अधिकतम आकार" : "Maximum size"} {target || "—"} KB · {IMAGE_TYPES[mime]}
                </p>
                {actions}
                <details className="rounded-xl border px-3 py-2" onInvalid={(event) => { event.currentTarget.open = true; }}>
                  <summary className="cursor-pointer py-1.5 text-sm font-medium text-primary">
                    {isHi ? "आकार, फ़ॉर्मेट और क्वालिटी बदलें" : "Adjust size, format and quality"}
                  </summary>
                  <div className="space-y-3 py-2">
                    {sizeOptions}
                    {formatOptions}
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
        {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
        {errors.length > 0 && <ul role="alert" className="space-y-1 break-words text-sm text-destructive">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
        {results.length > 0 && (
          <section aria-label="Results" className="space-y-4" aria-live="polite">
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
                    {isHi ? `सभी ${results.length} इमेज ZIP में डाउनलोड करें` : `Download all (${results.length}) as ZIP`}
                  </a>
                </Button>
              )}
            </div>
            <ul className="space-y-3">
              {results.map((result, index) => {
                const baseName = result.file.name.replace(/\.[^.]+$/, "");
                const output = name ? (results.length > 1 ? `${name}-${index + 1}` : name) : `${baseName}-edited`;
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
                  <Button type="button" variant="outline" disabled={busy} onClick={generateSheet}>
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
