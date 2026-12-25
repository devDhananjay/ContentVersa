"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Eye,
  Loader2,
  RefreshCw,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { shouldSkipImageOptimization } from "@/lib/upload";
import { cn } from "@/lib/utils";

type PlatformState = {
  status: "posted" | "failed" | "pending";
  permalink: string | null;
  error: string | null;
};

type ScheduleSlot = {
  id: string;
  time: string;
  label: string;
  title: string;
  image: string | null;
  content: string | null;
  href: string | null;
  overall: "upcoming" | "waiting" | "posted" | "partial" | "failed" | "missed";
  canPublish: boolean;
  facebook: PlatformState;
  instagram: PlatformState;
  error: string | null;
};

type ScheduleResponse = {
  dateKey?: string;
  now?: string;
  runError?: string | null;
  counts?: { scheduled: number; posted: number; failed: number; upcoming: number };
  slots?: ScheduleSlot[];
  error?: string;
};

type PreviewSlot = {
  slotId: string;
  ok: boolean;
  title?: string;
  image?: string;
  content?: string;
  href?: string | null;
  error?: string;
};

const STATUS_LABEL: Record<ScheduleSlot["overall"], string> = {
  upcoming: "Upcoming",
  waiting: "Due now",
  posted: "Posted",
  partial: "Partial",
  failed: "Failed",
  missed: "Missed",
};

function snippet(value: string | null | undefined) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

function PlatformBadge({ name, state }: { name: string; state: PlatformState }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span className="text-muted-foreground">{name}</span>
      <span
        className={cn(
          "font-medium",
          state.status === "posted" && "text-emerald-600",
          state.status === "failed" && "text-red-500",
          state.status === "pending" && "text-muted-foreground"
        )}
      >
        {state.status === "posted" ? "Posted" : state.status === "failed" ? "Failed" : "Pending"}
      </span>
      {state.permalink && (
        <a
          href={state.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:underline"
        >
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </span>
  );
}

export function MetaSchedulePanel({ connected }: { connected: boolean }) {
  const [loading, setLoading] = React.useState(true);
  const [previewLoading, setPreviewLoading] = React.useState(false);
  const [schedule, setSchedule] = React.useState<ScheduleResponse | null>(null);
  const [publishingId, setPublishingId] = React.useState<string | null>(null);
  const [viewSlotId, setViewSlotId] = React.useState<string | null>(null);
  const previewingRef = React.useRef(false);
  const viewSlot = viewSlotId ? (schedule?.slots ?? []).find((slot) => slot.id === viewSlotId) ?? null : null;

  const applyPreviews = React.useCallback((slots: PreviewSlot[]) => {
    const byId = new Map(slots.map((slot) => [slot.slotId, slot]));
    setSchedule((current) => {
      if (!current?.slots) return current;
      return {
        ...current,
        slots: current.slots.map((slot) => {
          const preview = byId.get(slot.id);
          if (!preview?.ok) return slot;
          return {
            ...slot,
            title: preview.title || slot.title,
            image: preview.image || slot.image,
            content: preview.content || slot.content,
            href: preview.href ?? slot.href,
          };
        }),
      };
    });
  }, []);

  const loadPreviews = React.useCallback(async (refresh = false) => {
    if (previewingRef.current) return;
    previewingRef.current = true;
    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/admin/meta/schedule/preview${refresh ? "?refresh=1" : ""}`, {
        credentials: "include",
      });
      const data = (await res.json()) as { slots?: PreviewSlot[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load post previews");
      applyPreviews(data.slots ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load post previews");
    } finally {
      previewingRef.current = false;
      setPreviewLoading(false);
    }
  }, [applyPreviews]);

  const loadSchedule = React.useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await fetch("/api/admin/meta/schedule", { credentials: "include" });
      const data = (await res.json()) as ScheduleResponse;
      if (!res.ok) throw new Error(data.error ?? "Failed to load schedule");
      setSchedule(data);
      const missingPreview = (data.slots ?? []).some((slot) => !slot.image || !slot.content);
      if (missingPreview) void loadPreviews(false);
    } catch (err) {
      if (!quiet) toast.error(err instanceof Error ? err.message : "Could not load schedule");
    } finally {
      setLoading(false);
    }
  }, [loadPreviews]);

  React.useEffect(() => {
    void loadSchedule();
    const timer = window.setInterval(() => void loadSchedule(true), 30000);
    return () => window.clearInterval(timer);
  }, [loadSchedule]);

  const publishSlot = async (slot: ScheduleSlot) => {
    setPublishingId(slot.id);
    try {
      const res = await fetch("/api/admin/meta/schedule", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: slot.id }),
      });
      const data = (await res.json()) as {
        error?: string;
        alreadyPosted?: boolean;
        results?: { platform: string; success: boolean; error?: string }[];
        schedule?: ScheduleResponse;
      };
      if (data.schedule) setSchedule(data.schedule);
      if (data.alreadyPosted) {
        toast.success("This slot is already posted");
        return;
      }
      const results = data.results ?? [];
      const ok = results.filter((row) => row.success);
      const failed = results.filter((row) => !row.success);
      if (ok.length) toast.success(`Posted to ${ok.map((row) => row.platform).join(" & ")}`);
      for (const row of failed) toast.error(`${row.platform}: ${row.error ?? "failed"}`);
      if (!res.ok && !results.length) throw new Error(data.error ?? "Manual publish failed");
      if (!data.schedule) await loadSchedule(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Manual publish failed");
      await loadSchedule(true);
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <section className="rounded-2xl border bg-card p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Clock3 className="h-5 w-5 text-orange-500" />
            Today&apos;s scheduled posts
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Every Facebook and Instagram slot for today is listed here. Failed or missed posts can be published manually.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => {
            void loadSchedule();
            void loadPreviews(true);
          }}
          disabled={loading || previewLoading}
        >
          {loading || previewLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Refresh
        </Button>
      </div>

      {schedule?.runError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          Automatic posting is failing: {schedule.runError}. Failed slots stay listed here for manual posting.
        </div>
      )}

      {schedule?.counts && (
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="outline">{schedule.counts.scheduled} scheduled</Badge>
          <Badge variant="outline" className="text-emerald-600 border-emerald-500/30">
            {schedule.counts.posted} posted
          </Badge>
          <Badge variant="outline" className="text-red-500 border-red-500/30">
            {schedule.counts.failed} need attention
          </Badge>
          <Badge variant="outline">{schedule.counts.upcoming} remaining</Badge>
          {previewLoading && <Badge variant="outline">Loading images…</Badge>}
        </div>
      )}

      {loading && !schedule ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : (
        <ul className="space-y-2">
          {(schedule?.slots ?? []).map((slot) => (
            <li
              key={slot.id}
              className="rounded-xl border border-border/50 px-3 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 gap-3">
                <button
                  type="button"
                  onClick={() => setViewSlotId(slot.id)}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted"
                  aria-label={`View ${slot.time} post`}
                >
                  {slot.image ? (
                    <Image
                      src={slot.image}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized={shouldSkipImageOptimization(slot.image)}
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-muted-foreground">
                      {previewLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                    </span>
                  )}
                </button>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums">{slot.time}</span>
                    <span className="text-sm">{slot.label}</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        slot.overall === "posted" && "text-emerald-600 border-emerald-500/30",
                        (slot.overall === "failed" || slot.overall === "missed") && "text-red-500 border-red-500/30",
                        slot.overall === "partial" && "text-amber-600 border-amber-500/30"
                      )}
                    >
                      {slot.overall === "posted" ? (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      ) : slot.overall === "failed" || slot.overall === "missed" ? (
                        <AlertCircle className="h-3 w-3 mr-1" />
                      ) : null}
                      {STATUS_LABEL[slot.overall]}
                    </Badge>
                  </div>
                  {slot.title !== slot.label && (
                    <p className="text-sm font-medium truncate">{slot.title}</p>
                  )}
                  {slot.content && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{snippet(slot.content)}</p>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <PlatformBadge name="Facebook" state={slot.facebook} />
                    <PlatformBadge name="Instagram" state={slot.instagram} />
                  </div>
                  {slot.error && <p className="text-xs text-red-500">{slot.error}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  aria-label={`View ${slot.time} post`}
                  onClick={() => setViewSlotId(slot.id)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
                {slot.canPublish && (
                  <Button
                    size="sm"
                    className="gap-1.5"
                    disabled={!connected || publishingId === slot.id}
                    onClick={() => void publishSlot(slot)}
                  >
                    {publishingId === slot.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Post now
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!viewSlot} onOpenChange={(open) => !open && setViewSlotId(null)}>
        <DialogContent className="flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {viewSlot ? `${viewSlot.time} · ${viewSlot.title}` : "Post preview"}
            </DialogTitle>
            <DialogDescription>
              {viewSlot ? `${viewSlot.label} preview for Facebook and Instagram` : "Scheduled post preview"}
            </DialogDescription>
          </DialogHeader>
          {viewSlot?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={viewSlot.image}
              alt={viewSlot.title}
              className="mx-auto max-h-[55vh] w-auto max-w-full rounded-xl bg-muted object-contain"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              {previewLoading ? "Loading post image…" : "Post image is not ready yet."}
            </p>
          )}
          {viewSlot?.content ? (
            <pre className="whitespace-pre-wrap rounded-xl border bg-muted/30 p-3 text-sm leading-relaxed">
              {viewSlot.content}
            </pre>
          ) : (
            <p className="text-sm text-muted-foreground">
              {previewLoading ? "Loading post content…" : "Post content is not ready yet."}
            </p>
          )}
          <div className="flex flex-wrap gap-3 text-sm">
            {viewSlot?.href && (
              <a href={viewSlot.href} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                Open article
              </a>
            )}
            {viewSlot?.facebook.permalink && (
              <a href={viewSlot.facebook.permalink} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                View on Facebook
              </a>
            )}
            {viewSlot?.instagram.permalink && (
              <a href={viewSlot.instagram.permalink} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                View on Instagram
              </a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
