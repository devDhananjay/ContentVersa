"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Loader2,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VoiceWaveIcon } from "@/components/mascot/voice-wave-icon";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { askMascotAI } from "@/lib/mascot/ai-client";
import { useMobileModalScreen } from "@/lib/hooks/use-mobile-modal-screen";
import type { MascotSnapshot } from "@/lib/mascot/types";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  { ssr: false }
);

type ChatItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: { label: string; href: string }[];
};

const VERSIE_GREETING = "Hi! I am Versie, how may I assist you?";

export function HomeVersieBuddy() {
  const pathname = usePathname();
  const badgeEngine = React.useMemo(() => new MascotEngine(), []);
  const modalEngine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(modalEngine), [modalEngine]);

  const [mounted, setMounted] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  useMobileModalScreen(modalOpen);
  const [hovering, setHovering] = React.useState(false);
  const [muted, setMuted] = React.useState(false);

  const hiddenOnRoute =
    pathname.startsWith("/admin") ||
    pathname === "/ai" ||
    pathname.startsWith("/ai/");
  const [busy, setBusy] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [snap, setSnap] = React.useState<MascotSnapshot>(() => modalEngine.getSnapshot());
  const listRef = React.useRef<HTMLDivElement>(null);
  const [messages, setMessages] = React.useState<ChatItem[]>([
    {
      id: "versie-hi",
      role: "assistant",
      content: VERSIE_GREETING,
    },
  ]);

  React.useEffect(() => {
    setMounted(true);
    const t = window.setTimeout(() => badgeEngine.wave(), 600);
    const unsub = modalEngine.subscribe(setSnap);
    return () => {
      window.clearTimeout(t);
      unsub();
      speech.dispose();
    };
  }, [badgeEngine, modalEngine, speech]);

  // Awake 20s (with periodic expressions) -> sleep 20s -> auto wakeUp + wave hello cycle
  React.useEffect(() => {
    if (modalOpen || hovering || hiddenOnRoute) return;

    const moments: Array<{
      emotion: "curious" | "excited" | "happy" | "shy";
      gesture: "nodYes" | "thumbsUp" | "waveHello" | "stretch";
    }> = [
      { emotion: "curious", gesture: "nodYes" },
      { emotion: "excited", gesture: "thumbsUp" },
      { emotion: "happy", gesture: "waveHello" },
      { emotion: "shy", gesture: "stretch" },
    ];
    let step = 0;
    let sleepTimer: number | null = null;
    let wakeTimer: number | null = null;
    let waveTimer: number | null = null;

    const scheduleCycle = () => {
      sleepTimer = window.setTimeout(() => {
        badgeEngine.sleep();
        wakeTimer = window.setTimeout(() => {
          badgeEngine.wakeUp();
          waveTimer = window.setTimeout(() => badgeEngine.wave(), 220);
          scheduleCycle();
        }, 20_000);
      }, 20_000);
    };

    const idleExprTimer = window.setInterval(() => {
      if (badgeEngine.getSnapshot().state === "SLEEPING") return;
      const m = moments[step % moments.length];
      badgeEngine.setEmotion(m.emotion, 0.85);
      badgeEngine.playGesture(m.gesture, true);
      step += 1;
    }, 5500);

    scheduleCycle();

    return () => {
      window.clearInterval(idleExprTimer);
      if (sleepTimer) window.clearTimeout(sleepTimer);
      if (wakeTimer) window.clearTimeout(wakeTimer);
      if (waveTimer) window.clearTimeout(waveTimer);
    };
  }, [badgeEngine, modalOpen, hovering, hiddenOnRoute]);

  const handleBuddyHover = () => {
    setHovering(true);
    if (badgeEngine.getSnapshot().state === "SLEEPING") {
      badgeEngine.wakeUp();
      window.setTimeout(() => badgeEngine.wave(), 220);
    } else {
      badgeEngine.wave();
    }
  };

  React.useEffect(() => {
    if (modalOpen && listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [modalOpen, messages]);

  const openVersieModal = () => {
    setModalOpen(true);
    modalEngine.wave();
    // Direct click gesture unlocks audio immediately (unmuted by default)
    speech.speak(VERSIE_GREETING, { emotion: "happy", muted: false });
    setMuted(false);
  };

  const closeVersieModal = () => {
    speech.stopSpeaking();
    speech.stopListening();
    setModalOpen(false);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: trimmed }]);
    setBusy(true);
    modalEngine.startThinking();
    try {
      const res = await askMascotAI(
        trimmed,
        messages.map((m) => ({ role: m.role, content: m.content })),
        "/"
      );
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: res.reply, links: res.links },
      ]);
      modalEngine.playGesture(res.gesture, true);
      speech.speak(res.reply, { emotion: res.emotion, muted });
    } catch {
      modalEngine.showError();
      toast.error("Versie couldn't reach the server.");
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (snap.listening) {
      speech.stopListening();
      return;
    }
    if (!speech.isRecognitionSupported()) {
      toast.info("Voice input works in Chrome/Edge/Safari with mic permission. Type your question below!");
      return;
    }
    const ok = speech.startListening({
      lang: "en-IN",
      onInterim: (partial) => setInput(partial),
      onResult: (t) => void sendMessage(t),
      onError: (err) => {
        const msg =
          err === "not-allowed" || err === "service-not-allowed"
            ? "Microphone permission blocked — allow mic access in browser settings."
            : err === "no-speech"
              ? "No speech detected — tap Speak and try again."
              : err || "Voice input unavailable.";
        toast.error(msg);
      },
    });
    if (!ok) modalEngine.showError();
  };

  if (!mounted || hiddenOnRoute) return null;

  return createPortal(
    <>
      {!modalOpen && (
        <div
          data-a11y-exclude
          onMouseEnter={handleBuddyHover}
          onMouseLeave={() => setHovering(false)}
          className="fixed bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] md:bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] sm:right-[4%] z-[55] flex flex-col items-center gap-1 print:hidden"
        >
          <button
            type="button"
            onClick={openVersieModal}
            aria-label="Ask Versie AI"
            className="h-24 w-24 sm:h-32 sm:w-32 lg:h-36 lg:w-36 rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring transition-transform hover:scale-105 active:scale-95"
          >
            <LazyVersie3DCanvas
              engine={badgeEngine}
              cameraPreset="threeQuarter"
              headphoneStyle="pearl"
              backdrop="transparent"
              quality="balanced"
              interactiveOrbit={false}
              className="h-full w-full pointer-events-none"
            />
          </button>

          <button
            type="button"
            onClick={openVersieModal}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-[#FAF7F1] dark:bg-[#161822] px-3 py-1 text-[11px] font-semibold text-foreground shadow-md hover:border-[hsl(var(--saffron)/0.6)] transition-colors"
          >
            <Sparkles className="h-3 w-3 text-[hsl(var(--saffron))]" />
            Ask Versie AI
          </button>
        </div>
      )}

      {modalOpen && (
        <div
          data-a11y-exclude
          role="dialog"
          aria-label="Chat with Versie AI"
          className={cn(
            "fixed inset-2 top-[max(0.5rem,env(safe-area-inset-top,0px))] bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-[90]",
            "md:inset-auto md:bottom-[4.75rem] md:right-6 md:z-[75]",
            "flex flex-col md:w-[min(calc(100vw-1.5rem),27rem)] md:h-[min(32rem,calc(100dvh-13.5rem))]",
            "rounded-3xl border-[1.5px] border-border/80",
            "bg-gradient-to-b from-[#FAF7F1] via-[#F6F2E9] to-[#EFEAE0] dark:from-[#181A24] dark:via-[#14151D] dark:to-[#101118] text-foreground",
            "shadow-[0_24px_64px_-12px_rgba(24,24,32,0.28)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] overflow-clip overscroll-contain print:hidden",
            "cv-modal-screen"
          )}
        >
          <div className="shrink-0 flex items-center justify-between gap-2 border-b border-border/70 bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] to-transparent px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-sm font-semibold truncate">Versie AI</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                {snap.listening ? "Listening" : snap.speaking ? "Speaking" : snap.state}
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
                aria-label={muted ? "Unmute sound" : "Mute sound"}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </Button>
              <Link
                href="/ai/playground"
                className="rounded-lg border border-border/70 bg-background/70 px-2 py-1 text-[10px] font-semibold hover:border-primary/50"
              >
                3D Studio →
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-full bg-black/[0.07] hover:bg-black/[0.12] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
                onClick={closeVersieModal}
                aria-label="Close Versie AI"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col min-h-0 flex-1 p-3 gap-2.5">
            <div className="shrink-0 h-36 sm:h-40 w-full">
              <LazyVersie3DCanvas
                engine={modalEngine}
                cameraPreset="threeQuarter"
                headphoneStyle="pearl"
                backdrop="ivory"
                quality="balanced"
                className="h-full w-full"
              />
            </div>

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto space-y-2 pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-2xl px-3 py-2 text-xs leading-relaxed",
                    m.role === "user"
                      ? "ml-8 bg-primary text-primary-foreground"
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
                          onClick={closeVersieModal}
                          className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] hover:border-primary/50"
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

            <div className="shrink-0 flex flex-wrap gap-1.5">
              {["Today Nifty 50", "Gold rate today", "Top 5 trending keyword today"].map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={busy}
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-border/80 bg-background/85 px-2.5 py-1 text-[11px] font-medium hover:border-primary/50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {snap.listening && (
              <div className="shrink-0 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <VoiceWaveIcon active className="text-emerald-600 dark:text-emerald-400" />
                <span>Listening… Speak now</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="shrink-0 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => modalEngine.setEmotion("curious", 0.7)}
                placeholder="Ask Versie anything…"
                disabled={busy}
                className="h-9 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-xs"
              />
              <button
                type="button"
                onClick={toggleMic}
                aria-label={snap.listening ? "Stop talking" : "Talk to Versie"}
                title={snap.listening ? "Stop listening" : "Talk to Versie"}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 transition-all shadow-sm",
                  snap.listening
                    ? "border-emerald-500/70 bg-emerald-500/15 ring-2 ring-emerald-500/25"
                    : "border-border/80 bg-gradient-to-b from-[#FAF7F1] to-[#EFEAE0] dark:from-[#1E202C] dark:to-[#151722] hover:border-[hsl(var(--saffron)/0.6)]"
                )}
              >
                <VoiceWaveIcon active={snap.listening || snap.speaking} />
              </button>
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
        </div>
      )}
    </>,
    document.body
  );
}
