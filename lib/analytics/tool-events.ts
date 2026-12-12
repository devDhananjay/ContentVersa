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
  | "tool_opened"
  | "tool_started"
  | "tool_completed"
  | "tool_failed"
  | "result_copied"
  | "file_downloaded"
  | "related_tool_clicked"
  | "article_viewed"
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
  "module_view",
  "tool_view",
  "tool_start",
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
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") {
    gtag("event", event, {
      tool_slug: params.tool_slug,
      module_hub: params.module_hub ?? "tools",
      ...(params.format ? { format: params.format } : {}),
      ...(params.label ? { label: params.label } : {}),
      ...(typeof params.result_count === "number" ? { result_count: params.result_count } : {}),
      ...(typeof params.duration_ms === "number" ? { duration_ms: params.duration_ms } : {}),
    });
  }

  if (SERVER_AGGREGATED_EVENTS.has(event)) {
    const safeSlug = params.tool_slug.replace(/[^a-zA-Z0-9/_-]/g, "").slice(0, 80);
    if (!safeSlug) return;
    const safeHub = (params.module_hub ?? "tools").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
    const payload = JSON.stringify({
      event,
      tool_slug: safeSlug,
      ...(safeHub ? { module_hub: safeHub } : {}),
      ...(typeof params.duration_ms === "number" && params.duration_ms >= 0
        ? { duration_ms: Math.min(600000, Math.round(params.duration_ms)) }
        : {}),
    });
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon("/api/analytics/tool-event", new Blob([payload], { type: "application/json" }));
      } else {
        void fetch("/api/analytics/tool-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Never throw on telemetry
    }
  }
}
