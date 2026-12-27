"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import * as React from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Send,
  Loader2,
  Sparkles,
  Mail,
  Copy,
  Check,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HELP_SUGGESTIONS, detectLocale } from "@/lib/help/chat-knowledge";
import { SHOW_THIRD_PARTY_CREDITS } from "@/lib/site/third-party-credits";
import { AccessibilityHub } from "@/components/a11y/accessibility-hub";
import { shouldAutoFocusModalInput, useMobileKeyboardOpen, useMobileModalScreen } from "@/lib/hooks/use-mobile-modal-screen";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { VERSIE_GREETING_RECORDING, versieGreetingMouthAt } from "@/lib/mascot/versie-recording";

import { HELP_CHAT_OPEN_EVENT } from "@/lib/help/chat-events";
export { openHelpChat } from "@/lib/help/chat-events";

const VersieDockCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((module) => module.Versie3DCanvas),
  { ssr: false },
);

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "faq" | "search" | "gemini" | "local";
  links?: { label: string; href: string }[];
};

type Locale = "en" | "hi";

const COPY = {
  en: {
    title: "Versie · ContentVerse AI",
    subtitle: "Ask questions, find tools, or explore ContentVerse",
    placeholder: "Ask Versie…",
    send: "Send",
    thinking: "Versie is thinking…",
    poweredFaq: "Instant answer",
    poweredSearch: "From site search",
    poweredAi: SHOW_THIRD_PARTY_CREDITS ? "Gemini AI" : "AI",
    close: "Close help",
    open: "Ask Versie",
    newsletterTitle: "Weekly newsletter",
    newsletterHint: "Trending reads — opt in only",
    newsletterPlaceholder: "your@email.com",
    newsletterBtn: "Subscribe",
    newsletterSuccess: "Subscribed! Check your inbox.",
  },
  hi: {
    title: "वर्सी · ContentVerse AI",
    subtitle: "सवाल पूछें, टूल ढूँढें या ContentVerse खोजें",
    placeholder: "वर्सी से पूछें…",
    send: "भेजें",
    thinking: "वर्सी सोच रहा है…",
    poweredFaq: "तुरंत जवाब",
    poweredSearch: "साइट खोज से",
    poweredAi: SHOW_THIRD_PARTY_CREDITS ? "Gemini AI" : "AI",
    close: "बंद करें",
    open: "वर्सी से पूछें",
    newsletterTitle: "Weekly newsletter",
    newsletterHint: "Trending reads — सिर्फ opt-in",
    newsletterPlaceholder: "your@email.com",
    newsletterBtn: "Subscribe",
    newsletterSuccess: "Subscribe हो गया! Inbox check करें।",
  },
} as const;

type LiveQuickHint = {
  keywords: string[];
  label: string;
  labelHi: string;
  href: string;
};

const LIVE_TYPEAHEAD_HINTS: LiveQuickHint[] = [
  { keywords: ["pdf", "compress", "merge", "split"], label: "PDF Tools", labelHi: "PDF टूल्स", href: "/tools/pdf" },
  { keywords: ["image", "photo", "resize", "jpg", "png", "kb"], label: "Image Tools", labelHi: "इमेज टूल्स", href: "/tools/image" },
  { keywords: ["gold", "silver", "sona", "chandi", "jewel"], label: "Gold & Silver Rates", labelHi: "सोना-चांदी भाव", href: "/goldverse" },
  { keywords: ["sip", "emi", "tax", "salary", "ctc", "gst", "loan"], label: "Finance Calculators", labelHi: "फाइनेंस कैलकुलेटर", href: "/tools/finance" },
  { keywords: ["resume", "cv", "job", "sarkari", "naukri"], label: "Jobs & Resume", labelHi: "जॉब्स व रिज्यूमे", href: "/jobs" },
  { keywords: ["news", "today", "trending", "headline"], label: "Today's News", labelHi: "आज की खबरें", href: "/today" },
  { keywords: ["write", "blog", "article", "publish"], label: "Write Article", labelHi: "लेख लिखें", href: "/dashboard/create" },
  { keywords: ["reel", "video", "short"], label: "Reels", labelHi: "रील्स", href: "/reels" },
];

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-background/80 px-1 py-0.5 font-mono text-[12px] border border-border/50">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function sourceBadge(source: ChatMessage["source"], locale: Locale) {
  if (!source) return null;
  const c = COPY[locale];
  const label =
    source === "faq"
      ? c.poweredFaq
      : source === "search"
        ? c.poweredSearch
        : source === "gemini"
          ? c.poweredAi
          : null;
  if (!label) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground mt-1">
      {source === "gemini" && <Sparkles className="h-3 w-3 text-primary" />}
      {label}
    </span>
  );
}

function NewsletterMiniForm({
  locale,
  onInputFocus,
  onInputBlur,
}: {
  locale: Locale;
  onInputFocus?: () => void;
  onInputBlur?: () => void;
}) {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const t = COPY[locale];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading || done) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        toast.error(data.error || "Could not subscribe");
        return;
      }
      setDone(true);
      toast.success(t.newsletterSuccess);
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <p className="text-xs text-emerald-500 font-medium px-1">{t.newsletterSuccess}</p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-2.5 space-y-2"
    >
      <div className="flex items-center gap-2 text-xs font-semibold">
        <Mail className="h-3.5 w-3.5 text-primary" />
        {t.newsletterTitle}
      </div>
      <p className="text-[11px] text-muted-foreground -mt-1">{t.newsletterHint}</p>
      <div className="flex gap-1.5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={onInputFocus}
          onBlur={onInputBlur}
          placeholder={t.newsletterPlaceholder}
          className="flex-1 min-w-0 h-8 rounded-md border border-input bg-background px-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-xs"
        />
        <Button type="submit" size="sm" className="h-8 text-xs shrink-0" disabled={loading}>
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : t.newsletterBtn}
        </Button>
      </div>
    </form>
  );
}

export function HelpChatWidget() {
  const pathname = usePathname();
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const [open, setOpen] = React.useState(false);
  const [locale, setLocale] = React.useState<Locale>("en");
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [showNewsletter, setShowNewsletter] = React.useState(false);
  const [welcomeDone, setWelcomeDone] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const [activeChip, setActiveChip] = React.useState<string | null>(null);
  const [listening, setListening] = React.useState(false);
  const [speechSupported, setSpeechSupported] = React.useState(false);
  const recognitionRef = React.useRef<{ stop: () => void } | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const welcomeLoadingRef = React.useRef(false);
  const mobileScreen = useMobileModalScreen(open);
  const keyboardOpen = useMobileKeyboardOpen(open && mobileScreen);
  const [composerFocused, setComposerFocused] = React.useState(false);
  const hideSuggestionChips = mobileScreen && (keyboardOpen || composerFocused);
  const [mounted, setMounted] = React.useState(false);
  const hidden = pathname.startsWith("/admin");

  React.useEffect(() => () => speech.dispose(), [speech]);

  React.useEffect(() => {
    if (open && !hidden) {
      speech.stopSpeaking();
      engine.wave();
      return;
    }
    speech.stopSpeaking();
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
    setSpeakingId(null);
    if (!hidden) engine.wave();
  }, [engine, hidden, open, speech]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) setComposerFocused(false);
  }, [open]);

  const liveHints = React.useMemo(() => {
    const q = input.trim().toLowerCase();
    if (q.length < 2) return [];
    return LIVE_TYPEAHEAD_HINTS.filter((h) => h.keywords.some((k) => q.includes(k))).slice(0, 3);
  }, [input]);

  React.useEffect(() => {
    if (!inputRef.current) return;
    inputRef.current.style.height = "auto";
    inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 96)}px`;
  }, [input]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const t = COPY[locale];

  const loadWelcome = React.useCallback(async (welcomeLocale?: Locale) => {
    if (welcomeLoadingRef.current) return;
    welcomeLoadingRef.current = true;
    const lang =
      welcomeLocale ??
      (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("hi")
        ? "hi"
        : "en");
    setLocale(lang);
    setLoading(true);
    try {
      const res = await fetch("/api/help/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ welcome: true, pagePath: pathname, locale: lang }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        source?: ChatMessage["source"];
        links?: { label: string; href: string }[];
      };
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: data.reply || "Hello! Namaste! Welcome to ContentVerse India.",
          source: data.source ?? "gemini",
          links: data.links,
        },
      ]);
      setShowNewsletter(true);
    } catch {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content:
            "Hello! **Namaste!** 🙏 Welcome to ContentVerse India. Ask me anything — or subscribe to our weekly newsletter below.",
          source: "local",
          links: [{ label: "Newsletter", href: "/#newsletter" }],
        },
      ]);
      setShowNewsletter(true);
    } finally {
      welcomeLoadingRef.current = false;
      setLoading(false);
      setWelcomeDone(true);
    }
  }, [pathname]);

  // The assistant stays closed until the visitor opens it (no auto-open over page content).

  React.useEffect(() => {
    if (open && messages.length === 0 && !welcomeDone && !loading) {
      void loadWelcome();
    }
  }, [open, messages.length, welcomeDone, loading, loadWelcome]);

  React.useEffect(() => {
    if (open) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
      if (!loading && shouldAutoFocusModalInput()) inputRef.current?.focus();
    }
  }, [open, messages, loading]);

  const sendMessage = React.useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const msgLocale = detectLocale(trimmed);
      setLocale(msgLocale);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
      };

      const history = messages.filter((m) => m.id !== "welcome");
      setMessages((prev) => [...prev.filter((m) => m.id !== "welcome"), userMsg]);
      setInput("");
      setLoading(true);
      speech.stopSpeaking();
      setSpeakingId(null);
      engine.startThinking();

      try {
        const res = await fetch("/api/help/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history: history
              .slice(-10)
              .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
            pagePath: pathname,
            locale: msgLocale,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          reply?: string;
          source?: ChatMessage["source"];
          links?: { label: string; href: string }[];
        };

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              (res.ok ? data.reply : undefined) ||
              (res.status === 429
                ? (msgLocale === "hi" ? "अभी सवालों की सीमा पूरी हो गई है। थोड़ी देर बाद फिर पूछें।" : "You've reached the message limit. Please try again later.")
                : undefined) ||
              (msgLocale === "hi"
                ? "कुछ गलत हो गया। /contact पर लिखें।"
                : "Something went wrong. Try /contact."),
            source: data.source,
            links: data.links,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              msgLocale === "hi"
                ? "Network error। बाद में try करें।"
                : "Network error. Try again later.",
            source: "local",
            links: [{ label: "Contact", href: "/contact" }],
          },
        ]);
      } finally {
        setLoading(false);
        if (!engine.getSnapshot().speaking) {
          engine.resetToIdle();
          engine.playGesture("nodYes");
        }
      }
    },
    [engine, loading, messages, pathname, speech]
  );

  React.useEffect(() => {
    if (open) {
      window.dispatchEvent(new CustomEvent("contentverse:help-chat-opened"));
    }
  }, [open]);

  React.useEffect(() => {
    const onA11yOpen = () => setOpen(false);
    window.addEventListener("contentverse:a11y-open", onA11yOpen);
    return () => window.removeEventListener("contentverse:a11y-open", onA11yOpen);
  }, []);

  React.useEffect(() => {
    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ prompt?: string }>).detail;
      setOpen(true);
      const prompt = detail?.prompt?.trim();
      if (prompt) {
        setWelcomeDone(true);
        window.setTimeout(() => {
          void sendMessage(prompt);
        }, 120);
        return;
      }
      if (messages.length === 0 && !welcomeDone) void loadWelcome();
    };
    window.addEventListener(HELP_CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(HELP_CHAT_OPEN_EVENT, onOpen);
  }, [loadWelcome, messages.length, welcomeDone, sendMessage]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const resetChat = () => {
    setMessages([]);
    setWelcomeDone(false);
    setShowNewsletter(false);
    setActiveChip(null);
    welcomeLoadingRef.current = false;
    void loadWelcome(locale);
  };

  const copyReply = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      toast.error(locale === "hi" ? "Copy नहीं हो सका" : "Could not copy");
    }
  };

  const toggleSpeakReply = (id: string, text: string) => {
    speech.stopSpeaking();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    if (id !== "welcome" && !speech.isTtsSupported()) {
      toast.error(locale === "hi" ? "Audio इस ब्राउज़र में उपलब्ध नहीं है" : "Voice playback not supported");
      setSpeakingId(null);
      return;
    }
    const done = () => setSpeakingId(null);
    setSpeakingId(id);
    if (id === "welcome") {
      speech.playRecording(VERSIE_GREETING_RECORDING, {
        mouthAt: versieGreetingMouthAt,
        onEnd: done,
        onError: done,
      });
      return;
    }
    speech.speak(text, { onEnd: done });
  };

  const toggleVoiceInput = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = locale === "hi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  if (hidden) return null;

  const dialog = open ? (
        <div
          role="dialog"
          aria-label={t.title}
          className={cn(
            "pointer-events-auto fixed inset-2 top-[max(0.5rem,env(safe-area-inset-top,0px))] bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-[90]",
            "md:static md:inset-auto md:z-auto md:w-[27rem] md:h-[min(76dvh,38rem)] md:mb-2",
            "rounded-3xl md:rounded-2xl border-[1.5px] border-indigo-300/80 dark:border-indigo-400/30",
            "bg-gradient-to-b from-[#FAF7F1] via-[#F6F2E9] to-[#EFEAE0] dark:from-[#181A24] dark:via-[#14151D] dark:to-[#101118] text-foreground",
            "shadow-[0_24px_64px_-12px_rgba(24,24,32,0.24)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)]",
            "flex flex-col overflow-clip overscroll-contain",
            "cv-modal-screen"
          )}
        >
          <header className="flex items-start justify-between gap-2 border-b border-border/80 px-4 py-3 bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[hsl(var(--primary)/0.05)] to-transparent">
            <div className="flex min-w-0 items-center gap-2">
              <div aria-hidden="true" className="h-14 w-14 shrink-0 pointer-events-none">
                <VersieDockCanvas engine={engine} cameraPreset="front" quality="low" backdrop="transparent" interactiveOrbit={false} maxFps={24} className="h-full w-full" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{t.title}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{t.subtitle}</p>
                <Link
                  href="/ai"
                  className="mt-1 inline-flex text-[11px] font-medium text-primary hover:underline"
                >
                  Open full ContentVerse India AI<InlineForwardArrow />
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <div className="flex rounded-lg border border-border/70 bg-background/70 overflow-hidden text-[10px] font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setLocale("en");
                      if (messages.length <= 1) void loadWelcome("en");
                    }}
                  className={cn(
                    "px-2 py-1 transition-colors",
                    locale === "en" ? "bg-primary/20 text-foreground" : "text-muted-foreground"
                  )}
                >
                  EN
                </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocale("hi");
                      if (messages.length <= 1) void loadWelcome("hi");
                    }}
                  className={cn(
                    "px-2 py-1 transition-colors",
                    locale === "hi" ? "bg-primary/20 text-foreground" : "text-muted-foreground"
                  )}
                >
                  हि
                </button>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                aria-label={locale === "hi" ? "नई चैट" : "New chat"}
                title={locale === "hi" ? "नई चैट" : "New chat"}
                onClick={resetChat}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/[0.07] hover:bg-black/[0.12] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
                aria-label={t.close}
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </header>

          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0 md:min-h-[12rem] overscroll-contain">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[92%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary/20 text-foreground rounded-br-md"
                      : "bg-muted/60 text-foreground rounded-bl-md"
                  )}
                >
                  <p className="whitespace-pre-wrap">{renderInline(msg.content)}</p>
                  {msg.role === "assistant" && (
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <div>{sourceBadge(msg.source, locale)}</div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleSpeakReply(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-background/80 hover:text-foreground transition-colors"
                          aria-label={speakingId === msg.id ? "Stop reading" : "Read aloud"}
                        >
                          {speakingId === msg.id ? (
                            <VolumeX className="h-3 w-3 text-primary" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyReply(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-background/80 hover:text-foreground transition-colors"
                          aria-label={locale === "hi" ? "जवाब कॉपी करें" : "Copy reply"}
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  {msg.links && msg.links.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/80 px-2 py-1 text-xs hover:border-primary/50 transition-colors"
                          onClick={() => setOpen(false)}
                        >
                          {link.label}
                          <ArrowRight className="h-3 w-3 opacity-60" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-muted/70 px-3 py-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
                  <span>{t.thinking}</span>
                  <span className="inline-flex gap-0.5">
                    <span className="h-1 w-1 rounded-full bg-primary/70 animate-bounce [animation-delay:0ms]" />
                    <span className="h-1 w-1 rounded-full bg-primary/70 animate-bounce [animation-delay:150ms]" />
                    <span className="h-1 w-1 rounded-full bg-primary/70 animate-bounce [animation-delay:300ms]" />
                  </span>
                </div>
              </div>
            )}
            {showNewsletter && !loading && messages.some((m) => m.id === "welcome") && (
              <NewsletterMiniForm
                locale={locale}
                onInputFocus={() => setComposerFocused(true)}
                onInputBlur={() => setComposerFocused(false)}
              />
            )}
          </div>

          <div className="border-t border-border/70 bg-background/60 px-3 py-2.5">
            {!hideSuggestionChips && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              <button
                type="button"
                disabled={loading}
                aria-pressed={activeChip === "summarize"}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all disabled:opacity-50",
                  activeChip === "summarize"
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border/80 bg-background/85 text-foreground hover:border-primary/50 hover:bg-primary/5"
                )}
                onClick={() => {
                  setActiveChip("summarize");
                  const title = typeof document !== "undefined" ? document.title : pathname;
                  void sendMessage(
                    locale === "hi"
                      ? `इस पेज (${title}) का संक्षिप्त सार बताएं`
                      : `Summarize what I can do on this page: ${title} (${pathname})`
                  );
                }}
              >
                {locale === "hi" ? "✨ इस पेज का सार" : "✨ Summarize page"}
              </button>
              {HELP_SUGGESTIONS.map((s) => {
                const isSelected = activeChip === s.label;
                return (
                  <button
                    key={s.label}
                    type="button"
                    disabled={loading}
                    aria-pressed={isSelected}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all disabled:opacity-50",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border/80 bg-background/85 text-foreground hover:border-primary/50 hover:bg-primary/5"
                    )}
                    onClick={() => {
                      setActiveChip(s.label);
                      if (s.href) {
                        setOpen(false);
                        window.location.href = s.href;
                        return;
                      }
                      const q = locale === "hi" ? (s.queryHi ?? s.query) : s.query;
                      if (q) void sendMessage(q);
                    }}
                  >
                    {locale === "hi" ? s.labelHi : s.label}
                  </button>
                );
              })}
            </div>
            )}

            {liveHints.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span className="text-[10px] font-medium text-muted-foreground">
                  {locale === "hi" ? "तुरंत खोलें:" : "Quick jump:"}
                </span>
                {liveHints.map((h) => (
                  <Link
                    key={h.href}
                    href={h.href}
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/15 transition-colors"
                  >
                    {locale === "hi" ? h.labelHi : h.label}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            )}

            <form
              onSubmit={onSubmit}
              className="flex items-end gap-1.5 rounded-2xl border border-input bg-background/95 p-1.5 shadow-sm transition-all focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder={t.placeholder}
                maxLength={500}
                disabled={loading}
                onFocus={() => setComposerFocused(true)}
                onBlur={() => setComposerFocused(false)}
                className="flex-1 min-w-0 max-h-24 resize-none bg-transparent px-2 py-1.5 text-base leading-snug outline-none placeholder:text-muted-foreground/75 md:text-sm"
              />
              {speechSupported && (
                <Button
                  type="button"
                  size="icon"
                  variant={listening ? "destructive" : "ghost"}
                  className="h-8 w-8 shrink-0 rounded-xl"
                  disabled={loading}
                  onClick={toggleVoiceInput}
                  aria-label={locale === "hi" ? "बोलकर पूछें" : "Voice input"}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              )}
              <Button
                type="submit"
                size="icon"
                variant="gradient"
                className="h-8 w-8 shrink-0 rounded-xl shadow-sm"
                disabled={loading || !input.trim()}
                aria-label={t.send}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
            <div className="mt-1 flex items-center justify-between px-1 text-[10px] text-muted-foreground/75">
              <span>{locale === "hi" ? "Enter से भेजें · Shift+Enter नई लाइन" : "Enter to send · Shift+Enter new line"}</span>
              {input.length > 0 && <span>{input.length}/500</span>}
            </div>
          </div>
        </div>
  ) : null;

  return (
    <>
      {dialog && (mobileScreen && mounted ? createPortal(dialog, document.body) : dialog)}

      <div className="pointer-events-auto flex items-end gap-2.5 print:hidden">
        {open ? (
          <Button type="button" variant="gradient" size="icon" className="h-11 w-11 rounded-full" aria-label={t.close} onClick={() => setOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        ) : (
          <button
            type="button"
            aria-label={t.open}
            aria-haspopup="dialog"
            aria-expanded={false}
            onClick={() => setOpen(true)}
            onMouseEnter={() => engine.wave()}
            onFocus={() => engine.wave()}
            className="group flex flex-col items-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true" className="pointer-events-none block h-14 w-14 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 md:h-24 md:w-24">
              <VersieDockCanvas engine={engine} cameraPreset="threeQuarter" quality="low" backdrop="transparent" interactiveOrbit={false} maxFps={24} className="h-full w-full" />
            </span>
            <span className="hidden rounded-full border border-border/80 bg-background px-3 py-1 text-xs font-semibold text-foreground shadow-sm md:block">
              {t.open}
            </span>
          </button>
        )}
        <AccessibilityHub />
      </div>
    </>
  );
}
