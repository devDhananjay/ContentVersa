"use client";

import { useEffect, useRef, useState } from "react";

export function useToolDeadline(deadline: number | null, onExpire: () => void) {
  const [sample, setSample] = useState<{ deadline: number; now: number }>();
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    if (deadline === null) return;
    let fired = false;
    function tick() {
      if (fired || deadline === null) return;
      const now = Date.now();
      setSample({ deadline, now });
      if (now >= deadline) {
        fired = true;
        expire.current();
      }
    }

    tick();
    const interval = window.setInterval(tick, 200);
    const timeout = window.setTimeout(tick, Math.max(0, deadline - Date.now()));
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [deadline]);

  return sample?.deadline === deadline ? sample.now : undefined;
}
