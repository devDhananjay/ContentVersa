"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function jsonToCsv(arr: unknown): string {
  if (!Array.isArray(arr) || !arr.length || typeof arr[0] !== "object" || arr[0] === null) {
    throw new Error("JSON must be an array of objects to convert to CSV.");
  }
  const keys = Array.from(new Set(arr.flatMap((row) => (row && typeof row === "object" ? Object.keys(row as Record<string, unknown>) : []))));
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(","), ...arr.map((r) => keys.map((k) => esc((r as Record<string, unknown>)[k])).join(","))].join("\n");
}

function csvToJson(csv: string): unknown[] {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error("Provide a CSV header row and at least one data row.");
  const parseLine = (line: string) => {
    const cells: string[] = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = !inQ;
      else if (ch === "," && !inQ) { cells.push(cur); cur = ""; }
      else cur += ch;
    }
    cells.push(cur);
    return cells;
  };
  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h.trim()] = vals[i]?.trim() ?? ""; });
    return obj;
  });
}

function escapeXmlValue(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function toXml(val: unknown, tag = "item"): string {
  if (Array.isArray(val)) return val.map((v) => toXml(v, tag)).join("\n");
  if (val && typeof val === "object") {
    const inner = Object.entries(val as Record<string, unknown>)
      .map(([k, v]) => `<${k.replace(/[^a-zA-Z0-9_-]/g, "_")}>${Array.isArray(v) || (v && typeof v === "object") ? `\n${toXml(v, "entry")}\n` : escapeXmlValue(String(v ?? ""))}</${k.replace(/[^a-zA-Z0-9_-]/g, "_")}>`)
      .join("\n");
    return `<${tag}>\n${inner}\n</${tag}>`;
  }
  return `<${tag}>${escapeXmlValue(String(val ?? ""))}</${tag}>`;
}

function toYaml(val: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (Array.isArray(val)) {
    return val.map((item) => (typeof item === "object" && item !== null ? `${pad}-\n${toYaml(item, indent + 1)}` : `${pad}- ${JSON.stringify(item)}`)).join("\n");
  }
  if (val && typeof val === "object") {
    return Object.entries(val as Record<string, unknown>)
      .map(([k, v]) => (typeof v === "object" && v !== null ? `${pad}${k}:\n${toYaml(v, indent + 1)}` : `${pad}${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`))
      .join("\n");
  }
  return `${pad}${String(val)}`;
}

function simpleYamlToJson(raw: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf(":");
    if (idx === -1) continue;
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim();
    out[k] = v === "true" ? true : v === "false" ? false : v !== "" && !Number.isNaN(Number(v)) ? Number(v) : v.replace(/^['"]|['"]$/g, "");
  }
  return out;
}

export function JsonDataWorkbench() {
  const [input, setInput] = useState('[\n  { "name": "ContentVerse", "country": "IN", "free": true }\n]');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  function run(fn: () => string) {
    setError("");
    setCopied(false);
    try {
      setOutput(fn());
    } catch (e) {
      setOutput("");
      setError(e instanceof Error ? e.message : "Conversion failed.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <textarea
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Structured data input"
          className="w-full rounded-md border bg-background p-3 font-mono text-xs"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={() => run(() => JSON.stringify(JSON.parse(input), null, 2))}>Format / Validate JSON</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => JSON.stringify(JSON.parse(input)))}>Minify JSON</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => jsonToCsv(JSON.parse(input)))}>JSON → CSV</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => JSON.stringify(csvToJson(input), null, 2))}>CSV → JSON</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => `<root>\n${toXml(JSON.parse(input), "record")}\n</root>`)}>JSON → XML</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => toYaml(JSON.parse(input)))}>JSON → YAML</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => JSON.stringify(simpleYamlToJson(input), null, 2))}>YAML → JSON</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => run(() => input.replace(/>\s*</g, ">\n<").trim())}>Format XML</Button>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {output && (
          <div className="space-y-2">
            <textarea readOnly rows={8} value={output} aria-label="Formatted output" className="w-full rounded-md border bg-muted/40 p-3 font-mono text-xs" />
            <Button type="button" size="sm" variant="outline" onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); }}>
              {copied ? "Copied!" : "Copy output"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
