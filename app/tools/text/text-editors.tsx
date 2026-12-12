"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { compareLines, MAX_COMPARE_LENGTH, MAX_TEXT_LENGTH, plainTextToHtml, transformations, transformText, type TextTransformation } from "@/lib/tools/text-processing";
import { TextResult } from "./text-result";

const selectClass = "h-10 w-full px-3 text-sm";

export function TextCleanup() {
  const [text, setText] = useState("");
  const [operation, setOperation] = useState<TextTransformation>("uppercase");
  const [find, setFind] = useState("");
  const [replacement, setReplacement] = useState("");
  const [value, setValue] = useState<string | null>(null);
  const [error, setError] = useState("");

  return (
    <form className="space-y-4" onChange={() => { setValue(null); setError(""); }} onSubmit={(event) => {
      event.preventDefault();
      try {
        setValue(transformText(text, operation, find, replacement));
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "Could not transform the text.");
      }
    }}>
      <label className="block space-y-2 text-sm font-medium">
        <span>Input text</span>
        <Textarea maxLength={MAX_TEXT_LENGTH} rows={8} required value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <label className="block max-w-sm space-y-2 text-sm font-medium">
        <span>Operation</span>
        <GlassSelect aria-label="Operation" className={selectClass} value={operation} onChange={(event) => setOperation(event.target.value as TextTransformation)}>
          {Object.entries(transformations).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </GlassSelect>
      </label>
      {operation === "replace" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium"><span>Find</span><Input maxLength={1000} required value={find} onChange={(event) => setFind(event.target.value)} /></label>
          <label className="block space-y-2 text-sm font-medium"><span>Replace with</span><Input maxLength={1000} value={replacement} onChange={(event) => setReplacement(event.target.value)} /></label>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!text}>Transform text</Button>
        <Button type="button" variant="outline" onClick={() => { setText(""); setFind(""); setReplacement(""); setValue(null); setError(""); }}>Reset</Button>
        {value && <Button type="button" variant="secondary" onClick={() => { setText(value.slice(0, MAX_TEXT_LENGTH)); setValue(null); }} disabled={value.length > MAX_TEXT_LENGTH}>Use result as input</Button>}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {value != null && (value ? <TextResult value={value} /> : <p role="status" className="text-sm text-muted-foreground">The result is empty.</p>)}
    </form>
  );
}

export function TextCompare() {
  const [original, setOriginal] = useState("");
  const [revised, setRevised] = useState("");
  const [lines, setLines] = useState<ReturnType<typeof compareLines> | null>(null);
  const [error, setError] = useState("");
  const labels = { unchanged: "Unchanged", removed: "Removed", added: "Added" };
  const symbols = { unchanged: " ", removed: "−", added: "+" };

  return (
    <form className="space-y-4" onChange={() => { setLines(null); setError(""); }} onSubmit={(event) => {
      event.preventDefault();
      try {
        setLines(compareLines(original, revised));
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "Could not compare the text.");
      }
    }}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-2 text-sm font-medium"><span>Original text</span><Textarea rows={8} maxLength={MAX_COMPARE_LENGTH} value={original} onChange={(event) => setOriginal(event.target.value)} /></label>
        <label className="block space-y-2 text-sm font-medium"><span>Revised text</span><Textarea rows={8} maxLength={MAX_COMPARE_LENGTH} value={revised} onChange={(event) => setRevised(event.target.value)} /></label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={!original && !revised}>Compare versions</Button>
        <Button type="button" variant="outline" onClick={() => { setOriginal(""); setRevised(""); setLines(null); setError(""); }}>Reset</Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {lines && (
        <div className="space-y-2">
          <p role="status" className="text-sm text-muted-foreground">
            {lines.filter(({ type }) => type === "added").length} added · {lines.filter(({ type }) => type === "removed").length} removed
          </p>
          <ol className="max-h-96 overflow-auto rounded-lg border font-mono text-sm" aria-label="Line differences">
            {lines.map((line, i) => (
              <li key={i} className={`flex min-h-6 gap-3 px-3 py-1 ${line.type === "added" ? "bg-emerald-500/15" : line.type === "removed" ? "bg-destructive/15" : ""}`}>
                <span aria-hidden="true" className="w-4 shrink-0">{symbols[line.type]}</span>
                <span className="sr-only">{labels[line.type]} </span>
                <span className="whitespace-pre-wrap break-all">{line.text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </form>
  );
}

export function HtmlConverter() {
  const [input, setInput] = useState("");
  const [markdown, setMarkdown] = useState(false);
  const [generated, setGenerated] = useState<string | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  return (
    <form className="space-y-4" onChange={() => setGenerated(null)} onSubmit={(event) => {
      event.preventDefault();
      setGenerated(markdown ? preview.current?.innerHTML ?? "" : plainTextToHtml(input));
    }}>
      <label className="block max-w-sm space-y-2 text-sm font-medium">
        <span>Input format</span>
        <GlassSelect aria-label="Input format" className={selectClass} value={markdown ? "markdown" : "text"} onChange={(event) => setMarkdown(event.target.value === "markdown")}>
          <option value="text">Plain text</option>
          <option value="markdown">Markdown</option>
        </GlassSelect>
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>Input text</span>
        <Textarea rows={8} maxLength={MAX_TEXT_LENGTH} required value={input} onChange={(event) => setInput(event.target.value)} />
      </label>
      {markdown && input && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Markdown preview</h2>
          <div ref={preview} inert className="prose prose-sm max-w-none overflow-auto break-words rounded-lg border p-4 dark:prose-invert">
            <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
              img: ({ alt }) => <span>{alt ? `[Image: ${alt}]` : "[Image]"}</span>,
            }}>{input}</Markdown>
          </div>
        </section>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={!input}>Convert to HTML</Button>
        <Button type="button" variant="outline" onClick={() => { setInput(""); setGenerated(null); }}>Reset</Button>
      </div>
      {generated != null && (generated ? <TextResult value={generated} html /> : <p role="status" className="text-sm text-muted-foreground">No HTML content to export.</p>)}
    </form>
  );
}
