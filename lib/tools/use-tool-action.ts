"use client";

import { useRef, useState } from "react";

export function waitForToolPaint() {
  if (document.visibilityState !== "visible") return Promise.resolve();
  return new Promise<void>((resolve) => {
    const fallback = window.setTimeout(resolve, 100);
    window.requestAnimationFrame(() => {
      window.clearTimeout(fallback);
      window.setTimeout(resolve, 0);
    });
  });
}

export function useToolAction() {
  const [loading, setLoading] = useState(false);
  const running = useRef(false);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setLoading(true);
    try {
      await waitForToolPaint();
      await action();
    } finally {
      running.current = false;
      setLoading(false);
    }
  }

  return { loading, run };
}
