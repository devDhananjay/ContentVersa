import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { VersieDemo } from "@/components/mascot/versie-demo";

export const metadata: Metadata = {
  title: "Versie Demo | ContentVerse India",
  description: "Short Versie talking demo with expressions, lip-sync, and hand gestures.",
  robots: { index: false, follow: false },
};

export default function VersieDemoPage() {
  return (
    <div className="container max-w-3xl space-y-6 py-8 md:py-10">
      <PageBack href="/ai" label="ContentVerse India AI" />

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--saffron)/0.35)] bg-[hsl(var(--saffron)/0.12)] px-3 py-1 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--saffron))]" />
          Versie demo
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Versie bolta hai, expressions ke saath
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Pehle yeh chhota demo dekho. Approve hone ke baad isi look ko poori website pe lagayenge.
        </p>
      </div>

      <VersieDemo />
    </div>
  );
}
