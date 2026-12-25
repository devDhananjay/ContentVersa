"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import * as React from "react";
import { PdfFilePicker, PdfToolCard } from "@/components/tools/pdf-tool-shared";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  compressPdf,
  downloadPdfBytes,
  formatBytes,
  PDF_MAX_BYTES,
} from "@/lib/tools/pdf-client";
import { saveWorkflowFile } from "@/lib/tools/workflow-handoff";

const analytics = { tool_slug: "compress-pdf", module_hub: "tools", format: "pdf" };

async function downloadCompressedPdf(bytes: Uint8Array, filename: string) {
  const started = await downloadPdfBytes(bytes, filename.replace(/\.pdf$/i, "") + "-compressed.pdf");
  if (started) trackToolEvent("tool_download", analytics);
  return started;
}

export function CompressPdfTool() {
  const isHi = useLocale() === "hi";
  const [target, setTarget] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<{
    before: number;
    downloaded: boolean;
    after: number;
    targetBytes?: number;
    preview?: Blob;
    fallback?: { bytes: Uint8Array; filename: string };
  } | null>(null);

  const file = files[0] ?? null;

  const onRun = async () => {
    if (!file || busy) return;
    const targetBytes = target ? Math.floor(Number(target) * 1024) : undefined;
    if (targetBytes !== undefined && (!Number.isSafeInteger(targetBytes) || targetBytes <= 0)) {
      setError(isHi ? "KB में शून्य से बड़ा आकार डालें।" : "Enter a positive target size in KB.");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    trackToolEvent("tool_start", analytics);
    try {
      await waitForToolPaint();
      const { bytes, before, after } = await compressPdf(file);
      const smaller = after < before;
      const meetsTarget = targetBytes === undefined || after <= targetBytes;
      const outName = file.name.replace(/\.pdf$/i, "") + "-compressed.pdf";
      const outBlob = smaller ? new Blob([new Uint8Array(bytes)], { type: "application/pdf" }) : undefined;
      if (outBlob) {
        void saveWorkflowFile(outBlob, { name: outName, type: "application/pdf", sourcePath: "/tools/compress-pdf" });
      }
      const downloaded = smaller && meetsTarget && await downloadCompressedPdf(bytes, file.name);
      setResult({
        before, after, targetBytes, downloaded,
        preview: outBlob,
        fallback: smaller && !meetsTarget ? { bytes, filename: file.name } : undefined,
      });
      const originalFits = targetBytes !== undefined && before <= targetBytes;
      trackToolEvent((smaller && meetsTarget) || originalFits ? "tool_success" : "tool_error", analytics);
    } catch (e) {
      setError(isHi ? "PDF कंप्रेस नहीं हो सकी। बिना पासवर्ड वाली वैध PDF चुनें।" : e instanceof Error ? e.message : "Compress failed");
      trackToolEvent("tool_error", analytics);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PdfToolCard
      title={isHi ? "PDF का आकार घटाएँ" : "Compress PDF"}
      busy={busy}
      result={result?.preview}
      error={error}
      onRun={onRun}
      runLabel={isHi ? "PDF कंप्रेस करें" : "Compress PDF"}
      disabled={!file}
    >
      <PdfFilePicker
        accept="application/pdf,.pdf"
        disabled={busy}
        files={files}
        setFiles={(next) => {
          setResult(null);
          setError(null);
          setFiles(next);
        }}
        label={isHi ? "कंप्रेस करने के लिए PDF चुनें" : "Choose a PDF to compress"}
        hint={isHi ? `PDF चुनें या यहाँ छोड़ें · अधिकतम ${formatBytes(PDF_MAX_BYTES)}` : undefined}
      />
      <label className="block max-w-xs space-y-2 text-sm">
        <span>{isHi ? "लक्षित आकार (KB, वैकल्पिक)" : "Target size in KB (optional)"}</span>
        <Input
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          value={target}
          disabled={busy}
          onChange={(event) => {
            setTarget(event.target.value);
            setResult(null);
            setError(null);
          }}
        />
      </label>
      <p className="text-xs text-muted-foreground">
        {isHi
          ? "PDF आपके ब्राउज़र में प्रोसेस होती है। स्कैन वाली PDF का आकार कम घट सकता है।"
          : "Compression runs in your browser. Scanned PDFs may shrink only slightly."}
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
            {result.fallback && result.targetBytes !== undefined
              ? isHi
                ? `छोटी PDF तैयार है, लेकिन इसका आकार ${formatBytes(result.targetBytes)} की सीमा से ज़्यादा है।`
                : `A smaller PDF is ready, but it still exceeds the ${formatBytes(result.targetBytes)} target.`
              : result.after < result.before
                ? result.downloaded
                  ? isHi ? "छोटी PDF डाउनलोड हो गई।" : "Downloaded the smaller PDF."
                  : isHi ? "छोटी PDF तैयार है।" : "A smaller PDF is ready."
                : result.targetBytes !== undefined && result.before <= result.targetBytes
                  ? isHi ? "मूल PDF पहले से तय सीमा के अंदर है। उसी फ़ाइल का उपयोग करें।" : "Your original PDF already fits the target. Use the original file."
                  : isHi ? "PDF का आकार कम नहीं हुआ। अपनी मूल फ़ाइल रखें या दूसरी PDF आज़माएँ।" : "The PDF did not get smaller. Keep the original or try another file."}
          </p>
        </div>
      ) : null}
      {result?.fallback && (
        <Button type="button" variant="outline" onClick={() => {
          if (result.fallback) void downloadCompressedPdf(result.fallback.bytes, result.fallback.filename);
        }}>
          {isHi ? "फिर भी छोटी PDF डाउनलोड करें" : "Download smaller PDF anyway"}
        </Button>
      )}
    </PdfToolCard>
  );
}
