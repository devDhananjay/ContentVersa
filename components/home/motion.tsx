"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Lightweight section wrapper without scroll-hidden opacity stalls or framer-motion overhead. */
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  variant?: "up" | "fade" | "scale";
}) {
  return <div className={className}>{children}</div>;
}

/** Thin accent bar showing how far the page has been scrolled (GPU transform, passive scroll). */
export function ScrollProgress() {
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-primary to-[hsl(var(--saffron))] will-change-transform motion-reduce:hidden"
    />
  );
}

export function Stagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function FloatingOrbs({ className }: { className?: string }) {
  return (
    <div
      className={cn("absolute inset-0 -z-10 overflow-hidden pointer-events-none", className)}
      aria-hidden
    >
      <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-br from-neon-blue/30 via-neon-purple/25 to-neon-pink/20 opacity-60 blur-3xl" />
      <div className="absolute top-32 left-[5%] h-64 w-64 rounded-full bg-neon-purple/25 blur-3xl" />
      <div className="absolute top-20 right-[8%] h-72 w-72 rounded-full bg-neon-cyan/20 blur-3xl" />
      <div className="absolute bottom-0 left-[20%] h-48 w-48 rounded-full bg-neon-pink/15 blur-3xl" />
    </div>
  );
}

export function AnimatedGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 -z-10 grid-noise opacity-25 pointer-events-none",
        className
      )}
    />
  );
}
