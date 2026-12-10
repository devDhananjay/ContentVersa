"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function utf8ToBase64(str: string) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function base64ToUtf8(b64: string) {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function EncodingHashWorkbench() {
  const [input, setInput] = useState("ContentVerse India 2026");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [numInput, setNumInput] = useState("255");
  const [unixInput, setUnixInput] = useState("1765369200");

  useEffect(() => {
    setUnixInput(String(Math.floor(Date.now() / 1000)));
  }, []);

  function run(fn: () => string) {
    setError("");
    try { setOutput(fn()); } catch (e) { setError(e instanceof Error ? e.message : "Failed."); }
  }

  async function hash(algo: "SHA-256" | "SHA-384" | "SHA-512") {
    setError("");
    const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(input));
    setOutput(Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join(""));
  }

  const parsedDec = Number.parseInt(numInput.trim(), 10);
  const unixMs = Number(unixInput) > 1e12 ? Number(unixInput) : Number(unixInput) * 1000;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <textarea rows={4} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-md border bg-background p-3 font-mono text-xs" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => run(() => utf8ToBase64(input))}>Base64 Encode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => base64ToUtf8(input))}>Base64 Decode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => encodeURIComponent(input))}>URL Encode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => decodeURIComponent(input))}>URL Decode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"))}>HTML Encode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => input.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"))}>HTML Decode</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => run(() => Array.from(input).map((c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`).join(""))}>Unicode Escape</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => void hash("SHA-256")}>SHA-256</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => void hash("SHA-512")}>SHA-512</Button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {output && <textarea readOnly rows={4} value={output} className="w-full rounded-md border bg-muted/40 p-3 font-mono text-xs" />}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 p-4 text-sm">
            <h2 className="font-semibold">Decimal / Binary / Hex Converter</h2>
            <Input value={numInput} onChange={(e) => setNumInput(e.target.value)} placeholder="Decimal integer" />
            {Number.isFinite(parsedDec) && (
              <div className="space-y-1 font-mono text-xs">
                <p>Binary: {parsedDec.toString(2)}</p>
                <p>Octal: {parsedDec.toString(8)}</p>
                <p>Hex: 0x{parsedDec.toString(16).toUpperCase()}</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2 p-4 text-sm">
            <h2 className="font-semibold">Unix Timestamp Converter</h2>
            <Input value={unixInput} onChange={(e) => setUnixInput(e.target.value)} placeholder="Unix seconds or ms" />
            {Number.isFinite(unixMs) && (
              <div className="space-y-1 font-mono text-xs">
                <p>UTC: {new Date(unixMs).toUTCString()}</p>
                <p>ISO: {new Date(unixMs).toISOString()}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
