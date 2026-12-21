"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToolCompletionControls, useToolCompletionAlert } from "@/components/tools/tool-completion-alert";
import { useLocale } from "@/components/i18n/use-dictionary";
import { useTypingRound } from "@/lib/tools/use-typing-round";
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
  const locale = useLocale();
  const hi = locale === "hi";
  const [lang, setLang] = useState<"en" | "hi">(locale);
  const [idx, setIdx] = useState(0);
  const [durationSec, setDurationSec] = useState(60);
  const [customSeconds, setCustomSeconds] = useState("60");
  const [history, setHistory] = useState<TypingScoreEntry[]>([]);
  const saved = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const alert = useToolCompletionAlert();
  const pool = lang === "hi" ? HI_PASSAGES : EN_PASSAGES;
  const target = pool[idx % pool.length];
  const timeUp = hi ? "समय पूरा हुआ!" : "Time’s up!";
  const round = useTypingRound(target, durationSec, lang, alert.prepareAudio, () => alert.notify(timeUp));
  const { completedAt, actual, netWpm, rawWpm, accuracy } = round;
  const best = history.filter((entry) => entry.lang === lang && entry.durationSec === durationSec)
    .reduce((max, entry) => Math.max(max, entry.netWpm), 0);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "typing-speed-test", module_hub: "education" });
    try {
      const entries: unknown = JSON.parse(localStorage.getItem(HIST_KEY) ?? "[]");
      if (Array.isArray(entries)) {
        setHistory(entries.filter((entry): entry is TypingScoreEntry => entry != null &&
          typeof entry.at === "string" && (entry.lang === "en" || entry.lang === "hi") &&
          Number.isFinite(entry.netWpm) && Number.isFinite(entry.rawWpm) &&
          Number.isFinite(entry.durationSec) && Number.isFinite(entry.accuracy)).slice(0, 8));
      }
    } catch { /* Local storage is optional. */ }
  }, []);

  useEffect(() => {
    if (completedAt === undefined || !actual.length || saved.current === completedAt) return;
    saved.current = completedAt;
    const entry: TypingScoreEntry = {
      at: new Date(completedAt).toLocaleString("en-IN"),
      lang, durationSec, netWpm, rawWpm, accuracy: Math.round(accuracy * 10) / 10,
    };
    const next = [entry, ...history].slice(0, 8);
    setHistory(next);
    try { localStorage.setItem(HIST_KEY, JSON.stringify(next)); } catch { /* Local storage is optional. */ }
    trackToolEvent("tool_completed", { tool_slug: "typing-speed-test", module_hub: "education", format: lang });
  }, [completedAt, actual.length, lang, durationSec, netWpm, rawWpm, accuracy, history]);

  function changeDuration(seconds: number) {
    setDurationSec(seconds);
    setCustomSeconds(String(seconds));
    round.reset();
  }

  const metrics = [
    { label: hi ? "सही गति" : "Net speed", value: `${netWpm} WPM` },
    { label: hi ? "कुल गति" : "Raw speed", value: `${rawWpm} WPM` },
    { label: hi ? "शुद्धता" : "Accuracy", value: `${accuracy.toFixed(1)}%` },
    { label: hi ? "गलत अक्षर" : "Mistakes", value: Math.max(0, actual.length - round.correct) },
  ];

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {([["en", "English"], ["hi", "हिंदी (Unicode / Mangal)"]] as const).map(([language, label]) => (
            <Button key={language} type="button" variant={lang === language ? "default" : "outline"} aria-pressed={lang === language}
              onClick={() => { setLang(language); setIdx(0); round.reset(); }}>{label}</Button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {[15, 30, 60, 120, 300].map((sec) => (
            <Button key={sec} type="button" variant={durationSec === sec ? "default" : "outline"} aria-pressed={durationSec === sec}
              onClick={() => changeDuration(sec)}>{sec >= 60 ? `${sec / 60}m` : `${sec}s`}</Button>
          ))}
          <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
            event.preventDefault();
            const seconds = Number(customSeconds);
            if (Number.isInteger(seconds) && seconds >= 10 && seconds <= 600) changeDuration(seconds);
          }}>
            <label className="grid gap-1 text-xs font-medium">
              {hi ? "कस्टम सेकंड" : "Custom seconds"}
              <Input type="number" min="10" max="600" required value={customSeconds} onChange={(event) => setCustomSeconds(event.target.value)} className="w-24" />
            </label>
            <Button type="submit" variant="outline">{hi ? "सेट करें" : "Set duration"}</Button>
          </form>
        </div>

        <div className="rounded-2xl border bg-muted/25 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium">{hi ? "बचा समय" : "Time remaining"}</p>
            <output aria-live="off" className="font-mono text-3xl font-semibold tabular-nums">{round.remainingSec}s</output>
          </div>
          <progress aria-label={hi ? "बचा समय" : "Time remaining"} className="h-2 w-full accent-primary" value={round.remainingSec} max={durationSec} />
        </div>

        <p lang={lang} className="rounded-xl border bg-card p-4 text-base leading-loose">
          {round.expected.map((character, index) => (
            <span key={index} className={index >= actual.length
              ? index === actual.length && !round.finished ? "rounded bg-muted underline" : "text-muted-foreground"
              : actual[index] === character ? "text-emerald-700 dark:text-emerald-400" : "bg-red-500/15 text-destructive underline"}>
              {character}
            </span>
          ))}
        </p>

        <textarea
          rows={4}
          value={round.typed}
          disabled={round.finished}
          lang={lang}
          aria-label={hi ? "अनुच्छेद यहाँ टाइप करें" : "Type passage here"}
          placeholder={hi ? "टाइप करते ही टाइमर शुरू होगा।" : "The timer starts when you begin typing."}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full rounded-xl border bg-background p-3 text-base"
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(event) => { composing.current = false; round.enter(event.currentTarget.value, false); }}
          onChange={(event) => round.enter(event.currentTarget.value, composing.current)}
        />

        {round.finished && (
          <p role="status" className="rounded-xl border border-primary/25 bg-primary/5 p-3 text-sm">
            <strong>{round.reason === "timeout" ? timeUp : hi ? "पैसेज पूरा हुआ।" : "Passage complete."}</strong>{" "}
            {hi ? `${netWpm} WPM, ${accuracy.toFixed(1)}% शुद्धता।` : `${netWpm} WPM at ${accuracy.toFixed(1)}% accuracy.`}
          </p>
        )}
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {metrics.map(({ label, value }) => (
            <div key={label} className="rounded-xl border p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={round.reset}>{hi ? "फिर से शुरू करें" : "Restart"}</Button>
          <Button type="button" variant="outline" onClick={() => { setIdx((idx + 1) % pool.length); round.reset(); }}>
            {hi ? "अगला पैसेज" : "Next passage"}
          </Button>
        </div>
        <ToolCompletionControls alert={alert} />
        {history.length > 0 && (
          <section className="space-y-2 rounded-xl border bg-muted/20 p-4 text-sm">
            <h2 className="font-semibold">{hi ? "हाल के टाइपिंग टेस्ट" : "Recent typing tests"}</h2>
            {best > 0 && <p>{hi ? "इसी भाषा और अवधि में सबसे अच्छी गति" : "Best for this language and duration"} · <strong>{best} WPM</strong></p>}
            <ul className="space-y-1 text-muted-foreground">
              {history.map((entry, index) => (
                <li key={`${entry.at}-${index}`}>{entry.at} · {entry.lang.toUpperCase()} · {entry.durationSec}s · <strong>{entry.netWpm} WPM</strong> · {entry.accuracy}%</li>
              ))}
            </ul>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
