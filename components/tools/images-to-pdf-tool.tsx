"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import * as React from "react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import { downloadPdfBytes, imagesToPdf } from "@/lib/tools/pdf-client";

export function ImagesToPdfTool() {
  const hi = useLocale() === "hi";
  const [files, setFiles] = React.useState<File[]>([]);
  const [result, setResult] = React.useState<Blob | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onRun = async () => {
    setResult(null);
    setBusy(true);
    setError(null);
    try {
      await waitForToolPaint();
      const bytes = await imagesToPdf(files);
      setResult(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      await downloadPdfBytes(bytes, "images.pdf");
    } catch (e) {
      setError(hi ? "PDF नहीं बनी। वैध JPG या PNG चुनें और फ़ाइल का आकार जाँचें।" : e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title={hi ? "तस्वीरों को PDF में बदलें" : "Convert images to PDF"}
      busy={busy}
      result={result}
      error={error}
      onRun={onRun}
      runLabel={hi ? "PDF बनाएँ और डाउनलोड करें" : "Create PDF & download"}
      disabled={files.length < 1}
    >
      <PdfFilePicker
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        disabled={busy}
        files={files}
        setFiles={(next) => {
          setResult(null);
          setFiles(next);
        }}
        label={hi ? "JPG या PNG तस्वीरें पेज के क्रम में जोड़ें" : "Add JPG or PNG images (order = page order)"}
      />
    </PdfToolCard>
  );
}
