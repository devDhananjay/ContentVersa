"use client";

import * as React from "react";
import { calculateSip, formatInr } from "@/lib/tools/emi-sip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/i18n/use-dictionary";
import { ToolQuickActions } from "@/components/tools/tool-quick-actions";

export function SipCalculatorTool() {
  const hi = useLocale() === "hi";
  const [monthly, setMonthly] = React.useState("10000");
  const [rate, setRate] = React.useState("12");
  const [years, setYears] = React.useState("10");

  const result = React.useMemo(() => {
    return calculateSip({
      monthlyInvestment: Number(monthly) || 0,
      annualReturn: Number(rate) || 0,
      years: Number(years) || 0,
    });
  }, [monthly, rate, years]);

  const summaryText = result
    ? `${hi ? "निवेशित राशि" : "Invested"}: ${formatInr(result.invested)}\n${hi ? "अनुमानित रिटर्न" : "Est. returns"}: ${formatInr(result.estimatedReturns)}\n${hi ? "मैच्योरिटी मूल्य" : "Maturity value"}: ${formatInr(result.maturityValue)}`
    : null;

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{hi ? "SIP विवरण" : "SIP details"}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="monthly">{hi ? "मासिक SIP (₹)" : "Monthly SIP (₹)"}</Label>
            <Input
              id="monthly"
              inputMode="numeric"
              value={monthly}
              onChange={(e) => setMonthly(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sip-rate">{hi ? "अपेक्षित रिटर्न (% वार्षिक)" : "Expected return (% p.a.)"}</Label>
            <Input
              id="sip-rate"
              inputMode="decimal"
              value={rate}
              onChange={(e) => setRate(e.target.value.replace(/[^\d.]/g, ""))}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="years">{hi ? "अवधि (वर्ष)" : "Duration (years)"}</Label>
            <Input
              id="years"
              inputMode="numeric"
              value={years}
              onChange={(e) => setYears(e.target.value.replace(/\D/g, ""))}
            />
          </div>
        </CardContent>
      </Card>

      {result ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="grid gap-4 py-6 sm:grid-cols-3">
            <Stat label={hi ? "निवेशित राशि" : "Invested"} value={formatInr(result.invested)} />
            <Stat label={hi ? "अनुमानित रिटर्न" : "Est. returns"} value={formatInr(result.estimatedReturns)} />
            <Stat label={hi ? "मैच्योरिटी मूल्य" : "Maturity value"} value={formatInr(result.maturityValue)} highlight />
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">{hi ? "कृपया ऊपर सही SIP मान दर्ज करें।" : "Enter valid SIP values above."}</p>
      )}

      <ToolQuickActions
        onTryExample={() => {
          setMonthly("15000");
          setRate("12");
          setYears("15");
        }}
        onReset={() => {
          setMonthly("10000");
          setRate("12");
          setYears("10");
        }}
        summaryText={summaryText}
      />

      <p className="text-xs text-muted-foreground">
        {hi
          ? "यह केवल उदाहरण के लिए अनुमान है। म्यूचुअल फंड रिटर्न बाज़ार पर निर्भर होते हैं और गारंटीड नहीं हैं।"
          : "Illustrative estimate only. Mutual fund returns are market-linked and not guaranteed."}
      </p>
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
