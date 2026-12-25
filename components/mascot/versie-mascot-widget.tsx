"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { askMascotAI } from "@/lib/mascot/ai-client";
import type {
  BackdropTheme,
  CameraPreset,
  HeadphoneStyle,
  MascotSnapshot,
  RenderQuality,
} from "@/lib/mascot/types";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-muted/20 text-xs text-muted-foreground">
        Loading 3D {`Versie`}…
      </div>
    ),
  }
);

type ChatItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: { label: string; href: string }[];
};

export function VersieMascotWidget({
  mode = "inline",
  characterName = "Versie",
  transparentBackground = false,
  position = "bottom-right",
  cameraPreset = "threeQuarter",
  headphoneStyle = "pearl",
  quality = "balanced",
  className,
}: {
  mode?: "inline" | "floating" | "fullscreen";
  characterName?: string;
  transparentBackground?: boolean;
  position?: "bottom-right" | "bottom-left";
  cameraPreset?: CameraPreset;
  headphoneStyle?: HeadphoneStyle;
  quality?: RenderQuality;
  className?: string;
}) {
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const [snap, setSnap] = React.useState<MascotSnapshot>(() => engine.getSnapshot());
  const [hidden, setHidden] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);
  const [fullscreen, setFullscreen] = React.useState(mode === "fullscreen");
  const [chatOpen, setChatOpen] = React.useState(mode !== "floating");
  const [muted, setMuted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<ChatItem[]>([
    {
      id: "greet",
      role: "assistant",
      content: `Namaste! I'm ${characterName} — ask me anything in English, Hindi, or Hinglish!`,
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

  // Event-based integration with other website modules
  React.useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ action?: string; text?: string }>).detail;
      if (!detail?.action) return;
      if (detail.action === "celebrate") engine.celebrate();
      else if (detail.action === "wave") engine.wave();
      else if (detail.action === "think") engine.startThinking();
      else if (detail.action === "speak" && detail.text) {
        speech.speak(detail.text, { muted });
      }
    };
    window.addEventListener("contentverse:mascot-action", handler);
    return () => window.removeEventListener("contentverse:mascot-action", handler);
  }, [engine, speech, muted]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: trimmed }]);
    setBusy(true);
    engine.startThinking();
    try {
      const res = await askMascotAI(
        trimmed,
        messages.map((m) => ({ role: m.role, content: m.content })),
        typeof window !== "undefined" ? window.location.pathname : "/ai"
      );
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: res.reply, links: res.links },
      ]);
      engine.playGesture(res.gesture, true);
      speech.speak(res.reply, { emotion: res.emotion, muted });
    } catch {
      engine.showError();
      toast.error(`${characterName} couldn't reach the server.`);
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (snap.listening) {
      speech.stopListening();
      return;
    }
    const ok = speech.startListening({
      lang: "en-IN",
      onResult: (t) => void sendMessage(t),
      onError: (err) => toast.error(err),
    });
    if (!ok) engine.showError();
  };

  if (hidden) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setHidden(false);
          engine.wave();
        }}
        className="gap-1.5"
      >
        <Eye className="h-3.5 w-3.5" />
        Show {characterName}
      </Button>
    );
  }

  const backdrop: BackdropTheme = transparentBackground ? "transparent" : "ivory";

  return (
    <div
      className={cn(
        "flex flex-col rounded-3xl border border-border/80 bg-[#FAF7F1] dark:bg-[#14151D] text-foreground shadow-xl overflow-clip",
        mode === "floating" &&
          cn(
            "fixed bottom-20 z-50 w-[min(calc(100vw-1.5rem),25rem)] md:bottom-6",
            position === "bottom-left" ? "left-4 md:left-6" : "right-4 md:right-6"
          ),
        fullscreen && "fixed inset-4 z-[80] w-auto h-auto",
        transparentBackground && "bg-transparent border-transparent shadow-none",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5 bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] to-transparent">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="text-sm font-semibold truncate">{characterName} 3D</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
            {snap.state}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              if (next) speech.stopSpeaking();
            }}
            aria-label={muted ? "Unmute voice" : "Mute voice"}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setChatOpen((v) => !v)}
            aria-label="Toggle chat"
          >
            <MessageSquare className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setMinimized((v) => !v)}
            aria-label={minimized ? "Expand" : "Minimize"}
          >
            {minimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </Button>
          {mode !== "inline" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setFullscreen((v) => !v)}
              aria-label="Toggle fullscreen"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setHidden(true)}
            aria-label={`Hide ${characterName}`}
          >
            <EyeOff className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {!minimized && (
        <div className={cn("grid gap-3 p-3", chatOpen && fullscreen ? "md:grid-cols-2 flex-1 min-h-0" : "")}>
          <LazyVersie3DCanvas
            engine={engine}
            cameraPreset={cameraPreset}
            headphoneStyle={headphoneStyle}
            backdrop={backdrop}
            quality={quality}
            className={cn(
              fullscreen ? "h-full min-h-[280px]" : "h-56 sm:h-64 w-full"
            )}
          />

          {chatOpen && (
            <div className="flex flex-col gap-2 min-h-0">
              <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "rounded-2xl px-3 py-2 text-xs leading-relaxed",
                      m.role === "user"
                        ? "ml-6 bg-primary text-primary-foreground"
                        : "mr-4 border border-border/70 bg-background/90 text-foreground"
                    )}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    {m.links?.length ? (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {m.links.map((l) => (
                          <Link
                            key={l.href + l.label}
                            href={l.href}
                            className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] hover:border-primary/50"
                          >
                            {l.label}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input);
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onFocus={() => engine.setEmotion("curious", 0.7)}
                  placeholder={`Ask ${characterName}…`}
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
                  {snap.listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="h-9 w-9 shrink-0 rounded-xl"
                  disabled={busy || !input.trim()}
                  aria-label="Send"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                </Button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
