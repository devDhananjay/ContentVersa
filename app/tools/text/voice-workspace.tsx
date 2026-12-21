"use client";

import { requestToolDownload } from "@/lib/tools/download-client";
import { useEffect, useRef, useState } from "react";
import { AudioLines, Copy, Download, Mic, Square, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/components/i18n/use-dictionary";
import { AudioTranscription } from "./audio-transcription";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const languages = {
  "India & South Asia": {
    "hi-IN": "हिन्दी · Hindi", "en-IN": "English (India)", "bn-IN": "বাংলা · Bengali (India)",
    "bn-BD": "বাংলা · Bengali (Bangladesh)", "ta-IN": "தமிழ் · Tamil", "te-IN": "తెలుగు · Telugu",
    "mr-IN": "मराठी · Marathi", "gu-IN": "ગુજરાતી · Gujarati", "kn-IN": "ಕನ್ನಡ · Kannada",
    "ml-IN": "മലയാളം · Malayalam", "pa-IN": "ਪੰਜਾਬੀ · Punjabi", "ur-PK": "اردو · Urdu",
    "ne-NP": "नेपाली · Nepali", "si-LK": "සිංහල · Sinhala",
  },
  "English & European languages": {
    "en-US": "English (US)", "en-GB": "English (UK)", "en-AU": "English (Australia)",
    "en-CA": "English (Canada)", "en-ZA": "English (South Africa)", "es-ES": "Español (España)",
    "es-MX": "Español (México)", "es-US": "Español (EE. UU.)", "fr-FR": "Français (France)",
    "fr-CA": "Français (Canada)", "de-DE": "Deutsch", "it-IT": "Italiano", "pt-BR": "Português (Brasil)",
    "pt-PT": "Português (Portugal)", "nl-NL": "Nederlands", "pl-PL": "Polski", "ru-RU": "Русский",
    "uk-UA": "Українська", "sv-SE": "Svenska", "da-DK": "Dansk", "nb-NO": "Norsk",
    "fi-FI": "Suomi", "el-GR": "Ελληνικά", "cs-CZ": "Čeština", "sk-SK": "Slovenčina",
    "ro-RO": "Română", "hu-HU": "Magyar", "bg-BG": "Български", "hr-HR": "Hrvatski",
  },
  "East & Southeast Asia": {
    "zh-CN": "普通话 · Mandarin (Mainland China)", "zh-TW": "國語 · Mandarin (Taiwan)",
    "yue-Hant-HK": "廣東話 · Cantonese", "ja-JP": "日本語 · Japanese", "ko-KR": "한국어 · Korean",
    "id-ID": "Bahasa Indonesia", "ms-MY": "Bahasa Melayu", "vi-VN": "Tiếng Việt",
    "th-TH": "ไทย · Thai", "fil-PH": "Filipino",
  },
  "Middle East & Africa": {
    "ar-SA": "العربية · Arabic (Saudi Arabia)", "ar-EG": "العربية · Arabic (Egypt)",
    "ar-AE": "العربية · Arabic (UAE)", "he-IL": "עברית · Hebrew", "fa-IR": "فارسی · Persian",
    "tr-TR": "Türkçe", "sw-KE": "Kiswahili", "af-ZA": "Afrikaans",
  },
};

const localeCount = Object.values(languages).reduce((total, group) => total + Object.keys(group).length, 0);
type Result = { isFinal: boolean; 0?: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart?: () => void;
  onend?: () => void;
  onerror?: (event: { error: string }) => void;
  onresult?: (event: { resultIndex: number; results: ArrayLike<Result> }) => void;
};

function getRecognition() {
  const browser = window as Window & {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export function VoiceWorkspace({ defaultLanguage }: { defaultLanguage?: string }) {
  const hi = useLocale() === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [mode, setMode] = useState<"live" | "audio">("live");
  const [lang, setLang] = useState(defaultLanguage ?? (hi ? "hi-IN" : "en-IN"));
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [state, setState] = useState<"idle" | "starting" | "listening" | "stopping">("idle");
  const [available, setAvailable] = useState<boolean>();
  const [canSpeak, setCanSpeak] = useState(false);
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const active = useRef<Recognition | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const hasText = Boolean(text.trim());
  const busy = state !== "idle";
  const words = hasText ? text.trim().split(/\s+/u).length : 0;

  useEffect(() => {
    const supported = Boolean(getRecognition()) && window.isSecureContext;
    setAvailable(supported);
    if (!supported) setMode("audio");
    setCanSpeak("speechSynthesis" in window);
    return () => {
      const current = active.current;
      active.current = null;
      current?.abort();
      if (utterance.current) window.speechSynthesis.cancel();
      utterance.current = null;
    };
  }, []);

  function start() {
    const SpeechRecognition = getRecognition();
    if (!SpeechRecognition || active.current) return;
    if (utterance.current) stopReading();
    setError("");
    setMessage("");
    setInterim("");
    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    let reported = false;
    let finalizedThrough = 0;
    active.current = recognition;

    const finish = () => {
      if (active.current !== recognition) return;
      active.current = null;
      setState("idle");
      setInterim("");
    };
    recognition.onstart = () => { if (active.current === recognition) setState("listening"); };
    recognition.onend = finish;
    recognition.onerror = ({ error: code }) => {
      if (active.current !== recognition) return;
      const hint = code === "not-allowed" || code === "service-not-allowed"
        ? t("Allow microphone access in your browser’s site settings, then try again.", "ब्राउज़र सेटिंग में माइक की अनुमति दें और फिर कोशिश करें।")
        : code === "language-not-supported"
          ? t("Your speech engine does not support this language. Choose another language or browser.", "आपका ब्राउज़र इस भाषा में वॉइस टाइपिंग नहीं कर सकता। दूसरी भाषा या ब्राउज़र चुनें।")
          : code === "audio-capture"
            ? t("Connect a working microphone and try again.", "माइक कनेक्ट करके फिर कोशिश करें।")
            : code === "no-speech"
              ? t("No speech was detected. Try again and speak close to your microphone.", "आवाज़ नहीं मिली। माइक के पास बोलकर फिर कोशिश करें।")
              : t("Live dictation lost access to the browser speech service. Use Record or choose audio to transcribe on this device.", "लाइव डिक्टेशन की ब्राउज़र सेवा उपलब्ध नहीं है। रिकॉर्ड करें या फ़ाइल चुनकर इसी डिवाइस पर ऑडियो से टेक्स्ट बनाएं।");
      if (code !== "aborted") setError(hint);
      if (code === "network" || code === "language-not-supported") setMode("audio");
      finish();
    };
    recognition.onresult = ({ results, resultIndex }) => {
      if (active.current !== recognition) return;
      const added: string[] = [];
      const pending: string[] = [];
      for (let index = Math.max(0, resultIndex, finalizedThrough); index < results.length; index++) {
        const result = results[index];
        const segment = result[0]?.transcript.trim();
        if (result.isFinal) {
          finalizedThrough = index + 1;
          if (segment) added.push(segment);
        } else if (segment) {
          pending.push(segment);
        }
      }
      setInterim(pending.join(" "));
      if (!added.length) return;
      setText((current) => current + (current && !/\s$/u.test(current) ? " " : "") + added.join(" "));
      if (!reported) {
        reported = true;
        trackToolEvent("tool_completed", { tool_slug: "hindi-voice-typing", module_hub: "text", format: lang });
      }
    };
    try {
      setState("starting");
      recognition.start();
    } catch {
      finish();
      setError(t("Could not start the microphone. Try again.", "माइक शुरू नहीं हुआ। फिर कोशिश करें।"));
    }
  }

  function stop() {
    const recognition = active.current;
    if (!recognition) return;
    setState("stopping");
    try { recognition.stop(); } catch { recognition.onend?.(); }
  }

  function stopReading() {
    utterance.current = null;
    window.speechSynthesis.cancel();
    setReading(false);
  }

  function readAloud() {
    if (!canSpeak || !hasText) return;
    if (reading) { stopReading(); return; }
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((item) => item.lang === lang);
    if (voice) speech.voice = voice;
    const finish = () => {
      if (utterance.current !== speech) return;
      utterance.current = null;
      setReading(false);
    };
    speech.onend = finish;
    speech.onerror = () => {
      if (utterance.current === speech) setError(t("Playback is unavailable for this voice.", "इस आवाज़ में पढ़ना उपलब्ध नहीं है।"));
      finish();
    };
    utterance.current = speech;
    window.speechSynthesis.speak(speech);
    setReading(true);
  }

  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(text);
      setMessage(t("Transcript copied.", "ट्रांसक्रिप्ट कॉपी हो गई।"));
    } catch {
      setError(t("Clipboard access is unavailable. Select and copy the transcript directly.", "क्लिपबोर्ड उपलब्ध नहीं है। टेक्स्ट चुनकर कॉपी करें।"));
    }
  }

  function download() {
    void requestToolDownload(new Blob([text], { type: "text/plain;charset=utf-8" }), `transcript-${lang}.txt`);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]">
      <section aria-labelledby="voice-capture" className="space-y-4 rounded-2xl border bg-muted/35 p-4 sm:p-5">
        <h2 id="voice-capture" className="flex items-center gap-2 font-semibold"><AudioLines aria-hidden="true" className="size-5" />{t("Microphone", "माइक्रोफ़ोन")}</h2>
        <label className="block space-y-1.5 text-sm font-medium">
          <span>{t("Spoken language", "बोली जाने वाली भाषा")}</span>
          <select value={lang} onChange={(event) => setLang(event.target.value)} disabled={busy || reading} className="min-h-11 w-full rounded-xl border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">
            {Object.entries(languages).map(([group, options]) => (
              <optgroup key={group} label={group}>{Object.entries(options).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</optgroup>
            ))}
          </select>
        </label>
        <p className="text-xs text-muted-foreground">{t(`${localeCount} language and regional options. Availability varies by browser.`, `${localeCount} भाषा और क्षेत्रीय विकल्प। उपलब्धता ब्राउज़र पर निर्भर करती है।`)}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={mode === "live" ? "default" : "outline"} aria-pressed={mode === "live"} disabled={busy || available !== true} onClick={() => { setError(""); setMode("live"); }}>{t("Live dictation", "लाइव डिक्टेशन")}</Button>
          <Button type="button" size="sm" variant={mode === "audio" ? "default" : "outline"} aria-pressed={mode === "audio"} disabled={busy} onClick={() => { setError(""); setMode("audio"); }}>{t("Record or upload", "रिकॉर्ड या अपलोड")}</Button>
        </div>
        {mode === "audio" ? (
          <AudioTranscription language={lang} onTranscript={(transcript) => {
            setText((previous) => previous ? `${previous.trimEnd()}

${transcript}` : transcript);
            setError("");
            trackToolEvent("tool_completed", { tool_slug: "hindi-voice-typing", module_hub: "text", format: lang });
          }} />
        ) : (<>
        <Button type="button" className="min-h-11 w-full" variant={busy ? "outline" : "default"} loading={state === "starting" || state === "stopping"}
          disabled={available !== true || state === "stopping"} onClick={busy ? stop : start}>
          {busy ? <Square aria-hidden="true" className="size-4" /> : <Mic aria-hidden="true" className="size-4" />}
          {state === "starting" ? t("Opening microphone…", "माइक शुरू हो रहा है…")
            : state === "stopping" ? t("Finishing dictation…", "आखिरी शब्द लिखे जा रहे हैं…")
              : busy ? t("Stop microphone", "माइक बंद करें") : t("Start dictation", "बोलना शुरू करें")}
        </Button>
        {state === "listening" && <p role="status" className="text-sm font-medium">{t("Listening…", "सुन रहा है…")}</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">{t("Your browser’s speech service may process microphone audio online. ContentVerse does not receive the recording.", "आपका ब्राउज़र माइक की आवाज़ ऑनलाइन प्रोसेस कर सकता है। रिकॉर्डिंग ContentVerse को नहीं भेजी जाती।")}</p>
        </>)}
      </section>

      <section className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="voice-transcript" className="font-semibold">{t("Transcript", "ट्रांसक्रिप्ट")}</label>
          <span className="text-xs tabular-nums text-muted-foreground">{t(`${words} words`, `${words} शब्द`)}</span>
        </div>
        <Textarea id="voice-transcript" value={text} lang={lang} dir="auto" rows={9} onChange={(event) => { setText(event.target.value); setMessage(""); }}
          placeholder={t("Dictate or type here. Edit the transcript before exporting.", "यहाँ बोलकर लिखें या टाइप करें। डाउनलोड से पहले टेक्स्ट एडिट करें।")}
          className="min-h-48 resize-y text-base leading-relaxed" />
        {interim && <p dir="auto" className="rounded-xl border border-dashed p-2.5 text-sm text-muted-foreground">{interim}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!hasText} onClick={() => void copy()}><Copy aria-hidden="true" className="size-4" />{t("Copy text", "कॉपी करें")}</Button>
          <Button type="button" variant="outline" disabled={!hasText} onClick={download}><Download aria-hidden="true" className="size-4" />{t("Download TXT", "TXT डाउनलोड करें")}</Button>
          <Button type="button" variant="outline" disabled={!hasText || !canSpeak || busy} onClick={readAloud}><Volume2 aria-hidden="true" className="size-4" />{reading ? t("Stop playback", "पढ़ना रोकें") : t("Read aloud", "सुनें")}</Button>
          <Button type="button" variant="ghost" disabled={!hasText || busy || reading} onClick={() => { setText(""); setMessage(""); }}><Trash2 aria-hidden="true" className="size-4" />{t("Clear", "साफ़ करें")}</Button>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      </section>
    </div>
  );
}
