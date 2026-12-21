"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { encodeImage, openImage, removeSolidBackground } from "./image-processing";

export function BackgroundRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"subject" | "solid">("subject");
  const [tolerance, setTolerance] = useState(22);
  const [edgeOnly, setEdgeOnly] = useState(true);
  const [replacementMode, setReplacementMode] = useState<"transparent" | "white" | "blue" | "custom">("transparent");
  const [customColor, setCustomColor] = useState("#ffffff");
  const [name, setName] = useState("");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultUrl = useObjectUrl(output?.blob ?? null);

  async function process(event: FormEvent) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setOutput(null);
    try {
      const bitmap = await openImage(file);
      try {
        const replacement = replacementMode === "transparent"
          ? null
          : replacementMode === "white"
            ? "#ffffff"
            : replacementMode === "blue"
              ? "#dbeafe"
              : customColor;
        const canvas = mode === "subject"
          ? await (await import("./subject-mask")).removePhotoBackground(bitmap, replacement)
          : removeSolidBackground(bitmap, { tolerance, edgeOnly, replacement });
        try {
          const mime = replacement ? "image/jpeg" : "image/png";
          const blob = await encodeImage(canvas, mime, 0.94);
          setOutput({ blob, width: canvas.width, height: canvas.height });
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        bitmap.close();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(mode === "subject" && !message.startsWith("A clear subject")
        ? "Could not finish subject detection. Try again or use Solid color for plain backgrounds."
        : message || "Could not process image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="Choose a product photo, portrait or signature. JPG, PNG and WebP up to 12 MB."
          disabled={busy}
          preview={file}
          onFiles={(files) => {
            setOutput(null);
            setError("");
            setFile(files.length === 1 ? files[0] : null);
            if (files.length > 1) setError("Choose one image.");
            setName(files[0] ? `${files[0].name.replace(/\.[^.]+$/, "")}-bg` : "");
          }}
        />
        <form onSubmit={process} className="space-y-4">
          <fieldset disabled={busy} className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Background type</legend>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant={mode === "subject" ? "default" : "outline"} aria-pressed={mode === "subject"} onClick={() => { setMode("subject"); setError(""); }}>Detect subject</Button>
              <Button type="button" variant={mode === "solid" ? "default" : "outline"} aria-pressed={mode === "solid"} onClick={() => { setMode("solid"); setError(""); }}>Solid color</Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {mode === "subject"
                ? "For textured or mixed backgrounds. The model downloads on first use and processes the photo on this device."
                : "For a plain studio or paper backdrop. Adjust how closely pixels must match the background color."}
            </p>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            {mode === "solid" && <label className="space-y-1.5 text-sm font-medium">
              <span>Color tolerance ({tolerance}%)</span>
              <input type="range" aria-label="Color tolerance" min="5" max="60" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-primary" />
            </label>}
            <label className="space-y-1.5 text-sm font-medium">
              <span>Replacement background</span>
              <GlassSelect aria-label="Replacement background" value={replacementMode} onChange={(e) => setReplacementMode(e.target.value as typeof replacementMode)} className="h-10 w-full px-3">
                <option value="transparent">Transparent (PNG)</option>
                <option value="white">White (#FFFFFF JPG)</option>
                <option value="blue">Light blue (JPG)</option>
                <option value="custom">Custom color (JPG)</option>
              </GlassSelect>
            </label>
          </div>
          {replacementMode === "custom" && (
            <label className="flex items-center gap-2 text-sm">
              <span>Custom color</span>
              <input type="color" value={customColor} onChange={(e) => setCustomColor(e.target.value)} />
            </label>
          )}
          {mode === "solid" && <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={edgeOnly} onChange={(e) => setEdgeOnly(e.target.checked)} />
            Remove only color that connects to an image edge
          </label>}
          <Button type="submit" loading={busy} disabled={!file || busy}>{busy ? "Processing..." : "Remove / change background"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {resultUrl && output && (
          <div className="space-y-3 border-t pt-4" aria-label="Result" role="region">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resultUrl} alt="Processed background preview" className="max-h-64 rounded-lg border bg-[repeating-conic-gradient(#e5e7eb_0_25%,#ffffff_0_50%)] [background-size:16px_16px] object-contain" />
            <p className="text-sm">{output.width} × {output.height} px · {formatSize(output.blob.size)}</p>
            <label className="block max-w-sm space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={resultUrl} download={downloadName(name, output.blob.type === "image/png" ? "png" : "jpg")}>Download image</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
