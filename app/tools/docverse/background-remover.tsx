"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { Check, Download, ScanLine, SwatchBook } from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { downloadName, FilePicker, formatSize, useObjectUrl } from "./file-controls";
import { encodeImage, openImage, removeSolidBackground } from "./image-processing";

export function BackgroundRemover() {
  const hi = useLocale() === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [split, setSplit] = useState(50);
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
  const originalUrl = useObjectUrl(file);
  const resultUrl = useObjectUrl(output?.blob ?? null);

  async function process(event: FormEvent) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setOutput(null);
    setSplit(50);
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
      <CardContent className="space-y-5 p-4 sm:p-6">
        <FilePicker
          accept="image/jpeg,image/png,image/webp"
          hint={t("Choose a product photo, portrait or signature. JPG, PNG and WebP up to 12 MB.", "प्रोडक्ट, पोर्ट्रेट या हस्ताक्षर की फ़ोटो चुनें। JPG, PNG या WebP, अधिकतम 12 MB।")}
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
          <fieldset disabled={busy} className="min-w-0 space-y-3 rounded-2xl border bg-muted/25 p-3 sm:p-4">
            <legend className="px-1.5 text-sm font-semibold">{t("Background type", "बैकग्राउंड का प्रकार")}</legend>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant={mode === "subject" ? "default" : "outline"} aria-pressed={mode === "subject"} onClick={() => { setMode("subject"); setError(""); }}><ScanLine aria-hidden="true" className="size-4" />{t("Detect subject", "सब्जेक्ट पहचानें")}</Button>
              <Button type="button" variant={mode === "solid" ? "default" : "outline"} aria-pressed={mode === "solid"} onClick={() => { setMode("solid"); setError(""); }}><SwatchBook aria-hidden="true" className="size-4" />{t("Solid color", "एक जैसा रंग")}</Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {mode === "subject"
                ? t("Use for people, products and busy backgrounds. The model downloads on first use. Your photo stays on this device.", "लोगों, प्रोडक्ट और कई रंगों वाले बैकग्राउंड के लिए। मॉडल पहली बार डाउनलोड होता है। फ़ोटो इसी डिवाइस पर रहती है।")
                : t("Use for a plain background. For a room, outdoor scene or patterned backdrop, choose Detect subject.", "सादे बैकग्राउंड के लिए। कमरे, बाहरी दृश्य या पैटर्न के लिए सब्जेक्ट पहचानें चुनें।")}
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
        {resultUrl && originalUrl && output && (
          <div className="tool-comparison-result space-y-4 rounded-2xl border bg-muted/20 p-3 sm:p-5" aria-label={t("Result", "नतीजा")} role="region">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-semibold"><Check className="size-4" aria-hidden="true" />{t("Compare your result", "पहले और बाद की तुलना")}</h2>
              <p className="text-xs tabular-nums text-muted-foreground">{output.width} × {output.height} px · {formatSize(output.blob.size)}</p>
            </div>
            <div className="relative isolate mx-auto w-full overflow-hidden rounded-xl border" style={{
              aspectRatio: output.width / output.height,
              maxWidth: `${Math.min(960, 480 * output.width / output.height)}px`,
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={resultUrl} alt={t("Photo after background removal", "बैकग्राउंड हटाने के बाद की फ़ोटो")} className="absolute inset-0 size-full bg-[repeating-conic-gradient(#e5e7eb_0_25%,#ffffff_0_50%)] [background-size:16px_16px] object-contain" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={originalUrl} alt={t("Original photo", "मूल फ़ोटो")} className="absolute inset-0 size-full object-contain" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_#0007]" style={{ left: `${split}%` }} />
            </div>
            <label className="block">
              <span className="sr-only">{t("Reveal original photo", "मूल फ़ोटो दिखाएँ")}</span>
              <input type="range" min="0" max="100" value={split} onChange={(event) => setSplit(Number(event.currentTarget.value))} className="h-7 w-full accent-primary" />
            </label>
            <div className="flex justify-between text-xs text-muted-foreground">
              <button type="button" className="min-h-9 underline-offset-4 hover:underline" onClick={() => setSplit(100)}>{t("Show original", "मूल फ़ोटो दिखाएँ")}</button>
              <button type="button" className="min-h-9 underline-offset-4 hover:underline" onClick={() => setSplit(0)}>{t("Show result", "नतीजा दिखाएँ")}</button>
            </div>
            <label className="block max-w-sm space-y-1.5 text-sm font-medium">
              <span>Download filename</span>
              <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button asChild><a href={resultUrl} download={downloadName(name, output.blob.type === "image/png" ? "png" : "jpg")}><Download className="size-4" aria-hidden="true" />{t("Download image", "फ़ोटो डाउनलोड करें")}</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
