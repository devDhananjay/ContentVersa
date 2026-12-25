"use client";

import * as React from "react";
import { calculateEmi, formatInr } from "@/lib/tools/emi-sip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/i18n/use-dictionary";
import { ToolQuickActions } from "@/components/tools/tool-quick-actions";

export function EmiCalculatorTool() {
  const hi = useLocale() === "hi";
  const [principal, setPrincipal] = React.useState("2500000");
  const [rate, setRate] = React.useState("8.5");
  const [tenure, setTenure] = React.useState("240");

  const result = React.useMemo(() => {
    return calculateEmi({
      principal: Number(principal),
      annualRate: rate.trim() ? Number(rate) : Number.NaN,
      tenureMonths: Number(tenure),
    });
  }, [principal, rate, tenure]);

  const summaryText = result
    ? `${hi ? "मासिक EMI" : "Monthly EMI"}: ${formatInr(result.emi)}\n${hi ? "कुल ब्याज" : "Total interest"}: ${formatInr(result.totalInterest)}\n${hi ? "कुल भुगतान" : "Total payment"}: ${formatInr(result.totalPayment)}`
    : null;

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{hi ? "लोन विवरण" : "Loan details"}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1 sm:col-span-3">
            <Label htmlFor="principal">{hi ? "लोन राशि (₹)" : "Loan amount (₹)"}</Label>
            <Input
              id="principal"
              inputMode="numeric"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rate">{hi ? "ब्याज दर (% वार्षिक)" : "Interest rate (% p.a.)"}</Label>
            <Input
              id="rate"
              inputMode="decimal"
              value={rate}
              onChange={(e) => setRate(e.target.value.replace(/[^\d.]/g, ""))}
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="tenure">{hi ? "अवधि (महीने)" : "Tenure (months)"}</Label>
            <Input
              id="tenure"
              inputMode="numeric"
              value={tenure}
              onChange={(e) => setTenure(e.target.value.replace(/\D/g, ""))}
            />
            <p className="text-xs text-muted-foreground">
              {Math.round((Number(tenure) || 0) / 12)} {hi ? "वर्ष लगभग" : "years approx."}
            </p>
          </div>
        </CardContent>
      </Card>

      {result ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="grid gap-4 py-6 sm:grid-cols-3">
            <Stat label={hi ? "मासिक EMI" : "Monthly EMI"} value={formatInr(result.emi)} highlight />
            <Stat label={hi ? "कुल ब्याज" : "Total interest"} value={formatInr(result.totalInterest)} />
            <Stat label={hi ? "कुल भुगतान" : "Total payment"} value={formatInr(result.totalPayment)} />
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">{hi ? "कृपया ऊपर सही लोन मान दर्ज करें।" : "Enter valid loan values above."}</p>
      )}

      <ToolQuickActions
        onTryExample={() => {
          setPrincipal("800000");
          setRate("9.25");
          setTenure("60");
        }}
        onReset={() => {
          setPrincipal("2500000");
          setRate("8.5");
          setTenure("240");
        }}
        summaryText={summaryText}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={highlight ? "text-2xl font-bold text-primary" : "text-lg font-semibold"}>
        {value}
      </p>
    </div>
  );
}
