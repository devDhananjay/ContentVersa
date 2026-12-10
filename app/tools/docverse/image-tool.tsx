"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DocverseTool } from "@/lib/tools/docverse";
import type { ExamImageSpec } from "@/lib/tools/exam-preset";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { IMAGE_TYPES, checkImageSize, drawImage, embedImageDpi, encodeImage, makeA4Sheet, openImage, type Fit, type ImageMime } from "./image-processing";

type Mode = Extract<DocverseTool, "compress-image" | "resize-image" | "passport-photo" | "resize-signature">;
type Result = {
  file: File;
  blob: Blob;
  width: number;
  height: number;
  status?: string;
  outsideLimits: boolean;
};
const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
const presets = [10, 20, 30, 50, 100, 200, 500];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-1.5 text-sm font-medium"><span>{label}</span>{children}</label>;
}

function ImageResult({ result, name, enforceLimits }: { result: Result; name: string; enforceLimits: boolean }) {
  const url = useObjectUrl(result.blob);
  const extension = result.blob.type === "image/jpeg" ? "jpg" : result.blob.type.split("/")[1];

  return (
    <li className="flex flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt={`Processed preview of ${result.file.name}`} className="h-24 w-28 rounded border bg-white object-contain" />}
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="break-all font-medium">{result.file.name}</p>
        <p>{formatSize(result.file.size)} → {formatSize(result.blob.size)} · {result.width} × {result.height} px</p>
        {result.status && <p className="text-muted-foreground">{result.status}</p>}
      </div>
      {url && (!enforceLimits || !result.outsideLimits) && (
        <Button asChild><a href={url} download={downloadName(name, extension)}>Download image</a></Button>
      )}
    </li>
  );
}

export function ImageTool({ mode, examSpec }: { mode: Mode; examSpec?: ExamImageSpec }) {
  const compress = mode === "compress-image";
  const passport = mode === "passport-photo";
  const signature = mode === "resize-signature";
  const resize = mode === "resize-image";
  const fixedDimensions = !examSpec || examSpec.width != null;
  const allowDownscale = compress || !fixedDimensions;
  const defaultName = examSpec ? (signature ? "signature" : "photo") : "";
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState("");
  const [name, setName] = useState(defaultName);
  const [target, setTarget] = useState(examSpec ? String(examSpec.maxKb) : compress ? "100" : "");
  const [minimum, setMinimum] = useState(examSpec?.minKb != null ? String(examSpec.minKb) : "");
  const [width, setWidth] = useState(examSpec?.width != null ? String(examSpec.width) : passport ? "3.5" : signature ? "300" : "800");
  const [height, setHeight] = useState(examSpec?.height != null ? String(examSpec.height) : passport ? "4.5" : signature ? "100" : "600");
  const [unit, setUnit] = useState(passport ? "cm" : "px");
  const [dpi, setDpi] = useState("300");
  const [fit, setFit] = useState<Fit>(examSpec && resize ? "cover" : "contain");
  const [mime, setMime] = useState<ImageMime>(examSpec?.format ?? "image/jpeg");
  const [quality, setQuality] = useState(examSpec ? 100 : 90);
  const [focusX, setFocusX] = useState(50);
  const [focusY, setFocusY] = useState(50);
  const [passportName, setPassportName] = useState("");
  const [passportDate, setPassportDate] = useState("");
  const [passportBackground, setPassportBackground] = useState("#ffffff");
  const [sheet, setSheet] = useState<Blob | null>(null);
  const sheetUrl = useObjectUrl(sheet);
  const busy = Boolean(progress);

  function clearResults() {
    setResults([]);
    setErrors([]);
    setSheet(null);
  }

  function selectFiles(chosen: File[]) {
    clearResults();
    if (!chosen.length) return;
    if (chosen.length > (compress ? 10 : 1)) {
      setFiles([]);
      setErrors([compress ? "Choose up to 10 images at a time." : "Choose one image."]);
      return;
    }
    setFiles(chosen);
    setName(defaultName);
  }

  async function processImages(event: FormEvent) {
    event.preventDefault();
    if (busy || !files.length) return;
    clearResults();
    const maxBytes = target ? Math.floor(Number(target) * 1024) : undefined;
    const minBytes = minimum ? Math.ceil(Number(minimum) * 1024) : 0;
    const scale = unit === "px" ? 1 : Number(dpi) / (unit === "cm" ? 2.54 : 1);
    const dimensions = { width: Math.round(Number(width) * scale), height: Math.round(Number(height) * scale) };
    const completed: Result[] = [];
    const failures: string[] = [];

    try {
      if (!allowDownscale) checkImageSize(dimensions.width, dimensions.height);
      if (maxBytes != null && minBytes > maxBytes) throw new Error("Minimum size must be at or below maximum size.");
      for (const [index, file] of files.entries()) {
        setProgress(`Processing ${index + 1} of ${files.length}`);
        try {
          const bitmap = await openImage(file);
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
              ? "Output exceeds the maximum size."
              : blob.size < minBytes
                ? "Output falls below the minimum size."
                : maxBytes != null || minBytes
                  ? "Output meets the specified size limits."
                  : undefined;
            const outsideLimits = (maxBytes != null && blob.size > maxBytes) || blob.size < minBytes;
            completed.push({ file, blob, ...size, status, outsideLimits });
          } finally {
            bitmap.close();
          }
        } catch (error) {
          failures.push(`${file.name}: ${error instanceof Error ? error.message : "Could not process this file."}`);
        }
      }
      setResults(completed);
    } catch (error) {
      failures.push(error instanceof Error ? error.message : "Could not process the selected files.");
    } finally {
      setErrors(failures);
      setProgress("");
    }
  }

  async function generateSheet() {
    if (!passport || busy || !results[0]) return;
    const millimetresPerUnit = unit === "cm" ? 10 : 25.4;
    setProgress("Creating A4 sheet");
    setErrors([]);
    try {
      setSheet(await makeA4Sheet(results[0].blob, Number(width) * millimetresPerUnit, Number(height) * millimetresPerUnit));
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "The A4 sheet could not be created."]);
    } finally {
      setProgress("");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="JPG, PNG or WebP. Up to 12 MB and 16 megapixels per image."
          multiple={compress}
          disabled={busy}
          onFiles={selectFiles}
        />
        {files.length > 0 && <p className="break-all text-sm text-muted-foreground">{files.map((file) => file.name).join(", ")}</p>}
        <form className="space-y-4" onSubmit={processImages} onChange={clearResults}>
          <fieldset className="space-y-4" disabled={busy}>
            {compress ? (
              <div className="space-y-2">
                <Field label="Maximum size per image (KB)">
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
            ) : fixedDimensions ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Width"><Input type="number" min={unit === "px" ? 1 : 0.01} step={unit === "px" ? 1 : 0.01} value={width} readOnly={Boolean(examSpec)} required onChange={(e) => setWidth(e.target.value)} /></Field>
                <Field label="Height"><Input type="number" min={unit === "px" ? 1 : 0.01} step={unit === "px" ? 1 : 0.01} value={height} readOnly={Boolean(examSpec)} required onChange={(e) => setHeight(e.target.value)} /></Field>
                {!signature && !examSpec && (
                  <Field label="Dimensions unit">
                    <select aria-label="Dimensions unit" className={selectClass} value={unit} onChange={(e) => setUnit(e.target.value)}>
                      {resize && <option value="px">Pixels</option>}
                      <option value="cm">Centimetres</option>
                      <option value="in">Inches</option>
                    </select>
                  </Field>
                )}
                {unit !== "px" && <Field label="DPI for conversion"><Input type="number" min="36" max="1200" value={dpi} required onChange={(e) => setDpi(e.target.value)} /></Field>}
              </div>
            ) : <p className="text-sm text-muted-foreground">This preset keeps the image proportions and reduces dimensions if needed to meet the file-size limit.</p>}
            {resize && fixedDimensions && (
              <Field label="How to fit the image">
                <select aria-label="How to fit the image" className={selectClass} value={fit} onChange={(e) => setFit(e.target.value as Fit)}>
                  <option value="contain">Fit with padding</option>
                  <option value="cover">Crop to fill</option>
                  <option value="stretch">Stretch to size</option>
                </select>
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
                  <select aria-label="Fill behind a transparent portrait" className={selectClass} value={passportBackground} onChange={(e) => setPassportBackground(e.target.value)}>
                    <option value="#ffffff">White</option>
                    <option value="#9ac4ec">Light blue</option>
                  </select>
                </Field>
                <p className="text-xs text-muted-foreground">Add a name or date only if the application requires it. The fill color shows through transparent areas.</p>
              </div>
            )}
            {!compress && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Minimum size (KB, optional)"><Input type="number" min="0.1" max="12288" step="0.1" value={minimum} readOnly={Boolean(examSpec)} onChange={(e) => setMinimum(e.target.value)} /></Field>
                <Field label="Maximum size (KB, optional)"><Input type="number" min="0.1" max="12288" step="0.1" value={target} readOnly={Boolean(examSpec)} onChange={(e) => setTarget(e.target.value)} /></Field>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {!passport && (
                <Field label="Output format">
                  <select aria-label="Output format" className={selectClass} value={mime} disabled={Boolean(examSpec)} onChange={(e) => setMime(e.target.value as ImageMime)}>
                    {Object.entries(IMAGE_TYPES).map(([type, label]) => <option key={type} value={type}>{label}</option>)}
                  </select>
                </Field>
              )}
              {mime !== "image/png" && (
                <Field label={`Image quality (${quality}%)`}>
                  <input className="w-full accent-primary" type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
                </Field>
              )}
            </div>
            <Button type="submit" disabled={busy || !files.length}>{compress ? "Compress images" : "Create preview"}</Button>
          </fieldset>
        </form>
        {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
        {errors.length > 0 && <ul role="alert" className="space-y-1 break-words text-sm text-destructive">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
        {results.length > 0 && (
          <section aria-label="Results" className="space-y-4" aria-live="polite">
            <Field label={results.length > 1 ? "Download filename prefix (optional)" : "Download filename (optional)"}>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </Field>
            <ul className="space-y-3">
              {results.map((result, index) => {
                const baseName = result.file.name.replace(/\.[^.]+$/, "");
                const output = name ? (results.length > 1 ? `${name}-${index + 1}` : name) : `${baseName}-edited`;
                return <ImageResult key={index} result={result} name={output} enforceLimits={Boolean(examSpec)} />;
              })}
            </ul>
            {passport && (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={busy} onClick={generateSheet}>Create A4 photo sheet</Button>
                {sheetUrl && <Button asChild><a href={sheetUrl} download={downloadName(name ? `${name}-a4` : "passport-photos-a4", "pdf")}>Download A4 PDF</a></Button>}
              </div>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  );
}
