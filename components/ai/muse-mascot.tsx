"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles, Volume2 } from "lucide-react";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import { VERSIE_GREETING_RECORDING, versieGreetingMouthAt } from "@/lib/mascot/versie-recording";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  { ssr: false }
);

const VERSIE_TIPS = [
  "Namaste! Main Versie hoon — koi bhi sawal poochho ya article summarise karwao!",
  "Bank statement PDF ya screenshot OCR? Neeche mode select karo!",
  "Resume polish, EMI/SIP comparison ya India tools — sab ek hi jagah!",
  "Tip: Kisi bhi tool ya topic par instant help ke liye neeche chat box try karo!",
];

type VersiePose = "wave" | "write" | "idea";
const POSES: VersiePose[] = ["wave", "write", "idea"];

export function VersieCartoon({
  pose = "wave",
  look = "muse",
  className,
}: {
  pose?: VersiePose;
  look?: "classic" | "muse";
  className?: string;
}) {
  if (look === "muse") {
    return <MuseVersieCartoon pose={pose} className={className} />;
  }
  return (
    <svg
      viewBox="0 0 210 220"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Versie, the ContentVerse India AI buddy"
    >
      <defs>
        <radialGradient id="versiePlushBody" cx="42%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FAF3E8" />
          <stop offset="55%" stopColor="#EDE0CF" />
          <stop offset="100%" stopColor="#D6C2AA" />
        </radialGradient>
        <radialGradient id="versiePlushLimb" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F5EBDC" />
          <stop offset="100%" stopColor="#D0BCA3" />
        </radialGradient>
        <radialGradient id="versieFaceGrad" cx="46%" cy="36%" r="65%">
          <stop offset="0%" stopColor="#FFF8F0" />
          <stop offset="72%" stopColor="#FCE7D3" />
          <stop offset="100%" stopColor="#F2CEB0" />
        </radialGradient>
        <radialGradient id="versieBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F48FB1" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F48FB1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="versieHoodShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8A188" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#B8A188" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Grounded shadow & feet */}
      <ellipse cx="102" cy="205" rx="48" ry="8" fill="rgba(45, 35, 25, 0.15)" />
      <path d="M68 166v25c0 7 6 10 14 10s14-3 14-10v-19" fill="url(#versiePlushLimb)" />
      <path d="M110 166v25c0 7 6 10 14 10s14-3 14-10v-19" fill="url(#versiePlushLimb)" />

      {/* Upper body gently breathes while feet stay still */}
      <g className="cv-versie-breathe">
        {/* Left arm */}
        <path
          d="M54 112c-16 14-23 33-20 46 2 8 10 11 16 6 6-5 10-18 13-32"
          fill="url(#versiePlushLimb)"
          stroke="#DFCEB9"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Right arm — changes by helpful pose */}
        {pose === "wave" ? (
          <g className="cv-muse-wave">
            <path
              d="M146 116c17-6 31-26 30-43-1-10-10-14-18-8-7 6-14 20-20 34"
              fill="url(#versiePlushLimb)"
              stroke="#DFCEB9"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <path
            d="M146 116c16 10 24 26 20 38-3 8-12 10-18 4-5-6-8-18-10-30"
            fill="url(#versiePlushLimb)"
            stroke="#DFCEB9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}

        {/* Fluffy Muse-style plush body & tufted hair silhouette */}
        <path
          d="M72 28
             c4-7 12-9 18-4 c5-7 15-7 20 0 c6-5 14-3 18 4
             c12 4 21 15 24 30 c5 7 5 16 2 24 c4 10 3 22 0 32
             c4 10 4 22 1 32 c-2 22-21 33-55 33s-53-11-55-33
             c-3-10-3-22 1-32 c-3-10-4-22 0-32 c-3-8-3-17 2-24
             c3-15 12-26 24-30 Z"
          fill="url(#versiePlushBody)"
          stroke="#E0CEB6"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Subtle fluffy fur tufts on top & sides */}
        <path
          d="M84 31c3-4 8-4 11 0 M103 30c3-4 8-4 11 0 M55 72c-3 4-3 9 0 13 M149 72c3 4 3 9 0 13"
          fill="none"
          stroke="#D4C0A7"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Larger, expressive peach-cream face */}
        <ellipse cx="102" cy="80" rx="44" ry="36" fill="url(#versieHoodShadow)" />
        <ellipse cx="102" cy="81" rx="41" ry="33" fill="url(#versieFaceGrad)" />

        {/* Rosy cheeks */}
        <ellipse cx="75" cy="89" rx="10" ry="6.8" fill="url(#versieBlush)" />
        <ellipse cx="129" cy="89" rx="10" ry="6.8" fill="url(#versieBlush)" />

        {/* Both eyes always warm & symmetric (no winking!) */}
        {pose === "idea" ? (
          <>
            <path d="M76 78c3-6 11-6 14 0" fill="none" stroke="#1F1916" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M114 78c3-6 11-6 14 0" fill="none" stroke="#1F1916" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <g className="cv-versie-blink">
            <circle cx="83" cy="76" r="5" fill="#1F1916" />
            <circle cx="121" cy="76" r="5" fill="#1F1916" />
            <circle cx="84.8" cy="74" r="1.7" fill="#FFFFFF" />
            <circle cx="122.8" cy="74" r="1.7" fill="#FFFFFF" />
          </g>
        )}

        {/* Warm smile */}
        <path
          d="M93 88c3.5 5 14.5 5 18 0"
          fill="none"
          stroke="#2B211C"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Helpful props per pose */}
        {pose === "write" && (
          <g transform="translate(120, 122) rotate(-8)">
            {/* Mini notepad */}
            <rect x="0" y="0" width="34" height="40" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <line x1="7" y1="11" x2="27" y2="11" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="19" x2="24" y2="19" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="27" x2="20" y2="27" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            {/* Tiny yellow pencil */}
            <g transform="translate(26, -12) rotate(24)">
              <rect x="0" y="0" width="6" height="24" rx="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
              <rect x="0" y="-4" width="6" height="4.5" rx="1" fill="#F472B6" />
              <polygon points="0,24 6,24 3,30" fill="#FDE68A" />
            </g>
          </g>
        )}

        {pose === "idea" && (
          <g transform="translate(152, 34)">
            <circle cx="14" cy="14" r="14" fill="#FBBF24" opacity="0.22" />
            <path
              d="M14 2l2.5 7.5L24 12l-7.5 2.5L14 22l-2.5-7.5L4 12l7.5-2.5Z"
              fill="#F59E0B"
            />
          </g>
        )}
      </g>
    </svg>
  );
}

function MuseVersieCartoon({
  pose = "wave",
  className,
}: {
  pose?: VersiePose;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 210 250"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Versie, the ContentVerse India AI buddy"
    >
      <defs>
        <radialGradient id="musePlushBody" cx="42%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F7EFE3" />
          <stop offset="60%" stopColor="#EBDCC8" />
          <stop offset="100%" stopColor="#D8C4AB" />
        </radialGradient>
        <radialGradient id="museFace" cx="48%" cy="36%" r="64%">
          <stop offset="0%" stopColor="#FFF8F0" />
          <stop offset="78%" stopColor="#F6E7D6" />
          <stop offset="100%" stopColor="#E8D0B8" />
        </radialGradient>
        <radialGradient id="museBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2A0B4" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#F2A0B4" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="105" cy="240" rx="46" ry="8" fill="rgba(45, 35, 25, 0.16)" />
      <path d="M72 207Q69 219 67 228Q65 240 82 240Q100 240 98 226L99 207Z" fill="url(#musePlushBody)" />
      <path d="M138 207Q141 219 143 228Q145 240 128 240Q110 240 112 226L111 207Z" fill="url(#musePlushBody)" />

      <path d="M76 127C61 130 52 157 48 179C45 193 49 205 58 205C69 205 74 191 76 174L89 135Z" fill="url(#musePlushBody)" />
      {pose === "wave" ? (
        <g className="cv-muse-wave">
          <path d="M137 148C152 146 168 132 177 114C184 100 181 91 173 89C164 86 160 95 155 105L126 130Z" fill="url(#musePlushBody)" />
        </g>
      ) : (
        <path d="M134 127C149 130 158 157 162 179C165 193 161 205 152 205C141 205 136 191 134 174L121 135Z" fill="url(#musePlushBody)" />
      )}

      <path d="M105 106C82 106 74 131 69 155C56 205 69 221 105 222C141 221 154 205 141 155C136 131 128 106 105 106Z" fill="url(#musePlushBody)" />
      <ellipse cx="105" cy="86" rx="62" ry="58" fill="url(#musePlushBody)" />

      <path d="M48 78c-10 8-12 28-2 38" fill="none" stroke="#EFE6D8" strokeWidth="14" strokeLinecap="round" />
      <path d="M162 78c10 8 12 28 2 38" fill="none" stroke="#EFE6D8" strokeWidth="14" strokeLinecap="round" />
      <circle cx="46" cy="96" r="16" fill="#EFE6D8" stroke="#E0B15A" strokeWidth="3.5" />
      <circle cx="164" cy="96" r="16" fill="#EFE6D8" stroke="#E0B15A" strokeWidth="3.5" />
      <path d="M62 52c10-22 76-22 86 0" fill="none" stroke="#EFE6D8" strokeWidth="10" strokeLinecap="round" />

      <ellipse cx="105" cy="90" rx="40" ry="38" fill="#E4D2BC" />
      <ellipse cx="105" cy="90" rx="36" ry="34" fill="url(#museFace)" />

      <ellipse cx="78" cy="100" rx="11" ry="9" fill="url(#museBlush)" />
      <ellipse cx="132" cy="100" rx="11" ry="9" fill="url(#museBlush)" />

      <path d="M78 70c4-5 12-5 16 0" fill="none" stroke="#2C211C" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M116 70c4-5 12-5 16 0" fill="none" stroke="#2C211C" strokeWidth="2.2" strokeLinecap="round" />

      {pose === "idea" ? (
        <>
          <path d="M80 86c4-8 14-8 18 0" fill="none" stroke="#1A120E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M114 86c4-8 14-8 18 0" fill="none" stroke="#1A120E" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : (
        <g className="cv-versie-blink">
          <ellipse cx="89" cy="86" rx="8.5" ry="10" fill="#1A120E" />
          <ellipse cx="123" cy="86" rx="8.5" ry="10" fill="#1A120E" />
          <circle cx="92" cy="82" r="2.4" fill="#FFFFFF" />
          <circle cx="86.5" cy="90" r="1.3" fill="#FFFFFF" />
          <circle cx="126" cy="82" r="2.4" fill="#FFFFFF" />
          <circle cx="120.5" cy="90" r="1.3" fill="#FFFFFF" />
        </g>
      )}

      <path d="M96 104c4 6 16 6 20 0" fill="none" stroke="#2A1C18" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function MuseHeroCard() {
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const [tipIndex, setTipIndex] = React.useState(0);

  React.useEffect(() => {
    engine.wave();
    return () => speech.dispose();
  }, [engine, speech]);

  const interact = () => {
    setTipIndex((i) => (i + 1) % VERSIE_TIPS.length);
    engine.onTap();
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-border/80 bg-gradient-to-br from-[#FAF7F1] via-[#F6F0E6] to-[#EFE8DA] dark:from-[#1A1B24] dark:via-[#15161F] dark:to-[#111219] p-5 sm:p-7 shadow-[0_20px_50px_-16px_rgba(30,25,20,0.16)]">
      <div className="flex flex-col-reverse items-center gap-6 sm:flex-row sm:justify-between">
        <div className="flex-1 space-y-3.5 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--saffron)/0.35)] bg-[hsl(var(--saffron)/0.14)] px-3 py-1 text-xs font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--saffron))]" />
              Meet Versie 3D · ContentVerse AI Buddy
            </span>
            <button
              type="button"
              onClick={() => {
                speech.playRecording(VERSIE_GREETING_RECORDING, {
                  mouthAt: versieGreetingMouthAt,
                  onError: () => speech.speak("नमस्ते! मैं वर्सी हूँ, आपका कॉन्टेंटवर्स ए आई बडी।"),
                });
                engine.wave();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/90 px-3 py-1 text-[11px] font-semibold text-foreground hover:border-primary/50 transition-colors"
            >
              <Volume2 className="h-3 w-3 text-[hsl(var(--saffron))]" />
              Hear Versie
            </button>
            <Link
              href="#ask-versie"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-90"
            >
              <MessageCircle className="h-3 w-3" />
              Ask Versie
            </Link>
            <Link
              href="/ai/playground"
              className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/90 px-3 py-1 text-[11px] font-semibold text-foreground hover:border-primary/50"
            >
              Open 3D Studio <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Ask, Summarize, Analyze PDFs &amp; Build Faster
          </h2>

          <button
            type="button"
            onClick={interact}
            className={cn(
              "inline-block rounded-2xl border border-border/80",
              "bg-background/90 px-4 py-2.5 text-sm text-foreground/90 shadow-sm",
              "hover:border-primary/40 transition-colors text-left"
            )}
          >
            “{VERSIE_TIPS[tipIndex]}”
            <span className="ml-2 text-[11px] font-semibold text-[hsl(var(--accent))]">
              Tap Versie →
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            {[
              { label: "Ask & Research", href: "/ai?mode=ask" },
              { label: "Summarize", href: "/ai?mode=summarize" },
              { label: "Resume Help", href: "/ai?mode=resume" },
              { label: "Bank Statement PDF", href: "/moneyverse/bank-statement-analyzer" },
            ].map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium hover:border-primary/50 hover:bg-background transition-colors"
              >
                {q.label}
                <ArrowRight className="h-3 w-3 opacity-60" />
              </Link>
            ))}
          </div>
        </div>

        <div className="h-52 w-52 sm:h-60 sm:w-60 shrink-0">
          <LazyVersie3DCanvas
            engine={engine}
            cameraPreset="threeQuarter"
            headphoneStyle="pearl"
            backdrop="transparent"
            quality="balanced"
            look="muse"
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}
