export type ToolAnalyticsEvent =
  | "module_view"
  | "tool_view"
  | "tool_start"
  | "tool_success"
  | "tool_error"
  | "tool_download"
  | "tool_copy_result"
  | "tool_share"
  | "related_tool_click"
  | "favorite_tool_added"
  | "daily_quiz_started"
  | "daily_quiz_completed"
  | "typing_test_completed"
  | "game_completed"
  | "pwa_install"
  | "search_result_clicked"
  | "audience_entry_clicked"
  | "tool_opened"
  | "tool_started"
  | "tool_completed"
  | "tool_failed"
  | "result_copied"
  | "file_downloaded"
  | "related_tool_clicked"
  | "article_viewed"
  | "content_recommendation_view"
  | "content_recommendation_click"
  | "favorite_added"
  | "tool_favourited"
  | "business_enquiry_submitted"
  | "official_apply_clicked"
  | "alert_signup_submitted"
  | "calendar_reminder_downloaded"
  | "quote_shared"
  | "search_performed"
  | "search_no_results"
  | "reminder_created"
  | "user_returned";

const SERVER_AGGREGATED_EVENTS = new Set<ToolAnalyticsEvent>([
  "content_recommendation_view",
  "content_recommendation_click",
  "module_view",
  "tool_view",
  "tool_start",
  "tool_started",
  "tool_success",
  "tool_error",
  "tool_download",
  "tool_copy_result",
  "tool_share",
  "related_tool_click",
  "favorite_tool_added",
  "daily_quiz_started",
  "daily_quiz_completed",
  "typing_test_completed",
  "game_completed",
  "pwa_install",
  "search_result_clicked",
  "audience_entry_clicked",
  "tool_opened",
  "tool_completed",
  "tool_failed",
  "file_downloaded",
  "tool_favourited",
  "search_performed",
  "search_no_results",
  "official_apply_clicked",
  "alert_signup_submitted",
  "reminder_created",
]);

const SAFE_FORMATS = new Set([
  "amazon", "csv", "en", "en-IN", "en-US", "hi", "hi-IN", "ics", "jpeg",
  "jpg", "json", "meesho", "pdf", "png", "srt", "txt", "vtt", "webp", "zip",
]);
const SAFE_LABELS = new Set(["feedback_helpful", "feedback_needs_work"]);
const SAFE_SLUG = /^[a-zA-Z0-9/_-]{1,80}$/;
const SAFE_HUB = /^[a-zA-Z0-9_-]{1,40}$/;

/** Send privacy-safe GA4 and aggregate platform tool events without user inputs or document contents. */
export function trackToolEvent(
  event: ToolAnalyticsEvent,
  params: {
    tool_slug: string;
    module_hub?: string;
    format?: string;
    label?: string;
    result_count?: number;
    duration_ms?: number;
  },
) {
  if (typeof window === "undefined") return;
  if (!SAFE_SLUG.test(params.tool_slug)) return;
  const hub = params.module_hub && SAFE_HUB.test(params.module_hub) ? params.module_hub : undefined;
  const format = params.format && SAFE_FORMATS.has(params.format) ? params.format : undefined;
  const label = params.label && SAFE_LABELS.has(params.label) ? params.label : undefined;
  const resultCount = typeof params.result_count === "number" && Number.isFinite(params.result_count) && params.result_count >= 0
    ? Math.min(400, Math.floor(params.result_count))
    : undefined;
  const durationMs = typeof params.duration_ms === "number" && Number.isFinite(params.duration_ms) && params.duration_ms >= 0
    ? Math.min(600000, Math.round(params.duration_ms))
    : undefined;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") {
    try {
      gtag("event", event, {
        tool_slug: params.tool_slug,
        module_hub: hub ?? "tools",
        ...(format ? { format } : {}),
        ...(label ? { label } : {}),
        ...(resultCount !== undefined ? { result_count: resultCount } : {}),
        ...(durationMs !== undefined ? { duration_ms: durationMs } : {}),
      });
    } catch {
      // Analytics must never block the tool.
    }
  }

  if (SERVER_AGGREGATED_EVENTS.has(event)) {
    const payload = JSON.stringify({
      event,
      tool_slug: params.tool_slug,
      module_hub: hub ?? "tools",
      ...(durationMs !== undefined ? { duration_ms: durationMs } : {}),
    });
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function" &&
          navigator.sendBeacon("/api/analytics/tool-event", new Blob([payload], { type: "application/json" }))) return;
      void fetch("/api/analytics/tool-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      // Never throw on telemetry
    }
  }
}
