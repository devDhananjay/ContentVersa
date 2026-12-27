"use client";

import { VoiceWaveIcon } from "@/components/mascot/voice-wave-icon";
import { cn } from "@/lib/utils";

type VoiceSearchButtonProps = {
  supported: boolean;
  listening: boolean;
  onToggle: () => void;
  className?: string;
  size?: "sm" | "md";
};

/** Animated multi-color voice-wave control (matches Versie AI) for search fields. */
export function VoiceSearchButton({
  supported,
  listening,
  onToggle,
  className,
  size = "sm",
}: VoiceSearchButtonProps) {
  if (!supported) return null;

  const dim = size === "md" ? "size-9" : "size-8";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={listening ? "Stop voice search" : "Search with voice"}
      aria-pressed={listening}
      title={listening ? "Listening… tap to stop" : "Voice search"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-[#e5d9c7]/80 bg-gradient-to-b from-[#FAF7F1] to-[#EFEAE0] shadow-sm transition hover:border-[#d8b98e] dark:border-white/15 dark:from-[#1E202C] dark:to-[#151722]",
        listening && "border-emerald-500/70 bg-emerald-500/15 ring-2 ring-emerald-500/25 dark:border-emerald-500/70",
        dim,
        className
      )}
    >
      <VoiceWaveIcon active className="scale-[0.85]" />
    </button>
  );
}
