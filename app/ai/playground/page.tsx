import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { MascotPlayground } from "@/components/mascot/mascot-playground";

export const metadata: Metadata = {
  title: "Versie 3D AI Mascot Playground | ContentVerse India",
  description:
    "Interactive 3D AI mascot studio — test 15 facial expressions, 14 hand gestures, real-time lip-sync, voice input, and camera controls.",
  robots: { index: false, follow: false },
};

export default function MascotPlaygroundPage() {
  return (
    <div className="container max-w-6xl space-y-6 py-8 md:py-10">
      <PageBack href="/ai" label="Back to ContentVerse India AI" />

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--saffron)/0.35)] bg-[hsl(var(--saffron)/0.12)] px-3 py-1 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--saffron))]" />
          3D Character Studio
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Versie 3D Mascot Playground
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Test all 15 facial expressions, 14 hand &amp; body animations, real-time voice lip-sync,
          camera angles, headphones, and AI conversation.
        </p>
      </div>

      <MascotPlayground />
    </div>
  );
}
