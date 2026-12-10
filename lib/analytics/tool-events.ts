export type ToolAnalyticsEvent =
  | "tool_opened"
  | "tool_started"
  | "tool_completed"
  | "result_copied"
  | "file_downloaded"
  | "related_tool_clicked"
  | "article_viewed"
  | "favorite_added"
  | "business_enquiry_submitted";

/** Send privacy-safe GA4 tool interaction events without user inputs or document contents. */
export function trackToolEvent(
  event: ToolAnalyticsEvent,
  params: { tool_slug: string; module_hub?: string; format?: string },
) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") {
    gtag("event", event, {
      tool_slug: params.tool_slug,
      module_hub: params.module_hub ?? "tools",
      ...(params.format ? { format: params.format } : {}),
    });
  }
}
