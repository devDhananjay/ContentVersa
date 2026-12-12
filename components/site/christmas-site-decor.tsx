"use client";

import * as React from "react";
import { isChristmasSeason } from "@/lib/season/festive";
import { cn } from "@/lib/utils";

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  opacity: number;
  sway: number;
  swaySpeed: number;
  rot: number;
  rotSpeed: number;
};

const BAUBLES: { color: string; gloss: string; left: string; delay: string; size: string }[] = [
  { color: "#C62828", gloss: "#FFCDD2", left: "4%", delay: "0s", size: "1.85rem" },
  { color: "#F9A825", gloss: "#FFF59D", left: "14%", delay: "0.35s", size: "1.45rem" },
  { color: "#2E7D32", gloss: "#A5D6A7", left: "24%", delay: "0.7s", size: "1.7rem" },
  { color: "#1565C0", gloss: "#90CAF9", left: "34%", delay: "0.15s", size: "1.4rem" },
  { color: "#AD1457", gloss: "#F8BBD0", left: "44%", delay: "0.9s", size: "1.75rem" },
  { color: "#F9A825", gloss: "#FFF59D", left: "56%", delay: "0.45s", size: "1.5rem" },
  { color: "#C62828", gloss: "#FFCDD2", left: "68%", delay: "1.1s", size: "1.9rem" },
  { color: "#00695C", gloss: "#80CBC4", left: "80%", delay: "0.25s", size: "1.45rem" },
  { color: "#6A1B9A", gloss: "#E1BEE7", left: "90%", delay: "0.6s", size: "1.65rem" },
];

function onMqChange(mq: MediaQueryList, handler: () => void) {
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }
  mq.addListener(handler);
  return () => mq.removeListener(handler);
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  opacity: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(255,255,255,${opacity})`;
  ctx.fillStyle = `rgba(255,255,255,${Math.min(1, opacity + 0.15)})`;
  ctx.lineWidth = Math.max(0.75, r * 0.13);
  ctx.lineCap = "round";
  for (let a = 0; a < 6; a++) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.3, -r * 0.76);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.3, -r * 0.76);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.12);
  ctx.lineTo(r * 0.12, 0);
  ctx.lineTo(0, r * 0.12);
  ctx.lineTo(-r * 0.12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Site-wide Christmas chrome: hanging jhalar under the header + light snow.
 * Active through the Christmas season; swap for New Year style later.
 */
export function ChristmasSiteDecor() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [show, setShow] = React.useState(false);
  const [animate, setAnimate] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(true);

  React.useEffect(() => {
    if (!isChristmasSeason()) return;
    setShow(true);
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const deskMq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      setAnimate(!reduceMq.matches);
      setIsDesktop(deskMq.matches);
    };
    sync();
    const offR = onMqChange(reduceMq, sync);
    const offD = onMqChange(deskMq, sync);
    return () => {
      offR();
      offD();
    };
  }, []);

  React.useEffect(() => {
    if (!show || !animate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    let alive = true;

    const countFor = () => (window.innerWidth < 768 ? 18 : window.innerWidth < 1024 ? 32 : 48);

    const spawn = (partial = false): Flake => {
      const r = 2.4 + Math.random() * 4.8;
      return {
        x: Math.random() * Math.max(w, 1),
        y: partial ? Math.random() * Math.max(h, 1) : -12 - Math.random() * 40,
        r,
        speed: 0.25 + Math.random() * 0.65 + r * 0.02,
        drift: (Math.random() - 0.5) * 0.3,
        opacity: 0.35 + Math.random() * 0.45,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.014,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: countFor() }, () => spawn(true));
    };

    const draw = () => {
      if (!alive) return;
      const dark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.sway) * (0.3 + f.r * 0.05);
        if (f.y > h + 12) Object.assign(f, spawn(false));
        if (f.x < -12) f.x = w + 6;
        if (f.x > w + 12) f.x = -6;
        drawSnowflake(
          ctx,
          f.x,
          f.y,
          dark ? f.r * 1.05 : f.r,
          f.rot,
          dark ? Math.min(1, f.opacity + 0.15) : f.opacity,
        );
      }
      raf = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize, { passive: true });
    return () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [show, animate]);

  if (!show) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden [-webkit-transform:translate3d(0,0,0)] [transform:translate3d(0,0,0)]"
      aria-hidden
      data-cv-festive="christmas-site"
    >
      {animate ? (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      ) : null}

      {/* Jhalar sits just under the fixed header */}
      <div
        className="absolute left-0 right-0 top-[var(--site-header-offset,4.5rem)]"
        data-cv-festive="christmas-jhalar"
      >
        <svg
          className="h-12 w-full opacity-95 md:h-14"
          viewBox="0 0 1200 70"
          preserveAspectRatio="none"
        >
          <path
            d="M0 14 Q 100 40 200 14 T 400 14 T 600 14 T 800 14 T 1000 14 T 1200 14"
            fill="none"
            stroke="rgba(80,60,40,0.4)"
            strokeWidth="2"
          />
          {[70, 160, 260, 350, 450, 540, 640, 730, 830, 920, 1020, 1110].map((x, i) => (
            <g key={x}>
              <line
                x1={x}
                y1={i % 2 === 0 ? 18 : 26}
                x2={x}
                y2={i % 2 === 0 ? 30 : 38}
                stroke="rgba(80,60,40,0.45)"
                strokeWidth="1.5"
              />
              <circle
                className={animate ? "cv-xmas-glow" : undefined}
                style={{ animationDelay: `${(i % 6) * 0.28}s` }}
                cx={x}
                cy={i % 2 === 0 ? 36 : 44}
                r="4.5"
                fill={["#F9A825", "#EF5350", "#66BB6A", "#42A5F5", "#FFD54F", "#EC407A"][i % 6]}
              />
            </g>
          ))}
        </svg>

        {BAUBLES.map((b, i) => (
          <div
            key={i}
            className={cn(
              "absolute top-8 md:top-9",
              animate && "cv-xmas-swing",
              !isDesktop && i > 4 && "hidden",
            )}
            style={{
              left: b.left,
              animationDelay: b.delay,
              width: b.size,
              height: `calc(${b.size} + 1rem)`,
            }}
          >
            <span className="mx-auto block h-2.5 w-px bg-stone-500/50" />
            <SiteBauble color={b.color} gloss={b.gloss} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SiteBauble({
  color,
  gloss,
}: {
  color: string;
  gloss: string;
}) {
  const uid = React.useId().replace(/:/g, "");
  const gradId = `site-bauble-${uid}`;
  return (
    <svg viewBox="0 0 64 72" className="mx-auto block drop-shadow-md">
      <rect x="26" y="2" width="12" height="10" rx="2" fill="#F9A825" />
      <path d="M20 12h24v6H20z" fill="#D4A017" />
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor={gloss} />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor="#1a1a1a" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="42" r="22" fill={`url(#${gradId})`} />
      <ellipse cx="24" cy="32" rx="7" ry="10" fill="white" opacity="0.35" />
    </svg>
  );
}
