"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const EN_PASSAGES = [
  "Public service portals help citizens submit forms, check application deadlines, and verify official notifications without relying on unverified intermediaries. Careful reading of every clause prevents rejection during document verification.",
  "Consistent daily reading improves comprehension speed, vocabulary retention, and accuracy during competitive examinations across India. Practice typing steadily with correct posture before pushing for higher speed.",
];

const HI_PASSAGES = [
  "नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों में तेज़ी से सुधार होता है। सरकारी परीक्षाओं और कार्यालय के कार्यों में सही वर्तनी तथा मात्राओं का ध्यान रखना अत्यंत आवश्यक है।",
  "डिजिटल माध्यमों के बढ़ते उपयोग ने छात्रों और अभ्यर्थियों के लिए पढ़ाई, आवेदन और सूचना प्राप्त करना पहले से कहीं अधिक सरल बना दिया है।",
];

type TypingScoreEntry = {
  at: string;
  lang: "en" | "hi";
  durationSec: number;
  netWpm: number;
  rawWpm: number;
  accuracy: number;
};

const HIST_KEY = "cv_typing_history_v1";

export function TypingTest() {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [idx, setIdx] = useState(0);
  const [durationSec, setDurationSec] = useState(60);
  const [typed, setTyped] = useState("");
  const [startMs, setStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<TypingScoreEntry[]>([]);

  const pool = lang === "hi" ? HI_PASSAGES : EN_PASSAGES;
  const target = pool[idx % pool.length];

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "typing-speed-test", module_hub: "education" });
    try {
      const raw = localStorage.getItem(HIST_KEY);
      if (raw) setHistory(JSON.parse(raw) as TypingScoreEntry[]);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!startMs || finished) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      if ((t - startMs) / 1000 >= durationSec) {
        setFinished(true);
      }
    }, 200);
    return () => clearInterval(id);
  }, [startMs, finished, durationSec]);

  const elapsedSec = startMs
    ? Math.min(durationSec, Math.max(0.5, ((finished ? startMs + durationSec * 1000 : nowMs || Date.now()) - startMs) / 1000))
    : 0;
  const remainingSec = startMs ? Math.max(0, Math.ceil(durationSec - elapsedSec)) : durationSec;

  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const incorrect = Math.max(0, typed.length - correct);
  const accuracy = typed.length ? (correct / typed.length) * 100 : 100;
  const rawWpm = elapsedSec > 0 ? Math.round((typed.length / 5) / (elapsedSec / 60)) : 0;
  const netWpm = elapsedSec > 0 ? Math.max(0, Math.round((correct / 5) / (elapsedSec / 60))) : 0;

  useEffect(() => {
    if (!finished || typed.length === 0) return;
    const entry: TypingScoreEntry = {
      at: new Date().toLocaleString("en-IN"),
      lang,
      durationSec,
      netWpm,
      rawWpm,
      accuracy: Math.round(accuracy * 10) / 10,
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 8);
      try {
        localStorage.setItem(HIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    trackToolEvent("tool_completed", {
      tool_slug: "typing-speed-test",
      module_hub: "education",
      format: lang,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  function reset(nextLang = lang, nextIdx = idx) {
    setLang(nextLang);
    setIdx(nextIdx);
    setTyped("");
    setStartMs(null);
    setNowMs(0);
    setFinished(false);
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <Button type="button" size="sm" variant={lang === "en" ? "default" : "outline"} onClick={() => reset("en", 0)}>
              English (SSC/Court)
            </Button>
            <Button type="button" size="sm" variant={lang === "hi" ? "default" : "outline"} onClick={() => reset("hi", 0)}>
              Hindi (Unicode / Mangal)
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[15, 30, 60, 120].map((sec) => (
              <Button
                key={sec}
                type="button"
                size="sm"
                variant={durationSec === sec ? "default" : "outline"}
                onClick={() => {
                  setDurationSec(sec);
                  reset();
                }}
              >
                {sec}s
              </Button>
            ))}
            <Input
              type="number"
              min="10"
              max="600"
              value={durationSec}
              onChange={(e) => {
                setDurationSec(Math.max(10, Math.min(600, Number(e.target.value) || 60)));
                reset();
              }}
              className="h-8 w-20 text-xs"
              aria-label="Custom seconds"
            />
          </div>
        </div>

        {/* Highlighted passage */}
        <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed select-none">
          {[...target].map((ch, i) => {
            const cls =
              i >= typed.length
                ? "text-muted-foreground"
                : typed[i] === ch
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "bg-red-500/20 text-red-600 dark:text-red-400 underline";
            return (
              <span key={i} className={cls}>
                {ch}
              </span>
            );
          })}
        </p>

        <textarea
          rows={4}
          value={typed}
          disabled={finished}
          aria-label="Type passage here"
          placeholder={
            lang === "hi"
              ? "ऊपर दिए गए हिंदी अनुच्छेद को टाइप करना शुरू करें…"
              : "Start typing the passage above — timer begins on your first keystroke."
          }
          className="w-full rounded-md border bg-background p-3 text-sm"
          onChange={(e) => {
            if (finished) return;
            const val = e.target.value;
            if (!startMs) {
              const t = Date.now();
              setStartMs(t);
              setNowMs(t);
            }
            setTyped(val);
            if (val.length >= target.length) {
              setFinished(true);
            }
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <span>Net Speed: <strong className="text-primary">{netWpm} WPM</strong></span>
            <span>Raw: <strong>{rawWpm} WPM</strong></span>
            <span>Accuracy: <strong>{accuracy.toFixed(1)}%</strong></span>
            <span>Chars: <strong className="text-emerald-600">{correct}</strong> / <strong className="text-destructive">{incorrect}</strong> err</span>
            <span>Left: <strong>{remainingSec}s</strong></span>
          </div>
          <Button type="button" variant="outline" onClick={() => reset(lang, (idx + 1) % pool.length)}>
            Reset / Next passage
          </Button>
        </div>

        {history.length > 0 && (
          <div className="rounded-lg border bg-muted/20 p-3 text-xs space-y-1">
            <p className="font-semibold">Recent Typing Sessions (saved locally)</p>
            <ul className="space-y-1 text-muted-foreground">
              {history.map((h, i) => (
                <li key={i}>
                  {h.at} · {h.lang.toUpperCase()} ({h.durationSec}s) — <strong>{h.netWpm} WPM</strong> · {h.accuracy}% accuracy
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
