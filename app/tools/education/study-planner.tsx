"use client";

import { useState } from "react";
import { ToolCompletionControls, useToolCompletionAlert } from "@/components/tools/tool-completion-alert";
import { formatTimer, useCountdownTimer } from "@/lib/tools/use-countdown-timer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function StudyPlanner() {
  const alert = useToolCompletionAlert();
  const timer = useCountdownTimer(25 * 60, () => alert.notify("Study timer complete"), alert.prepareAudio);
  const [examName, setExamName] = useState("Board / Competitive Exam");
  const [examDate, setExamDate] = useState("2027-03-01");
  const [subject, setSubject] = useState("");
  const [hours, setHours] = useState("2");
  const [plan, setPlan] = useState<Array<{ subject: string; hours: string }>>([
    { subject: "Mathematics / Quantitative", hours: "2" },
    { subject: "English & Reading", hours: "1.5" },
  ]);
  const [cardFront, setCardFront] = useState("");
  const [cardBack, setCardBack] = useState("");
  const [cards, setCards] = useState<Array<{ q: string; a: string }>>([
    { q: "Article 32 of the Indian Constitution", a: "Right to Constitutional Remedies" },
  ]);
  const [flipped, setFlipped] = useState<number | null>(null);

  const daysLeft = Math.ceil((Date.parse(examDate) - Date.now()) / 86_400_000);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Pomodoro Focus Timer</h2>
            <p className="font-mono text-4xl font-bold tabular-nums">{formatTimer(timer.seconds)}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={timer.toggle}>{timer.running ? "Pause" : timer.done ? "Start again" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => timer.reset(25 * 60)}>25m Focus</Button>
              <Button type="button" variant="outline" onClick={() => timer.reset(5 * 60)}>5m Break</Button>
              <Button type="button" variant="outline" onClick={() => timer.reset()}>Reset</Button>
            </div>
            {timer.done && <p role="status" className="text-sm font-medium text-primary">{timer.setting === 300 ? "Break complete." : "Focus session complete."}</p>}
            <ToolCompletionControls alert={alert} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Exam Countdown</h2>
            <Input value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="Exam Name" />
            <Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            <p className="text-lg font-bold text-primary">
              {Number.isFinite(daysLeft) ? (daysLeft >= 0 ? `${daysLeft} day(s) remaining for ${examName}` : "Exam date has passed") : "Select a date"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-semibold">Daily Study Timetable</h2>
          <div className="flex flex-wrap gap-2">
            <Input className="max-w-xs" placeholder="Subject / Topic" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Input className="w-28" type="number" min="0.5" max="12" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} />
            <Button type="button" onClick={() => {
              if (!subject.trim()) return;
              setPlan((p) => [...p, { subject: subject.trim(), hours }]);
              setSubject("");
            }}>Add block</Button>
          </div>
          <ul className="space-y-1.5 text-sm">
            {plan.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between rounded border px-3 py-1.5">
                <span>{item.subject} — <strong>{item.hours} hrs</strong></span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setPlan((p) => p.filter((_, i) => i !== idx))}>×</Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-semibold">Flashcard Maker (Click a card to flip)</h2>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input placeholder="Question / Prompt" value={cardFront} onChange={(e) => setCardFront(e.target.value)} />
            <Input placeholder="Answer" value={cardBack} onChange={(e) => setCardBack(e.target.value)} />
            <Button type="button" onClick={() => {
              if (!cardFront.trim() || !cardBack.trim()) return;
              setCards((c) => [...c, { q: cardFront.trim(), a: cardBack.trim() }]);
              setCardFront("");
              setCardBack("");
            }}>Add card</Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setFlipped(flipped === idx ? null : idx)}
                className="rounded-xl border bg-muted/20 p-4 text-left transition-colors hover:border-primary"
              >
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{flipped === idx ? "Answer" : "Question"}</p>
                <p className="mt-1 font-medium text-sm">{flipped === idx ? c.a : c.q}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
