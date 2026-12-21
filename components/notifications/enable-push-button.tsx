"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { useSession } from "@/components/auth/use-session";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";
import { loadFirebasePublicConfig } from "@/lib/firebase-config-client";
import { disableFirebasePush, getPushRegistration, registerFirebasePushToken } from "@/lib/firebase-messaging";

export function EnablePushButton({ returnPath = "/tools/alerts" }: { returnPath?: string }) {
  const { user, loading } = useSession();
  const hi = useLocale() === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [configured, setConfigured] = useState<boolean>();
  const [token, setToken] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const userId = user?.sub;

  useEffect(() => {
    let cancelled = false;
    void loadFirebasePublicConfig().then((config) => {
      if (!cancelled) setConfigured(Boolean(config?.vapidKey));
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const sync = () => setToken(userId ? getPushRegistration(userId) : null);
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("cv-push-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("cv-push-change", sync);
    };
  }, [userId]);

  async function toggle() {
    if (!userId || waiting) return;
    setWaiting(true);
    setError("");
    try {
      if (token) {
        await disableFirebasePush(userId, token);
        setToken(null);
      } else {
        const result = await registerFirebasePushToken(userId);
        if (!result.token) throw new Error(result.error);
        setToken(result.token);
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
        {t("Get account notifications and a browser reminder when a confirmed job, exam, or gold digest reaches your account email.",
          "अकाउंट नोटिफिकेशन और अपने अकाउंट ईमेल पर कन्फर्म नौकरी, परीक्षा या सोने का डाइजेस्ट आने पर ब्राउज़र रिमाइंडर पाएं।")}
      </p>
      {configured === false ? (
        <p className="text-sm text-muted-foreground">{t("Push is currently unavailable. You can still subscribe by email.", "पुश अभी उपलब्ध नहीं है। ईमेल अलर्ट चालू कर सकते हैं।")}</p>
      ) : !loading && configured && (
        userId ? (
          <Button type="button" variant={token ? "outline" : "default"} loading={waiting} onClick={() => void toggle()}>
            {token ? t("Turn off on this device", "इस डिवाइस पर बंद करें") : t("Enable browser push", "ब्राउज़र पुश चालू करें")}
          </Button>
        ) : (
          <Button asChild variant="outline"><LocaleLink href={`/auth/sign-in?next=${encodeURIComponent(returnPath)}`}>{t("Sign in to enable push", "पुश के लिए साइन इन करें")}</LocaleLink></Button>
        )
      )}
      {token && <p role="status" className="text-sm">{t("Push is enabled for this device.", "इस डिवाइस पर पुश चालू है।")}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
