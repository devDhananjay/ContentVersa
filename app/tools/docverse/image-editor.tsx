"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { drawEditedImage, embedImageDpi, encodeImage, IMAGE_TYPES, openExtendedImage, type ImageMime } from "./image-processing";

export function ImageEditor() {
  const [file, setFile] = useState<File>();
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [blur, setBlur] = useState(0);
  const [watermark, setWatermark] = useState("");
  const [watermarkPosition, setWatermarkPosition] = useState<"bottom-right" | "center" | "tiled">("bottom-right");
  const [watermarkOpacity, setWatermarkOpacity] = useState(35);
  const [dpi, setDpi] = useState("");
  const [background, setBackground] = useState("#ffffff");
  const [fillBackground, setFillBackground] = useState(false);
  const [format, setFormat] = useState<ImageMime>("image/png");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = useObjectUrl(output?.blob ?? null);

  function clearOutput() {
    setOutput(null);
    setError("");
  }

  async function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    clearOutput();
    setBusy(true);
    try {
      const bitmap = await openExtendedImage(file);
      try {
        const canvas = drawEditedImage(bitmap, {
          rotation, flipX, flipY, brightness, contrast, blur, watermark, watermarkPosition, watermarkOpacity,
          background: fillBackground ? background : format === "image/jpeg" ? "#fff" : null,
        });
        try {
          const encoded = await encodeImage(canvas, format, 0.92);
          const blob = dpi ? await embedImageDpi(encoded, Number(dpi)) : encoded;
          setOutput({ blob, width: canvas.width, height: canvas.height });
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        bitmap.close();
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The image could not be edited.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker accept="image/jpeg,image/png,image/webp,image/svg+xml,image/bmp,.svg,.bmp" hint="One JPG, PNG, WebP, SVG or BMP image up to 12 MB. Re-encoding strips original EXIF metadata." disabled={busy} preview={file} onFiles={(files) => {
          clearOutput();
          setFile(files.length === 1 ? files[0] : undefined);
          if (files.length > 1) setError("Choose one image.");
          setName(files[0]?.name.replace(/\.[^.]+$/, "") ?? "");
        }} />
        {file && <p className="break-all text-sm text-muted-foreground">{file.name}</p>}
        <form onSubmit={edit} onChange={clearOutput}>
          <fieldset disabled={busy} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                <span>Rotation</span>
                <GlassSelect aria-label="Rotation" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="h-10 w-full px-3">
                  {[0, 90, 180, 270].map((angle) => <option key={angle} value={angle}>{angle}° clockwise</option>)}
                </GlassSelect>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Output format</span>
                <GlassSelect aria-label="Output format" value={format} onChange={(e) => setFormat(e.target.value as ImageMime)} className="h-10 w-full px-3">
                  {Object.entries(IMAGE_TYPES).map(([mime, label]) => <option key={mime} value={mime}>{label}</option>)}
                </GlassSelect>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Brightness ({brightness}%)</span>
                <input type="range" aria-label="Brightness" className="w-full accent-primary" min="0" max="200" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Contrast ({contrast}%)</span>
                <input type="range" aria-label="Contrast" className="w-full accent-primary" min="0" max="200" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Blur ({blur} px)</span>
                <input type="range" aria-label="Blur" className="w-full accent-primary" min="0" max="15" value={blur} onChange={(e) => setBlur(Number(e.target.value))} />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Print DPI metadata (optional)</span>
                <GlassSelect aria-label="Print DPI metadata" value={dpi} onChange={(e) => setDpi(e.target.value)} className="h-10 w-full px-3">
                  <option value="">Default (browser)</option>
                  <option value="72">72 DPI</option>
                  <option value="150">150 DPI</option>
                  <option value="300">300 DPI</option>
                  <option value="600">600 DPI</option>
                </GlassSelect>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Text watermark (optional)</span>
                <Input value={watermark} maxLength={60} placeholder="e.g. ContentVerse" onChange={(e) => setWatermark(e.target.value)} />
              </label>
              {watermark.trim() && (
                <>
                  <label className="space-y-1.5 text-sm font-medium">
                    <span>Watermark position</span>
                    <GlassSelect aria-label="Watermark position" value={watermarkPosition} onChange={(e) => setWatermarkPosition(e.target.value as "bottom-right" | "center" | "tiled")} className="h-10 w-full px-3">
                      <option value="bottom-right">Bottom right</option>
                      <option value="center">Center</option>
                      <option value="tiled">Tiled diagonal</option>
                    </GlassSelect>
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    <span>Watermark opacity ({watermarkOpacity}%)</span>
                    <input type="range" aria-label="Watermark opacity" className="w-full accent-primary" min="10" max="90" value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(Number(e.target.value))} />
                  </label>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={flipX} onChange={(e) => setFlipX(e.target.checked)} /> Flip input horizontally</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={flipY} onChange={(e) => setFlipY(e.target.checked)} /> Flip input vertically</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={fillBackground} onChange={(e) => setFillBackground(e.target.checked)} /> Fill transparent areas</label>
              {fillBackground && (
                <label className="flex items-center gap-2">
                  <span>Background color</span>
                  <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} />
                </label>
              )}
            </div>
            <Button type="submit" loading={busy} disabled={!file || busy}>Create preview</Button>
          </fieldset>
        </form>
        {busy && <p role="status" className="text-sm text-muted-foreground">Processing image</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {url && output && (
          <section aria-label="Edited image result" className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Edited image preview" className="max-h-64 max-w-full rounded-lg border bg-muted object-contain" />
            <p className="text-sm">{output.width} × {output.height} px · {formatSize(output.blob.size)}</p>
            <label className="block space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={url} download={downloadName(name, output.blob.type === "image/jpeg" ? "jpg" : output.blob.type.split("/")[1])}>Download image</a></Button>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
