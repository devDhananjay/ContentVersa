"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Lightweight top bar that gives instant visual feedback on any internal link click. */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const hideRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (hideRef.current) window.clearTimeout(hideRef.current);
    setProgress(100);
    hideRef.current = window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 180);
  }, [pathname, searchParams]);

  useEffect(() => {
    const start = () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (hideRef.current) window.clearTimeout(hideRef.current);
      setActive(true);
      setProgress(24);
      timerRef.current = window.setInterval(() => {
        setProgress((prev) => (prev < 88 ? prev + Math.max(1, (90 - prev) * 0.14) : prev));
      }, 120);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = (event.target as Element | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || target.getAttribute("target") === "_blank" || target.hasAttribute("download")) {
        return;
      }
      try {
        const nextUrl = new URL(href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) return;
        start();
      } catch {
        // Ignore malformed hrefs.
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (hideRef.current) window.clearTimeout(hideRef.current);
    };
  }, []);

  if (!active && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-0.5 bg-transparent"
    >
      <div
        className="h-full bg-primary transition-[width,opacity] duration-150 ease-out"
        style={{ width: `${progress}%`, opacity: active ? 1 : 0 }}
      />
    </div>
  );
}
