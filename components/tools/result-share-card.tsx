"use client";

import * as React from "react";
import { ImageDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestToolDownload } from "@/lib/tools/download-client";
import { trackToolEvent } from "@/lib/analytics/tool-events";

export function ResultShareCardButton({
  toolSlug,
  title,
  metrics,
  hi = false,
}: {
  toolSlug: string;
  title: string;
  metrics: Array<{ label: string; value: string; highlight?: boolean }>;
  hi?: boolean;
}) {
  const [busy, setBusy] = React.useState(false);

  async function downloadCardPng() {
    if (busy || !metrics.length) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Dark editorial gradient background
      const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
      grad.addColorStop(0, "#0b1220");
      grad.addColorStop(1, "#172554");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1080);

      // Card container
      ctx.fillStyle = "#111c33";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(64, 64, 952, 952, 36);
      ctx.fill();
      ctx.stroke();

      // Header pill
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(112, 112, 300, 44, 22);
      ctx.fill();
      ctx.fillStyle = "#0b1220";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("CONTENTVERSE RESULT", 138, 141);

      // Title
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 40px sans-serif";
      const words = title.split(" ");
      let line = "";
      let y = 225;
      let lineCount = 0;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 840 && lineCount < 1) {
          ctx.fillText(line, 112, y);
          line = w;
          y += 52;
          lineCount++;
        } else {
          line = test;
        }
      }
      ctx.fillText(line.slice(0, 42), 112, y);

      // Metrics list
      let my = 340;
      for (const m of metrics.slice(0, 4)) {
        ctx.fillStyle = m.highlight ? "rgba(37, 99, 235, 0.28)" : "rgba(255, 255, 255, 0.05)";
        ctx.strokeStyle = m.highlight ? "#3b82f6" : "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(112, my, 856, 120, 20);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(m.label.slice(0, 46), 144, my + 44);

        ctx.fillStyle = m.highlight ? "#93c5fd" : "#ffffff";
        ctx.font = "bold 38px sans-serif";
        ctx.fillText(String(m.value).slice(0, 34), 144, my + 94);
        my += 138;
      }

      // Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("contentverse.co.in  ·  Free Indian Utility Tools", 112, 956);

      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
      if (blob) {
        const slugName = toolSlug.replace(/[^a-z0-9-]+/gi, "-");
        await requestToolDownload(blob, `${slugName}-result-card.png`);
        trackToolEvent("tool_share", { tool_slug: toolSlug, label: "result_card_png" });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={busy}
      onClick={downloadCardPng}
      className="min-h-11 gap-1.5 transition-transform active:scale-[0.98]"
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{busy ? (hi ? "कार्ड बन रहा है…" : "Creating card…") : (hi ? "रिज़ल्ट कार्ड (PNG)" : "Result card (PNG)")}</span>
    </Button>
  );
}
