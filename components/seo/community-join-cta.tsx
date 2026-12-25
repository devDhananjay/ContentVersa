import { MessageCircle, Send } from "lucide-react";
import { SITE } from "@/lib/seo";

export function CommunityJoinCta({ compact = false }: { compact?: boolean }) {
  const whatsappChannel = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim();
  const telegram = SITE.telegram;
  if (!whatsappChannel && !telegram) return null;

  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3 text-sm"
          : "flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-5 text-sm"
      }
    >
      <div className="space-y-0.5">
        <p className="font-semibold text-foreground">
          Get Daily India News, Gold Rates &amp; Sarkari Alerts
        </p>
        <p className="text-xs text-muted-foreground">
          Join ContentVerse official channels for morning briefings and instant exam/job updates.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {whatsappChannel ? (
          <a
            href={whatsappChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            WhatsApp Channel
          </a>
        ) : null}
        {telegram ? (
          <a
            href={telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Telegram Channel
          </a>
        ) : null}
      </div>
    </div>
  );
}
