"use client";

import * as React from "react";
import { Sparkles, Volume2, VolumeX } from "lucide-react";
import { Versie3DCanvas } from "@/components/mascot/versie-3d-canvas";
import { VoiceWaveIcon } from "@/components/mascot/voice-wave-icon";
import { MascotEngine } from "@/lib/mascot/engine";
import { MascotSpeechController } from "@/lib/mascot/speech";

const WELCOME_SPEECH = "Namaste! Welcome back to ContentVerse";

/**
 * Interactive 3D Versie mascot seated in the Auth studio scene
 * (preserves /images/auth-creator-studio.webp on disk as backup).
 */
export function AuthVersieScene() {
  const engine = React.useMemo(() => new MascotEngine(), []);
  const speech = React.useMemo(() => new MascotSpeechController(engine), [engine]);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const lipTimerRef = React.useRef<number | null>(null);
  const playedRef = React.useRef(false);
  const [speaking, setSpeaking] = React.useState(false);

  const stopLipSync = React.useCallback(() => {
    if (lipTimerRef.current !== null) {
      window.clearInterval(lipTimerRef.current);
      lipTimerRef.current = null;
    }
    engine.stopSpeaking();
  }, [engine]);

  const startLipSync = React.useCallback(() => {
    stopLipSync();
    engine.startSpeaking("happy");
    const frames: Array<["ah" | "ih" | "oh" | "ee" | "oo", number, number, number]> = [
      ["ah", 0.78, 1.05, 0.15],
      ["ih", 0.52, 1.15, 0.05],
      ["oh", 0.65, 0.85, 0.65],
      ["ee", 0.35, 1.25, 0.0],
      ["oo", 0.45, 0.75, 0.8],
    ];
    let step = 0;
    lipTimerRef.current = window.setInterval(() => {
      const [viseme, open, width, round] = frames[step % frames.length];
      engine.setViseme(viseme, open, width, round);
      step++;
    }, 115);
  }, [engine, stopLipSync]);

  const stopVoice = React.useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    stopLipSync();
    speech.stopSpeaking();
    setSpeaking(false);
  }, [speech, stopLipSync]);

  const playWelcome = React.useCallback(async () => {
    stopVoice();
    playedRef.current = true;
    setSpeaking(true);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(WELCOME_SPEECH);
        utterance.lang = "en-IN";
        utterance.rate = 1.02;
        utterance.pitch = 1.05;
        const voices = window.speechSynthesis.getVoices();
        const preferred =
          voices.find((v) => /en-IN/i.test(v.lang)) ??
          voices.find((v) => /^en/i.test(v.lang));
        if (preferred) utterance.voice = preferred;
        utterance.onstart = () => startLipSync();
        utterance.onend = () => {
          stopLipSync();
          setSpeaking(false);
        };
        utterance.onerror = () => {
          stopLipSync();
          setSpeaking(false);
          playedRef.current = false;
        };
        startLipSync();
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fall through to MascotSpeechController.
      }
    }

    try {
      startLipSync();
      await speech.speak(WELCOME_SPEECH, {
        locale: "en-IN",
        emotion: "happy",
        onEnd: () => {
          stopLipSync();
          setSpeaking(false);
        },
        onError: () => {
          stopLipSync();
          setSpeaking(false);
          playedRef.current = false;
        },
      });
    } catch {
      stopLipSync();
      setSpeaking(false);
      playedRef.current = false;
    }
  }, [speech, startLipSync, stopLipSync, stopVoice]);

  React.useEffect(() => {
    engine.setEmotion("happy", 0.7);
    void playWelcome();

    const onFirstGesture = () => {
      if (!playedRef.current) {
        void playWelcome();
      }
      window.removeEventListener("pointerdown", onFirstGesture);
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });

    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      stopVoice();
    };
  }, [engine, playWelcome, stopVoice]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#2d1e42] via-[#211632] to-[#170f24]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(48% 58% at 24% 38%, rgba(244, 201, 141, 0.24), transparent 72%), radial-gradient(44% 52% at 72% 45%, rgba(167, 139, 250, 0.22), transparent 70%)",
        }}
      />

      <div className="relative h-full w-full pl-[36%]">
        <Versie3DCanvas
          engine={engine}
          cameraPreset="threeQuarter"
          characterYaw={0.42}
          headphoneStyle="pearl"
          backdrop="transparent"
          look="muse"
          interactiveOrbit
          className="h-full w-full"
        />
      </div>

      {/* Versie welcome speech bubble with voice playback */}
      <div className="absolute bottom-4 left-4 z-10 max-w-[16rem] rounded-2xl border border-[#f4c98d]/35 bg-[#1b1329]/90 px-4 py-3 text-left shadow-xl backdrop-blur-md sm:bottom-5 sm:left-5">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f4c98d]">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles className="size-3" aria-hidden="true" />
            Versie AI
          </p>
          <button
            type="button"
            onClick={() => (speaking ? stopVoice() : void playWelcome())}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c98d]/35 bg-[#f4c98d]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#f4c98d] transition hover:bg-[#f4c98d]/25"
            aria-label={speaking ? "Mute Versie welcome voice" : "Play Versie welcome voice"}
          >
            {speaking ? (
              <>
                <VoiceWaveIcon active className="h-3.5 w-4" />
                <span>Stop</span>
                <VolumeX className="size-3" aria-hidden="true" />
              </>
            ) : (
              <>
                <Volume2 className="size-3" aria-hidden="true" />
                <span>Speak</span>
              </>
            )}
          </button>
        </div>
        <p className="font-display text-sm font-bold leading-snug text-white">
          “Namaste! Welcome back to ContentVerse ✨”
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-white/75">
          Sign in to access your tools, saved reads, and creator studio.
        </p>
      </div>
    </div>
  );
}
