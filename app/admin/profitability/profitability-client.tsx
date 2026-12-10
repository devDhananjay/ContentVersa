"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { KpiTargetConfig } from "@/lib/admin/expansion-store";
import { saveKpiTargetsAction } from "../monetization/actions";

export function ProfitabilityClient({ initialTargets }: { initialTargets: KpiTargetConfig }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  return (
    <Card>
      <CardHeader><CardTitle>Configure target RPM &amp; monthly cost allocations (Estimated)</CardTitle></CardHeader>
      <CardContent>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const res = await saveKpiTargetsAction(fd);
              setMsg(res.message);
            });
          }}
        >
          <label className="space-y-1 text-sm">
            <span>Monthly Revenue Target (₹)</span>
            <Input type="number" name="monthlyRevenueTargetInr" min="1000" defaultValue={initialTargets.monthlyRevenueTargetInr} />
          </label>
          <label className="space-y-1 text-sm">
            <span>Assumed Page RPM (₹ per 1,000 views)</span>
            <Input type="number" name="assumedPageRpmInr" min="1" defaultValue={initialTargets.assumedPageRpmInr} />
          </label>
          <label className="space-y-1 text-sm">
            <span>Estimated Monthly Hosting Allocation (₹)</span>
            <Input type="number" name="monthlyHostingInr" min="0" defaultValue={initialTargets.monthlyHostingInr} />
          </label>
          <label className="space-y-1 text-sm">
            <span>Estimated Monthly API Allocation (₹)</span>
            <Input type="number" name="monthlyApiInr" min="0" defaultValue={initialTargets.monthlyApiInr} />
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save KPI targets"}</Button>
          </div>
          {msg && <p role="status" className="text-sm text-muted-foreground sm:col-span-2">{msg}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
