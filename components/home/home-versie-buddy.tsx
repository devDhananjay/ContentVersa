"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import * as React from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Copy,
  ArrowRight,
  Gauge,
  Paperclip,
  Plus,
  RotateCcw,
  Square,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  WandSparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VoiceWaveIcon } from "@/components/mascot/voice-wave-icon";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { inferEmotionFromText } from "@/lib/mascot/ai-client";
import { streamVersieReply, VersieReplyError } from "@/lib/versie/client";
import { isVersieLink, MAX_VERSIE_ATTACHMENT_CHARS, MAX_VERSIE_MEDIA_BYTES, versieMediaType, type VersieAttachment, type VersieLanguage, type VersieLink, type VersieReply } from "@/lib/versie/protocol";
import { HELP_CHAT_OPEN_EVENT } from "@/lib/help/chat-events";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { VERSIE_GREETING, VERSIE_GREETING_RECORDING, versieGreetingMouthAt } from "@/lib/mascot/versie-recording";
import { playMascotHuhhSound, unlockMascotHoverAudio } from "@/lib/mascot/hover-sound";
import { useMobileModalScreen } from "@/lib/hooks/use-mobile-modal-screen";
import type { MascotSnapshot } from "@/lib/mascot/types";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  { ssr: false }
);

const VersieMarkdown = dynamic(() => import("@/components/mascot/versie-markdown"), { ssr: false });

type ChatItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: VersieLink[];
  language?: string;
  source?: VersieReply["source"];
  attachmentName?: string;
};

export function HomeVersieBuddy() {
  const pathname = usePathname();
  const badgeEngine = React.useMemo(() => new MascotEngine(), []);
  const modalEngine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(modalEngine), [modalEngine]);

  const [mounted, setMounted] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  useMobileModalScreen(modalOpen);
  const [muted, setMuted] = React.useState(false);
  const muteRef = React.useRef(false);

  const path = stripLocalePrefix(pathname);
  const hiddenOnRoute = path === "/admin" || path.startsWith("/admin/");
  const [language, setLanguage] = React.useState<VersieLanguage>("auto");
  const isHindi = language === "hi";
  const [speechSpeed, setSpeechSpeed] = React.useState(1);
  const [voicePaused, setVoicePaused] = React.useState(false);
  const [handsFree, setHandsFree] = React.useState(false);
  const handsFreeRef = React.useRef(false);
  const listenAgain = React.useRef<(() => void) | null>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const [draft, setDraft] = React.useState("");
  const [attachment, setAttachment] = React.useState<VersieAttachment>();
  const attachmentVersion = React.useRef(0);
  const [error, setError] = React.useState("");
  const lastRequest = React.useRef<{ message: string; previous: ChatItem[]; attachment?: VersieAttachment } | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [voiceUnavailable, setVoiceUnavailable] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [snap, setSnap] = React.useState<MascotSnapshot>(() => modalEngine.getSnapshot());
  const listRef = React.useRef<HTMLDivElement>(null);
  const [messages, setMessages] = React.useState<ChatItem[]>([]);
  const requestRef = React.useRef<AbortController | null>(null);
  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const lastHoverSoundAt = React.useRef(0);
  const hoverMouthTimers = React.useRef<number[]>([]);

  const clearHoverMouthTimers = React.useCallback(() => {
    for (const id of hoverMouthTimers.current) window.clearTimeout(id);
    hoverMouthTimers.current = [];
  }, []);

  const handleCartoonHover = React.useCallback(() => {
    badgeEngine.wave();
    if (muteRef.current) return;
    const now = Date.now();
    if (now - lastHoverSoundAt.current < 900) return;
    lastHoverSoundAt.current = now;

    void playMascotHuhhSound();

    clearHoverMouthTimers();
    const steps: Array<[number, number]> = [
      [20, 0.65],
      [140, 0.8],
      [230, 0.08],
      [345, 0.78],
      [480, 0.9],
      [575, 0],
    ];
    hoverMouthTimers.current = steps.map(([delay, level]) =>
      window.setTimeout(() => {
        badgeEngine.setLipLevel(level);
        if (level > 0.2) {
          badgeEngine.setViseme("oh", level, 0.92, 0.65);
        } else {
          badgeEngine.setViseme("closed", 0.04, 1.05, 0);
        }
      }, delay),
    );
  }, [badgeEngine, clearHoverMouthTimers]);

  React.useEffect(() => {
    setMounted(true);
    const t = window.setTimeout(() => badgeEngine.wave(), 600);
    const unsub = modalEngine.subscribe(setSnap);
    const onFirstGesture = () => unlockMascotHoverAudio();
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
    return () => {
      window.clearTimeout(t);
      clearHoverMouthTimers();
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      unsub();
      requestRef.current?.abort();
      speech.dispose();
    };
  }, [badgeEngine, clearHoverMouthTimers, modalEngine, speech]);

  React.useEffect(() => {
    if (modalOpen || hiddenOnRoute) return;
    const nodTimer = window.setInterval(() => {
      if (document.hidden || badgeEngine.getSnapshot().state === "SLEEPING") return;
      badgeEngine.playGesture("nodYes");
    }, 14_000);
    return () => window.clearInterval(nodTimer);
  }, [badgeEngine, modalOpen, hiddenOnRoute]);

  React.useEffect(() => {
    if (modalOpen && listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: draft ? "auto" : "smooth" });
    }
  }, [modalOpen, messages, draft]);

  const speakText = React.useCallback((text: string, voiceLanguage: string, greeting = false, repeatListening = false) => {
    setVoiceUnavailable(false);
    setVoicePaused(false);
    if (greeting && voiceLanguage === "hi-IN") {
      speech.playRecording(VERSIE_GREETING_RECORDING, { mouthAt: versieGreetingMouthAt, onError: () => setVoiceUnavailable(true) });
      return;
    }
    if (!speech.isTtsSupported()) {
      setVoiceUnavailable(true);
      return;
    }
    const { emotion } = inferEmotionFromText(text);
    let failed = false;
    speech.speak(text, {
      locale: voiceLanguage, speed: speechSpeed, emotion,
      onError: () => { failed = true; setVoiceUnavailable(true); },
      onEnd: () => {
        if (repeatListening && !failed && handsFreeRef.current && !muteRef.current && !document.hidden) listenAgain.current?.();
      },
    });
  }, [speech, speechSpeed]);

  const openVersieModal = React.useCallback(() => {
    if (modalOpen) return;
    setModalOpen(true);
    modalEngine.wave();
    if (!muteRef.current) {
      speakText(VERSIE_GREETING[isHindi ? "hi" : "en"], isHindi ? "hi-IN" : "en-IN", true);
    }
  }, [isHindi, modalEngine, modalOpen, speakText]);

  const stopReply = React.useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setBusy(false);
    setDraft("");
    speech.stopSpeaking();
    speech.cancelListening();
    setVoicePaused(false);
    modalEngine.setEmotion("neutral");
  }, [modalEngine, speech]);

  const closeVersieModal = React.useCallback(() => {
    stopReply();
    handsFreeRef.current = false;
    setHandsFree(false);
    setModalOpen(false);
  }, [stopReply]);

  const newChat = () => {
    stopReply();
    lastRequest.current = null;
    attachmentVersion.current++;
    setMessages([]);
    setInput("");
    setAttachment(undefined);
    setError("");
    setVoiceUnavailable(false);
    inputRef.current?.focus();
  };

  const sendMessage = React.useCallback(async (text: string, options?: {
    previous: ChatItem[];
    attachment?: VersieAttachment;
    spoken?: boolean;
  }) => {
    const trimmed = text.trim().slice(0, 2000);
    if (!trimmed || requestRef.current) return;
    const request = new AbortController();
    requestRef.current = request;
    const previous = options?.previous ?? messages;
    const file = options ? options.attachment : attachment;
    lastRequest.current = { message: trimmed, previous, attachment: file };
    attachmentVersion.current++;
    setInput("");
    setAttachment(undefined);
    setMessages([...previous, { id: crypto.randomUUID(), role: "user", content: trimmed, attachmentName: file?.name }]);
    setBusy(true);
    setDraft("");
    setError("");
    setVoiceUnavailable(false);
    speech.stopSpeaking();
    if (!options?.spoken) speech.cancelListening();
    modalEngine.startThinking();
    try {
      const result = await streamVersieReply(
        { message: trimmed, history: previous.filter(item => item.source !== "unavailable"), pagePath: pathname, language, attachment: file, dictated: options?.spoken },
        chunk => { if (!request.signal.aborted) setDraft(value => value + chunk); },
        request.signal,
      );
      if (request.signal.aborted) return;
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: result.reply, links: result.links, language: result.language, source: result.source },
      ]);
      const { emotion, gesture } = inferEmotionFromText(result.reply);
      modalEngine.setEmotion(emotion === "talking" ? "happy" : emotion);
      modalEngine.playGesture(gesture, true);
      if (!muteRef.current && result.source !== "unavailable") speakText(result.reply, result.language, false, options?.spoken);
    } catch (err) {
      if (request.signal.aborted) return;
      modalEngine.showError();
      const status = err instanceof VersieReplyError ? err.status : 0;
      const feedback = status === 429
        ? (isHindi ? "चैट की सीमा पूरी हो गई है। कुछ देर बाद लौटें।" : "Chat limit reached. Please wait a few minutes.")
        : status === 413
          ? (isHindi ? "फ़ाइल बहुत बड़ी है। छोटी फ़ाइल चुनें।" : "This attachment is too large. Choose a smaller file.")
          : status === 400
            ? (isHindi ? "संदेश या फ़ाइल का फ़ॉर्मैट जाँचें।" : "Check the message or attachment format.")
            : (isHindi ? "जवाब पूरा नहीं हो पाया।" : "Versie couldn’t finish this reply.");
      setError(feedback);
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setBusy(false);
        setDraft("");
      }
    }
  }, [attachment, isHindi, language, messages, modalEngine, pathname, speakText, speech]);

  const selectAttachment = async (file: File) => {
    const version = ++attachmentVersion.current;
    setAttachment(undefined);
    const mimeType = versieMediaType(file.name);
    const isText = /\.(?:txt|csv|md)$/i.test(file.name);
    if ((!mimeType && !isText) || file.name.length > 120 || file.size > (mimeType ? MAX_VERSIE_MEDIA_BYTES : 40_000)) {
      setError(isHindi ? "512 KB तक की PDF या इमेज, या 40 KB तक की टेक्स्ट फ़ाइल चुनें।" : "Choose a PDF or image up to 512 KB, or a text file up to 40 KB.");
      return;
    }
    try {
      const bytes = await file.arrayBuffer();
      if (version !== attachmentVersion.current) return;
      if (mimeType) {
        const view = new Uint8Array(bytes);
        const parts = [];
        for (let start = 0; start < view.length; start += 8192) parts.push(String.fromCharCode(...view.subarray(start, start + 8192)));
        setAttachment({ name: file.name, mimeType, data: btoa(parts.join("")) });
      } else {
        const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        if (!text.trim() || text.length > MAX_VERSIE_ATTACHMENT_CHARS || text.includes("\u0000")) throw new Error("Invalid text file");
        setAttachment({ name: file.name, text });
      }
      setError("");
    } catch {
      if (version === attachmentVersion.current) setError(isHindi ? "10,000 वर्णों तक की UTF-8 टेक्स्ट फ़ाइल चुनें।" : "Choose a valid UTF-8 text file with up to 10,000 characters.");
    }
  };

  const retryLast = () => {
    const last = lastRequest.current;
    if (last) void sendMessage(last.message, last);
  };

  React.useEffect(() => {
    const onOpen = (event: Event) => {
      if (hiddenOnRoute) return;
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt?.trim();
      if (prompt) {
        setModalOpen(true);
        void sendMessage(prompt);
      } else openVersieModal();
    };
    window.addEventListener(HELP_CHAT_OPEN_EVENT, onOpen);
    window.addEventListener("contentverse:a11y-open", closeVersieModal);
    return () => {
      window.removeEventListener(HELP_CHAT_OPEN_EVENT, onOpen);
      window.removeEventListener("contentverse:a11y-open", closeVersieModal);
    };
  }, [closeVersieModal, hiddenOnRoute, openVersieModal, sendMessage]);

  React.useEffect(() => {
    if (!modalOpen) return;
    if (window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
    else dialogRef.current?.focus();
    window.dispatchEvent(new CustomEvent("contentverse:help-chat-opened"));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeVersieModal();
        requestAnimationFrame(() => launcherRef.current?.focus());
      }
      if (event.key === "Tab" && dialogRef.current) {
        const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), select, a[href]"))
          .filter(node => node.getClientRects().length > 0);
        const edge = event.shiftKey ? controls[0] : controls.at(-1);
        if (document.activeElement === edge || !dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeVersieModal, modalOpen]);

  React.useEffect(() => {
    if (hiddenOnRoute) closeVersieModal();
  }, [closeVersieModal, hiddenOnRoute]);

  const beginListening = React.useCallback(() => {
    if (!speech.isRecognitionSupported()) {
      toast.info("Voice input works in Chrome/Edge/Safari with mic permission. Type your question below!");
      return;
    }
    if (requestRef.current) stopReply();
    setVoicePaused(false);
    const ok = speech.startListening({
      lang: isHindi ? "hi-IN" : "en-IN",
      onInterim: (partial) => setInput(partial),
      onResult: (t) => void sendMessage(t, { previous: messages, attachment, spoken: true }),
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
  }, [attachment, isHindi, messages, modalEngine, sendMessage, speech, stopReply]);

  React.useEffect(() => {
    listenAgain.current = beginListening;
    return () => { listenAgain.current = null; };
  }, [beginListening]);

  const toggleMic = () => {
    if (snap.listening) speech.stopListening();
    else beginListening();
  };

  const greeting = VERSIE_GREETING[isHindi ? "hi" : "en"];
  const suggestions = isHindi
    ? ["आज की खबरें", "लाइव क्रिकेट स्कोर", "निफ्टी आज", "मेरी EMI निकालें"]
    : ["Latest news", "Live cricket scores", "Nifty today", "Calculate my EMI"];
  const lastAssistant = messages.at(-1);
  if (!mounted || hiddenOnRoute) return null;

  return (
    <>
      {!modalOpen && (
        <div
          data-a11y-exclude
          className="pointer-events-none flex flex-col items-center"
        >
          <button
            type="button"
            ref={launcherRef}
            onClick={openVersieModal}
            onMouseEnter={handleCartoonHover}
            aria-label="Ask Versie AI"
            aria-haspopup="dialog"
            className="site-versie-mascot pointer-events-auto relative bottom-1 h-28 w-28 sm:h-36 sm:w-36 md:bottom-auto lg:h-40 lg:w-40 rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:hover:scale-105 active:scale-95"
          >
            <LazyVersie3DCanvas
              engine={badgeEngine}
              cameraPreset="threeQuarter"
              headphoneStyle="pearl"
              backdrop="transparent"
              quality="balanced"
              interactiveOrbit={false}
              maxFps={30}
              className="site-versie-canvas h-full w-full pointer-events-none"
            />
            <span className="site-versie-small-icon hidden size-full items-center justify-center rounded-full border border-border bg-background text-[hsl(var(--saffron))] shadow-md" aria-hidden="true">
              <WandSparkles className="size-5" />
            </span>
          </button>

          <div className="site-versie-caption relative -mt-5 flex h-11 items-center md:-mt-6">
            <button
              type="button"
              onClick={openVersieModal}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-[#FAF7F1] dark:bg-[#161822] px-3 py-1 text-[11px] font-semibold text-foreground shadow-md hover:border-[hsl(var(--saffron)/0.6)] transition-colors"
            >
              <Sparkles className="h-3 w-3 text-[hsl(var(--saffron))]" />
              Ask Versie AI
            </button>
          </div>
        </div>
      )}

      {modalOpen && createPortal(
        <div
          data-a11y-exclude
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          aria-label={isHindi ? "वर्सी AI से चैट" : "Chat with Versie AI"}
          className={cn(
            "fixed inset-2 top-[max(0.5rem,env(safe-area-inset-top,0px))] bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-[90]",
            "md:inset-auto md:bottom-[4.75rem] md:right-6 md:z-[75]",
            "flex flex-col md:w-[min(calc(100vw-3rem),32rem)] md:h-[min(32rem,calc(100dvh-13.5rem))]",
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
              <span role="status" className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary sm:inline">
                {snap.listening ? "Listening" : snap.speaking ? "Speaking" : busy ? "Thinking" : "Ready"}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div role="group" aria-label="Chat and voice language" className="flex rounded-lg border border-border/70 bg-background/70 text-[10px] font-semibold">
                {(["en", "hi", "auto"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={busy}
                    aria-pressed={language === option}
                    onClick={() => {
                      if (language === option) return;
                      speech.stopSpeaking();
                      speech.cancelListening();
                      setLanguage(option);
                      setVoiceUnavailable(false);
                    }}
                    className={cn("rounded-md px-2 py-1", language === option && "bg-primary/20")}
                  >
                    {option === "auto" ? "Auto" : option.toUpperCase()}
                  </button>
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  const next = !muted;
                  muteRef.current = next;
                  setMuted(next);
                  if (next) {
                    speech.stopSpeaking();
                  }
                }}
                aria-label={muted ? "Unmute sound" : "Mute sound"}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7"
                onClick={newChat} aria-label="New chat" title="New chat">
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <Link
                href="/ai/playground"
                className="hidden rounded-lg border border-border/70 bg-background/70 px-2 py-1 text-[10px] font-semibold hover:border-primary/50 sm:block"
              >
                3D Studio<InlineForwardArrow />
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-full bg-black/[0.07] hover:bg-black/[0.12] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
                onClick={() => { closeVersieModal(); requestAnimationFrame(() => launcherRef.current?.focus()); }}
                aria-label="Close Versie AI"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col min-h-0 flex-1 p-3 gap-2.5">
            <div className="shrink-0 h-20 sm:h-28 w-full">
              <LazyVersie3DCanvas
                engine={modalEngine}
                cameraPreset="threeQuarter"
                headphoneStyle="pearl"
                backdrop="ivory"
                quality="balanced"
                className="h-full w-full"
              />
            </div>

            <div ref={listRef} role="log" aria-label="Versie conversation" aria-live={busy ? "off" : "polite"} className="min-h-0 flex-1 overflow-y-auto space-y-2 pr-1">
              {([{ id: "greeting", role: "assistant", content: greeting, language: isHindi ? "hi-IN" : "en-IN" } satisfies ChatItem, ...messages]).map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-2xl px-3 py-2 text-xs leading-relaxed",
                    m.role === "user"
                      ? "ml-8 bg-primary text-primary-foreground"
                      : "mr-4 border border-border/70 bg-background/90 text-foreground"
                  )}
                >
                  {m.role === "assistant" ? <VersieMarkdown text={m.content} /> : <p className="whitespace-pre-wrap break-words">{m.content}</p>}
                  {m.attachmentName && <p className="mt-1 text-[11px] opacity-80">{m.attachmentName}</p>}
                  {m.links?.length ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.links.filter(l => isVersieLink(l.href)).map((l) => (
                        <Link
                          key={l.href + l.label}
                          href={l.href}
                          onClick={closeVersieModal}
                          className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] hover:border-primary/50"
                        >
                          {l.label}
                          <ArrowRight className="h-2.5 w-2.5" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                  {m.role === "assistant" && (
                    <div className="mt-1 flex items-center gap-1">
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" title="Read aloud" aria-label="Read aloud"
                        onClick={() => speakText(m.content, m.language ?? "en-IN", m.id === "greeting")}>
                        <Volume2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" title="Copy response" aria-label="Copy response"
                        onClick={() => void navigator.clipboard.writeText(m.content).then(() => toast.success("Copied"), () => toast.error("Could not copy"))}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      {m === lastAssistant && m.source === "unavailable" && !busy && (
                        <button type="button" className="px-1.5 underline" onClick={retryLast}>{isHindi ? "फिर कोशिश करें" : "Retry"}</button>
                      )}
                      {m === lastAssistant && m.source !== "unavailable" && !busy && (
                        <Button type="button" size="icon" variant="ghost" className="h-7 w-7" title="Regenerate response" aria-label="Regenerate response" onClick={retryLast}>
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {!messages.length && (
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map(prompt => <Button key={prompt} type="button" variant="outline" size="sm" className="h-auto min-h-8 whitespace-normal text-xs" onClick={() => void sendMessage(prompt)}>{prompt}</Button>)}
                </div>
              )}
              {draft && <p className="whitespace-pre-wrap break-words rounded-2xl border border-border/70 bg-background/90 px-3 py-2 text-xs">{draft}</p>}
              {busy && !draft && <p role="status" className="text-xs text-muted-foreground">{isHindi ? "सोच रही हूँ…" : "Thinking…"}</p>}
              {error && <div role="alert" className="text-xs text-destructive">{error} {messages.at(-1)?.role === "user" && !busy && <button type="button" onClick={retryLast} className="underline">{isHindi ? "फिर कोशिश करें" : "Retry"}</button>}</div>}
              {voiceUnavailable && (
                <p role="status" className="text-xs text-muted-foreground">
                  {isHindi ? "अभी वर्सी की आवाज़ उपलब्ध नहीं है।" : "Versie’s voice is currently unavailable."}
                </p>
              )}
            </div>

            {snap.listening && (
              <div className="shrink-0 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <VoiceWaveIcon active className="text-emerald-600 dark:text-emerald-400" />
                <span>Listening… Speak now</span>
              </div>
            )}

            {snap.speaking && (
              <div className="flex shrink-0 items-center gap-2 text-xs">
                <VoiceWaveIcon active />
                {speech.canPauseSpeaking() && <Button type="button" size="sm" variant="ghost" className="h-7" onClick={() => {
                  if (voicePaused) { speech.resumeSpeaking(); setVoicePaused(false); }
                  else if (speech.pauseSpeaking()) setVoicePaused(true);
                }}>{voicePaused ? "Resume" : "Pause"}</Button>}
                <Button type="button" size="sm" variant="ghost" className="h-7" onClick={() => { speech.stopSpeaking(); setVoicePaused(false); }}>Stop speaking</Button>
              </div>
            )}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-xs">
              <div
                role="group"
                aria-label="Voice speed"
                className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 p-0.5 shadow-sm backdrop-blur-sm"
              >
                <span className="inline-flex items-center gap-1 pl-2 pr-1 text-[11px] font-medium text-muted-foreground">
                  <Gauge className="h-3.5 w-3.5 text-primary" />
                  <span className="hidden sm:inline">Speed</span>
                </span>
                {[0.8, 1, 1.2, 1.5].map((rate) => {
                  const active = speechSpeed === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeechSpeed(rate)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-all",
                        active
                          ? "bg-foreground text-background shadow-sm"
                          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      )}
                    >
                      {rate}×
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={handsFree}
                onClick={() => {
                  const next = !handsFree;
                  handsFreeRef.current = next;
                  setHandsFree(next);
                  if (!next) speech.cancelListening();
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all shadow-sm",
                  handsFree
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-border/70 bg-background/80 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    handsFree ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/50"
                  )}
                />
                Hands-free voice
              </button>
              {attachment && <span className="max-w-full truncate">{attachment.name} · Send shares this file with Gemini <button type="button" aria-label="Remove attachment" onClick={() => { attachmentVersion.current++; setAttachment(undefined); }}>×</button></span>}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input || (attachment ? (isHindi ? "इस फ़ाइल का सारांश दें।" : "Summarize this file.") : ""));
              }}
              className="shrink-0 flex items-center gap-1.5"
            >
              <label title="Attach a file" className="relative inline-flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border focus-within:ring-2">
                <Paperclip className="h-4 w-4" />
                <input type="file" accept=".txt,.csv,.md,.pdf,.png,.jpg,.jpeg,.webp" aria-label="Attach file" disabled={busy} className="absolute h-full w-full cursor-pointer opacity-0"
                  onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void selectAttachment(file); }} />
              </label>
              <input
                ref={inputRef}
                type="text"
                aria-label="Message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => modalEngine.setEmotion("curious", 0.7)}
                placeholder={isHindi ? "वर्सी से कुछ भी पूछें…" : "Ask Versie anything…"}
                maxLength={2000}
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
              {busy
                ? <Button type="button" size="icon" className="h-9 w-9 shrink-0 rounded-xl" onClick={stopReply} aria-label="Stop generating"><Square className="h-3.5 w-3.5" /></Button>
                : <Button type="submit" size="icon" className="h-9 w-9 shrink-0 rounded-xl" disabled={!input.trim() && !attachment} aria-label="Send"><Send className="h-3.5 w-3.5" /></Button>}

            </form>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
