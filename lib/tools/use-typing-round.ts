"use client";

import { useMemo, useRef, useState } from "react";
import { useToolDeadline } from "./use-tool-deadline";

const MIN_ELAPSED_SECONDS = 0.5;
type Round = { start: number; deadline: number; end?: number; reason?: "timeout" | "completed" };

function graphemes(text: string, language: string) {
  const normalized = text.normalize("NFC");
  return typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(language, { granularity: "grapheme" }).segment(normalized), ({ segment }) => segment)
    : Array.from(normalized);
}

export function useTypingRound(target: string, durationSec: number, language: string, onStart: () => void, onTimeout: () => void) {
  const [typed, setTyped] = useState("");
  const [round, setRound] = useState<Round>();
  const current = useRef<Round | undefined>(undefined);
  const expected = useMemo(() => graphemes(target, language), [target, language]);
  const actual = useMemo(() => graphemes(typed, language), [typed, language]);

  function finish(reason: "timeout" | "completed") {
    const active = current.current;
    if (!active || active.end !== undefined) return;
    const finished = { ...active, end: Math.min(Date.now(), active.deadline), reason };
    current.current = finished;
    setRound(finished);
    if (reason === "timeout") onTimeout();
  }

  const sampled = useToolDeadline(round && round.end === undefined ? round.deadline : null, () => finish("timeout"));
  const elapsed = round ? Math.max(MIN_ELAPSED_SECONDS, ((round.end ?? sampled ?? round.start) - round.start) / 1000) : 0;
  const remainingSec = round ? Math.max(0, Math.ceil((round.deadline - (round.end ?? sampled ?? round.start)) / 1000)) : durationSec;
  const correct = actual.reduce((total, character, index) => total + Number(character === expected[index]), 0);
  const cpm = elapsed ? Math.round(correct * 60 / elapsed) : 0;

  function enter(value: string, composing: boolean) {
    if (current.current?.end !== undefined) return;
    const now = Date.now();
    if (current.current && now >= current.current.deadline) {
      finish("timeout");
      return;
    }
    setTyped(value);
    if (composing || !value) return;
    if (!current.current) {
      onStart();
      const started = { start: now, deadline: now + durationSec * 1000 };
      current.current = started;
      setRound(started);
    }
    if (graphemes(value, language).length >= expected.length) finish("completed");
  }

  function reset() {
    current.current = undefined;
    setRound(undefined);
    setTyped("");
  }

  return {
    typed, actual, expected, enter, reset, correct, remainingSec,
    finished: round?.end !== undefined, reason: round?.reason, completedAt: round?.end,
    accuracy: actual.length ? correct * 100 / actual.length : 100,
    rawWpm: elapsed ? Math.round(actual.length * 12 / elapsed) : 0,
    netWpm: elapsed ? Math.round(correct * 12 / elapsed) : 0,
    cpm,
  };
}
