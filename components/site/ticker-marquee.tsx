"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function TickerMarquee({ children, speed }: {
  children: (duplicate: boolean) => ReactNode;
  speed: number;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const holdUntil = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content || hovered || focused) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => { cycleWidth = content.getBoundingClientRect().width; };
    let cycleWidth = 0;
    let frame = 0;
    let previousTime = 0;
    let position = viewport.scrollLeft;
    let lastPosition = position;
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(content);

    const move = (time: number) => {
      if (previousTime && time >= holdUntil.current && cycleWidth > 0) {
        if (Math.abs(viewport.scrollLeft - lastPosition) > 1) position = viewport.scrollLeft;
        position = (position + Math.min(time - previousTime, 48) * speed / 1000) % cycleWidth;
        viewport.scrollLeft = position;
        lastPosition = viewport.scrollLeft;
      }
      previousTime = time;
      frame = window.requestAnimationFrame(move);
    };
    const sync = () => {
      window.cancelAnimationFrame(frame);
      previousTime = 0;
      if (!motion.matches && document.visibilityState === "visible") frame = window.requestAnimationFrame(move);
    };
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [focused, hovered, speed]);

  return (
    <div
      ref={viewportRef}
      data-ticker-track=""
      className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onTouchStart={() => { holdUntil.current = Infinity; }}
      onTouchEnd={() => { holdUntil.current = performance.now() + 3000; }}
      onTouchCancel={() => { holdUntil.current = performance.now() + 3000; }}
    >
      <div className="flex w-full">
        <div ref={contentRef} className="flex min-w-full shrink-0 items-center justify-around gap-2 pr-2">
          {children(false)}
        </div>
        <div aria-hidden="true" className="flex min-w-full shrink-0 items-center justify-around gap-2 pr-2 motion-reduce:hidden">
          {children(true)}
        </div>
      </div>
    </div>
  );
}
