"use client";

import * as React from "react";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  compressPdf,
  downloadPdfBytes,
  formatBytes,
} from "@/lib/tools/pdf-client";

export function CompressPdfTool() {
  const [target, setTarget] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<{
    before: number;
    after: number;
    targetBytes?: number;
  } | null>(null);

  const file = files[0] ?? null;

  const onRun = async () => {
    if (!file) return;
    const targetBytes = target ? Math.floor(Number(target) * 1024) : undefined;
    if (targetBytes !== undefined && (!Number.isSafeInteger(targetBytes) || targetBytes <= 0)) {
      setError("Enter a positive target size in KB.");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    const analytics = { tool_slug: "compress-pdf", module_hub: "tools", format: "pdf" };
    trackToolEvent("tool_start", analytics);
    try {
      const { bytes, before, after } = await compressPdf(file);
      setResult({ before, after, targetBytes });
      if (after < before) {
        downloadPdfBytes(bytes, file.name.replace(/\.pdf$/i, "") + "-compressed.pdf");
        trackToolEvent("tool_download", analytics);
      }
      trackToolEvent(after < before && (targetBytes === undefined || after <= targetBytes) ? "tool_success" : "tool_error", analytics);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compress failed");
      trackToolEvent("tool_error", analytics);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title="Compress PDF"
      busy={busy}
      error={error}
      onRun={onRun}
      runLabel="Compress & download"
      disabled={!file}
    >
      <PdfFilePicker
        accept="application/pdf,.pdf"
        files={files}
        setFiles={(next) => {
          setResult(null);
          setError(null);
          setFiles(next);
        }}
        label="Choose a PDF to compress"
      />
      <label className="block max-w-xs space-y-2 text-sm">
        <span>Target size in KB (optional)</span>
        <Input
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          value={target}
          onChange={(event) => {
            setTarget(event.target.value);
            setResult(null);
            setError(null);
          }}
        />
      </label>
      <p className="text-xs text-muted-foreground">
        Basic rewrite in your browser. Large savings are not guaranteed on every
        file (especially image-heavy scans).
      </p>
      {result ? (
        <div role="status" className="space-y-1 text-sm">
          <p>
          {formatBytes(result.before)} → {formatBytes(result.after)}
          {result.after < result.before ? (
            <span className="text-neon-cyan">
              {" "}
              (−{Math.round((1 - result.after / result.before) * 100)}%)
            </span>
          ) : null}
          </p>
          <p>
            {result.after >= result.before
              ? "This rewrite did not make the PDF smaller. Keep your original file."
              : result.targetBytes !== undefined && result.after > result.targetBytes
                ? `Downloaded a smaller PDF. It still exceeds the ${formatBytes(result.targetBytes)} target.`
                : "Downloaded the smaller PDF."}
          </p>
        </div>
      ) : null}
    </PdfToolCard>
  );
}
