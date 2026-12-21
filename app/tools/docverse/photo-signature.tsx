"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, useObjectUrl } from "./file-controls";
import { drawImage, encodeImage, openImage } from "./image-processing";

export function PhotoSignature() {
  const [photo, setPhoto] = useState<File>();
  const [signature, setSignature] = useState<File>();
  const [name, setName] = useState("photo-and-signature");
  const [result, setResult] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = useObjectUrl(result?.blob ?? null);

  async function combine() {
    if (!photo || !signature || busy) return;
    setBusy(true);
    setResult(null);
    setError("");
    try {
      const portrait = await openImage(photo);
      try {
        const autograph = await openImage(signature);
        try {
          const scale = Math.min(1, 1200 / portrait.width, 1800 / portrait.height);
          const width = Math.max(1, Math.round(portrait.width * scale));
          const photoHeight = Math.max(1, Math.round(portrait.height * scale));
          const band = Math.max(40, Math.round(photoHeight * 0.3));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = photoHeight + band;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Image editing is unavailable in this browser.");
          const signatureCanvas = drawImage(autograph, { width, height: band }, "contain", "#fff", undefined, 0.06);
          try {
            context.fillStyle = "#fff";
            context.fillRect(0, 0, width, canvas.height);
            context.drawImage(portrait, 0, 0, width, photoHeight);
            context.drawImage(signatureCanvas, 0, photoHeight);
            setResult({ blob: await encodeImage(canvas, "image/jpeg", 0.94), width, height: canvas.height });
          } finally {
            signatureCanvas.width = 0;
            canvas.width = 0;
          }
        } finally {
          autograph.close();
        }
      } finally {
        portrait.close();
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The files could not be combined.");
    } finally {
      setBusy(false);
    }
  }

  function choose(files: File[], setter: (file?: File) => void) {
    setResult(null);
    setError(files.length > 1 ? "Choose one file for this field." : "");
    setter(files.length === 1 ? files[0] : undefined);
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="space-y-2" aria-label="Photo upload">
            <h2 className="font-semibold">Photo</h2>
            <FilePicker accept="image/jpeg,image/png,image/webp" hint={photo?.name ?? "JPG, PNG or WebP, up to 12 MB."} disabled={busy} preview={photo} onFiles={(files) => choose(files, setPhoto)} />
          </section>
          <section className="space-y-2" aria-label="Signature upload">
            <h2 className="font-semibold">Signature</h2>
            <FilePicker accept="image/jpeg,image/png,image/webp" hint={signature?.name ?? "Use a tightly cropped signature."} disabled={busy} preview={signature} onFiles={(files) => choose(files, setSignature)} />
          </section>
        </div>
        <Button type="button" loading={busy} onClick={combine} disabled={busy || !photo || !signature}>Combine files</Button>
        {busy && <p role="status" className="text-sm text-muted-foreground">Creating image</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {url && result && (
          <section className="space-y-3" aria-label="Combined image result">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Combined photo and signature preview" className="max-h-80 max-w-full rounded-lg border object-contain" />
            <p className="text-sm text-muted-foreground">{result.width} × {result.height} px</p>
            <label className="block space-y-2 text-sm font-medium"><span>Download filename</span><Input maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
            <Button asChild><a href={url} download={downloadName(name, "jpg")}>Download combined image</a></Button>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
