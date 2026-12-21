"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { downloadName, FilePicker, useObjectUrl } from "./file-controls";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const TOOL = { tool_slug: "pdf-text-extract", module_hub: "docverse" };

export function PdfTextExtractor() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [pages, setPages] = useState(0);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const downloadBlob = useMemo(
    () => text ? new Blob([text], { type: "text/plain;charset=utf-8" }) : null,
    [text],
  );
  const downloadUrl = useObjectUrl(downloadBlob);

  async function extract(event: FormEvent) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setText("");
    setCopied(false);
    const startedAt = performance.now();
    trackToolEvent("tool_start", { ...TOOL, format: "pdf" });
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/tools/pdf-extract", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed.");
      setText(data.text || "");
      setPages(Number(data.pages) || 0);
      trackToolEvent("tool_success", { ...TOOL, duration_ms: performance.now() - startedAt });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not extract PDF text.");
      trackToolEvent("tool_error", { ...TOOL, duration_ms: performance.now() - startedAt });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <FilePicker
          accept=".pdf,application/pdf"
          hint="Choose an unlocked PDF with selectable text, up to 10 MB. Files are processed in memory and never saved."
          disabled={busy}
          preview={file}
          onFiles={(chosen) => {
            setError("");
            setText("");
            setFile(chosen.length === 1 ? chosen[0] : null);
            if (chosen.length > 1) setError("Choose one PDF.");
          }}
        />
        <form onSubmit={extract}>
          <Button type="submit" loading={busy} disabled={!file || busy}>{busy ? "Extracting text..." : "Extract text"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {text && (
          <div className="space-y-3 border-t pt-4">
            <p className="text-sm text-muted-foreground">{pages} page(s) · {text.length.toLocaleString("en-IN")} characters</p>
            <textarea
              readOnly
              value={text}
              rows={12}
              aria-label="Extracted PDF text"
              className="w-full rounded-md border bg-muted/40 p-3 font-mono text-xs leading-relaxed"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(text);
                  setCopied(true);
                }}
              >
                {copied ? "Copied!" : "Copy text"}
              </Button>
              {downloadUrl && (
                <Button asChild>
                  <a href={downloadUrl} download={downloadName(file?.name.replace(/\.pdf$/i, "") || "extracted-text", "txt")} onClick={() => trackToolEvent("tool_download", { ...TOOL, format: "txt" })}>Download .txt</a>
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
