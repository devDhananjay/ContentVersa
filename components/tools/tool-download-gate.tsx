"use client";

import { useEffect, useState } from "react";
import { Download, LogIn } from "lucide-react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { stripLocalePrefix, withLocalePrefix } from "@/lib/i18n/config";
import { useLocale } from "@/components/i18n/use-dictionary";
import {
  authorizeToolDownload, deletePendingToolDownload, getPendingToolDownload, requestToolDownload,
  saveToolDownload, storePendingToolDownload, TOOL_DOWNLOAD_REQUIRED, TOOL_DOWNLOAD_RESUME,
  type PendingToolDownload, type ToolDownload,
} from "@/lib/tools/download-client";

function isToolWorkspace(pathname: string) {
  const path = stripLocalePrefix(pathname);
  return /^\/(tools|jobs\/tools|goldverse\/calculators|moneyverse|documentverse|businessverse|dailyverse|examverse|languageverse|bhashaverse|salaryverse|travelverse|cyberverse|gameverse|yojanaverse)(\/|$)/.test(path);
}

function isResumeId(id: string | null): id is string {
  return id !== null && /^[a-f0-9-]{36}$/i.test(id);
}

export function ToolDownloadGate() {
  const pathname = usePathname();
  const locale = useLocale();
  const hi = locale === "hi";
  const [blocked, setBlocked] = useState<ToolDownload | null>(null);
  const [ready, setReady] = useState<PendingToolDownload | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || !isToolWorkspace(window.location.pathname)) return;
      const element = event.target instanceof Element ? event.target.closest("main a[download]") : null;
      if (!(element instanceof HTMLAnchorElement)) return;
      if (!(element.href.startsWith("blob:") || element.href.startsWith("data:") || element.origin === window.location.origin)) return;
      event.preventDefault();
      event.stopPropagation();
      const filename = element.download || "contentverse-download";
      const path = stripLocalePrefix(window.location.pathname);
      void requestToolDownload(element.href, filename).then((started) => {
        if (started) trackToolEvent("file_downloaded", {
          tool_slug: path.split("/").at(-1) ?? "",
          format: filename.split(".").at(-1),
        });
      });
    }
    function requireSignIn(event: Event) {
      setBlocked((event as CustomEvent<ToolDownload>).detail);
    }
    window.addEventListener("click", handleClick, true);
    window.addEventListener(TOOL_DOWNLOAD_REQUIRED, requireSignIn);
    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener(TOOL_DOWNLOAD_REQUIRED, requireSignIn);
    };
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const id = url.searchParams.get(TOOL_DOWNLOAD_RESUME);
    if (!isResumeId(id) || !isToolWorkspace(url.pathname)) return;
    let cancelled = false;
    async function restore(id: string) {
      try {
        const pending = await getPendingToolDownload(id);
        if (cancelled) return;
        if (!pending || pending.route !== url.pathname || pending.expiresAt <= Date.now()) {
          if (pending?.expiresAt && pending.expiresAt <= Date.now()) void deletePendingToolDownload(id).catch(() => {});
          toast.error(hi ? "फ़ाइल की समय सीमा खत्म हो गई। टूल से फिर डाउनलोड करें।" : "This saved download expired. Generate the result again.");
        } else if (await authorizeToolDownload(true)) {
          if (cancelled) return;
          saveToolDownload(pending);
          setReady(pending);
          void deletePendingToolDownload(id).catch(() => {});
        } else {
          if (!cancelled) setBlocked(pending);
          return;
        }
        if (!cancelled) {
          url.searchParams.delete(TOOL_DOWNLOAD_RESUME);
          window.history.replaceState(window.history.state, "", url);
        }
      } catch {
        if (!cancelled) toast.error(hi ? "सेव की गई फ़ाइल नहीं खुली। फिर कोशिश करें।" : "Could not restore your download. Reload to try again.");
      }
    }
    void restore(id);
    return () => { cancelled = true; };
  }, [pathname, hi]);

  async function signIn() {
    if (!blocked || saving) return;
    setSaving(true);
    try {
      const url = new URL(window.location.href);
      const id = await storePendingToolDownload(blocked, url.pathname);
      url.searchParams.set(TOOL_DOWNLOAD_RESUME, id);
      const signInPath = withLocalePrefix("/auth/sign-in", locale);
      window.location.assign(`${signInPath}?next=${encodeURIComponent(url.pathname + url.search + url.hash)}`);
    } catch {
      setSaving(false);
      toast.error(hi ? "ब्राउज़र में फ़ाइल सेव नहीं हुई। स्टोरेज की अनुमति जाँचें।" : "Your browser could not keep this file for sign-in. Check storage permissions and try again.");
    }
  }

  return (
    <Dialog open={Boolean(blocked || ready)} onOpenChange={(open) => {
      if (!open && !saving) { setBlocked(null); setReady(null); }
    }}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-2xl">
        <DialogHeader>
          <DialogTitle>{ready ? (hi ? "आपकी फ़ाइल तैयार है" : "Your file is ready") : (hi ? "डाउनलोड के लिए साइन इन करें" : "Sign in to download")}</DialogTitle>
          <DialogDescription>
            {ready
              ? hi ? "अगर डाउनलोड शुरू नहीं हुआ, नीचे बटन दबाएँ।" : "If the download did not start, use the button below."
              : hi ? "आज के 3 मुफ्त गेस्ट डाउनलोड पूरे हो गए। फ़ाइल इसी ब्राउज़र में रहेगी। साइन इन के बाद डाउनलोड शुरू होगा।"
                : "You’ve used today’s 3 free guest downloads. Your file will stay in this browser and download after sign-in."}
          </DialogDescription>
        </DialogHeader>
        <p className="truncate rounded-lg border p-2.5 text-sm" title={(ready ?? blocked)?.filename}>{(ready ?? blocked)?.filename}</p>
        <DialogFooter>
          {ready ? (
            <Button type="button" onClick={() => { saveToolDownload(ready); setReady(null); }}><Download aria-hidden="true" className="size-4" />{hi ? "फ़ाइल डाउनलोड करें" : "Download file"}</Button>
          ) : (
            <Button type="button" loading={saving} onClick={() => void signIn()}><LogIn aria-hidden="true" className="size-4" />{hi ? "साइन इन करें" : "Sign in and download"}</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
