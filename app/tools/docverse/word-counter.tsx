"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { MAX_TEXT_LENGTH, textCounts } from "@/lib/tools/text-processing";

export function WordCounter() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const { words, characters, lines, sentences, paragraphs } = useMemo(() => textCounts(text), [text]);
  const [readingRate, setReadingRate] = useState("200");
  const [speakingRate, setSpeakingRate] = useState("130");
  const estimate = (rate: string) => Number(rate) >= 30 && Number(rate) <= 1000
    ? `${Math.ceil(words / Number(rate))} min` : "—";
  const counts = [
    { label: "Words", value: words },
    { label: "Characters", value: characters },
    { label: "Lines", value: lines },
    { label: "Sentences", value: sentences },
    { label: "Paragraphs", value: paragraphs },
    { label: "Reading time", value: estimate(readingRate) },
    { label: "Speaking time", value: estimate(speakingRate) },
  ];

  function replaceText(value: string) {
    setText(value);
    setStatus("");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Clipboard access is unavailable. Select the text to copy it manually.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <label className="block space-y-2 text-sm font-medium">
          <span>Enter or paste text</span>
          <Textarea rows={9} maxLength={MAX_TEXT_LENGTH} value={text} onChange={(e) => replaceText(e.target.value)} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium">
            <span>Reading speed (words per minute)</span>
            <Input type="number" min="30" max="1000" value={readingRate} onChange={(event) => setReadingRate(event.target.value)} />
          </label>
          <label className="block space-y-2 text-sm font-medium">
            <span>Speaking speed (words per minute)</span>
            <Input type="number" min="30" max="1000" value={speakingRate} onChange={(event) => setSpeakingRate(event.target.value)} />
          </label>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
          {counts.map(({ label, value }) => (
            <div key={label} className="rounded-lg border p-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!text} onClick={() => replaceText(text.toUpperCase())}>Uppercase</Button>
          <Button type="button" variant="outline" disabled={!text} onClick={() => replaceText(text.toLowerCase())}>Lowercase</Button>
          <Button type="button" disabled={!text} onClick={copy}>Copy text</Button>
          <Button type="button" variant="ghost" disabled={!text} onClick={() => { replaceText(""); setReadingRate("200"); setSpeakingRate("130"); }}>Clear</Button>
        </div>
        <p role="status" className={status ? "text-sm text-muted-foreground" : "sr-only"}>{status}</p>
      </CardContent>
    </Card>
  );
}
