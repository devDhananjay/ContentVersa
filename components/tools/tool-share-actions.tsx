"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { useLocale } from "@/components/i18n/use-dictionary";
import { PRODUCTION_SITE_URL } from "@/lib/site-config";

export function ToolShareActions({ title, path }: { title: string; path: string }) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const sharePath = isHi && !path.startsWith("/hi/") && path !== "/hi" ? `/hi${path}` : path;
  const url = `${PRODUCTION_SITE_URL}${sharePath}`;
  const text = isHi ? `${title} — ContentVerse का मुफ़्त टूल` : `${title} — free tool on ContentVerse`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;

  async function copyLink() {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFailed(true);
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={isHi ? "टूल शेयर करें" : "Share this tool"}>
      <button
        type="button"
        onClick={() => void copyLink()}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:border-primary/50"
      >
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? (isHi ? "लिंक कॉपी हो गया" : "Link copied") : isHi ? "लिंक कॉपी करें" : "Copy link"}
      </button>
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:border-primary/50"
      >
        <WhatsAppIcon className="size-4 shrink-0 text-green-700 dark:text-[#25D366]" />
        {isHi ? "WhatsApp पर शेयर करें" : "Share on WhatsApp"}
      </a>
      <button
        type="button"
        onClick={() => void share()}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:border-primary/50"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        {isHi ? "शेयर करें" : "Share"}
      </button>
      <span className="basis-full text-xs text-muted-foreground" role="status">
        {failed
          ? isHi
            ? `लिंक कॉपी नहीं हो सका। यह लिंक चुनकर कॉपी करें: ${url}`
            : `Could not copy the link. Select and copy this link: ${url}`
          : isHi
            ? "शेयर लिंक में केवल टूल का पता जाता है। आपकी फ़ाइल या दर्ज की गई जानकारी शामिल नहीं होती।"
            : "The shared link contains only the tool address. Your files and entered details are not included."}
      </span>
    </div>
  );
}
