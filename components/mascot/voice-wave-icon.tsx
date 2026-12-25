"use client";

import { cn } from "@/lib/utils";

const BAR_COLORS = [
  "bg-[#F59E0B]", // Saffron
  "bg-[#F43F5E]", // Rose
  "bg-[#8B5CF6]", // Violet
  "bg-[#0EA5E9]", // Sky
  "bg-[#10B981]", // Emerald
];

/**
 * Animated multi-color voice-wave icon for Speak & Talk buttons.
 */
export function VoiceWaveIcon({
  active = false,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  const heights = active ? ["h-2.5", "h-4", "h-5", "h-4", "h-2.5"] : ["h-2", "h-3.5", "h-4", "h-3.5", "h-2"];
  const delays = ["0s", "0.22s", "0.44s", "0.66s", "0.33s"];

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex items-center justify-center gap-[2.5px] h-5 w-5", className)}
    >
      {heights.map((h, i) => (
        <span
          key={i}
          style={active ? { animationDelay: delays[i] } : undefined}
          className={cn(
            "w-[2.5px] rounded-full transition-all duration-300",
            BAR_COLORS[i],
            h,
            active && "cv-voice-wave-bar"
          )}
        />
      ))}
    </span>
  );
}
