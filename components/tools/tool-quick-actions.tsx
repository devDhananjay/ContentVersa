"use client";

import * as React from "react";
import { Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";
import { ListenAudioButton } from "@/components/ui/listen-audio-button";

export function ToolQuickActions({
  onTryExample,
  onReset,
  summaryText,
}: {
  onTryExample?: () => void;
  onReset: () => void;
  summaryText?: string | null;
}) {
  const hi = useLocale() === "hi";
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!summaryText) return;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {onTryExample ? (
        <Button type="button" variant="outline" size="sm" onClick={onTryExample} className="min-h-10 gap-1.5 transition-transform active:scale-[0.98]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{hi ? "उदाहरण देखें" : "Try example"}</span>
        </Button>
      ) : null}
      <Button type="button" variant="outline" size="sm" onClick={onReset} className="min-h-10 gap-1.5 transition-transform active:scale-[0.98]">
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{hi ? "रीसेट करें" : "Reset"}</span>
      </Button>
      {summaryText ? (
        <>
          <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="min-h-10 gap-1.5 transition-transform active:scale-[0.98]">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? (hi ? "कॉपी हुआ" : "Copied") : (hi ? "नतीजा कॉपी करें" : "Copy result")}</span>
          </Button>
          <ListenAudioButton text={summaryText} lang={hi ? "hi-IN" : "en-IN"} className="min-h-10" />
        </>
      ) : null}
    </div>
  );
}
