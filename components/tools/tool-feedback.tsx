"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackToolEvent } from "@/lib/analytics/tool-events";

export function ToolFeedback({
  toolSlug,
  moduleHub = "tools",
}: {
  toolSlug: string;
  moduleHub?: string;
}) {
  const [choice, setChoice] = useState<"yes" | "no" | null>(null);

  function vote(val: "yes" | "no") {
    if (choice) return;
    setChoice(val);
    trackToolEvent("article_viewed", {
      tool_slug: toolSlug,
      module_hub: moduleHub,
      label: val === "yes" ? "feedback_helpful" : "feedback_needs_work",
    });
  }

  return (
    <aside
      aria-label="Tool feedback"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 px-4 py-3 text-xs"
    >
      <span className="inline-flex items-center gap-2 text-muted-foreground">
        {choice ? (
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <MessageSquare className="size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
        )}
        <span>
          {choice === "yes"
            ? "Thanks for the feedback! Glad this tool helped."
            : choice === "no"
              ? "Thanks! We use feedback to prioritize fixes and improvements."
              : "Was this tool useful and accurate?"}
        </span>
      </span>
      {!choice && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => vote("yes")}
            className="h-7 gap-1 px-2.5 text-xs"
          >
            <ThumbsUp className="h-3 w-3" /> Yes
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => vote("no")}
            className="h-7 gap-1 px-2.5 text-xs"
          >
            <ThumbsDown className="h-3 w-3" /> Needs work
          </Button>
        </div>
      )}
    </aside>
  );
}
