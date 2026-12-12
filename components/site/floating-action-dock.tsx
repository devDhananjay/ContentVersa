"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const HelpChatWidget = dynamic(
  () => import("@/components/help/help-chat-widget").then((m) => m.HelpChatWidget),
  { ssr: false }
);

/** Bottom-right dock — help chat + accessibility buttons together */
export function FloatingActionDock() {
  return (
    <div
      className={cn(
        "fixed z-[60] pointer-events-none flex flex-col items-end",
        "bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))]",
        "sm:right-[max(1.25rem,env(safe-area-inset-right,0px))]",
        "md:bottom-6 md:right-6"
      )}
      data-a11y-exclude
    >
      <HelpChatWidget />
    </div>
  );
}
