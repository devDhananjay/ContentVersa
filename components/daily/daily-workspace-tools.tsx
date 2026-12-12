"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  Flame,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";

type NoteItem = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
};

const NOTES_KEY = "cv_daily_notes_v1";

export function OnlineNotepadTool() {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: "default-note",
      title: "Quick Note",
      body: "",
      updatedAt: new Date().toISOString(),
    },
  ]);
  const [activeId, setActiveId] = useState("default-note");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "online-notepad", module_hub: "dailyverse" });
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as NoteItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotes(parsed);
          setActiveId(parsed[0].id);
        }
      }
    } catch {
      // ignore
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const active = notes.find((n) => n.id === activeId) ?? notes[0];
  const filteredNotes = notes.filter((n) =>
    `${n.title} ${n.body}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function updateActive(patch: Partial<NoteItem>) {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === active.id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n,
      ),
    );
  }

  function createNote() {
    const id = `note-${Date.now().toString(36)}`;
    const next: NoteItem = {
      id,
      title: `Note ${notes.length + 1}`,
      body: "",
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [next, ...prev]);
    setActiveId(id);
  }

  function deleteActive() {
    if (notes.length <= 1) {
      updateActive({ title: "Quick Note", body: "" });
      return;
    }
    const remaining = notes.filter((n) => n.id !== active.id);
    setNotes(remaining);
    setActiveId(remaining[0].id);
  }

  function exportTxt(ext: "txt" | "md") {
    const content = ext === "md" ? `# ${active.title}\n\n${active.body}` : active.body;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(active.title || "note").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "online-notepad", module_hub: "dailyverse", format: ext });
  }

  async function importFile(file: File | undefined) {
    if (!file || file.size > 2 * 1024 * 1024) return;
    const text = await file.text();
    const id = `note-${Date.now().toString(36)}`;
    const title = file.name.replace(/\.[^.]+$/, "") || "Imported Note";
    setNotes((prev) => [{ id, title, body: text, updatedAt: new Date().toISOString() }, ...prev]);
    setActiveId(id);
  }

  const words = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;
  const chars = active.body.length;
  const lines = active.body ? active.body.split(/\r?\n/).length : 0;

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar notes list */}
        <div className="space-y-3 border-b pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <NotebookPen className="h-4 w-4 text-primary" />
              {isHi ? "मेरे नोट्स" : "My Notes"}
            </span>
            <Button type="button" size="sm" variant="outline" onClick={createNote} className="h-8 gap-1 px-2">
              <FilePlus2 className="h-3.5 w-3.5" /> New
            </Button>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? "नोट खोजें…" : "Filter notes…"}
              className="h-8 pl-8 text-xs"
            />
          </div>
          <ul className="max-h-56 space-y-1 overflow-auto">
            {filteredNotes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className={`w-full rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                    n.id === active.id
                      ? "border-primary bg-primary/10 font-semibold"
                      : "border-transparent hover:bg-muted"
                  }`}
                >
                  <p className="truncate">{n.title || "Untitled"}</p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {n.body.slice(0, 40) || "Empty note"}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
            <Upload className="h-3.5 w-3.5" />
            Import .txt / .md
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="sr-only"
              onChange={(e) => {
                void importFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>

        {/* Editor */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Input
              value={active.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              placeholder="Note title…"
              className="max-w-sm font-semibold"
              aria-label="Note title"
            />
            <span className="text-[11px] text-muted-foreground">
              {isHi ? "ब्राउज़र में ऑटो-सेव" : "Auto-saved locally"}
            </span>
          </div>

          <Textarea
            rows={12}
            value={active.body}
            onChange={(e) => updateActive({ body: e.target.value })}
            placeholder={
              isHi
                ? "यहाँ लिखना शुरू करें… आपके नोट्स ऑफलाइन और इस डिवाइस पर सेव रहते हैं।"
                : "Start typing… Your notes stay private on this device and work offline."
            }
            className="min-h-[260px] font-sans text-sm leading-relaxed"
            aria-label="Notepad editor"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{words} words · {chars} chars · {lines} lines</span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(active.body);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                  trackToolEvent("result_copied", { tool_slug: "online-notepad", module_hub: "dailyverse" });
                }}
              >
                {copied ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => exportTxt("txt")}>
                <Download className="mr-1 h-3.5 w-3.5" /> .TXT
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => exportTxt("md")}>
                <Download className="mr-1 h-3.5 w-3.5" /> .MD
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={deleteActive} className="text-destructive">
                <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** Safe recursive-descent math evaluator (no eval/Function). */
function evaluateMathExpression(expr: string): number {
  const tokens = expr
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replace(/\s+/g, "");
  if (!tokens) throw new Error("Empty expression");
  if (!/^[0-9+\-*/().%]+$/.test(tokens)) {
    throw new Error("Only numbers and + - * / ( ) % are allowed");
  }

  let pos = 0;
  function parseExpr(): number {
    let val = parseTerm();
    while (pos < tokens.length && (tokens[pos] === "+" || tokens[pos] === "-")) {
      const op = tokens[pos++];
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm(): number {
    let val = parseFactor();
    while (pos < tokens.length && (tokens[pos] === "*" || tokens[pos] === "/")) {
      const op = tokens[pos++];
      const rhs = parseFactor();
      if (op === "/" && rhs === 0) throw new Error("Cannot divide by zero");
      val = op === "*" ? val * rhs : val / rhs;
    }
    return val;
  }
  function parseFactor(): number {
    if (tokens[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (tokens[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    let val: number;
    if (tokens[pos] === "(") {
      pos++;
      val = parseExpr();
      if (tokens[pos] !== ")") throw new Error("Missing closing parenthesis");
      pos++;
    } else {
      const start = pos;
      while (pos < tokens.length && /[0-9.]/.test(tokens[pos])) pos++;
      if (start === pos) throw new Error("Unexpected token");
      val = Number(tokens.slice(start, pos));
      if (!Number.isFinite(val)) throw new Error("Invalid number");
    }
    if (tokens[pos] === "%") {
      pos++;
      val = val / 100;
    }
    return val;
  }

  const out = parseExpr();
  if (pos !== tokens.length) throw new Error("Invalid syntax");
  return out;
}

const CALC_HIST_KEY = "cv_smart_calc_hist_v1";

export function SmartCalculatorTool() {
  const [expr, setExpr] = useState("1250 + 18%");
  const [tape, setTape] = useState<Array<{ expr: string; result: string }>>([]);
  const [error, setError] = useState("");
  const [memory, setMemory] = useState(0);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "smart-calculator", module_hub: "dailyverse" });
    try {
      const raw = localStorage.getItem(CALC_HIST_KEY);
      if (raw) setTape(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const livePreview = useMemo(() => {
    try {
      // Handle handy Indian business pattern `A + B%` -> `A * (1 + B/100)`
      const pctMatch = expr.trim().match(/^(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)%$/);
      if (pctMatch) {
        const base = Number(pctMatch[1]);
        const pct = Number(pctMatch[3]);
        const val = pctMatch[2] === "+" ? base * (1 + pct / 100) : base * (1 - pct / 100);
        return { ok: true as const, value: val };
      }
      return { ok: true as const, value: evaluateMathExpression(expr) };
    } catch (e) {
      return { ok: false as const, message: e instanceof Error ? e.message : "Invalid expression" };
    }
  }, [expr]);

  function commitResult() {
    if (!livePreview.ok) {
      setError(livePreview.message);
      return;
    }
    setError("");
    const formatted = Number(livePreview.value.toFixed(6)).toString();
    const next = [{ expr, result: formatted }, ...tape].slice(0, 12);
    setTape(next);
    setExpr(formatted);
    try {
      localStorage.setItem(CALC_HIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    trackToolEvent("tool_completed", { tool_slug: "smart-calculator", module_hub: "dailyverse" });
  }

  const keys = [
    "7", "8", "9", "/",
    "4", "5", "6", "*",
    "1", "2", "3", "-",
    "0", ".", "%", "+",
  ];

  return (
    <Card>
      <CardContent className="grid gap-6 p-4 sm:p-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border bg-muted/30 p-4 text-right space-y-1">
            <Input
              value={expr}
              onChange={(e) => {
                setError("");
                setExpr(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitResult();
                }
              }}
              className="border-0 bg-transparent text-right font-mono text-lg shadow-none focus-visible:ring-0"
              aria-label="Calculator expression"
            />
            <p className="font-mono text-2xl font-bold text-primary">
              {livePreview.ok
                ? `= ${livePreview.value.toLocaleString("en-IN", { maximumFractionDigits: 6 })}`
                : "—"}
            </p>
          </div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}

          <div className="grid grid-cols-4 gap-2">
            <Button type="button" variant="outline" onClick={() => setExpr("")}>C</Button>
            <Button type="button" variant="outline" onClick={() => setExpr((e) => e.slice(0, -1))}>⌫</Button>
            <Button type="button" variant="outline" onClick={() => setExpr((e) => `${e}(`)}>(</Button>
            <Button type="button" variant="outline" onClick={() => setExpr((e) => `${e})`)}>)</Button>
            {keys.map((k) => (
              <Button
                key={k}
                type="button"
                variant={["/", "*", "-", "+"].includes(k) ? "secondary" : "outline"}
                onClick={() => setExpr((e) => `${e}${k}`)}
                className="font-mono text-base"
              >
                {k}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (livePreview.ok) setMemory((m) => m + livePreview.value);
              }}
            >
              M+
            </Button>
            <Button type="button" variant="outline" onClick={() => setExpr((e) => `${e}${memory}`)}>
              MR
            </Button>
            <Button type="button" variant="outline" onClick={() => setExpr((e) => `${e}+18%`)}>
              +18%
            </Button>
            <Button type="button" onClick={commitResult} className="font-mono text-base">
              =
            </Button>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border bg-muted/15 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Calculation Tape (M: {memory})
            </p>
            {tape.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTape([]);
                  localStorage.removeItem(CALC_HIST_KEY);
                }}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                Clear
              </button>
            )}
          </div>
          {tape.length === 0 ? (
            <p className="text-xs text-muted-foreground">Press = or Enter to save calculations to your local tape.</p>
          ) : (
            <ul className="max-h-72 space-y-1.5 overflow-auto font-mono text-xs">
              {tape.map((t, i) => (
                <li key={i} className="flex items-center justify-between gap-2 border-b pb-1">
                  <button type="button" onClick={() => setExpr(t.expr)} className="truncate text-muted-foreground hover:text-foreground">
                    {t.expr}
                  </button>
                  <button type="button" onClick={() => setExpr(t.result)} className="font-semibold text-primary">
                    {t.result}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

type TaskItem = {
  id: string;
  text: string;
  done: boolean;
  category: "task" | "grocery" | "goal" | "birthday";
  dueDate?: string;
};

type HabitItem = {
  id: string;
  name: string;
  streak: number;
  lastDoneDate: string;
};

const PLANNER_KEY = "cv_daily_planner_v1";

export function DailyPlannerTodoTool() {
  const [tab, setTab] = useState<"tasks" | "habits" | "journal">("tasks");
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [journal, setJournal] = useState("");
  const [newTask, setNewTask] = useState("");
  const [newCategory, setNewCategory] = useState<TaskItem["category"]>("task");
  const [newDue, setNewDue] = useState("");
  const [newHabit, setNewHabit] = useState("");
  const loaded = useRef(false);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "daily-planner-todo", module_hub: "dailyverse" });
    try {
      const raw = localStorage.getItem(PLANNER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { tasks?: TaskItem[]; habits?: HabitItem[]; journal?: string };
        if (parsed.tasks) setTasks(parsed.tasks);
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.journal) setJournal(parsed.journal);
      }
    } catch {
      // ignore
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(PLANNER_KEY, JSON.stringify({ tasks, habits, journal }));
    } catch {
      // ignore
    }
  }, [tasks, habits, journal]);

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks((prev) => [
      { id: Date.now().toString(36), text: newTask.trim(), done: false, category: newCategory, dueDate: newDue || undefined },
      ...prev,
    ]);
    setNewTask("");
    setNewDue("");
    trackToolEvent("tool_completed", { tool_slug: "daily-planner-todo", module_hub: "dailyverse" });
  }

  function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newHabit.trim()) return;
    setHabits((prev) => [...prev, { id: Date.now().toString(36), name: newHabit.trim(), streak: 0, lastDoneDate: "" }]);
    setNewHabit("");
  }

  function toggleHabitToday(id: string) {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        if (h.lastDoneDate === today) return h;
        return { ...h, streak: h.streak + 1, lastDoneDate: today };
      }),
    );
    trackToolEvent("tool_completed", { tool_slug: "habit-tracker", module_hub: "dailyverse" });
  }

  function exportPlanner() {
    const blob = new Blob([JSON.stringify({ tasks, habits, journal, exportedAt: new Date().toISOString() }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contentverse-daily-planner-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "daily-planner-todo", module_hub: "dailyverse", format: "json" });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-5 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant={tab === "tasks" ? "default" : "outline"} onClick={() => setTab("tasks")}>
                To-Do, Grocery, Goals &amp; Birthdays
              </Button>
              <Button type="button" size="sm" variant={tab === "habits" ? "default" : "outline"} onClick={() => setTab("habits")}>
                Habit Tracker
              </Button>
              <Button type="button" size="sm" variant={tab === "journal" ? "default" : "outline"} onClick={() => setTab("journal")}>
                Daily Journal
              </Button>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={exportPlanner}>
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export JSON
            </Button>
          </div>

          {tab === "tasks" && (
            <div className="space-y-4">
              <form onSubmit={addTask} className="grid gap-2 sm:grid-cols-[1fr_140px_140px_auto]">
                <Input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add task, grocery item, goal or birthday…"
                  required
                />
                <GlassSelect
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TaskItem["category"])}
                  className="h-10 px-2.5 text-sm"
                  aria-label="Category"
                >
                  <option value="task">Daily Task</option>
                  <option value="grocery">Grocery / Shop</option>
                  <option value="goal">Personal Goal</option>
                  <option value="birthday">Birthday / Event</option>
                </GlassSelect>
                <Input type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} aria-label="Due date" />
                <Button type="submit" className="gap-1"><Plus className="h-4 w-4" /> Add</Button>
              </form>

              {tasks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No items yet. Saved locally in your browser without login.</p>
              ) : (
                <ul className="space-y-2">
                  {tasks.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() =>
                            setTasks((prev) => prev.map((t) => (t.id === item.id ? { ...t, done: !t.done } : t)))
                          }
                          className="accent-primary"
                        />
                        <span className={item.done ? "line-through text-muted-foreground" : ""}>{item.text}</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px] capitalize">{item.category}</Badge>
                        {item.dueDate && <span className="text-xs text-muted-foreground">{item.dueDate}</span>}
                        <button
                          type="button"
                          onClick={() => setTasks((prev) => prev.filter((t) => t.id !== item.id))}
                          aria-label="Remove item"
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === "habits" && (
            <div className="space-y-4">
              <form onSubmit={addHabit} className="flex gap-2">
                <Input
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  placeholder="New daily habit (e.g. 30 min reading, 2L water)…"
                  required
                />
                <Button type="submit">Add Habit</Button>
              </form>
              {habits.length === 0 ? (
                <p className="text-sm text-muted-foreground">Add your first habit to start tracking daily streaks.</p>
              ) : (
                <ul className="space-y-2">
                  {habits.map((h) => {
                    const doneToday = h.lastDoneDate === today;
                    return (
                      <li key={h.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Flame className={`h-4 w-4 ${doneToday ? "text-amber-500" : "text-muted-foreground"}`} />
                          <span className="font-medium">{h.name}</span>
                          <Badge variant="outline">{h.streak} day streak</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button type="button" size="sm" variant={doneToday ? "secondary" : "default"} disabled={doneToday} onClick={() => toggleHabitToday(h.id)}>
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                            {doneToday ? "Done today" : "Mark today"}
                          </Button>
                          <button
                            type="button"
                            onClick={() => setHabits((prev) => prev.filter((x) => x.id !== h.id))}
                            aria-label="Delete habit"
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {tab === "journal" && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Private daily journal — saved locally on your device.</p>
              <Textarea
                rows={10}
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
                placeholder="Write today's reflections, wins, or plan for tomorrow…"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <aside className="rounded-xl border bg-muted/20 p-4 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
        <span>Need to track daily expenses, monthly bills, or subscription reminders? Manage them cleanly in MoneyVerse without duplicate entries.</span>
        <Link href="/moneyverse" className="font-semibold text-primary hover:underline">Open MoneyVerse →</Link>
      </aside>
    </div>
  );
}
