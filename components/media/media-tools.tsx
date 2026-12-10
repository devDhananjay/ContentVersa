"use client";

import { useRef, useState } from "react";
import { Camera, Download, Subtitles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";

function srtToVtt(raw: string): string {
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").trim();
  const converted = normalized.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
  return `WEBVTT\n\n${converted}\n`;
}

function vttToSrt(raw: string): string {
  const normalized = raw
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/^WEBVTT[^\n]*\n+/i, "")
    .trim();
  const blocks = normalized.split(/\n{2,}/);
  return (
    blocks
      .map((block, i) => {
        const lines = block.split("\n");
        const firstIsNum = /^\d+$/.test(lines[0]?.trim() ?? "");
        const body = firstIsNum ? lines.slice(1).join("\n") : block;
        const fixed = body.replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g, "$1,$2");
        return `${i + 1}\n${fixed}`;
      })
      .join("\n\n") + "\n"
  );
}

export function SubtitleConverterTool() {
  const [dir, setDir] = useState<"srt2vtt" | "vtt2srt">("srt2vtt");
  const [input, setInput] = useState("1\n00:00:01,000 --> 00:00:04,200\nWelcome to ContentVerse India.");
  const output = dir === "srt2vtt" ? srtToVtt(input) : vttToSrt(input);

  function downloadOut() {
    const ext = dir === "srt2vtt" ? "vtt" : "srt";
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subtitles.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "subtitle-converter", module_hub: "media", format: ext });
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant={dir === "srt2vtt" ? "default" : "outline"} onClick={() => setDir("srt2vtt")}>
            SRT → VTT
          </Button>
          <Button type="button" size="sm" variant={dir === "vtt2srt" ? "default" : "outline"} onClick={() => setDir("vtt2srt")}>
            VTT → SRT
          </Button>
          <Input
            type="file"
            accept=".srt,.vtt,text/plain"
            className="max-w-xs text-xs"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f && f.size <= 5 * 1024 * 1024) setInput(await f.text());
              e.currentTarget.value = "";
            }}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-xs font-medium space-y-1">
            <span className="inline-flex items-center gap-1"><Subtitles className="h-3.5 w-3.5" /> Source Subtitles</span>
            <Textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className="font-mono text-xs" />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Converted Output</span>
            <Textarea rows={10} value={output} readOnly className="font-mono text-xs" />
          </label>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={downloadOut}><Download className="mr-1.5 h-4 w-4" /> Download .{dir === "srt2vtt" ? "vtt" : "srt"}</Button>
          <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(output)}>Copy</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function VideoThumbnailExtractorTool() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [frameUrl, setFrameUrl] = useState("");
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  function loadVideo(file: File | undefined) {
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setFrameUrl("");
    setVideoUrl(URL.createObjectURL(file));
  }

  function captureFrame() {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth || !vid.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0);
    setFrameUrl(canvas.toDataURL("image/png"));
    setDims({ w: vid.videoWidth, h: vid.videoHeight });
    canvas.width = 0;
    canvas.height = 0;
    trackToolEvent("tool_completed", { tool_slug: "video-thumbnail-extractor", module_hub: "media", format: "png" });
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <Input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={(e) => {
            loadVideo(e.target.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
        {videoUrl && (
          <div className="space-y-3">
            <video ref={videoRef} src={videoUrl} controls className="max-h-80 w-full rounded-lg border bg-black" />
            <Button type="button" onClick={captureFrame} className="gap-1.5">
              <Camera className="h-4 w-4" /> Capture Current Frame
            </Button>
          </div>
        )}
        {frameUrl && dims && (
          <div className="space-y-3 rounded-xl border p-4">
            <p className="text-xs font-medium">Extracted Frame ({dims.w} × {dims.h} px PNG)</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={frameUrl} alt="Extracted video frame" className="max-h-60 rounded border" />
            <Button asChild>
              <a href={frameUrl} download="video-thumbnail.png" onClick={() => trackToolEvent("file_downloaded", { tool_slug: "video-thumbnail-extractor", module_hub: "media", format: "png" })}>
                <Download className="mr-1.5 h-4 w-4" /> Download Thumbnail PNG
              </a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
