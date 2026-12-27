import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, fmtNum, interDef, n, numField, s, selField } from "./helpers";

export const global500Batch6MediaImgCalc: CalcToolDef[] = [
  // Image (5)
  calcDef({
    slug: "exif-gps-dms-to-decimal",
    hub: "lifestyle",
    title: "Photo EXIF GPS DMS (Deg/Min/Sec) to Decimal Converter",
    description: "Convert camera EXIF GPS coordinates (Degrees, Minutes, Seconds) to Decimal Degrees for Google Maps.",
    keywords: ["dms to decimal degrees", "exif gps coordinate converter"],
    fields: [
      numField("deg", "Degrees", 28, { min: -180, max: 180 }),
      numField("min", "Minutes", 36, { min: 0, max: 59 }),
      numField("sec", "Seconds", 50.1, { min: 0, max: 59.99, step: 0.1 }),
      selField("hemi", "Hemisphere", "N", [
        { label: "North / East (+)", value: "N" },
        { label: "South / West (-)", value: "S" },
      ]),
    ],
    compute(v) {
      const sign = s(v.hemi) === "S" ? -1 : 1;
      const dec = sign * (Math.abs(n(v.deg)) + n(v.min) / 60 + n(v.sec) / 3600);
      return {
        metrics: [
          { label: "Decimal Degrees", value: fmtNum(dec, 6), highlight: true },
          { label: "Maps Format", value: `${fmtNum(dec, 6)}°` },
        ],
      };
    },
  }),
  calcDef({
    slug: "color-blindness-contrast-check",
    hub: "developer",
    title: "Image Overlay Text Readability & Scrim Opacity Calculator",
    description: "Calculate dark overlay scrim opacity needed over bright photos to guarantee readable white headline text.",
    keywords: ["image overlay scrim opacity", "hero image text contrast"],
    fields: [
      numField("bgLum", "Photo Brightness (0 Dark – 255 Pure White)", 210, { min: 0, max: 255 }),
      numField("scrimAlpha", "Black Scrim Opacity (0.0 – 1.0)", 0.55, { min: 0, max: 1, step: 0.05 }),
    ],
    compute(v) {
      const effectiveLum = n(v.bgLum) * (1 - n(v.scrimAlpha));
      const relL = Math.pow(effectiveLum / 255, 2.2);
      const contrastVsWhite = 1.05 / (relL + 0.05);
      return {
        metrics: [
          { label: "White Text Contrast Ratio", value: `${fmtNum(contrastVsWhite, 2)}:1`, highlight: true },
          { label: "WCAG AA Status (4.5:1)", value: contrastVsWhite >= 4.5 ? "Passes AA" : contrastVsWhite >= 3 ? "Large Text Only (3:1)" : "Increase Scrim Opacity" },
        ],
      };
    },
  }),
  calcDef({
    slug: "photo-booth-strip-layout-calc",
    hub: "lifestyle",
    title: "Grid Collage & Photo Contact Sheet Tile Calculator",
    description: "Compute exact tile width, height, and gutter pixels for multi-photo grids on Instagram carousels or print sheets.",
    keywords: ["photo grid tile calculator", "contact sheet pixel dimensions"],
    fields: [
      numField("canvasW", "Canvas Width (px)", 1080, { min: 100 }),
      numField("canvasH", "Canvas Height (px)", 1350, { min: 100 }),
      numField("cols", "Columns", 3, { min: 1, max: 12 }),
      numField("rows", "Rows", 3, { min: 1, max: 12 }),
      numField("gap", "Gutter Gap (px)", 12, { min: 0, max: 100 }),
    ],
    compute(v) {
      const tileW = (n(v.canvasW) - n(v.gap) * (n(v.cols) - 1)) / Math.max(1, n(v.cols));
      const tileH = (n(v.canvasH) - n(v.gap) * (n(v.rows) - 1)) / Math.max(1, n(v.rows));
      return {
        metrics: [
          { label: "Single Tile Size", value: `${Math.floor(tileW)} × ${Math.floor(tileH)} px`, highlight: true },
          { label: "Total Photo Slots", value: String(n(v.cols) * n(v.rows)) },
        ],
      };
    },
  }),
  calcDef({
    slug: "pixel-to-cm-mm-physical-size",
    hub: "lifestyle",
    title: "Pixels to Centimeters / Millimeters / Inches Converter",
    description: "Convert image pixel dimensions to physical cm, mm, and inches at 72, 96, 150, 300, or 600 DPI.",
    keywords: ["pixels to cm converter", "px to mm 300 dpi"],
    fields: [
      numField("px", "Pixel Dimension (px)", 1200, { min: 1 }),
      numField("dpi", "DPI / PPI (96 Screen / 300 Print)", 300, { min: 36, max: 1200 }),
    ],
    compute(v) {
      const inches = n(v.px) / Math.max(1, n(v.dpi, 300));
      const cm = inches * 2.54;
      return {
        metrics: [
          { label: "Centimeters (cm)", value: `${fmtNum(cm, 2)} cm`, highlight: true },
          { label: "Millimeters (mm)", value: `${fmtNum(cm * 10, 1)} mm` },
          { label: "Inches (in)", value: `${fmtNum(inches, 2)} in` },
        ],
      };
    },
  }),
  calcDef({
    slug: "webp-avif-savings-estimator",
    hub: "developer",
    title: "WebP / AVIF Page Weight Savings & LCP Speedup Estimator",
    description: "Estimate total KB/MB saved per page load and bandwidth reduction when converting PNG/JPEG assets to WebP or AVIF.",
    keywords: ["webp bandwidth savings calculator", "image optimization speedup"],
    fields: [
      numField("currentKb", "Current Page Image Weight (KB)", 2400, { min: 10, step: 50 }),
      numField("monthlyViews", "Monthly Page Views", 50000, { min: 100, step: 5000 }),
      selField("targetFmt", "Target Format", "webp", [
        { label: "WebP (~32% smaller)", value: "webp" },
        { label: "AVIF (~48% smaller)", value: "avif" },
      ]),
    ],
    compute(v) {
      const savePct = s(v.targetFmt) === "avif" ? 0.48 : 0.32;
      const savedKb = n(v.currentKb) * savePct;
      const monthlyGbSaved = (savedKb * n(v.monthlyViews)) / (1024 * 1024);
      return {
        metrics: [
          { label: "New Image Weight", value: `${fmtNum(n(v.currentKb) - savedKb, 0)} KB`, highlight: true },
          { label: "Saved Per Page Load", value: `${fmtNum(savedKb, 0)} KB (${savePct * 100}%)` },
          { label: "Monthly Bandwidth Saved", value: `${fmtNum(monthlyGbSaved, 1)} GB` },
        ],
      };
    },
  }),

  // Audio & Video (13 calc)
  calcDef({
    slug: "video-bitrate-file-size-calc",
    hub: "media",
    title: "Video Bitrate & Recording File Size Calculator (4K/1080p)",
    description: "Calculate total video file size (MB/GB) from duration, video bitrate (Mbps), and audio bitrate (kbps).",
    keywords: ["video file size calculator", "bitrate to gb calculator"],
    fields: [
      numField("mins", "Video Duration (Minutes)", 30, { min: 1, step: 5 }),
      numField("videoMbps", "Video Bitrate (Mbps)", 12, { min: 0.5, step: 1 }),
      numField("audioKbps", "Audio Bitrate (kbps)", 192, { min: 64, max: 512, step: 32 }),
    ],
    compute(v) {
      const totalKbps = n(v.videoMbps) * 1000 + n(v.audioKbps);
      const totalMb = (totalKbps * n(v.mins) * 60) / 8192;
      return {
        metrics: [
          { label: "Estimated File Size", value: totalMb >= 1024 ? `${fmtNum(totalMb / 1024, 2)} GB` : `${fmtNum(totalMb, 1)} MB`, highlight: true },
          { label: "Total Bitrate", value: `${fmtNum(totalKbps / 1000, 2)} Mbps` },
        ],
      };
    },
  }),
  calcDef({
    slug: "audio-wav-mp3-file-size-calc",
    hub: "media",
    title: "Uncompressed WAV vs MP3/AAC Audio File Size Calculator",
    description: "Estimate WAV (sample rate × bit depth × channels) and MP3/AAC audio file size for podcasts and music.",
    keywords: ["audio file size calculator", "wav vs mp3 size"],
    fields: [
      numField("mins", "Audio Duration (Minutes)", 45, { min: 1 }),
      numField("sampleRate", "Sample Rate (Hz, 44100 or 48000)", 48000, { min: 8000, max: 192000 }),
      numField("bitDepth", "Bit Depth (16 or 24)", 24, { min: 8, max: 32, step: 8 }),
      numField("channels", "Channels (1 Mono / 2 Stereo)", 2, { min: 1, max: 8 }),
    ],
    compute(v) {
      const wavMb = (n(v.sampleRate) * n(v.bitDepth) * n(v.channels) * n(v.mins) * 60) / (8 * 1024 * 1024);
      const mp3Mb = (192 * n(v.mins) * 60) / 8192;
      return {
        metrics: [
          { label: "Uncompressed WAV Size", value: `${fmtNum(wavMb, 1)} MB`, highlight: true },
          { label: "192 kbps MP3 Size", value: `${fmtNum(mp3Mb, 1)} MB` },
          { label: "Space Saved via MP3", value: `${fmtNum((1 - mp3Mb / Math.max(0.1, wavMb)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bpm-to-delay-ms-calculator",
    hub: "media",
    title: "Music BPM to Millisecond Delay & Reverb Pre-Delay Calculator",
    description: "Convert song tempo (BPM) into exact 1/4, 1/8, 1/16, dotted, and triplet delay times in milliseconds and Hz.",
    keywords: ["bpm to ms calculator", "delay time bpm"],
    fields: [numField("bpm", "Song Tempo (BPM)", 120, { min: 30, max: 300, step: 1 })],
    compute(v) {
      const q = 60000 / Math.max(20, n(v.bpm, 120));
      return {
        metrics: [
          { label: "1/4 Note Delay", value: `${fmtNum(q, 1)} ms`, highlight: true },
          { label: "1/8 Note Delay", value: `${fmtNum(q / 2, 1)} ms` },
          { label: "1/8 Dotted Delay", value: `${fmtNum(q * 0.75, 1)} ms` },
          { label: "1/16 Note / Pre-Delay", value: `${fmtNum(q / 4, 1)} ms` },
        ],
      };
    },
  }),
  calcDef({
    slug: "frame-rate-timecode-converter",
    hub: "media",
    title: "Video Timecode (HH:MM:SS:FF) to Frames & Seconds Converter",
    description: "Convert between SMPTE timecode, total frames, and seconds at 23.976, 24, 25, 29.97, 30, or 60 FPS.",
    keywords: ["timecode to frames calculator", "smpte frame converter"],
    fields: [
      numField("seconds", "Clip Duration (Seconds)", 125.5, { min: 0, step: 0.5 }),
      numField("fps", "Frame Rate (FPS)", 24, { min: 1, max: 240 }),
    ],
    compute(v) {
      const fps = Math.max(1, n(v.fps, 24));
      const sec = Math.max(0, n(v.seconds));
      const totalFrames = Math.round(sec * fps);
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const sWhole = Math.floor(sec % 60);
      const ff = Math.round((sec % 1) * fps);
      const tc = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sWhole).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
      return {
        metrics: [
          { label: "SMPTE Timecode", value: tc, highlight: true },
          { label: "Total Frames", value: fmtNum(totalFrames, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "livestream-upload-bitrate-check",
    hub: "media",
    title: "Livestream Upload Speed & Safe OBS Bitrate Calculator",
    description: "Determine safe 720p/1080p/4K OBS streaming bitrate based on your measured upload Mbps with headroom buffer.",
    keywords: ["obs bitrate calculator", "livestream upload speed"],
    fields: [
      numField("uploadMbps", "Measured Upload Speed (Mbps)", 15, { min: 0.5, step: 1 }),
      numField("headroomPct", "Safety Headroom (%)", 35, { min: 10, max: 60 }),
    ],
    compute(v) {
      const safeKbps = n(v.uploadMbps) * 1000 * (1 - n(v.headroomPct) / 100);
      const tier = safeKbps >= 15000 ? "1440p / 4K 60fps" : safeKbps >= 6000 ? "1080p 60fps (Twitch/YT Max)" : safeKbps >= 3500 ? "720p 60fps / 1080p 30fps" : "720p 30fps or Lower";
      return {
        metrics: [
          { label: "Max Safe OBS Video Bitrate", value: `${fmtNum(Math.min(20000, safeKbps), 0)} kbps`, highlight: true },
          { label: "Recommended Stream Quality", value: tier },
        ],
      };
    },
  }),
  calcDef({
    slug: "speaker-amplifier-wattage-spl",
    hub: "media",
    title: "Speaker Sensitivity, Wattage & Max SPL Volume Calculator",
    description: "Calculate peak Sound Pressure Level (dB SPL) at listening distance from speaker sensitivity and amp watts.",
    keywords: ["speaker spl calculator", "amp wattage volume db"],
    fields: [
      numField("sensitivity", "Speaker Sensitivity (dB @ 1W/1m)", 89, { min: 70, max: 115 }),
      numField("watts", "Amplifier Power (Watts RMS)", 100, { min: 1, max: 5000 }),
      numField("distM", "Listening Distance (Meters)", 3, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const spl1m = n(v.sensitivity) + 10 * Math.log10(Math.max(1, n(v.watts)));
      const splDist = spl1m - 20 * Math.log10(Math.max(0.5, n(v.distM)));
      return {
        metrics: [
          { label: `Peak SPL at ${n(v.distM)}m`, value: `${fmtNum(splDist, 1)} dB SPL`, highlight: true },
          { label: "SPL at 1 Meter", value: `${fmtNum(spl1m, 1)} dB SPL` },
        ],
      };
    },
  }),
  calcDef({
    slug: "podcast-lufs-headroom-guide",
    hub: "media",
    title: "Podcast & YouTube Loudness (LUFS) Gain Adjustment Calculator",
    description: "Calculate exact dB gain trim needed to hit Spotify (-14 LUFS), Apple Podcasts (-16 LUFS), or TV (-24 LUFS).",
    keywords: ["lufs gain calculator", "podcast loudness target"],
    fields: [
      numField("measuredLufs", "Current Measured Integrated LUFS", -19.5, { min: -40, max: 0, step: 0.5 }),
      selField("platform", "Target Platform", "-14", [
        { label: "YouTube / Spotify (-14 LUFS)", value: "-14" },
        { label: "Apple Podcasts (-16 LUFS)", value: "-16" },
        { label: "Broadcast TV EBU R128 (-23 LUFS)", value: "-23" },
      ]),
    ],
    compute(v) {
      const target = Number(v.platform ?? -14);
      const gainDb = target - n(v.measuredLufs);
      return {
        metrics: [
          { label: "Required Gain Adjustment", value: `${gainDb >= 0 ? "+" : ""}${fmtNum(gainDb, 1)} dB`, highlight: true },
          { label: "Target Integrated Loudness", value: `${target} LUFS` },
        ],
      };
    },
  }),
  calcDef({
    slug: "video-render-time-estimator",
    hub: "media",
    title: "Video Export / Render Time Remaining Estimator",
    description: "Estimate total video export time and remaining wait from timeline duration and current render speed factor.",
    keywords: ["video render time calculator", "export eta estimator"],
    fields: [
      numField("timelineMins", "Timeline Length (Minutes)", 15, { min: 0.5, step: 1 }),
      numField("speedFactor", "Render Speed (0.5× = 2min per 1min, 2.0× = 2x faster)", 0.75, { min: 0.05, max: 20, step: 0.05 }),
      numField("pctDone", "Current Progress (%)", 30, { min: 0, max: 99 }),
    ],
    compute(v) {
      const totalMins = n(v.timelineMins) / Math.max(0.05, n(v.speedFactor, 1));
      const remMins = totalMins * (1 - n(v.pctDone) / 100);
      return {
        metrics: [
          { label: "Remaining Export Time", value: `${fmtNum(remMins, 1)} mins`, highlight: true },
          { label: "Total Export Duration", value: `${fmtNum(totalMins, 1)} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "subwoofer-wavelength-room-mode",
    hub: "media",
    title: "Audio Frequency to Wavelength & Room Mode Calculator",
    description: "Calculate sound wavelength in meters/feet and primary axial room resonance frequencies from room dimensions.",
    keywords: ["room mode frequency calculator", "sound wavelength calculator"],
    fields: [
      numField("freqHz", "Frequency (Hz)", 80, { min: 20, max: 20000 }),
      numField("roomLenM", "Longest Room Wall (Meters)", 4.5, { min: 1, max: 30, step: 0.25 }),
    ],
    compute(v) {
      const c = 343; // speed of sound m/s at 20C
      const waveM = c / Math.max(1, n(v.freqHz, 80));
      const mode1 = c / (2 * Math.max(0.5, n(v.roomLenM, 4.5)));
      return {
        metrics: [
          { label: "Sound Wavelength", value: `${fmtNum(waveM, 2)} m (${fmtNum(waveM * 3.281, 1)} ft)`, highlight: true },
          { label: "1st Axial Room Mode", value: `${fmtNum(mode1, 1)} Hz` },
          { label: "2nd Harmonic Mode", value: `${fmtNum(mode1 * 2, 1)} Hz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "youtube-script-word-to-duration",
    hub: "media",
    title: "Voiceover & YouTube Script Duration Calculator",
    description: "Convert script word count into exact voiceover runtime for reels, explainers, and documentary narration.",
    keywords: ["voiceover script length", "words to video minutes"],
    fields: [
      numField("words", "Script Word Count", 1500, { min: 10, step: 50 }),
      numField("wpm", "Narration Pace (WPM: 130 Calm / 160 Energetic)", 150, { min: 80, max: 240, step: 5 }),
    ],
    compute(v) {
      const mins = n(v.words) / Math.max(50, n(v.wpm, 150));
      const totalSec = Math.round(mins * 60);
      return {
        metrics: [
          { label: "Estimated Video Runtime", value: `${Math.floor(totalSec / 60)}m ${totalSec % 60}s`, highlight: true },
          { label: "Seconds", value: `${totalSec} sec` },
        ],
      };
    },
  }),
  calcDef({
    slug: "video-aspect-letterbox-bars",
    hub: "media",
    title: "Video Aspect Ratio & Letterbox / Pillarbox Crop Calculator",
    description: "Calculate exact black bar pixel sizes or crop dimensions when converting 16:9 horizontal video to 9:16 Reels/Shorts.",
    keywords: ["16:9 to 9:16 crop calculator", "letterbox bar pixels"],
    fields: [
      numField("srcW", "Source Width (px)", 1920, { min: 100 }),
      numField("srcH", "Source Height (px)", 1080, { min: 100 }),
    ],
    compute(v) {
      const cropW916 = Math.round((n(v.srcH) * 9) / 16);
      const cropLeft = Math.round((n(v.srcW) - cropW916) / 2);
      return {
        metrics: [
          { label: "9:16 Center Crop Size", value: `${cropW916} × ${n(v.srcH)} px`, highlight: true },
          { label: "Pixels Trimmed Each Side", value: `${Math.max(0, cropLeft)} px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "mic-preamp-gain-noise-floor",
    hub: "media",
    title: "Dynamic vs Condenser Mic Gain & Audio Bitrate Planner",
    description: "Compare multi-track podcast recording storage across 16-bit vs 24-bit WAV and stereo/mono stems.",
    keywords: ["multitrack audio storage", "24 bit 48khz wav size"],
    fields: [
      numField("tracks", "Number of Mono Mic Tracks", 4, { min: 1, max: 64 }),
      numField("mins", "Recording Length (Minutes)", 60, { min: 1 }),
      selField("depth", "Bit Depth", "24", [
        { label: "24-bit / 48 kHz (Studio)", value: "24" },
        { label: "16-bit / 44.1 kHz (CD)", value: "16" },
      ]),
    ],
    compute(v) {
      const sr = v.depth === "24" ? 48000 : 44100;
      const mb = (sr * Number(v.depth) * n(v.tracks) * n(v.mins) * 60) / (8 * 1024 * 1024);
      return {
        metrics: [
          { label: "Total Multitrack Storage", value: mb >= 1024 ? `${fmtNum(mb / 1024, 2)} GB` : `${fmtNum(mb, 0)} MB`, highlight: true },
          { label: "Per-Track Size", value: `${fmtNum(mb / Math.max(1, n(v.tracks)), 1)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "animation-keyframes-easing-calc",
    hub: "media",
    title: "Animation Frames, Beat Sync & Keyframe Timing Calculator",
    description: "Calculate exact frame numbers matching musical beats (BPM) at 24/30/60 FPS for edit cuts and motion graphics.",
    keywords: ["beat to frames calculator", "music video cut frames"],
    fields: [
      numField("bpm", "Music Tempo (BPM)", 128, { min: 40, max: 240 }),
      numField("fps", "Timeline Frame Rate (FPS)", 30, { min: 12, max: 120 }),
      numField("beatsPerCut", "Beats Per Cut (e.g. 1 or 4)", 4, { min: 0.25, max: 32, step: 0.25 }),
    ],
    compute(v) {
      const secPerBeat = 60 / Math.max(1, n(v.bpm));
      const framesPerBeat = secPerBeat * n(v.fps);
      const framesPerCut = framesPerBeat * n(v.beatsPerCut);
      return {
        metrics: [
          { label: "Frames Per Cut", value: `${fmtNum(framesPerCut, 1)} frames`, highlight: true },
          { label: "Frames Per Beat", value: `${fmtNum(framesPerBeat, 2)} frames` },
          { label: "Cut Interval (Sec)", value: `${fmtNum(secPerBeat * n(v.beatsPerCut), 3)} s` },
        ],
      };
    },
  }),
];

export const global500Batch6MediaInteractive: InteractiveToolDef[] = [
  interDef({
    slug: "audio-tone-frequency-generator",
    hub: "media",
    title: "Browser Web-Audio Sine/Square Test Tone & Speaker Tester",
    description: "Generate pure 20 Hz–20,000 Hz test tones locally using Web Audio API to test speakers, headphones, or tinnitus pitch.",
    keywords: ["online tone generator", "frequency speaker test"],
    inputLabel: "Frequency Notes (optional)",
    inputPlaceholder: "440 Hz = Concert A4",
    defaultInput: "440 Hz (Concert A4) — Use Play/Stop button above.",
    supportsTonePlayer: true,
    options: [
      { id: "frequency", label: "Frequency (Hz, 20–20000)", type: "number", defaultValue: 440, min: 20, max: 20000, step: 10 },
      {
        id: "waveform",
        label: "Waveform",
        type: "select",
        defaultValue: "sine",
        options: [
          { label: "Sine (Pure Tone)", value: "sine" },
          { label: "Square", value: "square" },
          { label: "Triangle", value: "triangle" },
          { label: "Sawtooth", value: "sawtooth" },
        ],
      },
    ],
    process({ options }) {
      const f = Math.max(20, Math.min(20000, n(options.frequency, 440)));
      return {
        metrics: [
          { label: "Active Frequency", value: `${f} Hz`, highlight: true },
          { label: "Waveform", value: s(options.waveform, "sine") },
          { label: "Period", value: `${fmtNum(1000 / f, 3)} ms` },
        ],
        outputText: `Web Audio Oscillator ready at ${f} Hz (${s(options.waveform, "sine")}). Click Play Test Tone above to listen.`,
      };
    },
  }),
  interDef({
    slug: "srt-subtitle-time-shifter",
    hub: "media",
    title: "SRT Subtitle Delay / Sync Time Shifter (+/- Seconds)",
    description: "Shift all timestamps in an SRT subtitle file forward or backward by exact milliseconds/seconds to fix out-of-sync captions.",
    keywords: ["srt subtitle shifter", "fix out of sync subtitles"],
    inputLabel: "Paste SRT Subtitle Content",
    inputPlaceholder: "1\n00:00:02,000 --> 00:00:05,500\nHello!",
    defaultInput: "1\n00:00:02,500 --> 00:00:05,000\nWelcome to ContentVerse.\n\n2\n00:00:06,000 --> 00:00:09,200\nAll timestamps shift cleanly.",
    options: [{ id: "offsetMs", label: "Shift Offset (Milliseconds, e.g. 1500 or -1000)", type: "number", defaultValue: 1500, min: -3600000, max: 3600000, step: 250 }],
    process({ input, options }) {
      const shift = Math.round(n(options.offsetMs, 0));
      const toMs = (h: number, m: number, s2: number, ms: number) => ((h * 3600 + m * 60 + s2) * 1000) + ms;
      const fmtMs = (t: number) => {
        const clamped = Math.max(0, t);
        const h = Math.floor(clamped / 3600000);
        const m = Math.floor((clamped % 3600000) / 60000);
        const s2 = Math.floor((clamped % 60000) / 1000);
        const ms = clamped % 1000;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s2).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
      };
      let count = 0;
      const shifted = input.replace(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/g, (_, h, m, s2, ms) => {
        count++;
        return fmtMs(toMs(Number(h), Number(m), Number(s2), Number(ms)) + shift);
      });
      return {
        metrics: [
          { label: "Timestamps Shifted", value: String(count), highlight: true },
          { label: "Applied Offset", value: `${shift >= 0 ? "+" : ""}${shift} ms` },
        ],
        outputText: shifted,
        downloadFileName: "shifted-subtitles.srt",
      };
    },
  }),
];
