"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { refreshSearchReport } from "./actions";

export function SearchReportRefresh() {
  const [state, action, pending] = useActionState(refreshSearchReport, null);
  return (
    <form action={action} className="space-y-2">
      <Button type="submit" loading={pending} variant="outline" size="sm">Refresh report</Button>
      {state && (
        <p role="status" className={state.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
