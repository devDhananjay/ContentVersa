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
  if (/[\s.,!?;:\-–—।॥]/.test(c)) return "closed";
  if (/[aāआअा]/.test(c)) return "ah";
  if (/[eēएऐईेैी]/.test(c)) return "ee";
  if (/[iīइि]/.test(c)) return "ih";
  if (/[oōओऔोौ]/.test(c)) return "oh";
  if (/[uūउऊुू]/.test(c)) return "oo";
  if (/[mbpमबपभ]/.test(c)) return "mbp";
  if (/[fvफव]/.test(c)) return "fv";
  if (/[lल]/.test(c)) return "l";
  if (/[aeiou]/.test(c)) return "ah";
  return Math.random() > 0.5 ? "ih" : "ah";
}

function cleanForNaturalSpeech(raw: string): string {
  return raw
    .replace(/```[^\n]*\n[\s\S]*?(?:```|$)|~~~[^\n]*\n[\s\S]*?(?:~~~|$)/g, " ")
    .replace(/\[([^\]]+)\]\([^\s)]+\)/g, "$1")
    .replace(/(?:https?:\/\/|www\.)\S+|(?:^|\s)\/[\w/-]+(?=\s|$)/g, " ")
    .replace(/^[ \t]*(?:#{1,6}|[-*]|\d+\.)[ \t]+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/[•▪◦→←✨🔥📊🪙📬🙏]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, " ")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/ *\r?\n(?:\s*\r?\n)* */g, "\n")
    .trim();
}

function splitNaturalSentences(text: string): string[] {
  return text.split(/\n+/).flatMap((paragraph) => {
    const words = paragraph.trim().split(/\s+/);
    if (!words[0]) return [];
    if (words.length <= 44) return [words.join(" ")];
    return paragraph.split(/(?<=[.!?।])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
  });
}

function pickBestVoice(isHindi: boolean, allowAccentFallback: boolean): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const avoid = /fred|albert|zarvox|trinoids|bells|boing|bubbles|cellos|deranged|whisper/i;
  const matchesLanguage = (voice: SpeechSynthesisVoice, language: string) =>
    voice.lang.toLowerCase().split(/[-_]/)[0] === language;
  const indianEnglish = (voice: SpeechSynthesisVoice) => /^en[-_]in$/i.test(voice.lang);
  const matchingVoices = voices.filter((voice) => matchesLanguage(voice, isHindi ? "hi" : "en"));
  const languageVoices = isHindi && allowAccentFallback && !matchingVoices.length ? voices.filter(indianEnglish) : matchingVoices;
  const preferred = languageVoices.filter((voice) => !avoid.test(voice.name));
  const candidates = preferred.length ? preferred : languageVoices;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    if (isHindi) {
      if (lang === "hi-in") score += 20;
    } else {
      if (lang === "en-in") score += 95;
      else if (lang === "en-gb" || lang === "en-us") score += 80;
      else if (lang.startsWith("en")) score += 60;
    }

    if (/natural|neural|enhanced|premium/.test(name)) score += 75;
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
  private captureSession = 0;
  private whisperBusy = false;
  private paused = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private continueSpeech: (() => void) | null = null;
  private stopRecording: (() => void) | null = null;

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

  playRecording(
    src: string,
    opts: {
      mouthAt: (seconds: number) => number;
      emotion?: MascotEmotion;
      endAt?: number;
      onTime?: (seconds: number) => void;
      onEnd?: () => void;
      onError?: () => void;
      onRelease?: () => void;
    }
  ) {
    this.stopSpeaking();
    const session = this.speechSession;
    const player = new Audio(src);
    let frame = 0;

    this.stopRecording = () => {
      cancelAnimationFrame(frame);
      player.onplaying = null;
      player.onended = null;
      player.onerror = null;
      player.ontimeupdate = null;
      player.pause();
      opts.onRelease?.();
    };

    const finish = (callback?: () => void) => {
      if (session !== this.speechSession) return;
      this.stopSpeaking();
      callback?.();
    };
    const syncMouth = () => {
      if (session !== this.speechSession) return;
      const seconds = player.currentTime;
      if (opts.endAt !== undefined && seconds >= opts.endAt) {
        finish(opts.onEnd);
        return;
      }
      const open = opts.mouthAt(seconds);
      this.engine.setViseme(open > 0.12 ? "ah" : "closed", open, 0.95 + open * 0.24, 0.16);
      opts.onTime?.(seconds);
      frame = requestAnimationFrame(syncMouth);
    };

    player.onplaying = () => {
      cancelAnimationFrame(frame);
      if (!this.engine.getSnapshot().speaking) this.engine.startSpeaking(opts.emotion);
      syncMouth();
    };
    player.onended = () => finish(opts.onEnd);
    player.onerror = () => finish(opts.onError);
    if (opts.endAt !== undefined) {
      const endAt = opts.endAt;
      player.ontimeupdate = () => {
        if (player.currentTime >= endAt) finish(opts.onEnd);
      };
    }
    void player.play().catch(() => finish(opts.onError));
  }

  async loadReplyRecording(ticket: string, signal: AbortSignal) {
    const res = await fetch("/api/help/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
      signal,
    });
    if (!res.ok) throw new Error("Versie voice unavailable");
    const blob = await res.blob();
    const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return { blob, mouthAt: () => 0 };

    const context = new AudioContextClass();
    try {
      const decoded = await context.decodeAudioData(await blob.arrayBuffer());
      const samples = decoded.getChannelData(0);
      const stride = Math.round(decoded.sampleRate / 30);
      const levels = new Float32Array(Math.ceil(samples.length / stride));
      let peak = 0;
      for (let frame = 0; frame < levels.length; frame++) {
        let energy = 0;
        const end = Math.min((frame + 1) * stride, samples.length);
        for (let i = frame * stride; i < end; i++) energy += samples[i] ** 2;
        const level = Math.sqrt(energy / stride);
        levels[frame] = level;
        peak = Math.max(peak, level);
      }
      return {
        blob,
        mouthAt: (seconds: number) => Math.min(1, Math.max(0, ((levels[Math.floor(seconds * 30)] ?? 0) - 0.008) / Math.max(peak * 0.55, 0.04))),
      };
    } catch {
      return { blob, mouthAt: () => 0 };
    } finally {
      void context.close().catch(() => {});
    }
  }

  playReplyRecording(
    recording: { blob: Blob; mouthAt: (seconds: number) => number },
    emotion: MascotEmotion,
    onError?: () => void,
  ) {
    const url = URL.createObjectURL(recording.blob);
    this.playRecording(url, {
      mouthAt: recording.mouthAt,
      emotion,
      onRelease: () => URL.revokeObjectURL(url),
      onError,
    });
  }

  speak(
    text: string,
    opts?: {
      emotion?: MascotEmotion;
      locale?: string;
      speed?: number;
      muted?: boolean;
      onEnd?: () => void;
      onError?: () => void;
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

    const phrases = splitNaturalSentences(clean);
    // Use a Hindi voice for both Devanagari and common Roman Hindi replies.
    const detectedHindi =
      /[\u0900-\u097F]/.test(clean) ||
      /\b(namaste|doston|main hoon|aapka|karo|hai|hain|nahi|nahin|bilkul|samjho|samjhata|chalo|arre|sochne|gaya)\b/i.test(clean);
    const requested = opts?.locale;
    const baseLanguage = requested?.toLowerCase().split("-")[0];
    const isHindi = baseLanguage ? baseLanguage === "hi" : detectedHindi;
    const voice = baseLanguage && !["en", "hi"].includes(baseLanguage)
      ? window.speechSynthesis.getVoices().find(candidate => candidate.lang.toLowerCase() === requested?.toLowerCase())
        ?? window.speechSynthesis.getVoices().find(candidate => candidate.lang.toLowerCase().split("-")[0] === baseLanguage)
      : pickBestVoice(isHindi, !requested);
    let idx = 0;

    const speakNextSentence = () => {
      if (session !== this.speechSession || this.paused) return;
      if (idx >= phrases.length) {
        this.continueSpeech = null;
        this.stopVisemeLoop();
        this.engine.stopSpeaking();
        opts?.onEnd?.();
        return;
      }

      const part = phrases[idx];
      idx += 1;
      const utterance = new SpeechSynthesisUtterance(part);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = requested && !["en", "hi"].includes(requested) ? requested : isHindi ? "hi-IN" : "en-IN";
      }
      const naturalVoice = /natural|neural|enhanced|premium/i.test(voice?.name ?? "");
      utterance.rate = (isHindi ? 0.94 : 0.97) * Math.min(1.5, Math.max(0.65, opts?.speed ?? 1));
      utterance.pitch = naturalVoice ? 1.02 : 1.07;

      utterance.onstart = () => {
        if (session !== this.speechSession) return;
        this.startVisemeLoop(part);
      };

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
        this.activeUtterance = null;
        this.stopVisemeLoop();
        this.engine.setViseme("closed", 0.04, 1.05, 0);
        this.pauseTimer = setTimeout(speakNextSentence, /[.!?।]$/.test(part) ? 125 : 190);
      };

      utterance.onerror = () => {
        if (session !== this.speechSession) return;
        this.activeUtterance = null;
        this.continueSpeech = null;
        this.stopVisemeLoop();
        this.engine.stopSpeaking();
        opts?.onError?.();
        opts?.onEnd?.();
      };

      if (session !== this.speechSession) return;
      this.activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    };

    // Slight delay after cancel() prevents Safari from dropping the new utterance
    this.continueSpeech = speakNextSentence;
    this.pauseTimer = setTimeout(speakNextSentence, 35);
  }

  canPauseSpeaking() {
    return Boolean(this.continueSpeech) && this.isTtsSupported();
  }

  pauseSpeaking() {
    if (!this.canPauseSpeaking()) return false;
    this.paused = true;
    this.stopVisemeLoop();
    if (this.activeUtterance) window.speechSynthesis.pause();
    return true;
  }

  resumeSpeaking() {
    if (!this.paused) return;
    this.paused = false;
    if (this.activeUtterance) {
      window.speechSynthesis.resume();
      this.startVisemeLoop(this.activeUtterance.text);
    } else {
      this.continueSpeech?.();
    }
  }

  stopSpeaking() {
    this.speechSession += 1;
    const wasPaused = this.paused;
    this.paused = false;
    this.continueSpeech = null;
    this.activeUtterance = null;
    this.stopRecording?.();
    this.stopRecording = null;
    this.stopVisemeLoop();
    if (this.isTtsSupported()) {
      window.speechSynthesis.cancel();
      if (wasPaused) window.speechSynthesis.resume();
    }
    this.engine.stopSpeaking();
  }

  private async transcribeBlobOnDevice(
    session: number,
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
      if (session !== this.captureSession) return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx({ sampleRate: 16000 });
      const decoded = await ctx.decodeAudioData(arrayBuf).finally(() => ctx.close());
      if (session !== this.captureSession) return;
      const samples = new Float32Array(decoded.getChannelData(0));

      const worker =
        this.whisperWorker ??
        (this.whisperWorker = new Worker(
          new URL("../../app/tools/text/transcription.worker.ts", import.meta.url),
          { type: "module" }
        ));

      worker.onmessage = ({ data }: MessageEvent<{ state: string; text?: string }>) => {
        if (session !== this.captureSession) return;
        if (data.state === "loading" || data.state === "downloading") {
          onInterim?.("Loading voice model…");
        } else if (data.state === "transcribing") {
          onInterim?.("Transcribing…");
        } else if (data.state === "done") {
          this.whisperBusy = false;
          onInterim?.("");
          const txt = data.text?.trim();
          if (txt) onResult(txt);
          else onError?.("No speech detected — try speaking closer to the mic.");
          onEnd?.();
        } else if (data.state === "error") {
          this.whisperBusy = false;
          onInterim?.("");
          onError?.("Voice model unavailable in this browser — please use Chrome/Safari or type your message.");
          onEnd?.();
        }
      };

      worker.onerror = () => {
        if (session !== this.captureSession) return;
        this.whisperBusy = false;
        this.whisperWorker?.terminate();
        this.whisperWorker = null;
        onInterim?.("");
        onError?.("Voice transcription worker failed.");
        onEnd?.();
      };

      this.whisperBusy = true;
      worker.postMessage({ samples, language: lang === "hi-IN" ? "hi" : "en" }, [samples.buffer]);
    } catch {
      if (session !== this.captureSession) return;
      this.whisperBusy = false;
      onInterim?.("");
      onError?.("Could not decode recorded audio.");
      onEnd?.();
    }
  }

  private async startMediaRecorderFallback(session: number, opts: {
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
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (session !== this.captureSession) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.mediaStream = stream;
      const recorder = new MediaRecorder(stream);
      this.mediaRecorder = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (session !== this.captureSession) return;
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
            session,
            blob,
            opts.lang ?? "en-IN",
            text => { if (session === this.captureSession) opts.onResult(text); },
            text => { if (session === this.captureSession) opts.onInterim?.(text); },
            error => { if (session === this.captureSession) opts.onError?.(error); },
            () => { if (session === this.captureSession) opts.onEnd?.(); }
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
      if (session !== this.captureSession) return;
      this.mediaStream?.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
      this.mediaRecorder = null;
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
    this.cancelListening();
    const session = this.captureSession;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      void this.startMediaRecorderFallback(session, opts);
      return true;
    }

    const rec = new Ctor();
    rec.lang = opts.lang ?? "en-IN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let fellBack = false;

    let submitted = false;
    rec.onresult = (event) => {
      if (submitted || fellBack || session !== this.captureSession) return;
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
        submitted = true;
        opts.onResult(trimmed);
      } else {
        opts.onInterim?.(trimmed);
      }
    };
    rec.onerror = (e) => {
      if (session !== this.captureSession) return;
      if (e.error === "network" || e.error === "service-not-allowed") {
        fellBack = true;
        try {
          rec.stop();
        } catch {}
        this.recognition = null;
        void this.startMediaRecorderFallback(session, opts);
        return;
      }
      this.engine.stopListening();
      opts.onError?.(e.error || "Microphone permission denied or unavailable.");
    };
    rec.onend = () => {
      if (fellBack || session !== this.captureSession) return;
      this.recognition = null;
      this.engine.stopListening();
      opts.onEnd?.();
    };

    this.recognition = rec;
    this.engine.startListening();
    try {
      rec.start();
      return true;
    } catch {
      void this.startMediaRecorderFallback(session, opts);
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

  cancelListening() {
    this.captureSession++;
    if (this.whisperBusy) {
      this.whisperWorker?.terminate();
      this.whisperWorker = null;
      this.whisperBusy = false;
    }
    if (this.mediaRecorder?.state === "recording") {
      this.mediaRecorder.onstop = null;
      this.mediaRecorder.stop();
    }
    this.mediaRecorder = null;
    this.stopListening();
  }

  dispose() {
    this.stopSpeaking();
    this.cancelListening();
    if (this.whisperWorker) {
      this.whisperWorker.terminate();
      this.whisperWorker = null;
    }
  }
}
