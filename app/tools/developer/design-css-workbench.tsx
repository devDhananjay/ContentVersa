"use client";

import { requestToolDownload } from "@/lib/tools/download-client";
import { GlassSelect } from "@/components/ui/glass-select";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function hexToRgb(hex: string) {
  const m = hex.replace("#", "").match(/^([0-9a-f]{6})$/i);
  if (!m) return { r: 0, g: 0, b: 0 };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function luminance({ r, g, b }: { r: number; g: number; b: number }) {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function DesignCssWorkbench() {
  const [fg, setFg] = useState("#0f172a");
  const [bg, setBg] = useState("#f8fafc");
  const [radius, setRadius] = useState(16);
  const [shadowBlur, setShadowBlur] = useState(24);
  const [gradStart, setGradStart] = useState("#2563eb");
  const [gradEnd, setGradEnd] = useState("#10b981");
  const [layoutMode, setLayoutMode] = useState<"flex" | "grid">("flex");
  const [justify, setJustify] = useState("space-between");
  const [gridCols, setGridCols] = useState(3);
  const [layoutGap, setLayoutGap] = useState(12);
  const [svgCode, setSvgCode] = useState('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#2563eb"/><path d="M22 33l7 7 14-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>');
  const [favText, setFavText] = useState("CV");
  const [favBg, setFavBg] = useState("#0f172a");
  const favCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const rgbFg = hexToRgb(fg);
  const hslFg = rgbToHsl(rgbFg.r, rgbFg.g, rgbFg.b);
  const l1 = luminance(rgbFg);
  const l2 = luminance(hexToRgb(bg));
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  const palette = [15, 35, 50, 70, 88].map((light) => `hsl(${hslFg.h}, ${Math.max(20, hslFg.s)}%, ${light}%)`);
  const cssSnippet = `border-radius: ${radius}px;\nbox-shadow: 0 10px ${shadowBlur}px rgba(15, 23, 42, 0.18);\nbackground: linear-gradient(135deg, ${gradStart}, ${gradEnd});`;
  const layoutCss = layoutMode === "flex"
    ? `display: flex;\njustify-content: ${justify};\nalign-items: center;\ngap: ${layoutGap}px;`
    : `display: grid;\ngrid-template-columns: repeat(${gridCols}, minmax(0, 1fr));\ngap: ${layoutGap}px;`;

  const safeSvg = /<script|on[a-z]+\s*=|javascript:/i.test(svgCode) ? "" : svgCode;

  function downloadFavicon(size: number) {
    const canvas = favCanvasRef.current || document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = favBg;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${Math.round(size * 0.45)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(favText.slice(0, 3) || "CV", size / 2, size / 2 + size * 0.03);
    void requestToolDownload(canvas.toDataURL("image/png"), `favicon-${size}x${size}.png`);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="font-semibold">Color Converter (HEX / RGB / HSL), Palette &amp; WCAG Contrast</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-3 text-sm">
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
              <span>Foreground: <code>{fg}</code> · rgb({rgbFg.r}, {rgbFg.g}, {rgbFg.b}) · hsl({hslFg.h}, {hslFg.s}%, {hslFg.l}%)</span>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
              <span>Background: <code>{bg}</code></span>
            </label>
          </div>
          <div className="rounded-lg border p-4" style={{ backgroundColor: bg, color: fg }}>
            <p className="font-semibold">Sample Preview Text — Contrast Ratio: {ratio.toFixed(2)} : 1</p>
            <p className="text-xs">{ratio >= 7 ? "Passes WCAG AAA & AA" : ratio >= 4.5 ? "Passes WCAG AA (Normal Text)" : ratio >= 3 ? "Passes WCAG AA (Large Text only)" : "Fails WCAG AA contrast"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {palette.map((c) => (
              <div key={c} className="flex items-center gap-1.5 rounded border px-2 py-1 text-xs">
                <span className="inline-block h-4 w-4 rounded" style={{ backgroundColor: c }} />
                <code>{c}</code>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="font-semibold">CSS Gradient, Border-Radius &amp; Box-Shadow Generator</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="space-y-1 text-xs"><span>Radius ({radius}px)</span><Input type="range" min="0" max="64" value={radius} onChange={(e) => setRadius(Number(e.target.value))} /></label>
            <label className="space-y-1 text-xs"><span>Shadow Blur ({shadowBlur}px)</span><Input type="range" min="0" max="60" value={shadowBlur} onChange={(e) => setShadowBlur(Number(e.target.value))} /></label>
            <label className="flex items-center gap-2 text-xs"><input type="color" value={gradStart} onChange={(e) => setGradStart(e.target.value)} /> Start</label>
            <label className="flex items-center gap-2 text-xs"><input type="color" value={gradEnd} onChange={(e) => setGradEnd(e.target.value)} /> End</label>
          </div>
          <div className="h-24 w-full max-w-md border" style={{ borderRadius: `${radius}px`, boxShadow: `0 10px ${shadowBlur}px rgba(15,23,42,0.18)`, background: `linear-gradient(135deg, ${gradStart}, ${gradEnd})` }} />
          <pre className="rounded border bg-muted/40 p-3 text-xs">{cssSnippet}</pre>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="font-semibold">CSS Flexbox &amp; Grid Playground</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <GlassSelect value={layoutMode} onChange={(e) => setLayoutMode(e.target.value as "flex" | "grid")} className="h-10 px-3 text-sm">
              <option value="flex">Flexbox</option>
              <option value="grid">CSS Grid</option>
            </GlassSelect>
            {layoutMode === "flex" ? (
              <GlassSelect value={justify} onChange={(e) => setJustify(e.target.value)} className="h-10 px-3 text-sm">
                <option value="flex-start">justify: flex-start</option>
                <option value="center">justify: center</option>
                <option value="space-between">justify: space-between</option>
                <option value="space-evenly">justify: space-evenly</option>
              </GlassSelect>
            ) : (
              <label className="space-y-1 text-xs"><span>Columns ({gridCols})</span><Input type="range" min="1" max="6" value={gridCols} onChange={(e) => setGridCols(Number(e.target.value))} /></label>
            )}
            <label className="space-y-1 text-xs"><span>Gap ({layoutGap}px)</span><Input type="range" min="4" max="32" value={layoutGap} onChange={(e) => setLayoutGap(Number(e.target.value))} /></label>
          </div>
          <div
            className="rounded-lg border bg-muted/20 p-4"
            style={layoutMode === "flex"
              ? { display: "flex", justifyContent: justify, alignItems: "center", gap: `${layoutGap}px` }
              : { display: "grid", gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gap: `${layoutGap}px` }}
          >
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded bg-primary/15 px-3 py-2 text-center text-xs font-semibold text-primary">Item {n}</div>
            ))}
          </div>
          <pre className="rounded border bg-muted/40 p-3 text-xs">{layoutCss}</pre>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">SVG Previewer (Sanitized)</h2>
            <textarea rows={4} value={svgCode} onChange={(e) => setSvgCode(e.target.value)} className="w-full rounded border p-2 font-mono text-xs" />
            {safeSvg ? (
              <div className="flex h-24 items-center justify-center rounded border bg-white p-2" dangerouslySetInnerHTML={{ __html: safeSvg }} />
            ) : (
              <p className="text-xs text-destructive">Scripted SVG tags or handlers are blocked.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Quick Favicon PNG Generator</h2>
            <div className="flex items-center gap-3">
              <Input className="w-24" maxLength={3} value={favText} onChange={(e) => setFavText(e.target.value)} placeholder="Text" />
              <input type="color" value={favBg} onChange={(e) => setFavBg(e.target.value)} />
            </div>
            <canvas ref={favCanvasRef} className="hidden" />
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => downloadFavicon(32)}>Download 32×32 PNG</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => downloadFavicon(180)}>Download 180×180 Apple Icon</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
