"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import * as React from "react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import { downloadPdfBytes, imagesToPdf, type ImagePdfPageSize } from "@/lib/tools/pdf-client";
import { saveWorkflowFile } from "@/lib/tools/workflow-handoff";

export function ImagesToPdfTool() {
  const hi = useLocale() === "hi";
  const [files, setFiles] = React.useState<File[]>([]);
  const [pageSize, setPageSize] = React.useState<ImagePdfPageSize>("image");
  const [result, setResult] = React.useState<Blob | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onRun = async () => {
    setResult(null);
    setBusy(true);
    setError(null);
    try {
      await waitForToolPaint();
      const bytes = await imagesToPdf(files, pageSize);
      const outBlob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      setResult(outBlob);
      void saveWorkflowFile(outBlob, { name: "images.pdf", type: "application/pdf", sourcePath: "/tools/images-to-pdf" });
      await downloadPdfBytes(bytes, "images.pdf");
    } catch (e) {
      setError(hi ? "PDF नहीं बनी। वैध JPG या PNG चुनें और फ़ाइल का आकार जाँचें।" : e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title={hi ? "तस्वीरों को PDF में बदलें" : "Convert photos to PDF"}
      busy={busy}
      result={result}
      error={error}
      onRun={onRun}
      runLabel={hi ? "PDF बनाएँ और डाउनलोड करें" : "Create PDF & download"}
      disabled={files.length < 1}
    >
      <fieldset className="space-y-2" disabled={busy}>
        <legend className="text-sm font-semibold">{hi ? "PDF पेज का आकार" : "PDF page size"}</legend>
        <div className="flex flex-wrap gap-2">
          {([
            ["image", hi ? "फ़ोटो का आकार" : "Original image size"],
            ["a4-portrait", hi ? "A4 पोर्ट्रेट" : "A4 portrait"],
            ["a4-landscape", hi ? "A4 लैंडस्केप" : "A4 landscape"],
          ] as const).map(([size, label]) => (
            <label key={size} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm">
              <input type="radio" name="photo-pdf-page-size" checked={pageSize === size} onChange={() => {
                setPageSize(size);
                setResult(null);
                setError(null);
              }} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <PdfFilePicker
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        reorderable
        disabled={busy}
        files={files}
        setFiles={(next) => {
          setResult(null);
          setError(null);
          setFiles(next);
        }}
        label={hi ? "JPG या PNG तस्वीरें जोड़ें, फिर पेज का क्रम बदलें" : "Add JPG or PNG photos, then reorder pages"}
      />
    </PdfToolCard>
  );
}
