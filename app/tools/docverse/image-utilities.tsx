"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Palette, ShieldCheck, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { FilePicker, downloadName, formatSize, useObjectUrl } from "./file-controls";
import { DocumentPreview } from "@/components/tools/document-preview";
import { useToolAction } from "@/lib/tools/use-tool-action";
import { ToolProgress } from "@/components/tools/tool-progress";
import {
  embedImageDpi,
  encodeImage,
  openExtendedImage,
  parseImageMetadata,
  type ImageMime,
  type ParsedImageMetadata,
} from "./image-processing";

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4; break;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export function ImageExifTool() {
  const action = useToolAction();
  const [meta, setMeta] = useState<ParsedImageMetadata | null>(null);
  const [source, setSource] = useState<File>();
  const [cleanBlob, setCleanBlob] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState("cleaned-image");
  const [err, setErr] = useState("");
  const cleanUrl = useObjectUrl(cleanBlob);

  async function onFiles(files: File[]) {
    setErr("");
    setMeta(null);
    setCleanBlob(null);
    const file = files[0];
    setSource(file);
    if (!file) return;
    setFileName(file.name.replace(/\.[^.]+$/, "") + "-no-exif");
    try {
      const parsed = await parseImageMetadata(file);
      setMeta(parsed);
      trackToolEvent("tool_started", { tool_slug: "image-exif-metadata", module_hub: "docverse" });
      const bmp = await openExtendedImage(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.drawImage(bmp, 0, 0);
        const outMime: ImageMime =
          parsed.mime === "image/png" || parsed.mime === "image/webp" ? parsed.mime : "image/jpeg";
        const blob = await encodeImage(canvas, outMime, 0.94);
        canvas.width = 0;
        canvas.height = 0;
        setCleanBlob(blob);
        trackToolEvent("tool_completed", { tool_slug: "image-exif-metadata", module_hub: "docverse" });
      } finally {
        bmp.close();
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not inspect image metadata.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="Inspect EXIF, camera, GPS, and XMP tags locally and export a privacy-clean image with all metadata stripped."
          disabled={action.loading}
          loading={action.loading}
          preview={source}
          onFiles={(files) => void action.run(() => onFiles(files))}
        />
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        {meta && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-lg border p-3 text-sm">
                <p className="text-xs text-muted-foreground">Dimensions</p>
                <p className="font-semibold">{meta.width} × {meta.height} px</p>
              </div>
              <div className="rounded-lg border p-3 text-sm">
                <p className="text-xs text-muted-foreground">Original Size</p>
                <p className="font-semibold">{formatSize(meta.sizeBytes)}</p>
              </div>
              <div className="rounded-lg border p-3 text-sm">
                <p className="text-xs text-muted-foreground">Metadata</p>
                <p className="font-semibold">{meta.hasExif ? "Embedded EXIF/XMP" : "Clean / None"}</p>
              </div>
              <div className="rounded-lg border p-3 text-sm">
                <p className="text-xs text-muted-foreground">GPS Location</p>
                <p className={`font-semibold ${meta.hasGps ? "text-amber-500" : "text-emerald-600"}`}>
                  {meta.hasGps ? "Present (Risk)" : "Not detected"}
                </p>
              </div>
            </div>

            {meta.tags.length > 0 && (
              <dl className="grid gap-2 rounded-xl border p-4 text-xs sm:grid-cols-2">
                {meta.tags.map((t, i) => (
                  <div key={`${t.name}-${i}`} className="flex justify-between gap-2 border-b pb-1">
                    <dt className="text-muted-foreground">{t.name}</dt>
                    <dd className="font-medium break-all">{t.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {cleanBlob && <DocumentPreview blob={cleanBlob} result />}
            {cleanBlob && cleanUrl && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <div className="flex items-center gap-2 text-sm">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>Metadata-free copy ready ({formatSize(cleanBlob.size)})</span>
                </div>
                <Button asChild>
                  <a
                    href={cleanUrl}
                    download={downloadName(fileName, cleanBlob.type === "image/png" ? "png" : cleanBlob.type === "image/webp" ? "webp" : "jpg")}
                    onClick={() => trackToolEvent("file_downloaded", { tool_slug: "image-exif-metadata", module_hub: "docverse" })}
                  >
                    <Download className="mr-1.5 h-4 w-4" /> Download Clean Image
                  </a>
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ImageColorPaletteTool() {
  const action = useToolAction();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [picked, setPicked] = useState<{ hex: string; rgb: string; hsl: string } | null>(null);
  const [copiedHex, setCopiedHex] = useState("");
  const [err, setErr] = useState("");

  async function onFiles(files: File[]) {
    setErr("");
    setPalette([]);
    setPicked(null);
    const file = files[0];
    if (!file) return;
    try {
      const bmp = await openExtendedImage(file);
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const scale = Math.min(1, 700 / Math.max(bmp.width, bmp.height));
        canvas.width = Math.max(1, Math.round(bmp.width * scale));
        canvas.height = Math.max(1, Math.round(bmp.height * scale));
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const buckets = new Map<string, number>();
        const step = Math.max(4, Math.floor(imgData.length / 4 / 3000) * 4);
        for (let i = 0; i < imgData.length; i += step) {
          if (imgData[i + 3] < 128) continue;
          const qr = Math.round(imgData[i] / 24) * 24;
          const qg = Math.round(imgData[i + 1] / 24) * 24;
          const qb = Math.round(imgData[i + 2] / 24) * 24;
          const hex = rgbToHex(Math.min(255, qr), Math.min(255, qg), Math.min(255, qb));
          buckets.set(hex, (buckets.get(hex) ?? 0) + 1);
        }
        const top = [...buckets.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([hex]) => hex);
        setPalette(top);
        trackToolEvent("tool_completed", { tool_slug: "image-color-palette", module_hub: "docverse" });
      } finally {
        bmp.close();
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load image.");
    }
  }

  function pickAt(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const d = ctx.getImageData(x, y, 1, 1).data;
    setPicked({
      hex: rgbToHex(d[0], d[1], d[2]),
      rgb: `rgb(${d[0]}, ${d[1]}, ${d[2]})`,
      hsl: rgbToHsl(d[0], d[1], d[2]),
    });
  }

  async function copyHex(hex: string) {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(""), 1800);
    trackToolEvent("result_copied", { tool_slug: "image-color-palette", module_hub: "docverse" });
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          hint="Upload an image, click anywhere on the preview to pick exact pixel color, and copy dominant palette swatches."
          disabled={action.loading}
          loading={action.loading}
          onFiles={(files) => void action.run(() => onFiles(files))}
        />
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <canvas
          ref={canvasRef}
          onClick={pickAt}
          className={`max-h-[420px] max-w-full cursor-crosshair rounded-lg border ${palette.length ? "block" : "hidden"}`}
        />
        {picked && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm">
            <span className="h-8 w-8 rounded-md border" style={{ backgroundColor: picked.hex }} />
            <div>
              <p className="font-mono font-semibold">{picked.hex}</p>
              <p className="text-xs text-muted-foreground">{picked.rgb} · {picked.hsl}</p>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => copyHex(picked.hex)} className="ml-auto gap-1.5">
              {copiedHex === picked.hex ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              Copy HEX
            </Button>
          </div>
        )}
        {palette.length > 0 && (
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Palette className="h-3.5 w-3.5" /> Extracted Palette (click to copy)
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {palette.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => copyHex(hex)}
                  className="flex items-center gap-2 rounded-lg border p-2 text-left text-xs hover:border-primary"
                >
                  <span className="h-6 w-6 shrink-0 rounded border" style={{ backgroundColor: hex }} />
                  <span className="font-mono font-medium">{copiedHex === hex ? "Copied!" : hex}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ImageFilterDpiTool({ defaultMode = "pixelate" }: { defaultMode?: "pixelate" | "grayscale" }) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"pixelate" | "grayscale">(defaultMode);
  const [blockSize, setBlockSize] = useState(16);
  const [dpi, setDpi] = useState(300);
  const [mime, setMime] = useState<ImageMime>("image/jpeg");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const previewRequest = useRef(0);
  const [err, setErr] = useState("");
  const outUrl = useObjectUrl(outBlob);

  // Aspect Ratio calculator state
  const [arWidth, setArWidth] = useState(1920);
  const [arHeight, setArHeight] = useState(1080);

  function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b);
  }
  const cleanW = Math.max(1, Math.round(arWidth || 1));
  const cleanH = Math.max(1, Math.round(arHeight || 1));
  const divisor = gcd(cleanW, cleanH);

  async function process() {
    if (!file) return;
    const request = ++previewRequest.current;
    setProcessing(true);
    setOutBlob(null);
    setErr("");
    try {
      const bmp = await openExtendedImage(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");

        if (mode === "pixelate") {
          const b = Math.max(2, Math.min(64, blockSize));
          const sw = Math.max(1, Math.floor(bmp.width / b));
          const sh = Math.max(1, Math.floor(bmp.height / b));
          const tmp = document.createElement("canvas");
          tmp.width = sw;
          tmp.height = sh;
          const tctx = tmp.getContext("2d");
          if (tctx) {
            tctx.drawImage(bmp, 0, 0, sw, sh);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, bmp.width, bmp.height);
            tmp.width = 0;
            tmp.height = 0;
          }
        } else {
          ctx.filter = "grayscale(100%)";
          ctx.drawImage(bmp, 0, 0);
        }

        let blob = await encodeImage(canvas, mime, 0.92);
        if (dpi > 0) blob = await embedImageDpi(blob, dpi);
        canvas.width = 0;
        canvas.height = 0;
        if (request !== previewRequest.current) return;
        setDims({ width: bmp.width, height: bmp.height });
        setOutBlob(blob);
        trackToolEvent("tool_completed", {
          tool_slug: defaultMode === "pixelate" ? "pixelate-image" : "grayscale-dpi-aspect",
          module_hub: "docverse",
        });
      } finally {
        bmp.close();
      }
    } catch (e) {
      if (request === previewRequest.current) setErr(e instanceof Error ? e.message : "Processing failed.");
    } finally {
      if (request === previewRequest.current) setProcessing(false);
    }
  }

  useEffect(() => {
    if (file) void process();
    return () => { previewRequest.current += 1; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, mode, blockSize, dpi, mime]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <FilePicker
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            hint="Pixelate images for privacy or convert to grayscale with custom print DPI (JPG/PNG)."
            disabled={false}
            preview={file}
            onFiles={(f) => {
              setOutBlob(null);
              setFile(f[0] ?? null);
            }}
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-medium space-y-1">
              <span>Effect Mode</span>
              <GlassSelect
                value={mode}
                onChange={(e) => setMode(e.target.value as "pixelate" | "grayscale")}
                className="h-10 w-full px-3 text-sm"
              >
                <option value="pixelate">Pixelate Image</option>
                <option value="grayscale">Grayscale (B&amp;W)</option>
              </GlassSelect>
            </label>
            {mode === "pixelate" && (
              <label className="text-xs font-medium space-y-1">
                <span>Block Size ({blockSize}px)</span>
                <input
                  type="range"
                  min="4"
                  max="60"
                  value={blockSize}
                  onChange={(e) => setBlockSize(Number(e.target.value))}
                  className="mt-2 w-full accent-primary"
                />
              </label>
            )}
            <label className="text-xs font-medium space-y-1">
              <span>Print DPI Metadata</span>
              <Input type="number" min="72" max="1200" value={dpi} onChange={(e) => setDpi(Number(e.target.value) || 300)} />
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Output Format</span>
              <GlassSelect
                value={mime}
                onChange={(e) => setMime(e.target.value as ImageMime)}
                className="h-10 w-full px-3 text-sm"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </GlassSelect>
            </label>
          </div>

          {processing && <ToolProgress>Updating image preview…</ToolProgress>}
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}

          {outUrl && outBlob && dims && (
            <div className="flex flex-col items-start gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={outUrl} alt="Processed preview" className="max-h-40 rounded border object-contain" />
              <div className="flex-1 text-sm space-y-1">
                <p className="font-medium">{dims.width} × {dims.height} px · {dpi} DPI</p>
                <p className="text-xs text-muted-foreground">{formatSize(outBlob.size)}</p>
              </div>
              <Button asChild>
                <a
                  href={outUrl}
                  download={downloadName(`${mode}-output`, mime === "image/jpeg" ? "jpg" : mime.split("/")[1])}
                  onClick={() => trackToolEvent("file_downloaded", { tool_slug: defaultMode, module_hub: "docverse" })}
                >
                  <Download className="mr-1.5 h-4 w-4" /> Download
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Built-in Aspect Ratio Calculator */}
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Sliders className="h-4 w-4 text-primary" /> Image Aspect Ratio Calculator
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-medium space-y-1">
              <span>Width (px)</span>
              <Input type="number" min="1" value={arWidth} onChange={(e) => setArWidth(Number(e.target.value))} />
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Height (px)</span>
              <Input type="number" min="1" value={arHeight} onChange={(e) => setArHeight(Number(e.target.value))} />
            </label>
            <div className="rounded-lg border bg-muted/20 p-2.5">
              <p className="text-xs text-muted-foreground">Simplified Ratio</p>
              <p className="text-lg font-bold">{cleanW / divisor} : {cleanH / divisor}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
