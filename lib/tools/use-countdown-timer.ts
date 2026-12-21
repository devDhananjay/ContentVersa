"use client";

import { useRef, useState } from "react";
import { useToolDeadline } from "./use-tool-deadline";

export function useCountdownTimer(initialSeconds: number, onComplete: () => void, onStart: () => void) {
  const [setting, setSetting] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds * 1000);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const active = useRef<number | null>(null);

  function expire() {
    if (active.current === null) return;
    active.current = null;
    setDeadline(null);
    setRemaining(0);
    setDone(true);
    onComplete();
  }

  const sample = useToolDeadline(deadline, expire);

  function toggle() {
    const end = active.current;
    if (end !== null) {
      const left = end - Date.now();
      if (left <= 0) { expire(); return; }
      active.current = null;
      setRemaining(left);
      setDeadline(null);
    } else {
      const duration = done ? setting * 1000 : remaining;
      if (duration <= 0) return;
      onStart();
      active.current = Date.now() + duration;
      setRemaining(duration);
      setDeadline(active.current);
      setDone(false);
    }
  }

  function reset(seconds = setting) {
    active.current = null;
    setSetting(seconds);
    setDeadline(null);
    setRemaining(seconds * 1000);
    setDone(false);
  }

  return {
    running: deadline !== null, done, setting, toggle, reset,
    seconds: Math.max(0, Math.ceil((deadline !== null && sample !== undefined ? deadline - sample : remaining) / 1000)),
  };
}

export function formatTimer(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const parts = [minutes, seconds % 60].map((value) => String(value).padStart(2, "0"));
  return hours ? [hours, ...parts].join(":") : parts.join(":");
}
