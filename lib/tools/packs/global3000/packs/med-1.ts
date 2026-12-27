import { calcDef, interDef, numField, selField, n, s, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "prores-cinema-raw-storage-calc",
    hub: "media",
    title: "Apple ProRes 422 / 4444 Cinema Storage Calculator",
    description: "Estimate 1080p/4K ProRes 422 LT, 422, 422 HQ, and 4444 disk space and SSD drive count for shoots.",
    keywords: ["prores storage calculator", "4k cinema drive space", "prores 422 hq"],
    fields: [
      selField("codec", "ProRes Codec (4K 24fps)", "220", [
        { label: "ProRes 422 Proxy (~45 MB/s)", value: "45" },
        { label: "ProRes 422 LT (~102 MB/s)", value: "102" },
        { label: "ProRes 422 (~147 MB/s)", value: "147" },
        { label: "ProRes 422 HQ (~220 MB/s)", value: "220" },
        { label: "ProRes 4444 (~330 MB/s)", value: "330" },
      ]),
      numField("minutes", "Shoot Duration (minutes)", 60, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const mbSec = Math.max(10, n(v.codec, 220));
      const gb = (mbSec * Math.max(1, n(v.minutes, 60)) * 60) / 1024;
      return {
        primary: { label: "Required Storage", value: `${fmtNum(gb, 1)} GB` },
        metrics: [
          { label: "Storage in TB", value: `${fmtNum(gb / 1024, 2)} TB` },
          { label: "Hourly Rate", value: `${fmtNum((mbSec * 3600) / 1024, 1)} GB/hr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "camera-hyperfocal-dof-calc",
    hub: "media",
    title: "Camera Hyperfocal Distance & Crop Equivalent Calculator",
    description: "Calculate hyperfocal distance and full-frame equivalent focal length and aperture for APS-C/MFT sensors.",
    keywords: ["hyperfocal distance calculator", "crop factor equivalent", "photography dof"],
    fields: [
      numField("focalMm", "Lens Focal Length (mm)", 35, { min: 4, max: 1200 }),
      numField("aperture", "Aperture (f-stop)", 2.8, { min: 0.95, max: 64, step: 0.1 }),
      numField("cropFactor", "Sensor Crop Factor (FF=1, APS-C=1.5)", 1.5, { min: 0.5, max: 8, step: 0.1 }),
    ],
    compute(v) {
      const f = Math.max(4, n(v.focalMm, 35));
      const N = Math.max(0.95, n(v.aperture, 2.8));
      const crop = Math.max(0.5, n(v.cropFactor, 1.5));
      const coc = 0.03 / crop; // circle of confusion mm
      const hyperM = ((f * f) / (N * coc) + f) / 1000;
      return {
        primary: { label: "Hyperfocal Distance", value: `${fmtNum(hyperM, 2)} m` },
        metrics: [
          { label: "35mm Equiv. Focal Length", value: `${fmtNum(f * crop, 1)} mm` },
          { label: "35mm Equiv. DoF Aperture", value: `f/${fmtNum(N * crop, 1)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cinema-180-shutter-angle-calc",
    hub: "media",
    title: "Cinema 180° Shutter Angle & Motion Blur Speed Calculator",
    description: "Calculate exact camera shutter speed (1/x sec) for any frame rate and shutter angle (90°–360°).",
    keywords: ["180 degree shutter rule", "cinema shutter speed", "fps shutter angle"],
    fields: [
      numField("fps", "Frame Rate (fps)", 24, { min: 1, max: 1000 }),
      numField("angle", "Shutter Angle (°)", 180, { min: 10, max: 360 }),
    ],
    compute(v) {
      const fps = Math.max(1, n(v.fps, 24));
      const angle = Math.min(360, Math.max(10, n(v.angle, 180)));
      const denom = (fps * 360) / angle;
      return {
        primary: { label: "Target Shutter Speed", value: `1/${fmtNum(denom, 1)} sec` },
        metrics: [{ label: "Exposure Time (ms)", value: `${fmtNum(1000 / denom, 2)} ms` }],
      };
    },
  }),
  calcDef({
    slug: "audio-wav-uncompressed-size-calc",
    hub: "media",
    title: "Uncompressed Audio (WAV/AIFF) File Size & Bitrate Calculator",
    description: "Calculate PCM WAV bitrate and file size from sample rate, bit depth, channels, and duration.",
    keywords: ["wav file size calculator", "pcm audio bitrate", "sample rate bit depth"],
    fields: [
      numField("sampleHz", "Sample Rate (Hz)", 48000, { min: 8000, max: 384000 }),
      numField("bitDepth", "Bit Depth (16 / 24 / 32)", 24, { min: 8, max: 64 }),
      numField("channels", "Channels (1=Mono, 2=Stereo)", 2, { min: 1, max: 16 }),
      numField("minutes", "Duration (minutes)", 10, { min: 0.1, max: 1440 }),
    ],
    compute(v) {
      const bps = Math.max(8000, n(v.sampleHz, 48000)) * Math.max(8, n(v.bitDepth, 24)) * Math.max(1, n(v.channels, 2));
      const mb = (bps * Math.max(0.1, n(v.minutes, 10)) * 60) / 8 / (1024 * 1024);
      return {
        primary: { label: "WAV File Size", value: `${fmtNum(mb, 2)} MB` },
        metrics: [
          { label: "Uncompressed Bitrate", value: `${fmtNum(bps / 1000, 0)} kbps` },
          { label: "Dynamic Range (6.02N+1.76)", value: `${fmtNum(6.02 * n(v.bitDepth, 24) + 1.76, 1)} dB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "audio-bpm-delay-reverb-ms-calc",
    hub: "media",
    title: "BPM to Delay & Reverb Pre-Delay Milliseconds Calculator",
    description: "Convert song tempo (BPM) into exact quarter, eighth, dotted-eighth, and 16th-note delay times in ms.",
    keywords: ["bpm to ms calculator", "delay time calculator", "music production tempo"],
    fields: [numField("bpm", "Tempo (BPM)", 120, { min: 20, max: 400 })],
    compute(v) {
      const bpm = Math.max(20, n(v.bpm, 120));
      const q = 60000 / bpm;
      return {
        primary: { label: "1/4 Note Delay", value: `${fmtNum(q, 2)} ms` },
        metrics: [
          { label: "1/8 Note", value: `${fmtNum(q / 2, 2)} ms` },
          { label: "Dotted 1/8 Note", value: `${fmtNum(q * 0.75, 2)} ms` },
          { label: "1/16 Note / Pre-Delay", value: `${fmtNum(q / 4, 2)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "audio-lufs-loudness-gain-calc",
    hub: "media",
    title: "Audio LUFS Streaming Normalization Gain Calculator",
    description: "Calculate gain adjustment (dB) needed to match Spotify (-14 LUFS), YouTube (-14), or Apple (-16) loudness.",
    keywords: ["lufs calculator", "audio loudness normalization", "spotify mastering lufs"],
    fields: [
      numField("measuredLufs", "Measured Integrated LUFS", -10.5, { min: -60, max: 0, step: 0.5 }),
      selField("platform", "Target Platform", "-14", [
        { label: "Spotify / YouTube (-14 LUFS)", value: "-14" },
        { label: "Apple Podcasts / Music (-16 LUFS)", value: "-16" },
        { label: "Broadcast EBU R128 (-23 LUFS)", value: "-23" },
      ]),
    ],
    compute(v) {
      const cur = n(v.measuredLufs, -10.5);
      const tgt = n(v.platform, -14);
      const delta = tgt - cur;
      return {
        primary: { label: "Platform Gain Applied", value: `${delta >= 0 ? "+" : ""}${fmtNum(delta, 1)} dB` },
        metrics: [{ label: "Target Integrated Loudness", value: `${tgt} LUFS` }],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "vtt-cue-cps-reading-speed-checker",
    hub: "media",
    title: "Subtitle Reading Speed (CPS) & Cue Validator",
    description: "Analyze SRT/WebVTT subtitle cues for characters-per-second (CPS) reading comfort (broadcast target ≤ 20 CPS).",
    keywords: ["subtitle cps checker", "vtt cue validator", "caption reading speed"],
    inputLabel: "Paste SRT/VTT Cues",
    inputPlaceholder: "00:00:01,000 --> 00:00:03,000\nWelcome to ContentVerse!",
    defaultInput: "00:00:01,000 --> 00:00:03,000\nWelcome to ContentVerse!",
    process({ input }) {
      const blocks = s(input).trim().split(/\r?\n\r?\n+/).filter(Boolean);
      const parseMs = (tc: string) => {
        const m = tc.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
        return m ? ((Number(m[1]) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 + Number(m[4]) : 0;
      };
      const report: string[] = [];
      let fastCount = 0;
      for (const b of blocks) {
        const lines = b.split(/\r?\n/);
        const tcLine = lines.find((l) => l.includes("-->"));
        if (!tcLine) continue;
        const [a, e] = tcLine.split("-->").map((x) => parseMs(x.trim()));
        const durSec = Math.max(0.1, (e - a) / 1000);
        const text = lines.slice(lines.indexOf(tcLine) + 1).join(" ").trim();
        const cps = text.length / durSec;
        if (cps > 20) fastCount++;
        report.push(`${cps.toFixed(1)} CPS (${durSec.toFixed(1)}s): ${text}`);
      }
      return {
        outputText: report.join("\n"),
        metrics: [{ label: "Fast Cues (>20 CPS)", value: fastCount, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "srt-to-plain-transcript-extractor",
    hub: "media",
    title: "SRT / VTT Subtitle to Clean Transcript Extractor",
    description: "Strip sequence numbers and timecodes from SRT or WebVTT files to extract clean readable transcript text.",
    keywords: ["srt to text", "vtt to transcript", "extract subtitle text"],
    inputLabel: "Paste SRT or WebVTT Content",
    inputPlaceholder: "1\n00:00:01,000 --> 00:00:04,000\nWelcome to ContentVerse.",
    defaultInput: "1\n00:00:01,000 --> 00:00:04,000\nWelcome to ContentVerse.",
    process({ input }) {
      const lines = s(input)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && l !== "WEBVTT" && !/^\d+$/.test(l) && !/-->/.test(l));
      return { outputText: lines.join(" ").replace(/<[^>]+>/g, ""), downloadFileName: "transcript.txt" };
    },
  }),
];
