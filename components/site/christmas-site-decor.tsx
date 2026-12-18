"use client";

import * as React from "react";
import { isChristmasSeason } from "@/lib/season/festive";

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
 * Site-wide Christmas chrome: light snow.
 * Active through the Christmas season; swap for New Year style later.
 */
export function ChristmasSiteDecor() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [show, setShow] = React.useState(false);
  const [animate, setAnimate] = React.useState(false);

  React.useEffect(() => {
    if (!isChristmasSeason()) return;
    setShow(true);
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!reduceMq.matches);
    sync();
    return onMqChange(reduceMq, sync);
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

  if (!show || !animate) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden [-webkit-transform:translate3d(0,0,0)] [transform:translate3d(0,0,0)]"
      aria-hidden
      data-cv-festive="christmas-site"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
