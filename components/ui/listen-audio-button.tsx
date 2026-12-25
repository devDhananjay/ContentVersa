"use client";

import * as React from "react";
import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ListenAudioButtonProps = {
  text: string;
  lang?: "en-IN" | "hi-IN";
  label?: string;
  stopLabel?: string;
  size?: "sm" | "default";
  variant?: "outline" | "ghost" | "secondary" | "default";
  className?: string;
};

function chunkSpeechText(raw: string, maxLen = 220): string[] {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (!s) continue;
    if ((current + " " + s).trim().length <= maxLen) {
      current = (current + " " + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        current = "";
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function ListenAudioButton({
  text,
  lang = "en-IN",
  label,
  stopLabel,
  size = "sm",
  variant = "outline",
  className,
}: ListenAudioButtonProps) {
  const [supported, setSupported] = React.useState(false);
  const [speaking, setSpeaking] = React.useState(false);
  const cancelledRef = React.useRef(false);

  React.useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      cancelledRef.current = true;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported || !text.trim()) return null;

  const isHi = lang === "hi-IN";
  const playText = label ?? (isHi ? "सुनें" : "Listen");
  const stopText = stopLabel ?? (isHi ? "रोकें" : "Stop");

  function stop() {
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function speak() {
    const chunks = chunkSpeechText(text);
    if (!chunks.length) return;
    cancelledRef.current = false;
    window.speechSynthesis.cancel();
    setSpeaking(true);

    let index = 0;
    const speakNext = () => {
      if (cancelledRef.current || index >= chunks.length) {
        setSpeaking(false);
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[index++]);
      utter.lang = lang;
      utter.rate = 0.98;
      utter.onend = speakNext;
      utter.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utter);
    };
    speakNext();
  }

  return (
    <Button
      type="button"
      size={size}
      variant={speaking ? "default" : variant}
      onClick={speaking ? stop : speak}
      aria-pressed={speaking}
      aria-label={speaking ? stopText : playText}
      className={cn("gap-1.5", className)}
    >
      {speaking ? (
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{speaking ? stopText : playText}</span>
    </Button>
  );
}
