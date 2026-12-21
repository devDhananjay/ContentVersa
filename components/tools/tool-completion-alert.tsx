"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Volume2, VolumeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/i18n/use-dictionary";

export function useToolCompletionAlert() {
  const hi = useLocale() === "hi";
  const [sound, setSound] = useState(true);
  const [browserAlerts, setBrowserAlerts] = useState(false);
  const [message, setMessage] = useState("");
  const context = useRef<AudioContext | undefined>(undefined);

  useEffect(() => () => {
    const audio = context.current;
    context.current = undefined;
    void audio?.close().catch(() => undefined);
  }, []);

  function prepareAudio() {
    try {
      const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      const audio = context.current ??= new Audio();
      if (audio.state === "suspended") void audio.resume().catch(() => undefined);
    } catch {
      // The in-page alert still works when sound is blocked.
    }
  }

  function chime() {
    const audio = context.current;
    if (!audio || audio.state !== "running") return;
    [660, 880].forEach((frequency, index) => {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      const at = audio.currentTime + index * 0.18;
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(0.12, at + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
      tone.connect(volume).connect(audio.destination);
      tone.start(at);
      tone.stop(at + 0.18);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
    });
  }

  function toggleSound() {
    setSound(!sound);
    if (!sound) prepareAudio();
  }

  async function toggleBrowserAlerts() {
    setMessage("");
    if (browserAlerts) {
      setBrowserAlerts(false);
      return;
    }
    if ("Notification" in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          setBrowserAlerts(true);
          return;
        }
      } catch { /* In-page alerts are available regardless of browser permissions. */ }
    }
    setMessage(hi ? "इस ब्राउज़र में पेज पर अलर्ट मिलेगा।" : "Browser notifications are unavailable. In-page alerts still work.");
  }

  function notify(title: string) {
    if (sound) chime();
    if (!browserAlerts || !("Notification" in window) || Notification.permission !== "granted") return;

    try {
      new Notification(title, { body: "ContentVerse India" });
    } catch {
      void navigator.serviceWorker?.getRegistration().then((registration) =>
        registration?.showNotification(title, { body: "ContentVerse India" }),
      ).catch(() => undefined);
    }
  }

  return { sound, browserAlerts, message, prepareAudio, toggleSound, toggleBrowserAlerts, notify };
}

export function ToolCompletionControls({ alert }: { alert: ReturnType<typeof useToolCompletionAlert> }) {
  const hi = useLocale() === "hi";
  const SoundIcon = alert.sound ? Volume2 : VolumeOff;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" className="min-h-11" aria-pressed={alert.sound} onClick={alert.toggleSound}>
        <SoundIcon className="size-4" aria-hidden="true" /> {hi ? "अलर्ट की आवाज़" : "Alert sound"}
      </Button>
      <Button type="button" variant="outline" size="sm" className="min-h-11" aria-pressed={alert.browserAlerts} onClick={() => void alert.toggleBrowserAlerts()}>
        <Bell className="size-4" aria-hidden="true" /> {hi ? "ब्राउज़र अलर्ट" : "Browser alerts"}
      </Button>
      {alert.message && <p role="status" className="basis-full text-xs text-muted-foreground">{alert.message}</p>}
    </div>
  );
}
