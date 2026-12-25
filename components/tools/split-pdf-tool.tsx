"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import * as React from "react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import {
  downloadPdfBytes,
  getPdfPageCount,
  splitPdf,
} from "@/lib/tools/pdf-client";
import { saveWorkflowFile } from "@/lib/tools/workflow-handoff";

export function SplitPdfTool() {
  const hi = useLocale() === "hi";
  const [files, setFiles] = React.useState<File[]>([]);
  const [from, setFrom] = React.useState("1");
  const [to, setTo] = React.useState("1");
  const [pages, setPages] = React.useState<number | null>(null);
  const [result, setResult] = React.useState<Blob | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const file = files[0] ?? null;

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!file) {
        setPages(null);
        return;
      }
      try {
        const n = await getPdfPageCount(file);
        if (!cancelled) {
          setPages(n);
          setFrom("1");
          setTo(String(n));
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setPages(null);
          setError(hi ? "PDF पढ़ी नहीं जा सकी। बिना पासवर्ड वाली वैध PDF चुनें।" : e instanceof Error ? e.message : "Could not read PDF");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [file, hi]);

  const onRun = async () => {
    if (!file) return;
    setResult(null);
    setBusy(true);
    setError(null);
    try {
      await waitForToolPaint();
      const bytes = await splitPdf(file, Number(from), Number(to));
      const outName = `split-p${from}-${to}.pdf`;
      const outBlob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      setResult(outBlob);
      void saveWorkflowFile(outBlob, { name: outName, type: "application/pdf", sourcePath: "/tools/split-pdf" });
      await downloadPdfBytes(bytes, outName);
    } catch (e) {
      setError(hi ? "पेज नहीं निकले। पहला और आखिरी पेज तथा फ़ाइल की जाँच करें।" : e instanceof Error ? e.message : "Split failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title={hi ? "PDF से पेज निकालें" : "Split PDF — extract pages"}
      busy={busy}
      result={result}
      error={error}
      onRun={onRun}
      runLabel={hi ? "पेज निकालें और डाउनलोड करें" : "Extract & download"}
      disabled={!file || !pages}
    >
      <PdfFilePicker
        accept="application/pdf,.pdf"
        disabled={busy}
        files={files}
        setFiles={(next) => {
          setResult(null);
          setFiles(next);
        }}
        label={hi ? "पेज निकालने के लिए PDF चुनें" : "Choose a PDF to split"}
      />
      {pages != null ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="from-page">{hi ? "पहला पेज" : "From page"}</Label>
            <Input
              id="from-page"
              type="number"
              min={1}
              max={pages}
              value={from}
              onChange={(e) => {
                setResult(null);
                setFrom(e.target.value);
              }}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="to-page"> {hi ? `आखिरी पेज (कुल ${pages})` : `To page (of ${pages})`}</Label>
            <Input
              id="to-page"
              type="number"
              min={1}
              max={pages}
              value={to}
              onChange={(e) => {
                setResult(null);
                setTo(e.target.value);
              }}
            />
          </div>
        </div>
      ) : null}
    </PdfToolCard>
  );
}
