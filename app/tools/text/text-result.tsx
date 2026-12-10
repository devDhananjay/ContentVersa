"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useObjectUrl } from "../docverse/file-controls";

export function TextResult({ value, html = false }: { value: string; html?: boolean }) {
  const [status, setStatus] = useState("");
  const [file, setFile] = useState<Blob | null>(null);
  const url = useObjectUrl(file);

  useEffect(() => {
    setStatus("");
    setFile(html && value ? new Blob([value], { type: "text/html;charset=utf-8" }) : null);
  }, [html, value]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Select the result to copy it manually.");
    }
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-2 text-sm font-medium">
        <span>{html ? "HTML output" : "Result"}</span>
        <Textarea rows={html ? 8 : 5} value={value} readOnly spellCheck={false} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={!value} onClick={copy}>Copy result</Button>
        {url && <Button asChild><a href={url} download="converted-text.html">Download HTML</a></Button>}
      </div>
      {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
    </div>
  );
}
