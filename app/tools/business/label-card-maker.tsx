"use client";

import { requestToolDownload } from "@/lib/tools/download-client";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function LabelCardMaker() {
  const [mode, setMode] = useState<"card" | "tag">("card");
  const [heading, setHeading] = useState("ContentVerse Studio");
  const [sub, setSub] = useState("Retail & Digital Services");
  const [line1, setLine1] = useState("+91 98XXXXXXXX · hello@example.in");
  const [line2, setLine2] = useState("Bengaluru, India · MRP ₹499 (Incl. of all taxes)");
  const [accent, setAccent] = useState("#0f172a");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = mode === "card" ? 1050 : 900;
    canvas.height = mode === "card" ? 600 : 500;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, canvas.width, mode === "card" ? 28 : 44);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText(heading, 56, 155, canvas.width - 112);
    ctx.fillStyle = "#475569";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(sub, 56, 215, canvas.width - 112);
    ctx.fillStyle = "#1e293b";
    ctx.font = "26px sans-serif";
    ctx.fillText(line1, 56, 360, canvas.width - 112);
    ctx.fillText(line2, 56, 415, canvas.width - 112);
  }, [mode, heading, sub, line1, line2, accent]);

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void requestToolDownload(canvas.toDataURL("image/png"), `${mode === "card" ? "business-card" : "price-tag"}.png`);
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm font-medium">
            <span>Template</span>
            <GlassSelect value={mode} onChange={(e) => setMode(e.target.value as "card" | "tag")} className="h-10 w-full px-3">
              <option value="card">Business Card (3.5 × 2 in ratio)</option>
              <option value="tag">Product Label / Price Tag</option>
            </GlassSelect>
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>Primary Title / Brand</span>
            <Input value={heading} onChange={(e) => setHeading(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>Accent Color</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="block h-10 w-16 rounded border p-1" />
          </label>
          <Input placeholder="Subtitle / SKU" value={sub} onChange={(e) => setSub(e.target.value)} />
          <Input placeholder="Contact / Batch Info" value={line1} onChange={(e) => setLine1(e.target.value)} />
          <Input placeholder="Address / MRP Line" value={line2} onChange={(e) => setLine2(e.target.value)} />
        </div>
        <canvas ref={canvasRef} className="w-full max-w-lg rounded-lg border shadow-sm" />
        <Button type="button" onClick={downloadPng}>Download PNG</Button>
      </CardContent>
    </Card>
  );
}
