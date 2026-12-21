"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { encodeImage, openImage } from "./image-processing";

type Box = { xPct: number; yPct: number; wPct: number; hPct: number };

export function ImageRedactor() {
  const [file, setFile] = useState<File | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draftBox, setDraftBox] = useState<Box | null>(null);
  const [name, setName] = useState("redacted");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewUrl = useObjectUrl(file);
  const outputUrl = useObjectUrl(output?.blob ?? null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOutput(null);
  }, [boxes]);

  function toPct(clientX: number, clientY: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100)),
    };
  }

  async function applyRedaction() {
    if (!file || !boxes.length || busy) return;
    setBusy(true);
    setError("");
    try {
      const bitmap = await openImage(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.drawImage(bitmap, 0, 0);
        ctx.fillStyle = "#000000";
        for (const b of boxes) {
          ctx.fillRect(
            (b.xPct / 100) * canvas.width,
            (b.yPct / 100) * canvas.height,
            (b.wPct / 100) * canvas.width,
            (b.hPct / 100) * canvas.height,
          );
        }
        const blob = await encodeImage(canvas, "image/png", 1);
        setOutput({ blob, width: canvas.width, height: canvas.height });
        canvas.width = 0;
        canvas.height = 0;
      } finally {
        bitmap.close();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not redact image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint="Drag across the preview below to permanently paint black redaction boxes and strip EXIF metadata."
          disabled={busy}
          onFiles={(chosen) => {
            setError("");
            setBoxes([]);
            setOutput(null);
            setFile(chosen.length === 1 ? chosen[0] : null);
            if (chosen.length > 1) setError("Choose one image.");
            setName(chosen[0] ? `${chosen[0].name.replace(/\.[^.]+$/, "")}-redacted` : "redacted");
          }}
        />
        {previewUrl && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Click and drag over sensitive numbers or text to mask them ({boxes.length} mask(s) added):</p>
            <div
              ref={containerRef}
              className="relative inline-block max-w-full select-none touch-none overflow-hidden rounded-lg border"
              onPointerDown={(e) => {
                const pt = toPct(e.clientX, e.clientY);
                setDragStart(pt);
                setDraftBox({ xPct: pt.x, yPct: pt.y, wPct: 0, hPct: 0 });
              }}
              onPointerMove={(e) => {
                if (!dragStart) return;
                const pt = toPct(e.clientX, e.clientY);
                setDraftBox({
                  xPct: Math.min(dragStart.x, pt.x),
                  yPct: Math.min(dragStart.y, pt.y),
                  wPct: Math.abs(pt.x - dragStart.x),
                  hPct: Math.abs(pt.y - dragStart.y),
                });
              }}
              onPointerUp={() => {
                if (draftBox && draftBox.wPct > 1 && draftBox.hPct > 1) {
                  setBoxes((prev) => [...prev, draftBox]);
                }
                setDragStart(null);
                setDraftBox(null);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Source preview for redaction" className="block max-h-96 max-w-full pointer-events-none" />
              {[...boxes, ...(draftBox ? [draftBox] : [])].map((b, i) => (
                <div
                  key={i}
                  className="absolute bg-black/90 border border-white/60"
                  style={{ left: `${b.xPct}%`, top: `${b.yPct}%`, width: `${b.wPct}%`, height: `${b.hPct}%` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={applyRedaction} loading={busy} disabled={!boxes.length || busy}>
                {busy ? "Redacting..." : "Permanently redact image"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setBoxes((b) => b.slice(0, -1))} disabled={!boxes.length}>
                Undo last box
              </Button>
              <Button type="button" variant="outline" onClick={() => setBoxes([])} disabled={!boxes.length}>
                Clear boxes
              </Button>
            </div>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {outputUrl && output && (
          <div className="space-y-3 border-t pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={outputUrl} alt="Redacted image preview" className="max-h-72 rounded-lg border object-contain" />
            <p className="text-sm">{output.width} × {output.height} px · {formatSize(output.blob.size)} (PNG, EXIF stripped)</p>
            <label className="block max-w-sm space-y-1 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={outputUrl} download={downloadName(name, "png")}>Download redacted PNG</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
