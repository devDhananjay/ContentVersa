"use client";

import { ToolProgress } from "@/components/tools/tool-progress";
import { useToolAction } from "@/lib/tools/use-tool-action";
import { GlassSelect } from "@/components/ui/glass-select";
import { useState } from "react";
import { Check, Copy, FileKey2, GitCompare, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const MIME_REFERENCE = [
  [".json", "application/json"],
  [".pdf", "application/pdf"],
  [".csv", "text/csv"],
  [".png", "image/png"],
  [".jpg / .jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".zip", "application/zip"],
  [".html", "text/html"],
  [".txt", "text/plain"],
];

function diffObjects(a: unknown, b: unknown, prefix = "$"): string[] {
  if (Object.is(a, b)) return [];
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return [`~ ${prefix}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`];
  }
  const recA = a as Record<string, unknown>;
  const recB = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(recA), ...Object.keys(recB)]);
  const diffs: string[] = [];
  for (const k of keys) {
    const path = `${prefix}.${k}`;
    if (!(k in recA)) diffs.push(`+ ${path}: ${JSON.stringify(recB[k])}`);
    else if (!(k in recB)) diffs.push(`- ${path}: ${JSON.stringify(recA[k])}`);
    else diffs.push(...diffObjects(recA[k], recB[k], path));
  }
  return diffs;
}

export function DevExtraToolsWorkbench() {
  const checksum = useToolAction();
  // File checksum
  const [algo, setAlgo] = useState<"SHA-256" | "SHA-384" | "SHA-512">("SHA-256");
  const [fileHash, setFileHash] = useState<{ name: string; size: number; hex: string } | null>(null);
  const [fileError, setFileError] = useState("");
  const [copiedHash, setCopiedHash] = useState(false);

  // JSON Diff
  const [jsonA, setJsonA] = useState('{\n  "plan": "free",\n  "limit": 100,\n  "features": ["pdf", "img"]\n}');
  const [jsonB, setJsonB] = useState('{\n  "plan": "pro",\n  "limit": 500,\n  "features": ["pdf", "img", "zip"]\n}');
  const [diffOut, setDiffOut] = useState<string[]>([]);
  const [diffErr, setDiffErr] = useState("");

  // Sandboxed HTML Playground
  const [htmlCode, setHtmlCode] = useState("<h3>Sandboxed Preview</h3>\n<p>Scripts run inside an isolated iframe without parent access.</p>\n<button onclick=\"document.body.style.background='#eef'\">Test Click</button>");
  const [previewDoc, setPreviewDoc] = useState(htmlCode);

  async function hashFile(file: File | undefined) {
    if (!file) return;
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest(algo, buf);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    setFileHash({ name: file.name, size: file.size, hex });
    trackToolEvent("tool_completed", { tool_slug: "file-checksum-diff-sandbox", module_hub: "developer" });
  }

  function runJsonDiff() {
    setDiffErr("");
    try {
      const a = JSON.parse(jsonA);
      const b = JSON.parse(jsonB);
      const diffs = diffObjects(a, b);
      setDiffOut(diffs.length ? diffs : ["No differences — JSON objects are identical."]);
      trackToolEvent("tool_completed", { tool_slug: "json-diff", module_hub: "developer" });
    } catch (e) {
      setDiffErr(e instanceof Error ? e.message : "Invalid JSON input.");
      setDiffOut([]);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <FileKey2 className="h-4 w-4 text-primary" /> Local File Checksum Generator (Web Crypto)
            </h2>
            <GlassSelect value={algo} onChange={(e) => setAlgo(e.target.value as typeof algo)} className="h-9 px-2.5 text-xs">
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-384">SHA-384</option>
              <option value="SHA-512">SHA-512</option>
            </GlassSelect>
          </div>
          <Input
            type="file"
            disabled={checksum.loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFileHash(null);
                setFileError("");
                void checksum.run(() => hashFile(file)).catch(() => setFileError("Could not read this file."));
              }
              e.currentTarget.value = "";
            }}
          />
          {checksum.loading && <ToolProgress>Calculating checksum…</ToolProgress>}
          {fileError && <p role="alert" className="text-sm text-destructive">{fileError}</p>}
          {fileHash && (
            <div className="rounded-lg border bg-muted/20 p-3 text-xs space-y-2">
              <p className="font-medium">{fileHash.name} ({(fileHash.size / 1024).toFixed(1)} KB) · {algo}</p>
              <p className="break-all font-mono">{fileHash.hex}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(fileHash.hex);
                  setCopiedHash(true);
                  setTimeout(() => setCopiedHash(false), 1600);
                }}
              >
                {copiedHash ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                Copy Checksum
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="inline-flex items-center gap-1.5 font-semibold">
            <GitCompare className="h-4 w-4 text-primary" /> Structural JSON Diff Checker
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            <Textarea rows={6} value={jsonA} onChange={(e) => setJsonA(e.target.value)} className="font-mono text-xs" />
            <Textarea rows={6} value={jsonB} onChange={(e) => setJsonB(e.target.value)} className="font-mono text-xs" />
          </div>
          <Button type="button" onClick={runJsonDiff}>Compare JSON</Button>
          {diffErr && <p role="alert" className="text-xs text-destructive">{diffErr}</p>}
          {diffOut.length > 0 && (
            <pre className="rounded-lg border bg-muted/20 p-3 font-mono text-xs overflow-auto">{diffOut.join("\n")}</pre>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Sandboxed HTML / JS Playground</h2>
            <Button type="button" size="sm" onClick={() => setPreviewDoc(htmlCode)} className="gap-1">
              <Play className="h-3.5 w-3.5" /> Run in Sandbox
            </Button>
          </div>
          <Textarea rows={5} value={htmlCode} onChange={(e) => setHtmlCode(e.target.value)} className="font-mono text-xs" />
          <iframe
            title="Sandboxed HTML preview"
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            className="h-44 w-full rounded-lg border bg-white"
          />
          <p className="text-[11px] text-muted-foreground">
            Rendered with <code>sandbox=&quot;allow-scripts&quot;</code> (no <code>allow-same-origin</code>), isolating execution from parent storage and cookies.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4 sm:p-6">
          <h2 className="font-semibold text-sm">Common MIME Types Reference</h2>
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            {MIME_REFERENCE.map(([ext, mime]) => (
              <div key={ext} className="flex justify-between rounded border px-3 py-1.5 font-mono">
                <span>{ext}</span>
                <span className="text-muted-foreground">{mime}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
