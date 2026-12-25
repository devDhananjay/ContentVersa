"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Camera,
  ExternalLink,
  Headphones,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  Palette,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { VoiceWaveIcon } from "@/components/mascot/voice-wave-icon";
import { askMascotAI } from "@/lib/mascot/ai-client";
import {
  ALL_EMOTIONS,
  ALL_GESTURES,
  type BackdropTheme,
  type CameraPreset,
  type HeadphoneStyle,
  type MascotSnapshot,
  type RenderQuality,
} from "@/lib/mascot/types";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-muted/20 text-sm text-muted-foreground">
        Initializing 3D Studio…
      </div>
    ),
  }
);

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: { label: string; href: string }[];
};

export function MascotPlayground() {
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const [snap, setSnap] = React.useState<MascotSnapshot>(() => engine.getSnapshot());

  const [intensity, setIntensity] = React.useState(0.85);
  const [speed, setSpeed] = React.useState(1);
  const [cameraPreset, setCameraPreset] = React.useState<CameraPreset>("threeQuarter");
  const [yaw, setYaw] = React.useState(0);
  const [backdrop, setBackdrop] = React.useState<BackdropTheme>("ivory");
  const [headphones, setHeadphones] = React.useState<HeadphoneStyle>("pearl");
  const [quality, setQuality] = React.useState<RenderQuality>("balanced");
  const [fullscreen, setFullscreen] = React.useState(false);
  const [autoDemo, setAutoDemo] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [voiceLang, setVoiceLang] = React.useState<"en-IN" | "hi-IN">("en-IN");
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [messages, setMessages] = React.useState<Msg[]>([
    {
      id: "init",
      role: "assistant",
      content: "Namaste! I'm Versie 3D. Test my 15 expressions, 14 gestures, voice, or lip-sync below!",
    },
  ]);

  React.useEffect(() => {
    const unsub = engine.subscribe(setSnap);
    engine.wave();
    return () => {
      unsub();
      speech.dispose();
    };
  }, [engine, speech]);

  React.useEffect(() => {
    if (!autoDemo) return;
    let i = 0;
    const id = window.setInterval(() => {
      const em = ALL_EMOTIONS[i % ALL_EMOTIONS.length];
      const gs = ALL_GESTURES[i % ALL_GESTURES.length];
      engine.setEmotion(em.id, intensity);
      engine.playGesture(gs.id, true);
      i += 1;
    }, 2800);
    return () => window.clearInterval(id);
  }, [autoDemo, engine, intensity]);

  const sendChat = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    setMessages((p) => [...p, { id: `u-${Date.now()}`, role: "user", content: trimmed }]);
    setBusy(true);
    engine.startThinking();
    try {
      const res = await askMascotAI(
        trimmed,
        messages.map((m) => ({ role: m.role, content: m.content })),
        "/ai/playground"
      );
      setMessages((p) => [
        ...p,
        { id: `a-${Date.now()}`, role: "assistant", content: res.reply, links: res.links },
      ]);
      engine.playGesture(res.gesture, true);
      speech.speak(res.reply, { emotion: res.emotion, muted });
    } catch {
      engine.showError();
      toast.error("Could not reach AI endpoint.");
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (snap.listening) {
      speech.stopListening();
      return;
    }
    const started = speech.startListening({
      lang: voiceLang,
      onResult: (t) => void sendChat(t),
      onError: (e) => toast.error(e),
    });
    if (!started) engine.showError();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 3D Stage */}
        <div
          className={cn(
            "lg:col-span-7 flex flex-col rounded-3xl border border-border/80 bg-card/60 p-4 shadow-lg",
            fullscreen && "fixed inset-4 z-[80] bg-background"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[hsl(var(--saffron))]" />
              <span className="text-sm font-semibold">Versie 3D Stage</span>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                {snap.state} · {snap.emotion}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={autoDemo ? "default" : "outline"}
                onClick={() => setAutoDemo((v) => !v)}
                className="h-8 gap-1.5 text-xs"
              >
                {autoDemo ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {autoDemo ? "Stop Demo" : "Auto Demo"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={snap.speaking ? "destructive" : "outline"}
                onClick={() => {
                  if (snap.speaking) {
                    speech.stopSpeaking();
                    return;
                  }
                  speech.speak(
                    "Namaste! Main Versie hoon — aapka smart 3D AI buddy. Poochho kuch bhi!",
                    { emotion: "talking", muted }
                  );
                }}
                className="h-8 gap-1.5 text-xs"
              >
                {snap.speaking ? <VoiceWaveIcon active /> : <VoiceWaveIcon active={false} />}
                {snap.speaking ? "Stop Speaking" : "Speak / Talk"}
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-8 w-8"
                onClick={() => setFullscreen((v) => !v)}
                aria-label="Toggle fullscreen preview"
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>

          <LazyVersie3DCanvas
            engine={engine}
            cameraPreset={cameraPreset}
            characterYaw={yaw}
            headphoneStyle={headphones}
            backdrop={backdrop}
            quality={quality}
            className={cn(fullscreen ? "flex-1 min-h-[360px]" : "h-[380px] sm:h-[460px] w-full")}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Drag to rotate · Move cursor to track · Tap Versie to interact</span>
            <div className="flex items-center gap-1.5">
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => engine.sleep()}>
                <Moon className="h-3 w-3" /> Sleep
              </Button>
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => engine.wakeUp()}>
                <Sun className="h-3 w-3" /> Wake
              </Button>
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => { setAutoDemo(false); speech.stopSpeaking(); engine.resetToIdle(); }}>
                <RotateCcw className="h-3 w-3" /> Reset
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Chat & Voice + Stage Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-border/80 bg-card/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">AI Conversation &amp; Voice</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setVoiceLang((l) => (l === "en-IN" ? "hi-IN" : "en-IN"))}
                  className="rounded-lg border border-border/70 px-2 py-1 text-[11px] font-semibold"
                >
                  {voiceLang === "en-IN" ? "EN-IN" : "HI-IN"}
                </button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    if (next) speech.stopSpeaking();
                  }}
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>

            <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-2xl px-3 py-2 text-xs leading-relaxed",
                    m.role === "user"
                      ? "ml-8 bg-primary text-primary-foreground"
                      : "mr-4 border border-border/70 bg-background"
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.links?.length ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.links.map((l) => (
                        <Link
                          key={l.href + l.label}
                          href={l.href}
                          className="inline-flex items-center gap-1 rounded border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px]"
                        >
                          {l.label} <ExternalLink className="h-2.5 w-2.5" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "Today Nifty 50",
                "Gold rate today",
                "Top 5 trending keyword today",
                "Help me find PDF tools",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={busy}
                  onClick={() => void sendChat(q)}
                  className="rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-[11px] font-medium hover:border-primary/50 transition-colors disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendChat(input);
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask in English, Hindi, or Hinglish…"
                disabled={busy}
                className="h-9 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button
                type="button"
                size="icon"
                variant={snap.listening ? "destructive" : "outline"}
                className="h-9 w-9 shrink-0 rounded-xl"
                onClick={toggleMic}
                aria-label="Voice input"
              >
                {snap.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button type="submit" size="icon" className="h-9 w-9 shrink-0 rounded-xl" disabled={busy || !input.trim()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>

          {/* Sliders & Customization */}
          <div className="rounded-3xl border border-border/80 bg-card/60 p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium flex justify-between">
                  <span>Intensity</span><span>{Math.round(intensity * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={intensity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setIntensity(v);
                    engine.setEmotion(snap.emotion, v);
                  }}
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium flex justify-between">
                  <span>Speed</span><span>{speed.toFixed(2)}x</span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={2}
                  step={0.1}
                  value={speed}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSpeed(v);
                    engine.setAnimationSpeed(v);
                  }}
                  className="w-full"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-medium flex justify-between">
                <span>Character Rotation</span><span>{Math.round((yaw * 180) / Math.PI)}°</span>
              </span>
              <input
                type="range"
                min={-Math.PI}
                max={Math.PI}
                step={0.05}
                value={yaw}
                onChange={(e) => setYaw(Number(e.target.value))}
                className="w-full"
              />
            </label>

            <div className="space-y-1.5">
              <span className="font-medium inline-flex items-center gap-1"><Camera className="h-3.5 w-3.5" /> Camera</span>
              <div className="grid grid-cols-4 gap-1.5">
                {(["front", "threeQuarter", "closeUp", "side"] as CameraPreset[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCameraPreset(c)}
                    className={cn(
                      "rounded-lg border py-1.5 text-[11px] font-medium capitalize",
                      cameraPreset === c ? "border-primary bg-primary text-primary-foreground" : "border-border/70 bg-background/70"
                    )}
                  >
                    {c === "threeQuarter" ? "3/4" : c === "closeUp" ? "Close" : c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-medium inline-flex items-center gap-1"><Palette className="h-3.5 w-3.5" /> Backdrop &amp; Quality</span>
              <div className="grid grid-cols-4 gap-1.5">
                {(["ivory", "studioDark", "saffron", "transparent"] as BackdropTheme[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBackdrop(b)}
                    className={cn(
                      "rounded-lg border py-1.5 text-[11px] font-medium capitalize",
                      backdrop === b ? "border-primary bg-primary text-primary-foreground" : "border-border/70 bg-background/70"
                    )}
                  >
                    {b === "studioDark" ? "Dark" : b}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(["high", "balanced", "low"] as RenderQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={cn(
                      "rounded-lg border py-1 text-[11px] font-medium capitalize",
                      quality === q ? "border-primary bg-primary/15 text-primary" : "border-border/70 bg-background/70"
                    )}
                  >
                    Quality: {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-medium inline-flex items-center gap-1"><Headphones className="h-3.5 w-3.5" /> Headphones</span>
              <div className="grid grid-cols-5 gap-1">
                {(["charcoal", "saffron", "indigo", "pearl", "none"] as HeadphoneStyle[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHeadphones(h)}
                    className={cn(
                      "rounded-lg border py-1.5 text-[10px] font-medium capitalize",
                      headphones === h ? "border-primary bg-primary text-primary-foreground" : "border-border/70 bg-background/70"
                    )}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expressions & Gestures Matrix */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-border/80 bg-card/60 p-4 space-y-3">
          <h3 className="text-sm font-semibold">15 Facial Expressions</h3>
          <div className="flex flex-wrap gap-1.5">
            {ALL_EMOTIONS.map((em) => (
              <button
                key={em.id}
                type="button"
                onClick={() => {
                  setAutoDemo(false);
                  engine.setEmotion(em.id, intensity);
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  snap.emotion === em.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/70 bg-background/80 hover:border-primary/40"
                )}
              >
                {em.label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border/80 bg-card/60 p-4 space-y-3">
          <h3 className="text-sm font-semibold">14 Hand &amp; Body Gestures</h3>
          <div className="flex flex-wrap gap-1.5">
            {ALL_GESTURES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setAutoDemo(false);
                  engine.playGesture(g.id, true);
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  snap.gesture === g.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/70 bg-background/80 hover:border-primary/40"
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
