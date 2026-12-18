"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { calculatePilotContribution } from "@/lib/admin/pilot-economics";
import { formatInr } from "@/lib/tools/finance-rules";

const fields = [
  { key: "billedAccounts", title: "Monthly billed accounts", max: 1000000 },
  { key: "monthlyPrice", title: "Monthly price per account (₹)", max: 1000000 },
  { key: "paymentReservePct", title: "Payment and refund reserve (%)", max: 100 },
  { key: "variableCostPerAccount", title: "Variable cost per account (₹)", max: 1000000 },
  { key: "fixedCost", title: "Incremental monthly fixed cost (₹)", max: 10000000 },
] as const;

export function PaidPilotPlanner() {
  const [inputs, setInputs] = useState({
    billedAccounts: 0, monthlyPrice: 199, paymentReservePct: 10, variableCostPerAccount: 0, fixedCost: 0,
  });
  const result = calculatePilotContribution(inputs);

  return (
    <Card>
      <CardHeader><CardTitle>Paid pilot economics</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">Planning assumptions for a single month. Enter forecast costs, including support and processing, before deciding whether to run a paid pilot.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(({ key, title, max }) => (
            <label key={key} className="space-y-1 text-sm">
              <span>{title}</span>
              <Input type="number" min={0} max={max} value={inputs[key]} onChange={(event) => {
                const value = Math.max(0, Math.min(max, Math.floor(Number(event.currentTarget.value) || 0)));
                setInputs((current) => ({ ...current, [key]: value }));
              }} />
            </label>
          ))}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          <div><dt className="text-sm text-muted-foreground">Gross revenue</dt><dd>{formatInr(result.gross, 2)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Total modeled cost</dt><dd>{formatInr(result.reserve + result.variable + inputs.fixedCost, 2)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Monthly contribution</dt><dd>{formatInr(result.contribution, 2)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Break-even accounts</dt><dd>{result.breakEvenAccounts?.toLocaleString("en-IN") ?? "None at this price and cost"}</dd></div>
        </dl>
      </CardContent>
    </Card>
  );
}
