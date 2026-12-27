"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import * as React from "react";
import { ArrowLeftRight, Check, Copy, Download, Languages, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListenAudioButton } from "@/components/ui/listen-audio-button";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { requestToolDownload } from "@/lib/tools/download-client";

type Direction = "en|hi" | "hi|en";

type SpeechRecInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechRecognitionCtor(): (new () => SpeechRecInstance) | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecInstance;
    webkitSpeechRecognition?: new () => SpeechRecInstance;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function AudioTranslateWorkbench() {
  const [direction, setDirection] = React.useState<Direction>("en|hi");
  const [sourceText, setSourceText] = React.useState("Hello, how can I reach the nearest railway station?");
  const [translatedText, setTranslatedText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [listening, setListening] = React.useState(false);
  const [autoSpeak, setAutoSpeak] = React.useState(true);
  const [copied, setCopied] = React.useState(false);
  const [speechSupported, setSpeechSupported] = React.useState(false);
  const recRef = React.useRef<SpeechRecInstance | null>(null);

  React.useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // ignore cleanup errors
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const sourceLang = direction === "en|hi" ? "en-IN" : "hi-IN";
  const targetLang = direction === "en|hi" ? "hi-IN" : "en-IN";

  const speakText = React.useCallback((text: string, lang: "en-IN" | "hi-IN") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.trim());
    utter.lang = lang;
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }, []);

  const runTranslate = React.useCallback(
    async (textToTranslate: string, pair: Direction) => {
      const clean = textToTranslate.trim();
      if (!clean) {
        setError("Speak or enter some text to translate.");
        return;
      }
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/tools/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, langpair: pair }),
        });
        const data = (await res.json()) as { translation?: string; error?: string };
        if (!res.ok || !data.translation) {
          throw new Error(data.error || "Translation failed. Please try again.");
        }
        setTranslatedText(data.translation);
        trackToolEvent("tool_success", { tool_slug: "bhashaverse-audio-translate", module_hub: "bhashaverse" });
        if (autoSpeak) {
          speakText(data.translation, pair === "en|hi" ? "hi-IN" : "en-IN");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Translation failed.");
      } finally {
        setLoading(false);
      }
    },
    [autoSpeak, speakText]
  );

  function toggleMic() {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError("Live microphone recognition is not supported in this browser. Type text below or use Chrome/Edge.");
      return;
    }
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    setError("");
    const rec = new Ctor();
    rec.lang = sourceLang;
    rec.interimResults = true;
    rec.continuous = false;

    let finalTranscript = "";
    rec.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript = combined;
        }
      }
      setSourceText(combined.trim());
    };
    rec.onerror = (event) => {
      setListening(false);
      const code = event?.error;
      if (code === "not-allowed" || code === "service-not-allowed") {
        setError("Microphone permission denied. Please allow mic access in your browser settings.");
      } else if (code === "no-speech") {
        setError("No speech detected. Please speak closer to your microphone.");
      } else {
        setError("Could not capture audio. Please try again.");
      }
    };
    rec.onend = () => {
      setListening(false);
      if (finalTranscript.trim()) {
        void runTranslate(finalTranscript.trim(), direction);
      }
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setError("Unable to start microphone.");
    }
  }

  function swapDirection() {
    const next: Direction = direction === "en|hi" ? "hi|en" : "en|hi";
    setDirection(next);
    if (translatedText.trim()) {
      setSourceText(translatedText);
      setTranslatedText("");
    }
  }

  async function copyTranslation() {
    if (!translatedText) return;
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-lg">
          <span className="flex items-center gap-2">
            <Languages className="h-5 w-5 text-primary" />
            Audio Translate (Voice ↔ Hindi / English)
          </span>
          <Button type="button" size="sm" variant="outline" onClick={swapDirection} className="gap-1.5">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {direction === "en|hi" ? "English → Hindi" : "Hindi → English"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={listening ? "destructive" : "default"}
            onClick={toggleMic}
            disabled={!speechSupported && !listening}
            className="gap-2"
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {listening
              ? "Stop Listening…"
              : direction === "en|hi"
                ? "Speak English (Mic)"
                : "हिन्दी बोलें (Mic)"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => void runTranslate(sourceText, direction)}
            className="gap-1.5 transition-transform active:scale-[0.98]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {loading ? "Translating…" : "Translate & Speak"}
          </Button>

          <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="rounded border"
            />
            <Volume2 className="h-3.5 w-3.5" />
            Auto-speak translated audio
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {direction === "en|hi" ? "Spoken / Input (English)" : "बोला गया / इनपुट (हिन्दी)"}
              </span>
              <ListenAudioButton text={sourceText} lang={sourceLang} label="Listen Input" />
            </div>
            <Textarea
              rows={5}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder={
                direction === "en|hi"
                  ? "Tap 'Speak English (Mic)' or type English text here…"
                  : "'हिन्दी बोलें (Mic)' दबाएँ या यहाँ हिन्दी लिखें…"
              }
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {direction === "en|hi" ? "Translated Output (हिन्दी)" : "Translated Output (English)"}
              </span>
              <ListenAudioButton
                text={translatedText}
                lang={targetLang}
                label={direction === "en|hi" ? "अनुवाद सुनें" : "Listen Translation"}
              />
            </div>
            <Textarea
              rows={5}
              value={translatedText}
              readOnly
              placeholder="Translated text & audio output will appear here…"
              className="bg-muted/30"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={!translatedText} onClick={copyTranslation}>
              {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Translation"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!translatedText}
              onClick={() => {
                const content = `Source (${sourceLang}):\n${sourceText}\n\nTranslation (${targetLang}):\n${translatedText}\n`;
                void requestToolDownload(new Blob([content], { type: "text/plain;charset=utf-8" }), "audio-translation.txt");
              }}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Download .TXT
            </Button>
          </div>
          <LocaleLink href="/tools/text/audio-transcription" className="text-xs font-medium text-primary hover:underline">
            Have an MP3/WAV audio file? Transcribe Audio File<InlineForwardArrow />
          </LocaleLink>
        </div>
      </CardContent>
    </Card>
  );
}
