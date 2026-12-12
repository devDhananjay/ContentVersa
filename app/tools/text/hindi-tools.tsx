"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, Copy, Download, Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";

/** Core Kruti Dev 010 ↔ Unicode mapping pairs for common Devanagari characters & matras. */
const KRUTI_TO_UNICODE_PAIRS: Array<[string, string]> = [
  ["ñ", "ज्ञ"], ["Q+", "फ़"], ["d+", "क़"], ["[k+", "ख़"], ["x+", "ग़"], ["t+", "ज़"], ["M+", "ड़"], ["<+", "ढ़"],
  ["vks", "ओ"], ["vkS", "औ"], ["vk", "आ"], ["v", "अ"], ["bZ", "ई"], ["b", "इ"], ["mQ", "ऊ"], ["m", "उ"],
  ["_", "ऋ"], [",s", "ऐ"], [",", "ए"], ["vks", "ओ"], ["va", "अं"], ["v%", "अः"],
  ["d", "क"], ["[k", "ख"], ["x", "ग"], ["?k", "घ"], ["³", "ङ"],
  ["p", "च"], ["N", "छ"], ["t", "ज"], [">", "झ"], ["¥", "ञ"],
  ["V", "ट"], ["B", "ठ"], ["M", "ड"], ["<", "ढ"], [".k", "ण"],
  ["r", "त"], ["Fk", "थ"], ["n", "द"], ["/k", "ध"], ["u", "न"],
  ["i", "प"], ["Q", "फ"], ["c", "ब"], ["Hk", "भ"], ["e", "म"],
  [";", "य"], ["j", "र"], ["y", "ल"], ["o", "व"], ["'k", "श"], ["\"k", "ष"], ["l", "स"], ["g", "ह"],
  ["{k", "क्ष"], ["=", "त्र"],
  ["ks", "ो"], ["kS", "ौ"], ["k", "ा"], ["f", "ि"], ["h", "ी"], ["q", "ु"], ["w", "ू"],
  ["`", "ृ"], ["s", "े"], ["S", "ै"], ["a", "ं"], ["¡", "ँ"], ["%", "ः"], ["~", "्"],
  ["A", "।"],
];

function convertKrutiToUnicode(input: string): string {
  let out = input;
  for (const [kruti, uni] of KRUTI_TO_UNICODE_PAIRS) {
    out = out.split(kruti).join(uni);
  }
  // Fix pre-positioned short 'i' matra (`ि` placed before consonant in Kruti Dev)
  out = out.replace(/ि([\u0915-\u0939\u0958-\u095F])/g, "$1ि");
  return out;
}

function convertUnicodeToKruti(input: string): string {
  // Move short 'i' matra before consonant for Kruti Dev layout
  let out = input.replace(/([\u0915-\u0939\u0958-\u095F])ि/g, "ि$1");
  for (const [kruti, uni] of KRUTI_TO_UNICODE_PAIRS) {
    if (uni) out = out.split(uni).join(kruti);
  }
  return out;
}

export function KrutiDevUnicodeTool() {
  const [direction, setDirection] = useState<"k2u" | "u2k">("k2u");
  const [input, setInput] = useState("Hkkjr egku gSA");
  const [copied, setCopied] = useState(false);

  const output = direction === "k2u" ? convertKrutiToUnicode(input) : convertUnicodeToKruti(input);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={direction === "k2u" ? "default" : "outline"} onClick={() => setDirection("k2u")}>
            Kruti Dev 010 → Unicode (Mangal)
          </Button>
          <Button type="button" size="sm" variant={direction === "u2k" ? "default" : "outline"} onClick={() => setDirection("u2k")}>
            Unicode (Mangal) → Kruti Dev
          </Button>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setDirection((d) => (d === "k2u" ? "u2k" : "k2u"));
            setInput(output);
          }}
        >
          <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" /> Swap
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-xs font-medium space-y-1.5">
          <span>{direction === "k2u" ? "Kruti Dev Input" : "Unicode Hindi Input"}</span>
          <Textarea rows={7} value={input} onChange={(e) => setInput(e.target.value)} />
        </label>
        <label className="text-xs font-medium space-y-1.5">
          <span>{direction === "k2u" ? "Unicode Output" : "Kruti Dev Output"}</span>
          <Textarea rows={7} value={output} readOnly />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(output);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
            trackToolEvent("tool_completed", { tool_slug: "kruti-dev-unicode", module_hub: "text" });
          }}
        >
          {copied ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
          {copied ? "Copied" : "Copy Output"}
        </Button>
      </div>
    </div>
  );
}

export function HindiVoiceAndTtsTool() {
  const [lang, setLang] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("");
  const recRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  function startDictation() {
    setStatus("");
    const SpeechRec = (window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: never }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatus("Speech recognition is not available in this browser. Try Google Chrome or Edge.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let chunk = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i]?.isFinal) {
          chunk += (event.results[i][0]?.transcript ?? "") + " ";
        }
      }
      if (chunk.trim()) {
        setText((prev) => `${prev}${prev ? " " : ""}${chunk.trim()}`);
        trackToolEvent("tool_completed", { tool_slug: "hindi-voice-typing", module_hub: "text", format: lang });
      }
    };
    rec.onerror = (e) => {
      setStatus(`Microphone / speech error: ${e.error || "permission denied"}`);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  }

  function stopDictation() {
    recRef.current?.stop();
    setListening(false);
  }

  function speakText() {
    if (!text.trim() || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant={lang === "hi-IN" ? "default" : "outline"} onClick={() => setLang("hi-IN")}>
          Hindi (hi-IN)
        </Button>
        <Button type="button" size="sm" variant={lang === "en-IN" ? "default" : "outline"} onClick={() => setLang("en-IN")}>
          English (en-IN)
        </Button>
        {!listening ? (
          <Button type="button" onClick={startDictation} className="ml-auto gap-1.5">
            <Mic className="h-4 w-4" /> Start Voice Typing
          </Button>
        ) : (
          <Button type="button" variant="destructive" onClick={stopDictation} className="ml-auto gap-1.5">
            <MicOff className="h-4 w-4" /> Stop Microphone
          </Button>
        )}
      </div>

      <Textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          lang === "hi-IN"
            ? "बोलकर हिंदी लिखने के लिए 'Start Voice Typing' दबाएं या यहाँ टाइप करें…"
            : "Click 'Start Voice Typing' to dictate in English or type directly…"
        }
      />

      {status && <p role="alert" className="text-xs text-destructive">{status}</p>}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={speakText} disabled={!text.trim()} className="gap-1.5">
          <Volume2 className="h-4 w-4" /> Read Aloud (TTS)
        </Button>
        <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(text)} disabled={!text.trim()}>
          <Copy className="mr-1.5 h-4 w-4" /> Copy Text
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Privacy disclosure: Microphone access is requested only when you click Start Voice Typing. Speech recognition is handled by your browser&apos;s built-in Web Speech engine (Chrome/Edge may route audio via browser vendor speech servers).
      </p>
    </div>
  );
}

export function LetterApplicationMakerTool() {
  const [template, setTemplate] = useState<"leave-en" | "hindi-leave" | "formal-bank">("leave-en");
  const [recipient, setRecipient] = useState("The Principal / Manager");
  const [sender, setSender] = useState("Rahul Sharma");
  const [subject, setSubject] = useState("Application for 2 Days Leave");
  const [reason, setReason] = useState("urgent family work at home");
  const [dates, setDates] = useState("15 Dec 2026 to 16 Dec 2026");

  const generated =
    template === "hindi-leave"
      ? `सेवा में,\n${recipient},\n\nविषय: ${subject || "अवकाश हेतु आवेदन पत्र"}\n\nमहोदय/महोदया,\n\nसविनय निवेदन है कि मुझे ${reason} के कारण दिनांक ${dates} तक अवकाश की आवश्यकता है।\n\nअतः आपसे विनम्र अनुरोध है कि मुझे उक्त तिथियों का अवकाश प्रदान करने की कृपा करें।\n\nधन्यवाद।\n\nभवदीय,\n${sender}`
      : template === "formal-bank"
        ? `To,\n${recipient}\n\nSubject: ${subject}\n\nRespected Sir/Madam,\n\nI am writing to formally request assistance regarding ${reason} (Reference period: ${dates}). Kindly review my attached details and update me at the earliest.\n\nThank you for your support.\n\nSincerely,\n${sender}`
        : `To,\n${recipient}\n\nSubject: ${subject}\n\nRespected Sir/Madam,\n\nI kindly request leave from ${dates} due to ${reason}. I will ensure pending responsibilities are coordinated before my absence.\n\nPlease grant me leave for the above dates.\n\nThanking you,\nYours sincerely,\n${sender}`;

  function downloadTxt() {
    const blob = new Blob([generated], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${template}-application.txt`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "letter-application-maker", module_hub: "text", format: "txt" });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium space-y-1">
          <span>Application Template</span>
          <GlassSelect value={template} onChange={(e) => setTemplate(e.target.value as typeof template)} className="h-10 w-full px-3 text-sm">
            <option value="leave-en">Leave Application (English)</option>
            <option value="hindi-leave">अवकाश आवेदन पत्र (Hindi)</option>
            <option value="formal-bank">Formal Office / Bank Letter</option>
          </GlassSelect>
        </label>
        <label className="text-xs font-medium space-y-1">
          <span>Recipient (To)</span>
          <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} />
        </label>
        <label className="text-xs font-medium space-y-1">
          <span>Subject</span>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </label>
        <label className="text-xs font-medium space-y-1">
          <span>Dates / Reference</span>
          <Input value={dates} onChange={(e) => setDates(e.target.value)} />
        </label>
        <label className="text-xs font-medium space-y-1">
          <span>Reason / Request Details</span>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        <label className="text-xs font-medium space-y-1">
          <span>Your Name</span>
          <Input value={sender} onChange={(e) => setSender(e.target.value)} />
        </label>
      </div>

      <Textarea rows={11} value={generated} readOnly className="font-sans text-sm" />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(generated);
            trackToolEvent("tool_completed", { tool_slug: "letter-application-maker", module_hub: "text" });
          }}
        >
          <Copy className="mr-1.5 h-4 w-4" /> Copy Letter
        </Button>
        <Button type="button" variant="outline" onClick={downloadTxt}>
          <Download className="mr-1.5 h-4 w-4" /> Download .TXT
        </Button>
      </div>
    </div>
  );
}
