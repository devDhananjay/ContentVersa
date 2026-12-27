import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, clamp, fmtNum, fmtPct, interDef, n, numField, s, selField } from "./helpers";

export const global1000MediaCalc: CalcToolDef[] = [
  calcDef({
    slug: "camera-sensor-crop-factor-equiv",
    hub: "media",
    title: "Camera Lens Crop Factor & Full-Frame Equivalent Calculator",
    description: "Convert APS-C (1.5x / 1.6x) or Micro Four Thirds (2.0x) focal length & aperture to Full-Frame 35mm equivalents.",
    keywords: ["crop factor calculator", "apsc to full frame", "focal length equivalent"],
    fields: [
      numField("focalMm", "Lens Focal Length (mm)", 35, { min: 4, max: 1200, step: 1 }),
      numField("apertureF", "Lens Aperture (f-stop)", 1.8, { min: 0.95, max: 32, step: 0.1 }),
      selField("sensor", "Camera Sensor", "1.5", [
        { label: "APS-C Sony/Nikon/Fuji (1.5x)", value: "1.5" },
        { label: "APS-C Canon (1.6x)", value: "1.6" },
        { label: "Micro Four Thirds (2.0x)", value: "2.0" },
      ]),
    ],
    compute: (v) => {
      const cf = n(v.sensor, 1.5);
      const eqF = Math.max(4, n(v.focalMm, 35)) * cf;
      const eqA = Math.max(0.95, n(v.apertureF, 1.8)) * cf;
      return { primary: { label: "35mm Full-Frame Equivalent", value: `${fmtNum(eqF, 1)}mm f/${fmtNum(eqA, 1)}`, hint: `Crop factor: ${cf}x` } };
    },
  }),
  calcDef({
    slug: "print-bleed-300dpi-pixel-dims",
    hub: "media",
    title: "Print Size (Inches/mm) + Bleed to 300 DPI Pixel Dimensions",
    description: "Calculate exact print-ready canvas pixels at 300 DPI including 3mm / 0.125in bleed margins.",
    keywords: ["300 dpi pixel calculator", "print bleed pixels", "cmyk canvas size"],
    fields: [
      numField("widthIn", "Trim Width (inches)", 8.5, { min: 0.5, step: 0.5 }),
      numField("heightIn", "Trim Height (inches)", 11, { min: 0.5, step: 0.5 }),
      numField("dpi", "Print Resolution (DPI)", 300, { min: 72, max: 1200, step: 50 }),
      numField("bleedIn", "Bleed Each Side (inches)", 0.125, { min: 0, max: 1, step: 0.025 }),
    ],
    compute: (v) => {
      const dpi = Math.max(72, n(v.dpi, 300));
      const bleed = Math.max(0, n(v.bleedIn, 0.125)) * 2;
      const wPx = Math.round((Math.max(0.5, n(v.widthIn, 8.5)) + bleed) * dpi);
      const hPx = Math.round((Math.max(0.5, n(v.heightIn, 11)) + bleed) * dpi);
      return { primary: { label: "Canvas Size (with Bleed)", value: `${wPx} × ${hPx} px`, hint: `Trim: ${Math.round(n(v.widthIn, 8.5) * dpi)} × ${Math.round(n(v.heightIn, 11) * dpi)} px @ ${dpi} DPI` } };
    },
  }),
  calcDef({
    slug: "audio-db-power-voltage-ratio",
    hub: "media",
    title: "Decibel (dB) Gain to Linear Amplitude & Power Multiplier",
    description: "Convert +dB or -dB audio gain into linear voltage/amplitude ratio (10^(dB/20)) and acoustic power ratio (10^(dB/10)).",
    keywords: ["decibel gain ratio", "db to linear", "audio amplitude db"],
    fields: [
      numField("db", "Decibel Change (dB)", 6, { min: -60, max: 60, step: 1 }),
    ],
    compute: (v) => {
      const db = clamp(n(v.db, 6), -60, 60);
      const amp = 10 ** (db / 20);
      const pwr = 10 ** (db / 10);
      return { primary: { label: "Amplitude / Voltage Ratio", value: `${fmtNum(amp, 3)}x`, hint: `Power / Wattage Ratio: ${fmtNum(pwr, 3)}x` } };
    },
  }),
  calcDef({
    slug: "video-storage-prores-raw-hours",
    hub: "media",
    title: "Camera SD Card / SSD Recording Time Calculator",
    description: "Calculate hours and minutes of 4K/8K video recording capacity on a memory card or SSD by codec bitrate.",
    keywords: ["sd card recording time", "4k video storage", "prores bitrate"],
    fields: [
      numField("cardGb", "Storage Capacity (GB)", 256, { min: 8, step: 32 }),
      numField("bitrateMbps", "Camera Codec Bitrate (Mbps)", 150, { min: 5, step: 25 }),
    ],
    compute: (v) => {
      const usableBits = Math.max(8, n(v.cardGb, 256)) * 0.93 * 8 * 1000; // Megabits usable
      const mins = usableBits / Math.max(5, n(v.bitrateMbps, 150)) / 60;
      return { primary: { label: "Max Recording Duration", value: `${Math.floor(mins / 60)}h ${Math.round(mins % 60)}m`, hint: `${fmtNum(mins, 1)} minutes total` } };
    },
  }),
  calcDef({
    slug: "projector-throw-distance-screen-size",
    hub: "media",
    title: "Projector Throw Distance & Screen Diagonal Calculator",
    description: "Calculate required projector distance from screen width and lens throw ratio (e.g. 1.2:1 or 0.5:1 short-throw).",
    keywords: ["projector throw distance", "screen diagonal", "home theater"],
    fields: [
      numField("diagIn", "16:9 Screen Diagonal (inches)", 120, { min: 30, max: 400, step: 10 }),
      numField("throwRatio", "Projector Throw Ratio (e.g. 1.2)", 1.2, { min: 0.2, max: 4, step: 0.1 }),
    ],
    compute: (v) => {
      const widthIn = Math.max(30, n(v.diagIn, 120)) * 0.8716; // 16:9 cos(atan(9/16))
      const distFt = (widthIn * Math.max(0.2, n(v.throwRatio, 1.2))) / 12;
      return { primary: { label: "Projector Throw Distance", value: `${fmtNum(distFt, 1)} ft`, hint: `${fmtNum(distFt * 0.3048, 2)} m · Screen width: ${fmtNum(widthIn, 1)} in` } };
    },
  }),
];

export const global1000MediaInteractive: InteractiveToolDef[] = [
  interDef({
    slug: "color-hex-to-oklch-hsl-converter",
    hub: "media",
    title: "Hex Color to RGB, HSL & Tailwind CSS Variable Converter",
    description: "Convert any #RRGGBB hex color into RGB, HSL, CSS custom property format, and live color swatch preview.",
    keywords: ["hex to hsl", "css color converter", "rgb hex preview"],
    inputLabel: "Hex Color",
    inputPlaceholder: "#6366f1",
    defaultInput: "#4f46e5",
    process: ({ input }) => {
      const clean = input.trim().replace(/^#/, "");
      if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { error: "Enter a 6-digit hex color like #4f46e5." };
      const r = parseInt(clean.slice(0, 2), 16), g = parseInt(clean.slice(2, 4), 16), bVal = parseInt(clean.slice(4, 6), 16);
      const rf = r / 255, gf = g / 255, bf = bVal / 255;
      const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf), d = max - min;
      let h = 0;
      if (d !== 0) {
        h = max === rf ? ((gf - bf) / d) % 6 : max === gf ? (bf - rf) / d + 2 : (rf - gf) / d + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
      }
      const l = (max + min) / 2;
      const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 80" class="w-full rounded-lg"><rect width="320" height="80" rx="10" fill="#${clean}"/></svg>`;
      return {
        outputText: `HEX: #${clean.toLowerCase()}\nRGB: rgb(${r}, ${g}, ${bVal})\nHSL: hsl(${h}, ${Math.round(sat * 100)}%, ${Math.round(l * 100)}%)\nCSS: --brand: ${h} ${Math.round(sat * 100)}% ${Math.round(l * 100)}%;`,
        previewSvg: svg,
      };
    },
  }),
  interDef({
    slug: "svg-placeholder-wireframe-generator",
    hub: "media",
    title: "Custom Dimension SVG Placeholder Image Generator",
    description: "Generate lightweight inline SVG placeholder images with custom width, height, background color, and label.",
    keywords: ["svg placeholder", "dummy image svg", "wireframe image"],
    inputLabel: "Label Text",
    inputPlaceholder: "1200 × 630",
    defaultInput: "1200 × 630 OG Preview",
    options: [
      { id: "w", label: "Width (px)", type: "number", defaultValue: 600, min: 40, max: 2400 },
      { id: "h", label: "Height (px)", type: "number", defaultValue: 315, min: 40, max: 2400 },
      { id: "bg", label: "Background Hex", type: "text", defaultValue: "#1e293b" },
    ],
    process: ({ input, options }) => {
      const w = Math.max(40, n(options.w, 600)), h = Math.max(40, n(options.h, 315));
      const bg = /^#[0-9a-fA-F]{3,8}$/.test(s(options.bg)) ? s(options.bg) : "#1e293b";
      const label = (input.trim() || `${w} × ${h}`).replace(/[<>&"]/g, "");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="24" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
      return { outputText: svg, previewSvg: svg, downloadFileName: "placeholder.svg", downloadMime: "image/svg+xml" };
    },
  }),
  interDef({
    slug: "vtt-to-srt-subtitle-converter",
    hub: "media",
    title: "WebVTT (.vtt) to SubRip (.srt) Subtitle Converter",
    description: "Convert WebVTT subtitle files (`00:00:01.500`) into standard SRT (`00:00:01,500`) with sequential cue numbers.",
    keywords: ["vtt to srt", "subtitle converter", "webvtt srt"],
    inputLabel: "WebVTT Content",
    inputPlaceholder: "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nWelcome to ContentVerse.",
    defaultInput: "WEBVTT\n\n00:00:01.200 --> 00:00:03.800\nWelcome to ContentVerse.\n\n00:00:04.000 --> 00:00:07.500\nOver 2,000 free browser tools.",
    process: ({ input }) => {
      const blocks = input.replace(/^WEBVTT[^\n]*\n+/i, "").trim().split(/\n\s*\n/).filter(Boolean);
      if (!blocks.length) return { error: "Paste WebVTT cues." };
      const srt = blocks.map((blk, i) => `${i + 1}\n${blk.replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g, "$1,$2")}`).join("\n\n");
      return { outputText: srt, downloadFileName: "subtitles.srt", downloadMime: "text/plain", metrics: [{ label: "Cues Converted", value: String(blocks.length) }] };
    },
  }),
  interDef({
    slug: "audio-binaural-hz-tone-synthesizer",
    hub: "media",
    title: "Precision Audio Reference Tone (432Hz / 440Hz / 1kHz) Player",
    description: "Generate and play pure sine/square reference frequencies in-browser using Web Audio API for speaker & tuning tests.",
    keywords: ["440hz tone generator", "1khz test tone", "audio frequency player"],
    inputLabel: "Frequency (Hz, 20–20000)",
    inputPlaceholder: "440",
    defaultInput: "440",
    supportsTonePlayer: true,
    process: ({ input }) => {
      const hz = clamp(Number(input.trim()) || 440, 20, 20000);
      return {
        outputText: `Ready to play ${hz} Hz pure tone (use Play Tone button above).`,
        metrics: [{ label: "Frequency", value: `${hz} Hz` }, { label: "Wavelength (343 m/s)", value: `${fmtNum(343 / hz, 3)} m` }],
      };
    },
  }),
  interDef({
    slug: "svg-qr-grid-icon-pattern-gen",
    hub: "media",
    title: "SVG Geometric Avatar / Identicon Pattern Generator",
    description: "Generate a deterministic, symmetric 5×5 SVG geometric identicon avatar from any username or seed string.",
    keywords: ["svg identicon", "geometric avatar generator", "deterministic icon"],
    inputLabel: "Username or Seed String",
    inputPlaceholder: "contentverse",
    defaultInput: "contentverse",
    process: ({ input }) => {
      const seed = input.trim() || "seed";
      let hash = 2166136261;
      for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
      const hue = Math.abs(hash) % 360;
      const cells: string[] = [];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          const bit = (hash >>> ((r * 3 + c) % 24)) & 1;
          if (bit) {
            cells.push(`<rect x="${20 + c * 32}" y="${20 + r * 32}" width="32" height="32" fill="hsl(${hue},70%,55%)" />`);
            if (c < 2) cells.push(`<rect x="${20 + (4 - c) * 32}" y="${20 + r * 32}" width="32" height="32" fill="hsl(${hue},70%,55%)" />`);
          }
        }
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="w-36 h-36 mx-auto"><rect width="200" height="200" rx="24" fill="#f1f5f9"/>${cells.join("")}</svg>`;
      return { outputText: svg, previewSvg: svg, downloadFileName: `${seed}-avatar.svg`, downloadMime: "image/svg+xml" };
    },
  }),
];
