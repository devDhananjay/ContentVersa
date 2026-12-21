"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Mic, Square, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/i18n/use-dictionary";

const maxAudioBytes = 20 * 1024 * 1024;
const sampleRate = 16000;

type Capture = {
  recorder: MediaRecorder;
  stream: MediaStream;
  timer: ReturnType<typeof setTimeout>;
};

async function readSamples(file: Blob) {
  const decoder = new AudioContext();
  let audio: AudioBuffer;
  try {
    audio = await decoder.decodeAudioData(await file.arrayBuffer());
  } finally {
    await decoder.close();
  }
  if (audio.duration > 90) throw new RangeError();
  const resampler = new OfflineAudioContext(1, Math.ceil(audio.duration * sampleRate), sampleRate);
  const source = resampler.createBufferSource();
  source.buffer = audio;
  source.connect(resampler.destination);
  source.start();
  return (await resampler.startRendering()).getChannelData(0);
}

export function AudioTranscription({ language, onTranscript }: { language: string; onTranscript: (text: string) => void }) {
  const hi = useLocale() === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [phase, setPhase] = useState<"idle" | "opening" | "recording" | "processing">("idle");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const capture = useRef<Capture | null>(null);
  const worker = useRef<Worker | null>(null);
  const sequence = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const append = useRef(onTranscript);
  append.current = onTranscript;

  function stopCapture() {
    const current = capture.current;
    if (!current) return;
    capture.current = null;
    clearTimeout(current.timer);
    if (current.recorder.state !== "inactive") current.recorder.stop();
    current.stream.getTracks().forEach((track) => track.stop());
  }

  function cancel() {
    sequence.current++;
    stopCapture();
    worker.current?.terminate();
    worker.current = null;
  }

  useEffect(() => cancel, []);

  async function transcribe(file: Blob, job = ++sequence.current) {
    setError("");
    setStatus("");
    if (!file.size || file.size > maxAudioBytes) {
      setPhase("idle");
      setError(t("Choose an audio file up to 20 MB.", "20 MB तक की ऑडियो फ़ाइल चुनें।"));
      return;
    }
    setPhase("processing");
    setStatus(t("Preparing audio…", "ऑडियो तैयार हो रहा है…"));
    try {
      const samples = await readSamples(file);
      if (job !== sequence.current) return;
      const model = worker.current ??= new Worker(new URL("./transcription.worker.ts", import.meta.url), { type: "module" });
      const failed = () => {
        if (job !== sequence.current) return;
        model.terminate();
        worker.current = null;
        setPhase("idle");
        setStatus("");
        setError(t("Could not load or run the speech model. Check your connection and try a shorter audio clip.", "स्पीच मॉडल नहीं चला। कनेक्शन जाँचें और छोटी ऑडियो क्लिप से फिर कोशिश करें।"));
      };
      model.onmessage = ({ data }) => {
        if (job !== sequence.current) return;
        if (data.state === "error") return failed();
        if (data.state === "loading") setStatus(t("Loading the speech model…", "स्पीच मॉडल लोड हो रहा है…"));
        if (data.state === "downloading") setStatus(t("Downloading speech model files…", "स्पीच मॉडल फ़ाइलें डाउनलोड हो रही हैं…"));
        if (data.state === "transcribing") setStatus(t("Transcribing on this device…", "इस डिवाइस पर टेक्स्ट बन रहा है…"));
        if (data.state === "done") {
          setPhase("idle");
          if (data.text) append.current(data.text);
          setStatus(data.text ? t("Transcript added.", "टेक्स्ट जोड़ दिया गया।")
            : t("No speech detected in this audio.", "इस ऑडियो में बोलने की आवाज़ नहीं मिली।"));
        }
      };
      model.onerror = failed;
      model.postMessage({ samples, language }, [samples.buffer]);
    } catch (err) {
      if (job !== sequence.current) return;
      setPhase("idle");
      setStatus("");
      setError(err instanceof RangeError
        ? t("Use an audio clip up to 90 seconds.", "90 सेकंड तक की ऑडियो क्लिप चुनें।")
        : t("This browser could not read the audio. Try an MP3, WAV or M4A file.", "ब्राउज़र ऑडियो नहीं पढ़ सका। MP3, WAV या M4A आज़माएँ।"));
    }
  }

  async function record() {
    const job = ++sequence.current;
    setError("");
    setStatus("");
    setPhase("opening");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (job !== sequence.current) { stream.getTracks().forEach((track) => track.stop()); return; }
      const recorder = new MediaRecorder(stream);
      const parts: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size) parts.push(event.data); };
      recorder.onstop = () => {
        if (job === sequence.current) void transcribe(new Blob(parts, { type: recorder.mimeType }), job);
      };
      recorder.onerror = () => {
        if (job !== sequence.current) return;
        cancel();
        setPhase("idle");
        setError(t("Recording stopped. Try again or choose an audio file.", "रिकॉर्डिंग रुक गई। फिर कोशिश करें या ऑडियो फ़ाइल चुनें।"));
      };
      recorder.start();
      capture.current = { recorder, stream, timer: setTimeout(stopCapture, 60_000) };
      setPhase("recording");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (job !== sequence.current) return;
      setPhase("idle");
      setError(t("Could not open the microphone. Allow access in your browser or choose an audio file.", "माइक नहीं खुला। अनुमति दें या ऑडियो फ़ाइल चुनें।"));
    }
  }

  const busy = phase !== "idle";
  return (
    <section aria-label={t("Record or transcribe audio", "ऑडियो रिकॉर्ड करें या टेक्स्ट बनाएं")} className="space-y-3 rounded-xl border bg-card p-3">
      <h3 className="flex items-center gap-2 text-sm font-semibold"><AudioLines aria-hidden="true" className="size-4" />{t("Record or choose audio", "ऑडियो रिकॉर्ड करें या चुनें")}</h3>
      <p className="text-xs leading-relaxed text-muted-foreground">{t("Audio stays on your device. First use downloads a speech model. Record up to 60 seconds, or choose an audio file up to 90 seconds and 20 MB.", "ऑडियो इस डिवाइस पर रहता है। पहली बार मॉडल डाउनलोड होगा। 60 सेकंड तक रिकॉर्ड करें या 90 सेकंड और 20 MB तक की फ़ाइल चुनें।")}</p>
      <div className="flex flex-wrap gap-2">
        {phase === "recording" ? (
          <Button type="button" size="sm" onClick={() => { setPhase("processing"); stopCapture(); }}><Square aria-hidden="true" className="size-4" />{t("Stop and transcribe", "रोकें और टेक्स्ट बनाएं")}</Button>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void record()}><Mic aria-hidden="true" className="size-4" />{t("Record audio", "रिकॉर्ड करें")}</Button>
        )}
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}><Upload aria-hidden="true" className="size-4" />{t("Choose audio file", "ऑडियो फ़ाइल चुनें")}</Button>
        {busy && <Button type="button" size="sm" variant="ghost" onClick={() => { cancel(); setPhase("idle"); setStatus(""); }}><X aria-hidden="true" className="size-4" />{t("Cancel", "रद्द करें")}</Button>}
      </div>
      <input ref={input} type="file" accept="audio/*,.m4a,.webm" hidden aria-label={t("Audio file", "ऑडियो फ़ाइल")} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void transcribe(file);
      }} />
      {(status || phase === "recording" || phase === "opening") && <p role="status" className="text-xs">{status || (phase === "recording" ? t("Recording…", "रिकॉर्ड हो रहा है…") : t("Opening microphone…", "माइक खुल रहा है…"))}</p>}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </section>
  );
}
