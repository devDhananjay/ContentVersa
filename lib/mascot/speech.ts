import type { MascotEngine } from "./engine";
import type { MascotEmotion, MascotViseme } from "./types";

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

const VISEME_SHAPES: Record<MascotViseme, { open: number; width: number; round: number }> = {
  closed: { open: 0.04, width: 1.05, round: 0 },
  neutral: { open: 0.08, width: 1.15, round: 0 },
  ah: { open: 0.92, width: 1.1, round: 0.25 },
  ee: { open: 0.48, width: 1.32, round: 0 },
  ih: { open: 0.42, width: 1.18, round: 0.1 },
  oh: { open: 0.78, width: 0.82, round: 0.85 },
  oo: { open: 0.56, width: 0.68, round: 1.0 },
  mbp: { open: 0.05, width: 1.0, round: 0 },
  fv: { open: 0.22, width: 1.12, round: 0.1 },
  l: { open: 0.36, width: 1.06, round: 0.15 },
};

function charToViseme(ch: string): MascotViseme {
  const c = ch.toLowerCase();
  if (/[\s.,!?;:\-–—]/.test(c)) return "closed";
  if (/[aāआअ]/.test(c)) return "ah";
  if (/[eēएऐई]/.test(c)) return "ee";
  if (/[iīइ]/.test(c)) return "ih";
  if (/[oōओऔ]/.test(c)) return "oh";
  if (/[uūउऊ]/.test(c)) return "oo";
  if (/[mbpमबपभ]/.test(c)) return "mbp";
  if (/[fvफव]/.test(c)) return "fv";
  if (/[lल]/.test(c)) return "l";
  if (/[aeiou]/.test(c)) return "ah";
  return Math.random() > 0.5 ? "ih" : "ah";
}

function cleanForNaturalSpeech(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/[•▪◦→←✨🔥📊🪙📬🙏]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitNaturalSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function pickBestVoice(isHindi: boolean): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const avoid = /fred|albert|zarvox|trinoids|bells|boing|bubbles|cellos|deranged|whisper/i;
  const pool = voices.filter((v) => !avoid.test(v.name));
  const candidates = pool.length ? pool : voices;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    if (isHindi) {
      if (lang.startsWith("hi")) score += 100;
      else if (lang.includes("in")) score += 40;
    } else {
      if (lang === "en-in") score += 95;
      else if (lang === "en-gb" || lang === "en-us") score += 80;
      else if (lang.startsWith("en")) score += 60;
    }

    if (/natural|neural|online|enhanced|premium/.test(name)) score += 60;
    if (/google/.test(name)) score += 45;
    if (/samantha|rishi|lekha|veena|neerja|swara|aria|jenny|ava|karen|daniel/.test(name)) {
      score += 35;
    }
    if (!v.localService) score += 15;
    return score;
  };

  return [...candidates].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

export class MascotSpeechController {
  private engine: MascotEngine;
  private lipTimer: ReturnType<typeof setInterval> | null = null;
  private fallbackEndTimer: ReturnType<typeof setTimeout> | null = null;
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;
  private recognition: InstanceType<SpeechRecognitionCtor> | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordTimer: ReturnType<typeof setTimeout> | null = null;
  private whisperWorker: Worker | null = null;
  private visemeStream: MascotViseme[] = [];
  private cursor = 0;
  private speechSession = 0;

  constructor(engine: MascotEngine) {
    this.engine = engine;
  }

  isTtsSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  isRecognitionSupported(): boolean {
    if (typeof window === "undefined") return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const hasMedia = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition || hasMedia);
  }

  private startVisemeLoop(text: string) {
    this.stopVisemeLoop();
    this.visemeStream = Array.from(text).map(charToViseme);
    this.cursor = 0;

    this.lipTimer = setInterval(() => {
      if (this.cursor >= this.visemeStream.length) {
        this.cursor = 0;
      }
      const v = this.visemeStream[this.cursor] ?? "neutral";
      const shape = VISEME_SHAPES[v];
      this.engine.setViseme(v, shape.open, shape.width, shape.round);
      this.cursor += 1;
    }, 68);
  }

  private stopVisemeLoop() {
    if (this.lipTimer) {
      clearInterval(this.lipTimer);
      this.lipTimer = null;
    }
    if (this.fallbackEndTimer) {
      clearTimeout(this.fallbackEndTimer);
      this.fallbackEndTimer = null;
    }
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    this.visemeStream = [];
    this.cursor = 0;
    this.engine.setViseme("neutral", 0, 1, 0);
  }

  speak(
    text: string,
    opts?: {
      emotion?: MascotEmotion;
      muted?: boolean;
      onEnd?: () => void;
    }
  ) {
    const clean = cleanForNaturalSpeech(text);
    if (!clean) return;

    this.stopSpeaking();
    const session = ++this.speechSession;
    const emotion = opts?.emotion ?? "talking";
    this.engine.startSpeaking(emotion);

    if (opts?.muted || !this.isTtsSupported()) {
      this.startVisemeLoop(clean);
      const approxMs = Math.min(5500, Math.max(1200, clean.length * 52));
      this.fallbackEndTimer = setTimeout(() => {
        if (session !== this.speechSession) return;
        this.stopVisemeLoop();
        this.engine.stopSpeaking();
        opts?.onEnd?.();
      }, approxMs);
      return;
    }

    const sentences = splitNaturalSentences(clean);
    const isHindi = /[\u0900-\u097F]/.test(clean);
    const voice = pickBestVoice(isHindi);
    let idx = 0;

    const speakNextSentence = () => {
      if (session !== this.speechSession) return;
      if (idx >= sentences.length) {
        this.stopVisemeLoop();
        this.engine.stopSpeaking();
        opts?.onEnd?.();
        return;
      }

      const part = sentences[idx];
      idx += 1;
      this.startVisemeLoop(part);

      const utterance = new SpeechSynthesisUtterance(part);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = isHindi ? "hi-IN" : "en-IN";
      }
      utterance.rate = 0.98;
      utterance.pitch = 1.03;

      utterance.onboundary = (ev) => {
        if (session !== this.speechSession) return;
        if (
          typeof ev.charIndex === "number" &&
          ev.charIndex >= 0 &&
          ev.charIndex < this.visemeStream.length
        ) {
          this.cursor = ev.charIndex;
          const v = this.visemeStream[this.cursor] ?? "ah";
          const shape = VISEME_SHAPES[v];
          this.engine.setViseme(v, shape.open, shape.width, shape.round);
        }
      };

      utterance.onend = () => {
        if (session !== this.speechSession) return;
        this.engine.setViseme("closed", 0.04, 1.05, 0);
        this.pauseTimer = setTimeout(speakNextSentence, 95);
      };

      utterance.onerror = () => {
        if (session !== this.speechSession) return;
        this.stopVisemeLoop();
        this.engine.stopSpeaking();
        opts?.onEnd?.();
      };

      if (session !== this.speechSession) return;
      window.speechSynthesis.speak(utterance);
    };

    // Slight delay after cancel() prevents Safari from dropping the new utterance
    this.pauseTimer = setTimeout(speakNextSentence, 35);
  }

  stopSpeaking() {
    this.speechSession += 1;
    this.stopVisemeLoop();
    if (this.isTtsSupported()) {
      window.speechSynthesis.cancel();
    }
    this.engine.stopSpeaking();
  }

  private async transcribeBlobOnDevice(
    blob: Blob,
    lang: "en-IN" | "hi-IN",
    onResult: (transcript: string) => void,
    onInterim?: (text: string) => void,
    onError?: (err: string) => void,
    onEnd?: () => void
  ) {
    try {
      onInterim?.("Transcribing voice…");
      const arrayBuf = await blob.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx({ sampleRate: 16000 });
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();
      const samples = new Float32Array(decoded.getChannelData(0));

      const worker =
        this.whisperWorker ??
        (this.whisperWorker = new Worker(
          new URL("../../app/tools/text/transcription.worker.ts", import.meta.url),
          { type: "module" }
        ));

      worker.onmessage = ({ data }: MessageEvent<{ state: string; text?: string }>) => {
        if (data.state === "loading" || data.state === "downloading") {
          onInterim?.("Loading voice model…");
        } else if (data.state === "transcribing") {
          onInterim?.("Transcribing…");
        } else if (data.state === "done") {
          onInterim?.("");
          const txt = data.text?.trim();
          if (txt) onResult(txt);
          else onError?.("No speech detected — try speaking closer to the mic.");
          onEnd?.();
        } else if (data.state === "error") {
          onInterim?.("");
          onError?.("Voice model unavailable in this browser — please use Chrome/Safari or type your message.");
          onEnd?.();
        }
      };

      worker.onerror = () => {
        onInterim?.("");
        onError?.("Voice transcription worker failed.");
        onEnd?.();
      };

      worker.postMessage({ samples, language: lang === "hi-IN" ? "hi" : "en" }, [samples.buffer]);
    } catch {
      onInterim?.("");
      onError?.("Could not decode recorded audio.");
      onEnd?.();
    }
  }

  private async startMediaRecorderFallback(opts: {
    lang?: "en-IN" | "hi-IN";
    onResult: (transcript: string) => void;
    onInterim?: (transcript: string) => void;
    onError?: (err: string) => void;
    onEnd?: () => void;
  }) {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.engine.stopListening();
        opts.onError?.("Microphone access is not available in this browser.");
        opts.onEnd?.();
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      const recorder = new MediaRecorder(stream);
      this.mediaRecorder = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        this.mediaStream = null;
        this.mediaRecorder = null;
        if (this.recordTimer) {
          clearTimeout(this.recordTimer);
          this.recordTimer = null;
        }
        this.engine.stopListening();
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (blob.size > 0) {
          void this.transcribeBlobOnDevice(
            blob,
            opts.lang ?? "en-IN",
            opts.onResult,
            opts.onInterim,
            opts.onError,
            opts.onEnd
          );
        } else {
          opts.onEnd?.();
        }
      };

      this.engine.startListening();
      recorder.start();
      this.recordTimer = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 10_000);
    } catch {
      this.engine.stopListening();
      opts.onError?.("Microphone permission denied or unavailable.");
      opts.onEnd?.();
    }
  }

  startListening(opts: {
    lang?: "en-IN" | "hi-IN";
    onResult: (transcript: string) => void;
    onInterim?: (transcript: string) => void;
    onError?: (err: string) => void;
    onEnd?: () => void;
  }): boolean {
    if (!this.isRecognitionSupported()) {
      opts.onError?.("Voice input is not supported in this browser.");
      return false;
    }
    this.stopSpeaking();
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      void this.startMediaRecorderFallback(opts);
      return true;
    }

    const rec = new Ctor();
    rec.lang = opts.lang ?? "en-IN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let fellBack = false;

    rec.onresult = (event) => {
      const resultList = event.results as unknown as ArrayLike<
        ArrayLike<{ transcript: string }> & { isFinal?: boolean }
      >;
      let full = "";
      let isFinal = false;
      for (let i = 0; i < resultList.length; i++) {
        const item = resultList[i];
        full += item?.[0]?.transcript ?? "";
        if (item?.isFinal) isFinal = true;
      }
      const trimmed = full.trim();
      if (!trimmed) return;
      if (isFinal) {
        opts.onResult(trimmed);
      } else {
        opts.onInterim?.(trimmed);
      }
    };
    rec.onerror = (e) => {
      if (e.error === "network" || e.error === "service-not-allowed") {
        fellBack = true;
        try {
          rec.stop();
        } catch {}
        this.recognition = null;
        void this.startMediaRecorderFallback(opts);
        return;
      }
      this.engine.stopListening();
      opts.onError?.(e.error || "Microphone permission denied or unavailable.");
    };
    rec.onend = () => {
      if (fellBack) return;
      this.engine.stopListening();
      opts.onEnd?.();
    };

    this.recognition = rec;
    this.engine.startListening();
    try {
      rec.start();
      return true;
    } catch {
      void this.startMediaRecorderFallback(opts);
      return true;
    }
  }

  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      try {
        this.mediaRecorder.stop();
      } catch {}
      return;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.recordTimer) {
      clearTimeout(this.recordTimer);
      this.recordTimer = null;
    }
    this.engine.stopListening();
  }

  dispose() {
    this.stopSpeaking();
    this.stopListening();
    if (this.whisperWorker) {
      this.whisperWorker.terminate();
      this.whisperWorker = null;
    }
  }
}
