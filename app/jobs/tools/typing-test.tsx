"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PASSAGES = [
  "Public service portals help citizens submit forms, check application deadlines, and verify official notifications without relying on unverified intermediaries.",
  "Consistent daily reading improves comprehension speed, vocabulary retention, and accuracy during competitive examinations across India.",
];

export function TypingTest() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [startMs, setStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const target = PASSAGES[idx];

  useEffect(() => {
    if (!startMs || typed.length >= target.length) return;
    const id = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(id);
  }, [startMs, typed.length, target.length]);

  const elapsedSec = startMs ? Math.max(1, ((nowMs || Date.now()) - startMs) / 1000) : 0;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const accuracy = typed.length ? (correct / typed.length) * 100 : 100;
  const wpm = elapsedSec > 0 ? Math.round((correct / 5) / (elapsedSec / 60)) : 0;

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed select-none">{target}</p>
        <textarea
          rows={4}
          value={typed}
          aria-label="Type passage here"
          placeholder="Start typing the passage above — timer begins on your first keystroke."
          className="w-full rounded-md border bg-background p-3 text-sm"
          onChange={(e) => {
            if (!startMs) {
              const t = Date.now();
              setStartMs(t);
              setNowMs(t);
            }
            setTyped(e.target.value);
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-6 text-sm">
            <span>Speed: <strong>{wpm} WPM</strong></span>
            <span>Accuracy: <strong>{accuracy.toFixed(1)}%</strong></span>
            <span>Time: <strong>{Math.round(elapsedSec)}s</strong></span>
          </div>
          <Button type="button" variant="outline" onClick={() => {
            setIdx((i) => (i + 1) % PASSAGES.length);
            setTyped("");
            setStartMs(null);
            setNowMs(0);
          }}>
            Reset / Next passage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
