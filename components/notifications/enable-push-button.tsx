"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";
import { GlassSelect } from "@/components/ui/glass-select";
import { loadFirebasePublicConfig } from "@/lib/firebase-config-client";
import { disablePublicPush, getPublicPushRegistration, savePublicPush } from "@/lib/firebase-messaging";
import { ALERT_LABELS, ALERT_TOPICS, type AlertTopic } from "@/lib/tools/alert-topics";

export function EnablePushButton({ initialTopic }: { initialTopic: AlertTopic }) {
  const locale = useLocale();
  const hi = locale === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [configured, setConfigured] = useState<boolean>();
  const [device, setDevice] = useState<ReturnType<typeof getPublicPushRegistration>>(null);
  const [topic, setTopic] = useState(initialTopic);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void loadFirebasePublicConfig().then((config) => {
      if (!cancelled) setConfigured(Boolean(config?.vapidKey));
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const sync = () => {
      const saved = getPublicPushRegistration();
      setDevice(saved);
      setTopic(saved?.topic ?? initialTopic);
    };
    sync();
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("storage", sync); };
  }, [initialTopic]);

  async function save(remove = false) {
    if (waiting) return;
    setWaiting(true);
    setError("");
    try {
      if (remove && device) {
        await disablePublicPush(device.token);
        setDevice(null);
      } else {
        setDevice(await savePublicPush(topic, locale));
      }
    } catch (err) {
      setError(hi ? "पुश सेटिंग बदल नहीं सकी। ब्राउज़र की अनुमति जाँचकर फिर कोशिश करें।"
        : err instanceof Error ? err.message : "Could not update notifications.");
    } finally {
      setWaiting(false);
    }
  }

  return (
    <section id="browser-alerts" className="scroll-mt-32 space-y-3 rounded-2xl border bg-card p-4 sm:p-6" aria-labelledby="push-alerts-heading">
      <h2 id="push-alerts-heading" className="flex items-center gap-2 font-semibold"><BellRing aria-hidden="true" className="size-5" />{t("Browser push alerts", "ब्राउज़र पुश अलर्ट")}</h2>
      <p className="text-sm text-muted-foreground">
        {t("Get a weekly browser alert on this device for jobs, exam deadlines or gold rates. Only your browser’s permission is needed.",
          "इस डिवाइस पर नौकरी, परीक्षा की अंतिम तारीख या सोने के भाव का साप्ताहिक अलर्ट पाएं। बस ब्राउज़र की अनुमति दें।")}
      </p>
      {configured === false && <p className="text-sm text-muted-foreground">{t("Push is currently unavailable. You can still subscribe by email.", "पुश अभी उपलब्ध नहीं है। ईमेल अलर्ट चालू कर सकते हैं।")}</p>}
      {configured && (
        <>
          <label className="block max-w-sm space-y-1.5 text-sm">
            <span>{t("Browser alert topic", "ब्राउज़र अलर्ट का विषय")}</span>
            <GlassSelect value={topic} onChange={(event) => setTopic(event.target.value as AlertTopic)} disabled={waiting} className="w-full">
              {ALERT_TOPICS.map((item) => <option key={item} value={item}>{ALERT_LABELS[item][locale]}</option>)}
            </GlassSelect>
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" loading={waiting} disabled={device?.topic === topic} onClick={() => void save()}>
              {device ? t("Update topic", "विषय अपडेट करें") : t("Enable browser push", "ब्राउज़र पुश चालू करें")}
            </Button>
            {device && <Button type="button" variant="outline" disabled={waiting} onClick={() => void save(true)}>
              {t("Turn off on this device", "इस डिवाइस पर बंद करें")}
            </Button>}
          </div>
        </>
      )}
      {device && <p role="status" className="text-sm">{t("Push is enabled", "पुश चालू है")} · {ALERT_LABELS[device.topic][locale]}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
