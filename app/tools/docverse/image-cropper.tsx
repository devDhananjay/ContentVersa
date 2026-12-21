"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { cropBitmap, encodeImage, IMAGE_TYPES, openExtendedImage, type ImageMime } from "./image-processing";

const ASPECTS = [
  { label: "Original ratio", value: 0 },
  { label: "1:1 (Square)", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "3:4", value: 3 / 4 },
  { label: "4:5", value: 4 / 5 },
  { label: "3.5:4.5 (Passport)", value: 3.5 / 4.5 },
  { label: "2:1 (Banner)", value: 2 },
];

export function ImageCropper() {
  const [file, setFile] = useState<File | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(1);
  const [naturalAspect, setNaturalAspect] = useState(4 / 3);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [format, setFormat] = useState<ImageMime>("image/jpeg");
  const [name, setName] = useState("");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sourceUrl = useObjectUrl(file);
  const resultUrl = useObjectUrl(output?.blob ?? null);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedArea(pixels);
  }, []);

  async function applyCrop() {
    if (!file || !croppedArea || busy) return;
    setBusy(true);
    setError("");
    setOutput(null);
    try {
      const bitmap = await openExtendedImage(file);
      try {
        const canvas = cropBitmap(bitmap, croppedArea);
        try {
          if (format === "image/jpeg") {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.globalCompositeOperation = "destination-over";
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
          }
          const blob = await encodeImage(canvas, format, 0.92);
          setOutput({ blob, width: canvas.width, height: canvas.height });
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        bitmap.close();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not crop image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp,image/svg+xml,image/bmp,.svg,.bmp"
          hint="Choose a JPG, PNG, WebP, SVG or BMP image up to 12 MB."
          disabled={busy}
          onFiles={(files) => {
            setOutput(null);
            setError("");
            setCrop({ x: 0, y: 0 });
            setZoom(1);
            if (files.length === 1) {
              setFile(files[0]);
              setName(`${files[0].name.replace(/\.[^.]+$/, "")}-cropped`);
            } else {
              setFile(null);
              if (files.length > 1) setError("Choose one image.");
            }
          }}
        />
        {sourceUrl && (
          <div className="space-y-4">
            <div className="relative h-80 w-full overflow-hidden rounded-lg border bg-muted">
              <Cropper
                image={sourceUrl}
                crop={crop}
                zoom={zoom}
                aspect={aspect || naturalAspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onMediaLoaded={(media) => {
                  if (media.naturalWidth > 0 && media.naturalHeight > 0) {
                    setNaturalAspect(media.naturalWidth / media.naturalHeight);
                  }
                }}
                onCropComplete={onCropComplete}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1.5 text-sm font-medium">
                <span>Aspect ratio</span>
                <GlassSelect aria-label="Aspect ratio" value={aspect} onChange={(e) => setAspect(Number(e.target.value))} className="h-10 w-full px-3">
                  {ASPECTS.map((a) => <option key={a.label} value={a.value}>{a.label}</option>)}
                </GlassSelect>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Zoom ({zoom.toFixed(1)}×)</span>
                <input type="range" aria-label="Zoom" min="1" max="3" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-primary" />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                <span>Output format</span>
                <GlassSelect aria-label="Output format" value={format} onChange={(e) => setFormat(e.target.value as ImageMime)} className="h-10 w-full px-3">
                  {Object.entries(IMAGE_TYPES).map(([mime, label]) => <option key={mime} value={mime}>{label}</option>)}
                </GlassSelect>
              </label>
            </div>
            <Button type="button" onClick={applyCrop} loading={busy} disabled={busy || !croppedArea}>
              {busy ? "Cropping..." : "Crop image"}
            </Button>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {resultUrl && output && (
          <div className="space-y-3 border-t pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resultUrl} alt="Cropped preview" className="max-h-64 rounded-lg border bg-muted object-contain" />
            <p className="text-sm">{output.width} × {output.height} px · {formatSize(output.blob.size)}</p>
            <label className="block max-w-sm space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={resultUrl} download={downloadName(name, format === "image/jpeg" ? "jpg" : format.split("/")[1])}>Download cropped image</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
