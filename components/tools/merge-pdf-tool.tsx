"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import * as React from "react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import { downloadPdfBytes, mergePdfs } from "@/lib/tools/pdf-client";
import { saveWorkflowFile } from "@/lib/tools/workflow-handoff";

export function MergePdfTool() {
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
      const bytes = await mergePdfs(files);
      const outBlob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      setResult(outBlob);
      void saveWorkflowFile(outBlob, { name: "merged.pdf", type: "application/pdf", sourcePath: "/tools/merge-pdf" });
      await downloadPdfBytes(bytes, "merged.pdf");
    } catch (e) {
      setError(hi ? "PDF नहीं जुड़ीं। बिना पासवर्ड वाली वैध फ़ाइलें चुनें और आकार सीमा जाँचें।" : e instanceof Error ? e.message : "Merge failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title={hi ? "PDF फ़ाइलें जोड़ें" : "Merge PDF files"}
      busy={busy}
      result={result}
      error={error}
      onRun={onRun}
      runLabel={hi ? "जोड़ें और डाउनलोड करें" : "Merge & download"}
      disabled={files.length < 2}
    >
      <PdfFilePicker
        accept="application/pdf,.pdf"
        multiple
        disabled={busy}
        files={files}
        setFiles={(next) => {
          setResult(null);
          setFiles(next);
        }}
        label={hi ? "PDF उसी क्रम में जोड़ें जिस क्रम में पेज चाहिए" : "Add PDFs to merge (order = page order)"}
      />
      {files.length === 1 ? (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          {hi ? "जोड़ने के लिए एक और PDF चुनें।" : "Add one more PDF to merge."}
        </p>
      ) : null}
    </PdfToolCard>
  );
}
