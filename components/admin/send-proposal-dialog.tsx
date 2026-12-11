"use client";

import * as React from "react";
import { Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { sponsoredProposalCopy as copy } from "@/lib/email/sponsored-proposal-copy";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blogId: string;
  blogTitle: string;
  authorName: string;
  authorEmail?: string | null;
  authorUsername?: string;
  onSent?: (info: { to: string; from?: string; authorName?: string | null }) => void;
};

export function SendProposalDialog({
  open,
  onOpenChange,
  blogId,
  blogTitle,
  authorName,
  authorEmail,
  authorUsername,
  onSent,
}: Props) {
  const [sending, setSending] = React.useState(false);

  const send = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/admin/send-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to send proposal");
      toast.success(
        data.to
          ? `Proposal sent to ${data.authorName || authorName} <${data.to}>`
          : "Proposal email sent"
      );
      onSent?.({
        to: data.to,
        from: data.from,
        authorName: data.authorName,
      });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send proposal");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] border-orange-500/20 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400">
              <Send className="h-4 w-4" />
            </span>
            Send sponsored proposal
          </DialogTitle>
          <DialogDescription>
            Email a paid publishing pitch to the author. This does not approve or reject the
            post.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto overscroll-contain pr-2">
          <div className="rounded-2xl border bg-muted/40 p-4 space-y-3">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Recipient
              </p>
              <p className="font-semibold mt-0.5">{authorName}</p>
              <p className="text-sm text-muted-foreground">
                {authorEmail || "Account email on file"}
                {authorUsername ? ` · @${authorUsername}` : ""}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Blog
              </p>
              <p className="text-sm font-medium mt-0.5 line-clamp-2">{blogTitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Mail className="h-3 w-3" /> From writewith@contentverses.in
              </Badge>
              <Badge variant="outline">Status unchanged</Badge>
            </div>
          </div>

          <section
            aria-label="Email preview"
            className="space-y-3 rounded-2xl border border-dashed p-4 text-sm leading-relaxed text-muted-foreground"
          >
            <h3 className="text-xs font-medium uppercase tracking-widest text-foreground">
              Email preview
            </h3>
            <p className="font-medium text-foreground">
              Subject: {copy.subject}
            </p>
            <p>{copy.greeting}</p>
            {copy.introduction.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <h4 className="font-semibold text-foreground">{copy.offersHeading}</h4>
            <ul className="list-disc space-y-2 pl-5">
              {copy.offers.map(({ title, description }) => (
                <li key={title}>
                  <strong className="text-foreground">{title}</strong> — {description}
                </li>
              ))}
            </ul>
            <h4 className="font-semibold text-foreground">{copy.visibilityHeading}</h4>
            <p>{copy.visibility}</p>
            <h4 className="font-semibold text-foreground">{copy.replyHeading}</h4>
            <p className="rounded-xl bg-muted p-3">
              {copy.replyLead}{" "}
              <strong className="text-foreground">&quot;{copy.replyKeyword}&quot;</strong>,{" "}
              {copy.replyDetails}
            </p>
            <p>{copy.closing}</p>
            <div>
              {copy.signature.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <a
                className="text-foreground underline underline-offset-2"
                href={copy.website}
                target="_blank"
                rel="noreferrer"
              >
                {copy.website}
              </a>
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            disabled={sending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            className="gap-1.5"
            disabled={sending}
            onClick={send}
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {sending ? "Sending…" : "Send proposal email"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
