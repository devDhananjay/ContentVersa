"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const ZONES = [
  { label: "IST (India · Asia/Kolkata)", tz: "Asia/Kolkata" },
  { label: "UTC", tz: "UTC" },
  { label: "New York (America/New_York)", tz: "America/New_York" },
  { label: "London (Europe/London)", tz: "Europe/London" },
  { label: "Dubai (Asia/Dubai)", tz: "Asia/Dubai" },
  { label: "Singapore (Asia/Singapore)", tz: "Asia/Singapore" },
];

export function ClockTimerWorkbench() {
  const [now, setNow] = useState<Date | null>(null);
  const [swMs, setSwMs] = useState(0);
  const [swRun, setSwRun] = useState(false);
  const [cdSec, setCdSec] = useState(300);
  const [cdRun, setCdRun] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRun) return;
    const id = setInterval(() => setSwMs((m) => m + 100), 100);
    return () => clearInterval(id);
  }, [swRun]);

  useEffect(() => {
    if (!cdRun) return;
    const id = setInterval(() => setCdSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [cdRun]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Live IST &amp; World Clock</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ZONES.map((z) => (
              <div key={z.tz} className="rounded-lg border bg-muted/20 p-3 text-sm">
                <p className="text-xs text-muted-foreground">{z.label}</p>
                <p className="mt-1 font-mono font-bold">
                  {now
                    ? new Intl.DateTimeFormat("en-IN", { timeZone: z.tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).format(now)
                    : "--:--:--"}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Stopwatch</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">{(swMs / 1000).toFixed(1)} s</p>
            <div className="flex gap-2">
              <Button type="button" onClick={() => setSwRun((r) => !r)}>{swRun ? "Pause" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => { setSwRun(false); setSwMs(0); }}>Reset</Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Countdown Timer</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">{String(Math.floor(cdSec / 60)).padStart(2, "0")}:{String(cdSec % 60).padStart(2, "0")}</p>
            <div className="flex flex-wrap gap-2">
              <Input type="number" className="w-24" min="1" value={Math.ceil(cdSec / 60)} onChange={(e) => { setCdRun(false); setCdSec(Math.max(1, Number(e.target.value)) * 60); }} />
              <Button type="button" onClick={() => setCdRun((r) => !r)}>{cdRun ? "Pause" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => { setCdRun(false); setCdSec(300); }}>5m</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
