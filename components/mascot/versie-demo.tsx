"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";
import type { MascotEmotion, MascotGesture, MascotSnapshot } from "@/lib/mascot/types";
import { VERSIE_RECORDING, versieMouthAt } from "@/lib/mascot/versie-recording";
import { cn } from "@/lib/utils";

const LazyVersie3DCanvas = dynamic(
  () => import("@/components/mascot/versie-3d-canvas").then((m) => m.Versie3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
        Versie aa raha hai…
      </div>
    ),
  }
);

type DemoBeat = {
  caption: string;
  start: number;
  emotion: MascotEmotion;
  gesture: MascotGesture;
};

const DEMO_BEATS: DemoBeat[] = [
  {
    caption: "Wave + greeting",
    start: 0,
    emotion: "happy",
    gesture: "waveHello",
  },
  {
    caption: "Thinking",
    start: 4.35,
    emotion: "thinking",
    gesture: "thinkChin",
  },
  {
    caption: "Surprised",
    start: 7.06,
    emotion: "surprised",
    gesture: "nodYes",
  },
  {
    caption: "Confident explain",
    start: 9.98,
    emotion: "talking",
    gesture: "speakHands",
  },
  {
    caption: "Reassurance",
    start: 12.75,
    emotion: "happy",
    gesture: "point",
  },
  {
    caption: "Happy celebrate",
    start: 14.12,
    emotion: "celebrating",
    gesture: "celebrate",
  },
];

function createBuddyPad() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = 0.035;
  master.connect(ctx.destination);

  const notes = [196, 247, 294];
  const oscillators = notes.map((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = i === 0 ? 0.7 : 0.28;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    return osc;
  });

  return {
    stop() {
      oscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch {}
      });
      void ctx.close();
    },
  };
}

export function VersieDemo() {
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const [snap, setSnap] = React.useState<MascotSnapshot>(() => engine.getSnapshot());
  const [playing, setPlaying] = React.useState(false);
  const [caption, setCaption] = React.useState("Play dabao aur Versie ko suno.");
  const [musicOn, setMusicOn] = React.useState(false);
  const musicRef = React.useRef<{ stop: () => void } | null>(null);

  React.useEffect(() => {
    const unsub = engine.subscribe(setSnap);
    engine.setSleepAfterSeconds(600);
    engine.wave();
    return () => {
      unsub();
      speech.dispose();
      musicRef.current?.stop();
    };
  }, [engine, speech]);

  const stopMusic = React.useCallback(() => {
    musicRef.current?.stop();
    musicRef.current = null;
  }, []);

  const startMusic = React.useCallback(() => {
    stopMusic();
    try {
      musicRef.current = createBuddyPad();
    } catch {
      musicRef.current = null;
    }
  }, [stopMusic]);

  const startDemo = () => {
    setPlaying(true);
    let activeBeat: DemoBeat | undefined;
    speech.playRecording(VERSIE_RECORDING, {
      mouthAt: versieMouthAt,
      onTime: (seconds) => {
        const beat = DEMO_BEATS.findLast((entry) => entry.start <= seconds);
        if (!beat || beat === activeBeat) return;
        if (!activeBeat && musicOn) startMusic();
        activeBeat = beat;
        setCaption(beat.caption);
        engine.setEmotion(beat.emotion, 0.92);
        engine.playGesture(beat.gesture, true);
      },
      onEnd: () => {
        setPlaying(false);
        stopMusic();
        engine.setEmotion("happy", 0.9);
        engine.playGesture("thumbsUp", true);
        setCaption("Demo khatam. Phir se Play daba sakte ho.");
      },
      onError: () => {
        setPlaying(false);
        stopMusic();
        setCaption("Voice load nahi hui. Play dabakar phir try karo.");
      },
    });
  };

  const stopDemo = () => {
    setPlaying(false);
    speech.stopSpeaking();
    engine.resetToIdle();
    setCaption("Demo ruk gaya. Dubara play kar sakte ho.");
    stopMusic();
  };

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-[#FAF7F1] via-[#F4EFE4] to-[#EAE2D3] p-4 shadow-lg dark:from-[#1A1B24] dark:via-[#14151D] dark:to-[#0F1016] sm:p-6">
        <div className="mx-auto h-[520px] w-full max-w-xl sm:h-[640px]">
          <LazyVersie3DCanvas
            engine={engine}
            cameraPreset="front"
            headphoneStyle="pearl"
            backdrop="ivory"
            quality="balanced"
            interactiveOrbit={false}
            look="muse"
            className="h-full w-full"
          />
        </div>

        <div className="mt-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-center">
          <p className="text-sm font-medium text-foreground">{caption}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {snap.state} · {snap.emotion}
            {snap.speaking ? " · speaking" : ""}
            {snap.gesture ? ` · ${snap.gesture}` : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button type="button" onClick={playing ? stopDemo : startDemo} className="gap-1.5">
          {playing ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Stop demo" : "Play demo"}
        </Button>
        <Button
          type="button"
          variant={musicOn ? "default" : "outline"}
          className="gap-1.5"
          onClick={() => {
            const next = !musicOn;
            setMusicOn(next);
            if (next && playing) startMusic();
            if (!next) stopMusic();
          }}
        >
          {musicOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {musicOn ? "Music on" : "Music off"}
        </Button>
      </div>

      <p className={cn("text-center text-xs text-muted-foreground")}>
        Is page pe sirf Versie demo hai. Homepage, news aur tools yahan se nahi badalte.
      </p>
    </div>
  );
}
