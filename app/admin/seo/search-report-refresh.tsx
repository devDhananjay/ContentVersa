"use client";

import { useActionState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { refreshSearchReport } from "./actions";

export function SearchReportRefresh({ consoleUrl, period, canRefresh }: {
  consoleUrl: string;
  period: { startDate: string; endDate: string };
  canRefresh: boolean;
}) {
  const [state, action, pending] = useActionState(refreshSearchReport, null);
  return (
    <form action={action} className="!m-0 min-w-0 space-y-2">
      <input type="hidden" name="from" value={period.startDate} />
      <input type="hidden" name="to" value={period.endDate} />
      <div className="flex flex-nowrap items-center gap-2">
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <a href={consoleUrl} target="_blank" rel="noreferrer">
            Search Console <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </Button>
        {canRefresh && <Button type="submit" loading={pending} variant="outline" size="sm" className="shrink-0">Refresh report</Button>}
      </div>
      {state && (
        <p role="status" className={state.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
