"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bookmark,
  Calculator,
  CheckCircle2,
  Clock,
  ArrowRight,
  Flame,
  GraduationCap,
  Keyboard,
  RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToolCompletionControls, useToolCompletionAlert } from "@/components/tools/tool-completion-alert";
import { useTypingRound } from "@/lib/tools/use-typing-round";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  EXAM_QUESTION_BANK,
  EXAM_TRACKERS,
  SCHOLARSHIP_DIRECTORY,
  TYPING_PASSAGES,
  type ExamQuestion,
} from "@/lib/examverse/data";

type TabId = "calculators" | "typing" | "mock" | "planner" | "scholarships";

const TYPING_KEY = "cv_examverse_typing_v1";
const TYPING_STREAK_KEY = "cv_examverse_typing_streak_v1";
const QUIZ_BOOKMARKS_KEY = "cv_examverse_bookmarks_v1";
const QUIZ_WRONG_KEY = "cv_examverse_wrong_v1";
const APP_CHECKLIST_KEY = "cv_examverse_app_checklist_v1";

const EXAM_APP_CHECKLIST = [
  "Passport Photo resized to exact KB & pixels",
  "Signature cropped & resized on plain white paper",
  "Live Webcam / App Photo requirement checked",
  "Valid Govt Photo ID (Aadhaar / PAN / Voter ID)",
  "10th, 12th & Graduation Marksheets / Certificates",
  "Category / EWS / PwBD Certificate (if applicable)",
  "Application Fee Receipt & Final Submitted PDF saved",
];

export function ExamVerseWorkbench() {
  const [tab, setTab] = useState<TabId>("calculators");

  // 1. Score, Negative Marking, Percentile & Rank Estimator
  const [totalQ, setTotalQ] = useState(100);
  const [attemptedQ, setAttemptedQ] = useState(82);
  const [correctQ, setCorrectQ] = useState(68);
  const [posMark, setPosMark] = useState(2);
  const [negRatio, setNegRatio] = useState(0.25); // 1/4 of posMark
  const [totalCandidates, setTotalCandidates] = useState(500000);

  const wrongQ = Math.max(0, Math.min(attemptedQ, totalQ) - Math.min(correctQ, attemptedQ));
  const validCorrect = Math.min(correctQ, Math.min(attemptedQ, totalQ));
  const maxMarks = totalQ * posMark;
  const rawScore = validCorrect * posMark - wrongQ * posMark * negRatio;
  const scorePct = maxMarks > 0 ? Math.max(0, (rawScore / maxMarks) * 100) : 0;
  const accuracyPct = attemptedQ > 0 ? (validCorrect / attemptedQ) * 100 : 0;
  // Illustrative logistic approximation ONLY — clearly labeled as estimate
  const estPercentile = Math.min(99.99, Math.max(1, 100 / (1 + Math.exp(-(scorePct - 52) / 11))));
  const estRank = Math.max(1, Math.round(((100 - estPercentile) / 100) * totalCandidates));

  // SGPA multi-subject calculator
  const [creditsInput, setCreditsInput] = useState("4:9, 4:8, 3:9, 3:8, 2:10");
  const sgpaResult = useMemo(() => {
    const pairs = creditsInput
      .split(",")
      .map((s) => s.trim().split(":").map(Number))
      .filter(([c, g]) => Number.isFinite(c) && c > 0 && Number.isFinite(g) && g >= 0 && g <= 10);
    const totalCredits = pairs.reduce((a, [c]) => a + c, 0);
    const weighted = pairs.reduce((a, [c, g]) => a + c * g, 0);
    return {
      subjects: pairs.length,
      totalCredits,
      sgpa: totalCredits > 0 ? weighted / totalCredits : 0,
    };
  }, [creditsInput]);

  // 2. Typing Practice
  const [typingMode, setTypingMode] = useState<"en" | "hi_unicode" | "inscript" | "remington">("en");
  const [durationSec, setDurationSec] = useState(60);
  const [customMinutes, setCustomMinutes] = useState("3");
  const [passageIdx, setPassageIdx] = useState(0);
  const typingAlert = useToolCompletionAlert();
  const savedTyping = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const [typingHistory, setTypingHistory] = useState<
    Array<{ at: string; mode: string; durationSec: number; netWpm: number; cpm: number; accuracy: number }>
  >([]);
  const [typingStreak, setTypingStreak] = useState<{ count: number; lastDate: string }>({ count: 0, lastDate: "" });

  const passages = TYPING_PASSAGES[typingMode];
  const targetText = passages[passageIdx % passages.length];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TYPING_KEY);
      if (raw) setTypingHistory(JSON.parse(raw));
      const st = localStorage.getItem(TYPING_STREAK_KEY);
      if (st) setTypingStreak(JSON.parse(st));
    } catch {
      // ignore
    }
  }, []);

  const typing = useTypingRound(targetText, durationSec, typingMode === "en" ? "en" : "hi", typingAlert.prepareAudio,
    () => typingAlert.notify("ExamVerse typing time is up"));
  const { remainingSec, cpm, netWpm, accuracy: typingAccuracy, completedAt } = typing;
  const bestWpm = typingHistory.reduce((m, x) => Math.max(m, x.netWpm), 0);

  useEffect(() => {
    if (completedAt === undefined || !typing.actual.length || completedAt === savedTyping.current) return;
    savedTyping.current = completedAt;
    const rec = {
      at: new Date().toLocaleTimeString("en-IN"),
      mode: typingMode,
      durationSec,
      netWpm,
      cpm,
      accuracy: Math.round(typingAccuracy * 10) / 10,
    };
    setTypingHistory((prev) => {
      const next = [rec, ...prev].slice(0, 12);
      try {
        localStorage.setItem(TYPING_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    const todayIso = new Date().toISOString().slice(0, 10);
    setTypingStreak((prev) => {
      if (prev.lastDate === todayIso) return prev;
      const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      const next = { count: prev.lastDate === yesterday ? prev.count + 1 : 1, lastDate: todayIso };
      try { localStorage.setItem(TYPING_STREAK_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    trackToolEvent("tool_completed", { tool_slug: "examverse-typing", module_hub: "examverse", format: typingMode });
  }, [completedAt, typing.actual.length, typingMode, durationSec, netWpm, cpm, typingAccuracy]);

  function resetTyping(nextMode = typingMode, nextDuration = durationSec) {
    setTypingMode(nextMode);
    setDurationSec(nextDuration);
    typing.reset();
  }

  // 3. Mock Test, Subject Quiz, Bookmarks & Incorrect Revision
  const [subjectFilter, setSubjectFilter] = useState<string>("ALL");
  const [quizView, setQuizView] = useState<"all" | "bookmarked" | "incorrect">("all");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const b = localStorage.getItem(QUIZ_BOOKMARKS_KEY);
      const w = localStorage.getItem(QUIZ_WRONG_KEY);
      if (b) setBookmarks(JSON.parse(b));
      if (w) setWrongIds(JSON.parse(w));
    } catch {
      // ignore
    }
  }, []);

  const visibleQuestions = useMemo(() => {
    return EXAM_QUESTION_BANK.filter((q) => {
      if (subjectFilter !== "ALL" && q.subject !== subjectFilter) return false;
      if (quizView === "bookmarked" && !bookmarks.includes(q.id)) return false;
      if (quizView === "incorrect" && !wrongIds.includes(q.id)) return false;
      return true;
    });
  }, [subjectFilter, quizView, bookmarks, wrongIds]);

  function answerQuestion(q: ExamQuestion, optIdx: number) {
    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    if (optIdx !== q.correctIndex) {
      setWrongIds((prev) => {
        const next = prev.includes(q.id) ? prev : [...prev, q.id];
        try { localStorage.setItem(QUIZ_WRONG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
        return next;
      });
    } else {
      setWrongIds((prev) => {
        const next = prev.filter((id) => id !== q.id);
        try { localStorage.setItem(QUIZ_WRONG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
        return next;
      });
    }
  }

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem(QUIZ_BOOKMARKS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  // 4. Countdown & Study Timetable
  const [examName, setExamName] = useState("SSC CGL Tier-I 2027");
  const [examDate, setExamDate] = useState("2027-06-15");
  const [dailyHours, setDailyHours] = useState(6);
  const [appChecks, setAppChecks] = useState<Record<string, boolean>>({});
  const daysLeft = Math.max(0, Math.ceil((new Date(`${examDate}T00:00:00+05:30`).getTime() - Date.now()) / 86_400_000));

  useEffect(() => {
    try {
      const c = localStorage.getItem(APP_CHECKLIST_KEY);
      if (c) setAppChecks(JSON.parse(c));
    } catch { /* ignore */ }
  }, []);

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, { total: number; correct: number }>();
    for (const q of EXAM_QUESTION_BANK) {
      if (answers[q.id] === undefined) continue;
      const cur = map.get(q.subject) ?? { total: 0, correct: 0 };
      cur.total++;
      if (answers[q.id] === q.correctIndex) cur.correct++;
      map.set(q.subject, cur);
    }
    return [...map.entries()].map(([subject, s]) => ({
      subject,
      ...s,
      pct: Math.round((s.correct / s.total) * 100),
    }));
  }, [answers]);

  // 5. College & Scholarship Eligibility
  const [boardPct, setBoardPct] = useState(78);
  const [scholCat, setScholCat] = useState<string>("ALL");

  return (
    <div className="space-y-6">
      <nav aria-label="ExamVerse sections" className="flex flex-wrap gap-2">
        {(
          [
            ["calculators", "Score, SGPA & Rank Estimator"],
            ["typing", "Hindi & English Typing Practice"],
            ["mock", "Mock Tests, PYQs & Revision"],
            ["planner", "Countdown, Timetable & Trackers"],
            ["scholarships", "Scholarships & College Eligibility"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "calculators" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calculator className="h-5 w-5 text-primary" />
                Negative Marking, Score &amp; Percentile Estimator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium space-y-1"><span>Total Questions</span><Input type="number" min="1" value={totalQ} onChange={(e) => setTotalQ(Number(e.target.value) || 1)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Attempted Questions</span><Input type="number" min="0" max={totalQ} value={attemptedQ} onChange={(e) => setAttemptedQ(Number(e.target.value) || 0)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Correct Answers</span><Input type="number" min="0" max={attemptedQ} value={correctQ} onChange={(e) => setCorrectQ(Number(e.target.value) || 0)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Marks per Correct Answer</span><Input type="number" min="0.5" step="0.5" value={posMark} onChange={(e) => setPosMark(Number(e.target.value) || 1)} /></label>
                <label className="text-xs font-medium space-y-1">
                  <span>Negative Marking Rule</span>
                  <GlassSelect value={negRatio} onChange={(e) => setNegRatio(Number(e.target.value))} className="h-10 w-full px-3 text-sm">
                    <option value={0}>No Negative Marking (0)</option>
                    <option value={0.25}>1/4th (−25% of question mark)</option>
                    <option value={0.3333}>1/3rd (UPSC / RRB style)</option>
                    <option value={0.5}>1/2 (50% penalty)</option>
                  </GlassSelect>
                </label>
                <label className="text-xs font-medium space-y-1"><span>Total Applicants (for Rank Est.)</span><Input type="number" min="100" step="1000" value={totalCandidates} onChange={(e) => setTotalCandidates(Number(e.target.value) || 1000)} /></label>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border bg-primary/5 p-3">
                  <p className="text-xs text-muted-foreground">Net Score</p>
                  <p className="text-xl font-bold text-primary">{rawScore.toFixed(2)} / {maxMarks}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Accuracy &amp; Wrong</p>
                  <p className="font-semibold">{accuracyPct.toFixed(1)}% ({wrongQ} wrong)</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Indicative Percentile</p>
                  <p className="font-semibold">{estPercentile.toFixed(2)}%ile</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Indicative Rank</p>
                  <p className="font-semibold">~{estRank.toLocaleString("en-IN")}</p>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Limitation: Percentile and rank are indicative bell-curve estimates only. Actual ranks depend on paper difficulty, normalization across shifts, and official merit lists.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Semester SGPA Calculator &amp; Existing Calculators</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="block text-xs font-medium space-y-1">
                <span>Enter Credits:GradePoint pairs (comma-separated, e.g. <code>4:9, 3:8</code>)</span>
                <Input value={creditsInput} onChange={(e) => setCreditsInput(e.target.value)} />
              </label>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Subjects</p><p className="font-bold">{sgpaResult.subjects}</p></div>
                <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Total Credits</p><p className="font-bold">{sgpaResult.totalCredits}</p></div>
                <div className="rounded-lg border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">SGPA (10-pt)</p><p className="font-bold text-primary">{sgpaResult.sgpa.toFixed(2)}</p></div>
              </div>
              <div className="border-t pt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Specialized Student Calculators</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Link href="/jobs/tools/exam-age-eligibility" className="rounded-full border px-3 py-1.5 hover:border-primary">Exam Age Eligibility<InlineForwardArrow /></Link>
                  <Link href="/tools/education/cgpa-percentage" className="rounded-full border px-3 py-1.5 hover:border-primary">CGPA to Percentage<InlineForwardArrow /></Link>
                  <Link href="/tools/education/percentage-grade-marks" className="rounded-full border px-3 py-1.5 hover:border-primary">Percentage &amp; Marks<InlineForwardArrow /></Link>
                  <Link href="/tools/education/attendance-calculator" className="rounded-full border px-3 py-1.5 hover:border-primary">75% Attendance<InlineForwardArrow /></Link>
                  <Link href="/tools/docverse/exam-documents" className="rounded-full border px-3 py-1.5 hover:border-primary">Exam Photo &amp; Signature Maker<InlineForwardArrow /></Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "typing" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-lg">
              <span className="inline-flex items-center gap-2">
                <Keyboard className="h-5 w-5 text-primary" />
                Hindi &amp; English Exam Typing Practice
              </span>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline">Daily Target: 35+ WPM &amp; 95% Acc</Badge>
                <Badge variant="outline">Streak: {typingStreak.count}d</Badge>
                {bestWpm > 0 && <Badge variant="secondary">Personal Best: {bestWpm} WPM</Badge>}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["en", "English Typing"],
                    ["hi_unicode", "Hindi Unicode (Mangal)"],
                    ["inscript", "InScript Hindi"],
                    ["remington", "Remington / Kruti Practice"],
                  ] as const
                ).map(([m, label]) => (
                  <Button key={m} type="button" size="sm" variant={typingMode === m ? "default" : "outline"} onClick={() => resetTyping(m, durationSec)}>
                    {label}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[60, 120, 300, 600].map((sec) => (
                  <Button key={sec} type="button" size="sm" variant={durationSec === sec ? "default" : "outline"} onClick={() => resetTyping(typingMode, sec)}>
                    {sec / 60}m
                  </Button>
                ))}
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min="1"
                    max="30"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    className="h-8 w-16 text-xs"
                    aria-label="Custom minutes"
                  />
                  <Button type="button" size="sm" variant="outline" onClick={() => resetTyping(typingMode, Math.max(60, Math.min(1800, Math.round((Number(customMinutes) || 1) * 60))))}>
                    Set
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4 font-mono text-sm leading-relaxed select-none">
              {typing.expected.map((ch, i) => {
                const typedCh = typing.actual[i];
                const cls =
                  typedCh === undefined
                    ? i === typing.actual.length
                      ? "bg-primary/20 underline"
                      : ""
                    : typedCh === ch
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "bg-rose-500/20 text-rose-600 underline";
                return (
                  <span key={i} className={cls}>
                    {ch}
                  </span>
                );
              })}
            </div>

            <textarea
              rows={4}
              value={typing.typed}
              disabled={typing.finished}
              aria-label="Type exam passage"
              autoComplete="off"
              spellCheck={false}
              onCompositionStart={() => { composing.current = true; }}
              onCompositionEnd={(e) => { composing.current = false; typing.enter(e.currentTarget.value, false); }}
              onChange={(e) => typing.enter(e.target.value, composing.current)}
              placeholder="Start typing the passage above to begin the timer..."
              className="w-full rounded-lg border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />

            {typing.finished && <p role="status" className="rounded-xl border border-primary/25 bg-primary/5 p-3 text-sm">
              <strong>{typing.reason === "timeout" ? "Time’s up!" : "Passage complete."}</strong> {netWpm} WPM · {typingAccuracy.toFixed(1)}% accuracy
            </p>}
            <ToolCompletionControls alert={typingAlert} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Time Left</p><p className="text-lg font-bold">{remainingSec}s</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Net Speed</p><p className="text-lg font-bold text-primary">{netWpm} WPM</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Characters / Min</p><p className="text-lg font-bold">{cpm} CPM</p></div>
              <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Accuracy</p><p className="text-lg font-bold">{typingAccuracy.toFixed(1)}%</p></div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => resetTyping(typingMode, durationSec)}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Restart
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => { setPassageIdx((i) => i + 1); resetTyping(typingMode, durationSec); }}>
                Next Passage
              </Button>
            </div>

            {typingHistory.length > 0 && (
              <div className="space-y-1.5 border-t pt-3 text-xs">
                <p className="font-semibold">Top Speeds &amp; Recent Sessions (Device Leaderboard)</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[...typingHistory].sort((a, b) => b.netWpm - a.netWpm).slice(0, 6).map((h, i) => (
                    <div key={i} className="rounded-lg border p-2">
                      <span className="font-semibold">#{i + 1} · {h.netWpm} WPM</span> ({h.accuracy}% · {h.mode} · {h.durationSec}s)
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "mock" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-lg">
              <span>Subject-wise Mock Test, Bookmarks &amp; Incorrect Revision</span>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <Badge variant="outline">Bookmarked: {bookmarks.length}</Badge>
                <Badge variant="outline">To Revise: {wrongIds.length}</Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <GlassSelect
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="h-9 px-3 text-xs"
              >
                <option value="ALL">All Subjects ({EXAM_QUESTION_BANK.length})</option>
                {["Polity", "History", "Geography", "Economy", "Quantitative", "Reasoning", "Science", "Computer"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </GlassSelect>
              <div className="flex gap-1.5">
                <Button type="button" size="sm" variant={quizView === "all" ? "default" : "outline"} onClick={() => setQuizView("all")}>All</Button>
                <Button type="button" size="sm" variant={quizView === "bookmarked" ? "default" : "outline"} onClick={() => setQuizView("bookmarked")}>Bookmarked</Button>
                <Button type="button" size="sm" variant={quizView === "incorrect" ? "default" : "outline"} onClick={() => setQuizView("incorrect")}>Incorrect Revision</Button>
              </div>
            </div>

            {topicBreakdown.length > 0 && (
              <div className="rounded-xl border bg-muted/20 p-4 space-y-2 text-xs">
                <p className="font-semibold">Topic-Wise Performance Analysis</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {topicBreakdown.map((tb) => (
                    <div key={tb.subject} className="rounded-lg border bg-background p-2.5">
                      <div className="flex justify-between font-medium">
                        <span>{tb.subject}</span>
                        <span>{tb.correct}/{tb.total} ({tb.pct}%)</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${tb.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {visibleQuestions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No questions match this filter yet.</p>
            ) : (
              <div className="space-y-4">
                {visibleQuestions.map((q, idx) => {
                  const picked = answers[q.id];
                  const isBookmarked = bookmarks.includes(q.id);
                  return (
                    <div key={q.id} className="rounded-xl border p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <Badge variant="secondary" className="text-[10px]">{q.subject}</Badge>
                          <p className="text-sm font-medium">{idx + 1}. {q.question}</p>
                        </div>
                        <Button type="button" size="icon" variant="ghost" aria-label="Bookmark question" onClick={() => toggleBookmark(q.id)}>
                          <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current text-primary" : ""}`} />
                        </Button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const chosen = picked === oi;
                          const isCorrect = picked !== undefined && oi === q.correctIndex;
                          return (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => answerQuestion(q, oi)}
                              className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                                isCorrect
                                  ? "border-emerald-500 bg-emerald-500/15 font-semibold"
                                  : chosen
                                    ? "border-rose-500 bg-rose-500/15"
                                    : "hover:border-primary"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {picked !== undefined && (
                        <p className="text-xs text-muted-foreground">
                          <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-500" />
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "planner" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-primary" />
                Exam Countdown &amp; Daily Study Timetable
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-medium space-y-1"><span>Target Exam</span><Input value={examName} onChange={(e) => setExamName(e.target.value)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Exam Date</span><Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} /></label>
                <label className="text-xs font-medium space-y-1"><span>Daily Study Hours</span><Input type="number" min="1" max="16" value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value) || 4)} /></label>
              </div>
              <div className="rounded-xl border bg-primary/5 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{examName}</p>
                  <p className="text-2xl font-extrabold text-primary">{daysLeft} Days Remaining</p>
                </div>
                <Flame className="h-8 w-8 text-amber-500" />
              </div>
              <div className="space-y-2 text-xs">
                <p className="font-semibold">Suggested {dailyHours}-Hour Daily Split</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border p-2.5">Core Concepts &amp; Theory: <strong>{(dailyHours * 0.45).toFixed(1)} hrs</strong></div>
                  <div className="rounded-lg border p-2.5">Practice MCQs &amp; PYQs: <strong>{(dailyHours * 0.3).toFixed(1)} hrs</strong></div>
                  <div className="rounded-lg border p-2.5">Current Affairs &amp; GK: <strong>{(dailyHours * 0.15).toFixed(1)} hrs</strong></div>
                  <div className="rounded-lg border p-2.5">Revision &amp; Error Log: <strong>{(dailyHours * 0.1).toFixed(1)} hrs</strong></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Admit Card, Result &amp; Document Prep Trackers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {EXAM_TRACKERS.map((t) => (
                <div key={t.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs">
                  <span className="font-medium">{t.name}</span>
                  <div className="flex gap-2">
                    <Link href={t.docTool} className="text-primary hover:underline">Doc Prep<InlineForwardArrow /></Link>
                    <a href={t.portal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                      Official <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-2 text-xs">
                <Link href="/jobs/govt" className="rounded-full border px-3 py-1 hover:border-primary">Sarkari Jobs Hub<InlineForwardArrow /></Link>
                <Link href="/results" className="rounded-full border px-3 py-1 hover:border-primary">Board &amp; Exam Results<InlineForwardArrow /></Link>
              </div>
              <div className="border-t pt-3 space-y-2">
                <p className="text-xs font-semibold">Application Form Checklist</p>
                {EXAM_APP_CHECKLIST.map((item) => (
                  <label key={item} className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(appChecks[item])}
                      onChange={() => {
                        setAppChecks((prev) => {
                          const next = { ...prev, [item]: !prev[item] };
                          try { localStorage.setItem(APP_CHECKLIST_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                          return next;
                        });
                      }}
                    />
                    <span className={appChecks[item] ? "line-through text-muted-foreground" : ""}>{item}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "scholarships" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="h-5 w-5 text-primary" />
                Verified Indian Scholarship Directory
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <GlassSelect
                aria-label="Filter scholarship category"
                value={scholCat}
                onChange={(e) => setScholCat(e.target.value)}
                className="h-9 px-3 text-xs"
              >
                <option value="ALL">All Categories</option>
                {["School", "Undergraduate", "STEM / Girls", "SC/ST/OBC/Minority"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </GlassSelect>
              <div className="space-y-2.5">
                {SCHOLARSHIP_DIRECTORY.filter((s) => scholCat === "ALL" || s.category === scholCat).map((s) => (
                  <div key={s.id} className="rounded-lg border p-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm">{s.name}</p>
                      <Badge variant="outline">{s.category}</Badge>
                    </div>
                    <p className="text-muted-foreground">{s.authority} — {s.eligibility}</p>
                    <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                      Official Portal <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="h-5 w-5 text-primary" />
                College &amp; National Entrance Eligibility Quick Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <label className="block max-w-xs font-medium space-y-1">
                <span>Your Class 12 Aggregate Percentage (%)</span>
                <Input type="number" min="0" max="100" value={boardPct} onChange={(e) => setBoardPct(Number(e.target.value) || 0)} />
              </label>
              <div className="space-y-2">
                <div className="rounded-lg border p-3">
                  <p className="font-semibold">NITs / IIITs / GFTIs (JoSAA 75% General Criterion)</p>
                  <p className={boardPct >= 75 ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"}>
                    {boardPct >= 75 ? "Meets 75% Class 12 general benchmark (check top-20 percentile & category rules)." : "Below 75% general threshold (check 65% SC/ST or state top-20 percentile in JoSAA rules)."}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="font-semibold">NEET UG (PCB Aggregate Reference)</p>
                  <p className={boardPct >= 50 ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"}>
                    {boardPct >= 50 ? "Meets 50% General PCB benchmark (40% SC/ST/OBC per NMC/NTA rules)." : "Check category relaxation (40% SC/ST/OBC, 45% Gen-PwBD) in official NTA bulletin."}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="font-semibold">CUET UG &amp; University Admissions</p>
                  <p className="text-muted-foreground">Eligibility varies by participating university and subject domain mapping; check official CUET brochure.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
