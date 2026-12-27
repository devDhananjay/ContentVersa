"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const COUNTDOWN_SECONDS = 10;
const RING_RADIUS = 14;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** After ~70% scroll, nudge reader to the next recommended article with a 10s circular countdown. */
export function NextUpPrompt({
  next,
}: {
  next: { slug: string; title: string } | null;
}) {
  const router = useRouter();
  const [show, setShow] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [remainingMs, setRemainingMs] = React.useState(COUNTDOWN_SECONDS * 1000);
  const navigatedRef = React.useRef(false);
  const promptRef = React.useRef<HTMLDivElement>(null);
  const visible = Boolean(next && show && !dismissed);

  React.useLayoutEffect(() => {
    if (!visible) return;
    const prompt = promptRef.current;
    if (!prompt) return;

    let lastAnchor: { left: number; top: number; width: number; vw: number; vh: number } | null = null;

    const update = () => {
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const share = document.querySelector<HTMLElement>("[data-sticky-whatsapp]");
      const r = share?.getBoundingClientRect();

      if (r && r.width > 0 && r.height > 0) {
        lastAnchor = { left: r.left, top: r.top, width: r.width, vw, vh };
      }

      if (!lastAnchor || lastAnchor.vw !== vw || lastAnchor.vh !== vh) {
        prompt.removeAttribute("style");
        return;
      }

      const scale =
        (prompt as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
      const mobile = !window.matchMedia("(min-width: 768px)").matches;
      let width = mobile ? Math.min(240 * scale, vw - 16) : Math.min(lastAnchor.width, 280 * scale);
      let left = mobile
        ? lastAnchor.left
        : lastAnchor.left + (lastAnchor.width - width) / 2;

      if (mobile) {
        const dock = document.querySelector<HTMLElement>(
          "[data-floating-obstacle][data-a11y-exclude]"
        );
        const d = dock?.getBoundingClientRect();
        if (
          d &&
          d.width > 0 &&
          d.height > 0 &&
          d.left > left &&
          lastAnchor.top - 8 > d.top
        ) {
          width = Math.min(width, d.left - left - 8);
        }
      }

      width = Math.min(width, vw - 16);
      left = Math.max(8, Math.min(left, vw - width - 8));

      const values = {
        left: `${left / scale}px`,
        right: "auto",
        bottom: `${(vh - lastAnchor.top + 8) / scale}px`,
        width: `${width / scale}px`,
        maxWidth: "none",
        margin: "0",
        transform: "none",
      };
      for (const [key, value] of Object.entries(values)) {
        const k = key as keyof typeof values;
        if (prompt.style[k] !== value) prompt.style[k] = value;
      }
    };

    update();
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    // Floating controls can appear, disappear, or animate while the countdown runs.
    const interval = window.setInterval(update, 200);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(interval);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, [visible]);

  React.useEffect(() => {
    setDismissed(false);
    setRemainingMs(COUNTDOWN_SECONDS * 1000);
    navigatedRef.current = false;
  }, [next?.slug]);

  React.useEffect(() => {
    if (!next) return;
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const pct = max > 0 ? (el.scrollTop / max) * 100 : 0;
      setShow(pct >= 70);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [next]);

  React.useEffect(() => {
    if (!next || !show || dismissed) {
      setRemainingMs(COUNTDOWN_SECONDS * 1000);
      return;
    }

    const start = Date.now();
    const totalMs = COUNTDOWN_SECONDS * 1000;

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const left = Math.max(0, totalMs - elapsed);
      setRemainingMs(left);
      if (left <= 0 && !navigatedRef.current) {
        navigatedRef.current = true;
        window.clearInterval(timer);
        router.push(`/blog/${next.slug}`);
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [next, show, dismissed, router]);

  if (!next || !show || dismissed) return null;

  const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));
  const progress = Math.max(0, Math.min(1, remainingMs / (COUNTDOWN_SECONDS * 1000)));
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return createPortal(
    <div
      ref={promptRef}
      data-next-up-prompt
      role="status"
      aria-live="polite"
      aria-label="Next up"
      className={cn(
        "fixed z-40 left-3 bottom-[calc(9rem+env(safe-area-inset-bottom,0px))] w-[min(15rem,calc(100vw-9.5rem))]",
        "md:left-1/2 md:-translate-x-1/2 md:bottom-24 md:w-64",
        "rounded-xl border border-border/70 bg-card/95 px-2 py-1.5 shadow-lg backdrop-blur-md"
      )}
    >
      <div className="flex items-center gap-2">
        <div
          className="relative flex h-7 w-7 shrink-0 items-center justify-center"
          aria-label={`${secondsLeft} seconds until next article`}
        >
          <svg className="h-7 w-7 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-muted/40"
            />
            <circle
              cx="18"
              cy="18"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="text-neon-purple transition-[stroke-dashoffset] duration-100 ease-linear"
            />
          </svg>
          <span className="absolute text-[10px] font-bold tabular-nums text-foreground">
            {secondsLeft}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <Link
              href={`/blog/${next.slug}`}
              title={next.title}
              className="min-w-0 flex-1 truncate text-xs font-semibold leading-4 text-foreground hover:underline"
            >
              {next.title}
            </Link>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Cancel auto-open next article"
              className="shrink-0 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-1.5 text-[10px] leading-4">
            <Link
              href={`/blog/${next.slug}`}
              className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap font-medium text-neon-purple hover:underline"
            >
              Continue reading
              <ArrowRight className="h-3 w-3 shrink-0" />
            </Link>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="shrink-0 whitespace-nowrap font-medium text-muted-foreground hover:text-foreground"
            >
              Stay here
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
