"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const HTTP_CODES = [
  "200 OK", "201 Created", "204 No Content", "301 Moved Permanently", "302 Found", "304 Not Modified",
  "400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found", "429 Too Many Requests",
  "500 Internal Server Error", "502 Bad Gateway", "503 Service Unavailable",
];

export function ProgrammingWorkbench() {
  const [pattern, setPattern] = useState("\\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}\\b");
  const [flags, setFlags] = useState("gi");
  const [sample, setSample] = useState("Contact team@contentverse.co.in or support@example.com");
  const [jwtInput, setJwtInput] = useState("");
  const [codeInput, setCodeInput] = useState("SELECT id, title FROM blogs WHERE status = 'PUBLISHED' ORDER BY createdAt DESC;");
  const [codeOut, setCodeOut] = useState("");
  const [mdInput, setMdInput] = useState("# Release Checklist\n\n- Verify **canonical** tags\n- Test `JSON` formatting\n- Review *India* tools");
  const [uaInput, setUaInput] = useState("");
  const [cron, setCron] = useState("0 9 * * 1-5");

  const uaSummary = (() => {
    const s = uaInput.trim();
    if (!s) return "Paste a User-Agent string above to inspect browser/OS hints.";
    const os = /Windows/i.test(s) ? "Windows" : /Mac OS X|Macintosh/i.test(s) ? "macOS" : /Android/i.test(s) ? "Android" : /iPhone|iPad/i.test(s) ? "iOS" : /Linux/i.test(s) ? "Linux" : "Other OS";
    const browser = /Edg\//i.test(s) ? "Microsoft Edge" : /Chrome\//i.test(s) ? "Chrome / Chromium" : /Firefox\//i.test(s) ? "Firefox" : /Safari\//i.test(s) ? "Safari" : "Other Client";
    const mobile = /Mobile|Android|iPhone/i.test(s) ? "Mobile" : "Desktop / Bot";
    return `OS: ${os} · Client: ${browser} · Form factor: ${mobile}`;
  })();

  const regexMatches = (() => {
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
      const out: string[] = [];
      for (const m of sample.matchAll(re)) {
        out.push(m[0]);
        if (out.length >= 200) break;
      }
      return out;
    } catch (e) {
      return [`Invalid regex: ${e instanceof Error ? e.message : "error"}`];
    }
  })();

  const jwtDecoded = (() => {
    const parts = jwtInput.trim().split(".");
    if (parts.length < 2) return null;
    try {
      const decode = (s: string) => {
        const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        return JSON.stringify(JSON.parse(new TextDecoder().decode(bytes)), null, 2);
      };
      return { header: decode(parts[0]), payload: decode(parts[1]) };
    } catch {
      return { header: "Invalid JWT base64 segment", payload: "" };
    }
  })();

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Regex Tester</h2>
          <div className="grid gap-2 sm:grid-cols-[3fr_1fr]">
            <Input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Regex pattern" className="font-mono text-xs" />
            <Input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="Flags (gi)" className="font-mono text-xs" />
          </div>
          <textarea rows={3} value={sample} onChange={(e) => setSample(e.target.value)} className="w-full rounded-md border bg-background p-3 font-mono text-xs" />
          <p className="text-xs text-muted-foreground">Matches ({regexMatches.length}): {regexMatches.join(" · ") || "None"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">SQL / HTML / CSS / JS Formatter &amp; Minifier</h2>
          <textarea rows={4} value={codeInput} onChange={(e) => setCodeInput(e.target.value)} className="w-full rounded-md border bg-background p-3 font-mono text-xs" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => setCodeOut(codeInput.replace(/\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|LIMIT|INSERT INTO|UPDATE|SET)\b/gi, "\n$1").trim())}>Format SQL</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setCodeOut(codeInput.replace(/\s+/g, " ").replace(/>\s+</g, "><").trim())}>Minify HTML / CSS / JS</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setCodeOut(codeInput.replace(/;\s*/g, ";\n").replace(/\{\s*/g, " {\n  ").replace(/\}\s*/g, "\n}\n").trim())}>Format CSS / JS</Button>
          </div>
          {codeOut && <pre className="overflow-x-auto rounded border bg-muted/40 p-3 text-xs">{codeOut}</pre>}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">JWT Decoder (Browser-Only)</h2>
            <Input value={jwtInput} onChange={(e) => setJwtInput(e.target.value)} placeholder="Paste header.payload.signature" className="font-mono text-xs" />
            {jwtDecoded && (
              <pre className="max-h-48 overflow-auto rounded border bg-muted/40 p-2 text-xs">{jwtDecoded.header}\n{jwtDecoded.payload}</pre>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Cron Expression &amp; HTTP Reference</h2>
            <Input value={cron} onChange={(e) => setCron(e.target.value)} className="font-mono text-xs" />
            <p className="text-xs text-muted-foreground">Fields: minute ({cron.split(" ")[0] ?? "*"}) · hour ({cron.split(" ")[1] ?? "*"}) · dom ({cron.split(" ")[2] ?? "*"}) · month ({cron.split(" ")[3] ?? "*"}) · dow ({cron.split(" ")[4] ?? "*"})</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {HTTP_CODES.map((c) => <span key={c} className="rounded border px-2 py-0.5 text-[11px]">{c}</span>)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Markdown Editor &amp; Preview</h2>
            <textarea rows={5} value={mdInput} onChange={(e) => setMdInput(e.target.value)} className="w-full rounded border p-2 font-mono text-xs" />
            <div className="space-y-1 rounded border bg-muted/20 p-3 text-sm">
              {mdInput.split(/\r?\n/).map((line, i) => {
                if (line.startsWith("# ")) return <p key={i} className="text-lg font-bold">{line.slice(2)}</p>;
                if (line.startsWith("## ")) return <p key={i} className="text-base font-semibold">{line.slice(3)}</p>;
                if (line.startsWith("- ")) return <p key={i} className="pl-3">• {line.slice(2)}</p>;
                return <p key={i} className="text-muted-foreground">{line || "\u00A0"}</p>;
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">User-Agent Parser</h2>
            <Input value={uaInput} onChange={(e) => setUaInput(e.target.value)} placeholder="Mozilla/5.0 (Macintosh; Intel Mac OS X...)" className="font-mono text-xs" />
            <p className="text-sm">{uaSummary}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
