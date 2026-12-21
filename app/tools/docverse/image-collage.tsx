"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { encodeImage, openImage } from "./image-processing";

type Layout = "grid-2" | "grid-3" | "horizontal" | "vertical";

export function ImageCollage() {
  const [files, setFiles] = useState<File[]>([]);
  const [layout, setLayout] = useState<Layout>("grid-2");
  const [gap, setGap] = useState(16);
  const [background, setBackground] = useState("#ffffff");
  const [name, setName] = useState("collage");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultUrl = useObjectUrl(output?.blob ?? null);

  async function build(event: FormEvent) {
    event.preventDefault();
    if (files.length < 2 || busy) return;
    setBusy(true);
    setError("");
    setOutput(null);
    const bitmaps: ImageBitmap[] = [];
    try {
      for (const file of files) bitmaps.push(await openImage(file));
      const cols = layout === "grid-2" ? 2 : layout === "grid-3" ? 3 : layout === "horizontal" ? bitmaps.length : 1;
      const rows = Math.ceil(bitmaps.length / cols);
      const cellW = 600;
      const cellH = 600;
      const canvas = document.createElement("canvas");
      canvas.width = cols * cellW + (cols + 1) * gap;
      canvas.height = rows * cellH + (rows + 1) * gap;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      bitmaps.forEach((bmp, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = gap + c * (cellW + gap);
        const y = gap + r * (cellH + gap);
        const scale = Math.max(cellW / bmp.width, cellH / bmp.height);
        const dw = bmp.width * scale;
        const dh = bmp.height * scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, cellW, cellH);
        ctx.clip();
        ctx.drawImage(bmp, x + (cellW - dw) / 2, y + (cellH - dh) / 2, dw, dh);
        ctx.restore();
      });
      const blob = await encodeImage(canvas, "image/jpeg", 0.92);
      setOutput({ blob, width: canvas.width, height: canvas.height });
      canvas.width = 0;
      canvas.height = 0;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create collage.");
    } finally {
      bitmaps.forEach((b) => b.close());
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          multiple
          accept="image/jpeg,image/png,image/webp"
          hint="Select 2 to 6 JPG, PNG or WebP images."
          disabled={busy}
          preview={files}
          onFiles={(chosen) => {
            setOutput(null);
            setError("");
            if (chosen.length > 6) {
              setFiles([]);
              setError("Choose up to 6 images.");
              return;
            }
            setFiles(chosen);
          }}
        />
        {files.length > 0 && <p className="text-sm text-muted-foreground">{files.length} image(s) selected</p>}
        <form onSubmit={build} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1.5 text-sm font-medium">
              <span>Layout</span>
              <GlassSelect aria-label="Layout" value={layout} onChange={(e) => setLayout(e.target.value as Layout)} className="h-10 w-full px-3">
                <option value="grid-2">2-column grid</option>
                <option value="grid-3">3-column grid</option>
                <option value="horizontal">Horizontal strip</option>
                <option value="vertical">Vertical strip</option>
              </GlassSelect>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              <span>Spacing ({gap} px)</span>
              <input type="range" min="0" max="48" value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full accent-primary" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              <span>Background color</span>
              <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="block h-10 w-16 rounded border p-1" />
            </label>
          </div>
          <Button type="submit" loading={busy} disabled={files.length < 2 || busy}>{busy ? "Building..." : "Create collage"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {resultUrl && output && (
          <div className="space-y-3 border-t pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resultUrl} alt="Collage preview" className="max-h-72 rounded-lg border object-contain" />
            <p className="text-sm">{output.width} × {output.height} px · {formatSize(output.blob.size)}</p>
            <label className="block max-w-sm space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={resultUrl} download={downloadName(name, "jpg")}>Download collage</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
