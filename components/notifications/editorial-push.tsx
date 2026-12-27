"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";
import { getEditorialPushRegistration, hasEditorialPushSubscription, prepareEditorialPush, updateEditorialPush } from "@/lib/firebase-messaging";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { EDITORIAL_PUSH_LABELS, EDITORIAL_PUSH_TOPICS, type EditorialPushTopic } from "@/lib/notifications/editorial-topics";
import { reportPushOptIn } from "@/lib/notifications/opt-in-client";
import { BIODATA_PATH } from "@/lib/tools/document-builders";
import { cn } from "@/lib/utils";

const laterKey = "cv.push.ask-again";

export function EditorialPush({ mode }: { mode: "prompt" | "settings" | "sports" }) {
  const locale = useLocale();
  const hi = locale === "hi";
  const route = stripLocalePrefix(usePathname());
  const prompt = mode === "prompt";
  const sports = mode === "sports";
  const publicSettings = route === "/tools/alerts";
  const [ready, setReady] = useState<boolean>();
  const [dismissed, setDismissed] = useState(true);
  const [needsHomeScreen, setNeedsHomeScreen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>();
  const [sitePermission, setSitePermission] = useState<PermissionState | null>();
  const [subscription, setSubscription] = useState<boolean>();
  const [current, setCurrent] = useState<ReturnType<typeof getEditorialPushRegistration>>(null);
  const [selected, setSelected] = useState<EditorialPushTopic[]>(sports ? [...EDITORIAL_PUSH_TOPICS] : []);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const promptPage = route !== "/sports" && route !== BIODATA_PATH && !publicSettings
    && !/^\/(admin|dashboard|auth|seller|checkout)(\/|$)/.test(route);

  useEffect(() => {
    let active = true;
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia("(display-mode: standalone)").matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setNeedsHomeScreen(appleMobile && !standalone);
    const supported = window.isSecureContext && "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;
    if (!supported || (appleMobile && !standalone)) setReady(false);
    else if (!prompt || promptPage) {
      void prepareEditorialPush().then(canRegister => {
        if (active) setReady(canRegister);
      }).catch(() => { if (active) setReady(false); });
    }
    return () => { active = false; };
  }, [prompt, promptPage]);

  useEffect(() => {
    try { setDismissed(Number(localStorage.getItem(laterKey)) > Date.now()); }
    catch { setDismissed(false); }
    const update = () => setVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    let hadRegistration = false;
    const sync = () => {
      const saved = getEditorialPushRegistration();
      if (prompt && hadRegistration && !saved) {
        try { localStorage.removeItem(laterKey); } catch { /* Storage can be disabled. */ }
        setDismissed(false);
      }
      hadRegistration = Boolean(saved);
      setCurrent(saved);
      setSelected(saved?.channels ?? (sports ? [...EDITORIAL_PUSH_TOPICS] : []));
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("cv-push-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("cv-push-change", sync);
    };
  }, [prompt, sports]);

  useEffect(() => {
    if (!window.isSecureContext || !("Notification" in window)) return;
    let active = true;
    let permissionStatus: PermissionStatus | undefined;
    const syncPermission = () => {
      setPermission(Notification.permission);
      if (permissionStatus) setSitePermission(permissionStatus.state);
    };
    syncPermission();
    window.addEventListener("focus", syncPermission);
    document.addEventListener("visibilitychange", syncPermission);
    window.addEventListener("cv-push-change", syncPermission);
    if (navigator.permissions) {
      void navigator.permissions.query({ name: "notifications" }).then(result => {
        if (!active) return;
        permissionStatus = result;
        result.addEventListener("change", syncPermission);
        syncPermission();
      }).catch(() => { if (active) setSitePermission(null); });
    } else {
      setSitePermission(null);
    }
    return () => {
      active = false;
      permissionStatus?.removeEventListener("change", syncPermission);
      window.removeEventListener("focus", syncPermission);
      document.removeEventListener("visibilitychange", syncPermission);
      window.removeEventListener("cv-push-change", syncPermission);
    };
  }, []);

  useEffect(() => {
    if (!current || permission !== "granted" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setSubscription(undefined);
      return;
    }
    let active = true;
    let checkId = 0;
    const check = () => {
      const id = ++checkId;
      void hasEditorialPushSubscription().then(exists => {
        if (active && id === checkId) setSubscription(exists);
      }).catch(() => {
        if (active && id === checkId) setSubscription(false);
      });
    };
    check();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [current, permission]);

  useEffect(() => {
    if ((prompt && !promptPage) || !ready || permission !== "granted" || !current) return;
    if (subscription !== true) return;
    if (Date.now() - current.refreshedAt < 7 * 86_400_000) return;
    void updateEditorialPush(current.channels, locale, false).catch(() => {});
  }, [current, locale, permission, prompt, promptPage, ready, subscription]);

  async function save(channels: EditorialPushTopic[]) {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    if (prompt) reportPushOptIn("clicked");
    try {
      const updated = await updateEditorialPush(channels, locale);
      if (updated) reportPushOptIn("enabled");
      setCurrent(updated);
      setSubscription(updated ? true : undefined);
      setSelected(updated?.channels ?? (sports ? [...EDITORIAL_PUSH_TOPICS] : []));
      setStatus(updated
        ? hi ? "इस डिवाइस पर नोटिफिकेशन चालू हैं।" : "Notifications are enabled on this device."
        : hi ? "इस डिवाइस पर नोटिफिकेशन बंद हैं।" : "Notifications are off on this device.");
    } catch (reason) {
      if (prompt) reportPushOptIn(Notification.permission === "denied" ? "blocked" : "failed");
      setError(hi ? "सेटिंग सेव नहीं हुई। ब्राउज़र की अनुमति जाँचें और फिर कोशिश करें।"
        : reason instanceof Error ? reason.message : "Could not save notifications.");
    } finally {
      if ("Notification" in window) setPermission(Notification.permission);
      setBusy(false);
    }
  }

  const permissionDenied = permission === "denied";
  const permissionMismatch = permissionDenied && sitePermission === "granted";
  const enabled = Boolean(current && permission === "granted" && subscription === true);
  const checkingRegistration = Boolean(current && permission === "granted" && subscription === undefined);
  const promptAvailable = prompt && promptPage && visible && !dismissed;
  const canShowOptIn = promptAvailable
    && ready === true && !!permission && !permissionDenied && !enabled && !checkingRegistration;
  const showPermissionHelp = promptAvailable && ready === true && permissionDenied
    && sitePermission !== undefined && !permissionMismatch;

  useEffect(() => {
    if (!prompt || !promptPage || !visible || ready === undefined) return;
    if (needsHomeScreen) reportPushOptIn("needs_home_screen");
    else if (permissionDenied) reportPushOptIn("blocked");
    else if (!ready) reportPushOptIn("unsupported");
    else if (permission && !enabled) reportPushOptIn("available");
    if (canShowOptIn) reportPushOptIn("shown");
  }, [prompt, promptPage, ready, visible, needsHomeScreen, permission, permissionDenied, enabled, canShowOptIn]);

  function later() {
    try { localStorage.setItem(laterKey, String(Date.now() + 86_400_000)); } catch { /* Dismiss for this visit. */ }
    setDismissed(true);
  }

  if (prompt && (!promptAvailable || (!needsHomeScreen && !canShowOptIn && !showPermissionHelp && !status))) return null;

  const title = sports
    ? hi ? "मैच और खबरों के अलर्ट" : "Match reminders & news alerts"
    : hi ? "ContentVerse नोटिफिकेशन" : "ContentVerse notifications";
  const allowLabel = hi ? "नोटिफिकेशन चालू करें" : "Enable notifications";
  const browserSettingsHint = permissionMismatch
    ? hi
      ? "साइट की अनुमति Allow है, लेकिन ब्राउज़र अभी भी नोटिफिकेशन ब्लॉक कर रहा है। ब्राउज़र फिर से खोलकर जाँचें।"
      : "Site permission is set to Allow, but the browser still reports notifications as blocked. Reopen the browser and check again."
    : hi
      ? "ब्राउज़र की साइट सेटिंग में Notifications को Allow करें।"
      : "Set Notifications to Allow in your browser’s settings for this site.";

  const macSettingsHint = hi
    ? "Mac पर अलर्ट नहीं दिखते तो System Settings → Notifications में ContentVerse के लिए Allow Notifications जाँचें।"
    : "If alerts are muted on your Mac, check Allow Notifications for ContentVerse in System Settings → Notifications.";
  const laterLabel = hi ? "बाद में" : "Later";
  const turnOffLabel = hi ? "इस डिवाइस पर बंद करें" : "Turn off on this device";
  const sportsPage = /^\/sports(?:\/|$)/.test(route);
  const newsPage = /^\/(news|trending)(?:\/|$)/.test(route);
  const promptDescription = sportsPage
    ? hi ? "मैच शुरू होने से पहले रिमाइंडर पाएं। ट्रेंडिंग खबरें और साप्ताहिक न्यूज़लेटर भी मिलेंगे।"
      : "Get a reminder before a cricket match starts, plus trending stories and the weekly newsletter."
    : newsPage
      ? hi ? "ट्रेंडिंग खबरों की सूचना पाएं। साथ में क्रिकेट रिमाइंडर और साप्ताहिक न्यूज़लेटर भी।"
        : "Get noteworthy trending stories, plus cricket reminders and the weekly newsletter."
      : hi ? "साप्ताहिक न्यूज़लेटर, क्रिकेट रिमाइंडर और ट्रेंडिंग खबरें पाएं।"
        : "Get the weekly newsletter, cricket match reminders and trending stories.";
  const homeScreenHint = hi
    ? "पुश अलर्ट के लिए Share → Add to Home Screen चुनें। फिर होम स्क्रीन से ContentVerse खोलकर नोटिफिकेशन चालू करें।"
    : "For push alerts, use Share → Add to Home Screen. Open ContentVerse from your Home Screen, then enable notifications.";

  if (prompt) {
    if (checkingRegistration && !error && !busy) return null;
    if (enabled || permissionMismatch) {
      return status ? <span role="status" className="sr-only">{status}</span> : null;
    }
    return (
      <aside aria-label={title} className="fixed inset-x-3 top-[calc(var(--site-header-offset)+0.75rem)] z-50 mx-auto w-auto max-w-md rounded-2xl border bg-card p-4 shadow-xl sm:p-5">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Bell className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {promptDescription}
            </p>
            {needsHomeScreen && <p className="mt-2 text-sm text-muted-foreground">{homeScreenHint}</p>}
            {showPermissionHelp && <p className="mt-2 text-sm text-muted-foreground">{browserSettingsHint}</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={later}>{laterLabel}</Button>
          {!needsHomeScreen && !showPermissionHelp && (
            <Button type="button" size="sm" loading={busy} disabled={permissionDenied || !ready}
              onClick={() => void save([...EDITORIAL_PUSH_TOPICS])}>{allowLabel}</Button>
          )}
        </div>
        {status && <p role="status" className="mt-2 text-sm">{status}</p>}
        {error && !permissionDenied && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      </aside>
    );
  }

  const unchanged = enabled && selected.length === current?.channels.length && selected.every(channel => current?.channels.includes(channel));
  return (
    <section id="contentverse-notifications" className={cn("scroll-mt-32 space-y-4 rounded-2xl border bg-card p-4 sm:p-6",
      sports && "rounded-[1.75rem] border-[#e5d9c7] shadow-sm dark:border-white/10")} aria-labelledby="contentverse-notifications-heading">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Bell className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="contentverse-notifications-heading" className="font-display text-lg font-bold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {sports || publicSettings
              ? hi ? "लॉगिन के बिना इस ब्राउज़र पर अपने पसंदीदा अलर्ट पाएं।" : "Choose the alerts you want on this browser. No account needed."
              : hi ? "इस डिवाइस पर जिन विषयों के अपडेट चाहिए, उन्हें चुनें।" : "Choose the updates you want on this device."}
          </p>
        </div>
      </div>
      <fieldset className="grid gap-2 sm:grid-cols-3" disabled={busy || !ready || checkingRegistration}>
        <legend className="sr-only">{hi ? "नोटिफिकेशन के विषय" : "Notification topics"}</legend>
        {EDITORIAL_PUSH_TOPICS.map(channel => (
          <label key={channel} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border/80 bg-background px-3 py-2 text-sm font-medium transition-colors has-[:checked]:border-primary/30 has-[:checked]:bg-primary/5">
            <input type="checkbox" className="size-4 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" checked={selected.includes(channel)} onChange={event => {
              const checked = event.currentTarget.checked;
              setSelected(previous => checked ? [...previous, channel] : previous.filter(value => value !== channel));
              setStatus("");
            }} />
            {EDITORIAL_PUSH_LABELS[channel][locale]}
          </label>
        ))}
      </fieldset>
      {ready === false && <p className="text-sm text-muted-foreground">{needsHomeScreen ? homeScreenHint : hi ? "इस ब्राउज़र में पुश उपलब्ध नहीं है।" : "Push notifications are unavailable in this browser."}</p>}
      {permissionDenied && <p className="text-sm text-muted-foreground">{browserSettingsHint}</p>}
      {enabled && <p className="text-sm text-muted-foreground">{macSettingsHint}</p>}
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" loading={busy} disabled={!ready || checkingRegistration || unchanged || (selected.length ? permissionDenied : !current)}
          onClick={() => void save(selected)}>
          {!busy && <Bell className="size-4" aria-hidden="true" />}
          {sports && !current
            ? hi ? "ब्राउज़र रिमाइंडर चालू करें" : "Enable browser reminders"
            : hi ? "नोटिफिकेशन सेटिंग सेव करें" : "Save notification preferences"}
        </Button>
        {current && <Button type="button" variant="outline" disabled={busy} onClick={() => void save([])}>
          <BellOff className="size-4" aria-hidden="true" />
          {turnOffLabel}
        </Button>}
      </div>
      {status && <p role="status" className="text-sm">{status}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
