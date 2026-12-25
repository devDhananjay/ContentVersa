"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useState } from "react";
import { Award, Brain, Calculator, Check, Copy, Flame, Gamepad2, Grid3X3, RotateCcw, Share2, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { BRAIN_TEASERS, EN_WORDLE_BANK, GAMEVERSE_TRIVIA, HI_WORD_PUZZLES, SUDOKU_PUZZLES } from "@/lib/gameverse/games-data";

type GameTab = "trivia" | "wordle" | "hindiword" | "sudoku" | "2048" | "math" | "memory" | "teaser";

const STATS_KEY = "cv_gameverse_stats_v1";

interface GameStats {
  played: number;
  wins: number;
  streak: number;
  bestMath: number;
  best2048: number;
  badges: string[];
  history: Array<{ game: string; score: string; at: string }>;
}

const DEFAULT_STATS: GameStats = { played: 0, wins: 0, streak: 0, bestMath: 0, best2048: 0, badges: [], history: [] };

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const nonZero = row.filter((n) => n !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nonZero[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

function addRandomTile(grid: number[][]): number[][] {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (!empty.length) return grid;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  const copy = grid.map((r) => [...r]);
  copy[rr][cc] = Math.random() < 0.9 ? 2 : 4;
  return copy;
}

function makeInitial2048() {
  const g = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return addRandomTile(addRandomTile(g));
}

export function GameVerseArcade() {
  const [tab, setTab] = useState<GameTab>("trivia");
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const [copiedCard, setCopiedCard] = useState(false);

  // Daily countdown to midnight IST
  const [countdown, setCountdown] = useState("24h 00m");
  useEffect(() => {
    function tick() {
      const now = new Date();
      const istMs = now.getTime() + 330 * 60_000;
      const secsInDay = Math.floor((istMs / 1000) % 86400);
      const rem = 86400 - secsInDay;
      const h = Math.floor(rem / 3600);
      const m = Math.floor((rem % 3600) / 60);
      const s = rem % 60;
      setCountdown(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) setStats({ ...DEFAULT_STATS, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, []);

  function recordResult(game: string, score: string, won: boolean, extra?: Partial<GameStats>) {
    setStats((prev) => {
      const badges = new Set(prev.badges);
      badges.add("First Game Played");
      if (won) badges.add("Daily Winner");
      const nextStreak = won ? prev.streak + 1 : prev.streak;
      if (nextStreak >= 3) badges.add("3-Win Streak");
      if ((extra?.best2048 ?? prev.best2048) >= 256) badges.add("256+ Tile Master");

      const next: GameStats = {
        played: prev.played + 1,
        wins: prev.wins + (won ? 1 : 0),
        streak: nextStreak,
        bestMath: Math.max(prev.bestMath, extra?.bestMath ?? 0),
        best2048: Math.max(prev.best2048, extra?.best2048 ?? 0),
        badges: [...badges],
        history: [{ game, score, at: new Date().toLocaleTimeString("en-IN") }, ...prev.history].slice(0, 10),
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    trackToolEvent("tool_completed", { tool_slug: `gameverse-${game.toLowerCase().replace(/\s+/g, "-")}`, module_hub: "gameverse" });
  }

  // 1. Multi-category Trivia (India, GK, Cricket, Bollywood, City, Geo, History, Flag)
  const [triviaCat, setTriviaCat] = useState<string>("ALL");
  const [triviaAns, setTriviaAns] = useState<Record<string, number>>({});
  const filteredTrivia = useMemo(
    () => (triviaCat === "ALL" ? GAMEVERSE_TRIVIA : GAMEVERSE_TRIVIA.filter((t) => t.category === triviaCat)),
    [triviaCat],
  );

  // 2. English Word Puzzle (5 letters)
  const dailyWordIdx = Math.floor(Date.now() / 86_400_000) % EN_WORDLE_BANK.length;
  const targetWord = EN_WORDLE_BANK[dailyWordIdx];
  const [guesses, setGuesses] = useState<string[]>([]);
  const [wordGuess, setWordGuess] = useState("");
  const wordWon = guesses.includes(targetWord);

  // 3. Hindi Word Puzzle
  const hiPuzzle = HI_WORD_PUZZLES[Math.floor(Date.now() / 86_400_000) % HI_WORD_PUZZLES.length];
  const [hiGuess, setHiGuess] = useState("");
  const [hiChecked, setHiChecked] = useState(false);

  // 4. Sudoku — rotate through the puzzle bank by IST day
  const dailySudoku = SUDOKU_PUZZLES[Math.floor(Date.now() / 86_400_000) % SUDOKU_PUZZLES.length];
  const [sudokuGrid, setSudokuGrid] = useState<number[][]>(() => dailySudoku.puzzle.map((r) => [...r]));
  const [sudokuStatus, setSudokuStatus] = useState("");

  // 5. 2048
  const [grid2048, setGrid2048] = useState<number[][]>(() => makeInitial2048());
  const [score2048, setScore2048] = useState(0);

  function move2048(dir: "left" | "right" | "up" | "down") {
    let next = grid2048.map((r) => [...r]);
    let gained = 0;

    const rotateCW = (m: number[][]) => m[0].map((_, c) => m.map((r) => r[c]).reverse());
    const times = dir === "left" ? 0 : dir === "down" ? 1 : dir === "right" ? 2 : 3;
    for (let t = 0; t < times; t++) next = rotateCW(next);

    next = next.map((row) => {
      const res = slideRowLeft(row);
      gained += res.gained;
      return res.row;
    });

    for (let t = 0; t < (4 - times) % 4; t++) next = rotateCW(next);
    if (JSON.stringify(next) !== JSON.stringify(grid2048)) {
      next = addRandomTile(next);
      setGrid2048(next);
      const ns = score2048 + gained;
      setScore2048(ns);
      if (ns > stats.best2048) recordResult("2048", `${ns} pts`, true, { best2048: ns });
    }
  }

  // 6. Maths Challenge
  const [mathDiff, setMathDiff] = useState<"easy" | "medium" | "hard">("medium");
  const [mathProblem, setMathProblem] = useState<{ q: string; a: number }>({ q: "14 + 27", a: 41 });
  const [mathInput, setMathInput] = useState("");
  const [mathScore, setMathScore] = useState(0);

  function nextMathQuestion(diff = mathDiff) {
    const max = diff === "easy" ? 20 : diff === "medium" ? 60 : 150;
    const x = Math.floor(Math.random() * max) + 5;
    const y = Math.floor(Math.random() * max) + 3;
    const op = diff === "hard" && Math.random() > 0.5 ? "×" : Math.random() > 0.4 ? "+" : "-";
    const a = op === "+" ? x + y : op === "-" ? x - y : (x % 20 + 2) * (y % 15 + 2);
    const q = op === "×" ? `${(x % 20) + 2} × ${(y % 15) + 2}` : `${x} ${op} ${y}`;
    setMathProblem({ q, a });
    setMathInput("");
  }

  // 7. Memory Match
  const SYMBOLS = ["🪷", "🦚", "🏏", "🚂", "🏛️", "📚"];
  const [cards, setCards] = useState(() =>
    [...SYMBOLS, ...SYMBOLS].sort(() => Math.random() - 0.5).map((sym, idx) => ({ id: idx, sym, flipped: false, matched: false })),
  );
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const memoryDone = cards.every((c) => c.matched);

  function flipMemory(id: number) {
    if (pickedIds.length >= 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;
    const nextCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextPicked = [...pickedIds, id];
    setCards(nextCards);
    setPickedIds(nextPicked);

    if (nextPicked.length === 2) {
      const [a, b] = nextPicked.map((pid) => nextCards.find((c) => c.id === pid)!);
      if (a.sym === b.sym) {
        setTimeout(() => {
          setCards((cur) => cur.map((c) => (c.id === a.id || c.id === b.id ? { ...c, matched: true } : c)));
          setPickedIds([]);
        }, 300);
      } else {
        setTimeout(() => {
          setCards((cur) => cur.map((c) => (c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c)));
          setPickedIds([]);
        }, 650);
      }
    }
  }

  // 8. Brain Teasers
  const [teaserReveal, setTeaserReveal] = useState<Record<number, boolean>>({});

  const shareText = `ContentVerse GameVerse Scorecard:\nGames Played: ${stats.played} | Wins: ${stats.wins} | Streak: ${stats.streak}\n2048 Best: ${stats.best2048} | Math Best: ${stats.bestMath}\nPlay free at https://contentverse.co.in/gameverse`;

  return (
    <div className="space-y-6">
      {/* Stats & Daily Countdown */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap gap-3 text-xs">
            <Badge variant="secondary" className="gap-1"><Flame className="h-3.5 w-3.5 text-amber-500" /> Streak: {stats.streak}</Badge>
            <Badge variant="outline" className="gap-1"><Trophy className="h-3.5 w-3.5 text-primary" /> Wins: {stats.wins}/{stats.played}</Badge>
            <Badge variant="outline">Next Daily Challenge: {countdown} IST</Badge>
            {stats.badges.slice(0, 3).map((b) => (
              <Badge key={b} className="gap-1"><Award className="h-3 w-3" /> {b}</Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(shareText);
                setCopiedCard(true);
                setTimeout(() => setCopiedCard(false), 1500);
              }}
            >
              {copiedCard ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copiedCard ? "Copied" : "Share Scorecard"}
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">
                <Share2 className="mr-1.5 h-3.5 w-3.5" /> WhatsApp
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <nav aria-label="GameVerse games" className="flex flex-wrap gap-2">
        {(
          [
            ["trivia", "India / Cricket / Bollywood / Flag Quizzes"],
            ["wordle", "English Word Puzzle"],
            ["hindiword", "हिन्दी शब्द पहेली"],
            ["sudoku", "Sudoku"],
            ["2048", "2048 Puzzle"],
            ["math", "Maths Challenge"],
            ["memory", "Memory Match"],
            ["teaser", "Brain Teasers"],
          ] as Array<[GameTab, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "trivia" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-lg">
              <span className="inline-flex items-center gap-2"><Gamepad2 className="h-5 w-5 text-primary" /> Daily India &amp; GK Trivia</span>
              <GlassSelect aria-label="Quiz category" value={triviaCat} onChange={(e) => setTriviaCat(e.target.value)} className="h-9 px-3 text-xs">
                <option value="ALL">All Categories</option>
                {["India GK", "Cricket", "Bollywood", "Geography", "History", "Guess City", "Flag"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </GlassSelect>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredTrivia.map((item, idx) => {
              const picked = triviaAns[item.id];
              return (
                <div key={item.id} className="rounded-xl border p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm">{idx + 1}. {item.question}</p>
                    <Badge variant="outline" className="text-[10px] shrink-0">{item.category}</Badge>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.options.map((opt, oi) => {
                      const chosen = picked === oi;
                      const correct = picked !== undefined && oi === item.answer;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => {
                            if (picked !== undefined) return;
                            setTriviaAns((p) => ({ ...p, [item.id]: oi }));
                            recordResult(item.category, oi === item.answer ? "Correct" : "Miss", oi === item.answer);
                          }}
                          className={`rounded-lg border px-3 py-2 text-left text-xs ${
                            correct ? "border-emerald-500 bg-emerald-500/15 font-semibold" : chosen ? "border-rose-500 bg-rose-500/15" : "hover:border-primary"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && <p className="text-xs text-muted-foreground">{item.explanation}</p>}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {tab === "wordle" && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Daily 5-Letter Word Puzzle</CardTitle></CardHeader>
          <CardContent className="space-y-4 max-w-md">
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, rowIdx) => {
                const g = guesses[rowIdx] ?? "";
                return (
                  <div key={rowIdx} className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 5 }).map((__, colIdx) => {
                      const ch = g[colIdx] ?? "";
                      const exact = g && targetWord[colIdx] === ch;
                      const present = g && !exact && targetWord.includes(ch);
                      const cls = !g
                        ? "border-border"
                        : exact
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : present
                            ? "border-amber-500 bg-amber-500 text-white"
                            : "bg-muted text-muted-foreground";
                      return (
                        <div key={colIdx} className={`flex h-12 items-center justify-center rounded-lg border text-lg font-bold ${cls}`}>
                          {ch}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            {!wordWon && guesses.length < 6 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = wordGuess.trim().toUpperCase();
                  if (clean.length !== 5) return;
                  const next = [...guesses, clean];
                  setGuesses(next);
                  setWordGuess("");
                  if (clean === targetWord || next.length === 6) {
                    recordResult("Word Puzzle", `${next.length}/6`, clean === targetWord);
                  }
                }}
                className="flex gap-2"
              >
                <Input value={wordGuess} maxLength={5} onChange={(e) => setWordGuess(e.target.value.toUpperCase())} placeholder="5-letter guess (e.g. INDIA)" />
                <Button type="submit">Guess</Button>
              </form>
            ) : (
              <p className="text-sm font-semibold">
                {wordWon ? `Solved in ${guesses.length} tries!` : `Answer: ${targetWord}`}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "hindiword" && (
        <Card>
          <CardHeader><CardTitle className="text-lg">हिन्दी शब्द पहेली (Hindi Word Puzzle)</CardTitle></CardHeader>
          <CardContent className="space-y-4 max-w-md">
            <p className="text-sm text-muted-foreground">संकेत (Hint): <strong>{hiPuzzle.hint}</strong> ({hiPuzzle.chars.length} अक्षर)</p>
            <div className="flex gap-2">
              <Input value={hiGuess} onChange={(e) => { setHiGuess(e.target.value); setHiChecked(false); }} placeholder="हिन्दी शब्द लिखें..." />
              <Button
                type="button"
                onClick={() => {
                  setHiChecked(true);
                  recordResult("Hindi Word Puzzle", hiGuess.trim() === hiPuzzle.word ? "Solved" : "Try", hiGuess.trim() === hiPuzzle.word);
                }}
              >
                जांचें
              </Button>
            </div>
            {hiChecked && (
              <p className={`text-sm font-semibold ${hiGuess.trim() === hiPuzzle.word ? "text-emerald-600" : "text-amber-600"}`}>
                {hiGuess.trim() === hiPuzzle.word ? `बिल्कुल सही! "${hiPuzzle.word}"` : `फिर से प्रयास करें (संकेत: पहला अक्षर "${hiPuzzle.chars[0]}")`}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "sudoku" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="inline-flex items-center gap-2"><Grid3X3 className="h-5 w-5 text-primary" /> 9×9 Sudoku</span>
              <Button type="button" size="sm" variant="outline" onClick={() => { setSudokuGrid(dailySudoku.puzzle.map((r) => [...r])); setSudokuStatus(""); }}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Daily puzzle from a {SUDOKU_PUZZLES.length}-board bank (resets at midnight UTC day index).</p>
            <div className="grid max-w-sm grid-cols-9 gap-0.5 rounded-lg border bg-border p-0.5">
              {sudokuGrid.map((row, r) =>
                row.map((val, c) => {
                  const locked = dailySudoku.puzzle[r][c] !== 0;
                  return (
                    <input
                      key={`${r}-${c}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      readOnly={locked}
                      value={val === 0 ? "" : String(val)}
                      onChange={(e) => {
                        const n = Number(e.target.value.replace(/[^1-9]/g, "")) || 0;
                        setSudokuGrid((prev) => prev.map((rw, ri) => (ri === r ? rw.map((cv, ci) => (ci === c ? n : cv)) : rw)));
                        setSudokuStatus("");
                      }}
                      className={`h-9 w-full text-center text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-primary ${
                        locked ? "bg-muted font-bold" : "bg-background text-primary"
                      }`}
                    />
                  );
                }),
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const solved = sudokuGrid.every((row, r) => row.every((v, c) => v === dailySudoku.solution[r][c]));
                  setSudokuStatus(solved ? "Congratulations! Sudoku solved correctly." : "Some cells are empty or incorrect — keep going!");
                  if (solved) recordResult("Sudoku", "Solved", true);
                }}
              >
                Check Solution
              </Button>
              {sudokuStatus && <p className="text-xs font-medium">{sudokuStatus}</p>}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "2048" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span>2048 Number Puzzle — Score: {score2048}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => { setGrid2048(makeInitial2048()); setScore2048(0); }}>
                New Game
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-w-xs">
            <div className="grid grid-cols-4 gap-2 rounded-xl border bg-muted p-2">
              {grid2048.flat().map((val, i) => (
                <div
                  key={i}
                  className={`flex h-14 items-center justify-center rounded-lg font-extrabold text-sm ${
                    val === 0 ? "bg-background/60 text-transparent" : val >= 64 ? "bg-primary text-primary-foreground" : "bg-background border"
                  }`}
                >
                  {val || "."}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div />
              <Button type="button" size="sm" variant="outline" onClick={() => move2048("up")}>Up</Button>
              <div />
              <Button type="button" size="sm" variant="outline" onClick={() => move2048("left")}>Left</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => move2048("down")}>Down</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => move2048("right")}>Right</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "math" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="inline-flex items-center gap-2"><Calculator className="h-5 w-5 text-primary" /> Maths Speed Challenge</span>
              <GlassSelect aria-label="Difficulty" value={mathDiff} onChange={(e) => { const d = e.target.value as "easy" | "medium" | "hard"; setMathDiff(d); nextMathQuestion(d); }} className="h-9 px-3 text-xs">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </GlassSelect>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-w-sm">
            <p className="text-3xl font-extrabold">{mathProblem.q} = ?</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(mathInput) === mathProblem.a) {
                  const ns = mathScore + 1;
                  setMathScore(ns);
                  recordResult("Maths Challenge", `${ns} streak`, true, { bestMath: ns });
                  nextMathQuestion();
                } else {
                  setMathScore(0);
                  nextMathQuestion();
                }
              }}
              className="flex gap-2"
            >
              <Input type="number" value={mathInput} onChange={(e) => setMathInput(e.target.value)} placeholder="Answer" autoFocus />
              <Button type="submit">Submit</Button>
            </form>
            <p className="text-xs text-muted-foreground">Current Streak: <strong>{mathScore}</strong> · Personal Best: <strong>{stats.bestMath}</strong></p>
          </CardContent>
        </Card>
      )}

      {tab === "memory" && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Memory Pair Match</CardTitle></CardHeader>
          <CardContent className="space-y-4 max-w-sm">
            <div className="grid grid-cols-4 gap-2">
              {cards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => flipMemory(c.id)}
                  className={`flex h-16 items-center justify-center rounded-xl border text-2xl transition ${
                    c.flipped || c.matched ? "bg-primary/10 border-primary" : "bg-muted hover:border-primary"
                  }`}
                >
                  {c.flipped || c.matched ? c.sym : "?"}
                </button>
              ))}
            </div>
            {memoryDone && <p className="text-sm font-semibold text-emerald-600"><Sparkles className="mr-1 inline h-4 w-4" /> All pairs matched!</p>}
          </CardContent>
        </Card>
      )}

      {tab === "teaser" && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Brain className="h-5 w-5 text-primary" /> Daily Brain Teasers</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {BRAIN_TEASERS.map((bt, idx) => (
              <div key={idx} className="rounded-xl border p-4 space-y-2 text-sm">
                <p className="font-medium">{idx + 1}. {bt.q}</p>
                <Button type="button" size="sm" variant="outline" onClick={() => setTeaserReveal((r) => ({ ...r, [idx]: !r[idx] }))}>
                  {teaserReveal[idx] ? "Hide Answer" : "Reveal Answer"}
                </Button>
                {teaserReveal[idx] && <p className="text-xs font-semibold text-primary">{bt.a}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
