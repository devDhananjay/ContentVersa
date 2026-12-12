"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useRef, useState } from "react";
import { BellRing } from "lucide-react";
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

  // Timestamp-delta stopwatch (accurate even if background tab throttles intervals)
  const [swAccumMs, setSwAccumMs] = useState(0);
  const [swStartMs, setSwStartMs] = useState<number | null>(null);
  const [, setTick] = useState(0);

  // Timestamp-delta countdown
  const [cdDurationSec, setCdDurationSec] = useState(300);
  const [cdEndMs, setCdEndMs] = useState<number | null>(null);

  // Browser alarm
  const [alarmTime, setAlarmTime] = useState("");
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const alarmFiredRef = useRef("");

  // Timezone converter
  const [convertFrom, setConvertFrom] = useState("Asia/Kolkata");
  const [convertTo, setConvertTo] = useState("America/New_York");
  const [sampleTime, setSampleTime] = useState("10:00");

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => {
      const current = new Date();
      setNow(current);
      setTick((t) => t + 1);
      if (alarmActive && alarmTime) {
        const hhmm = `${String(current.getHours()).padStart(2, "0")}:${String(current.getMinutes()).padStart(2, "0")}`;
        const key = `${current.toDateString()}-${hhmm}`;
        if (hhmm === alarmTime && alarmFiredRef.current !== key) {
          alarmFiredRef.current = key;
          setAlarmRinging(true);
          setAlarmActive(false);
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [alarmActive, alarmTime]);

  const swElapsedMs = swStartMs != null ? swAccumMs + (Date.now() - swStartMs) : swAccumMs;
  const cdRemainingSec =
    cdEndMs != null ? Math.max(0, Math.ceil((cdEndMs - Date.now()) / 1000)) : cdDurationSec;

  useEffect(() => {
    if (cdEndMs != null && cdRemainingSec === 0) {
      setCdDurationSec(0);
      setCdEndMs(null);
    }
  }, [cdEndMs, cdRemainingSec]);

  function toggleStopwatch() {
    if (swStartMs != null) {
      setSwAccumMs((prev) => prev + (Date.now() - swStartMs));
      setSwStartMs(null);
    } else {
      setSwStartMs(Date.now());
    }
  }

  function toggleCountdown() {
    if (cdEndMs != null) {
      setCdDurationSec(Math.max(0, Math.ceil((cdEndMs - Date.now()) / 1000)));
      setCdEndMs(null);
    } else if (cdDurationSec > 0) {
      setCdEndMs(Date.now() + cdDurationSec * 1000);
    }
  }

  function convertHourPreview(): string {
    const [hh, mm] = sampleTime.split(":").map(Number);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return "—";
    const ref = new Date();
    const fromParts = new Intl.DateTimeFormat("en-US", {
      timeZone: convertFrom,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(ref);
    const getP = (t: string) => Number(fromParts.find((p) => p.type === t)?.value ?? 0);
    const zoneWall = Date.UTC(getP("year"), getP("month") - 1, getP("day"), getP("hour"), getP("minute"));
    const offsetMs = zoneWall - ref.getTime();
    const targetUtc = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), hh, mm) - offsetMs;
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: convertTo,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      weekday: "short",
    }).format(new Date(targetUtc));
  }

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
                    ? new Intl.DateTimeFormat("en-IN", {
                        timeZone: z.tz,
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: true,
                      }).format(now)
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
            <h2 className="font-semibold">Stopwatch (Timestamp-Accurate)</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">{(swElapsedMs / 1000).toFixed(1)} s</p>
            <div className="flex gap-2">
              <Button type="button" onClick={toggleStopwatch}>{swStartMs != null ? "Pause" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => { setSwStartMs(null); setSwAccumMs(0); }}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Countdown Timer</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">
              {String(Math.floor(cdRemainingSec / 60)).padStart(2, "0")}:{String(cdRemainingSec % 60).padStart(2, "0")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Input
                type="number"
                className="w-24"
                min="1"
                value={Math.max(1, Math.ceil(cdRemainingSec / 60))}
                onChange={(e) => {
                  setCdEndMs(null);
                  setCdDurationSec(Math.max(1, Number(e.target.value)) * 60);
                }}
              />
              <Button type="button" onClick={toggleCountdown}>{cdEndMs != null ? "Pause" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => { setCdEndMs(null); setCdDurationSec(300); }}>5m</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <BellRing className="h-4 w-4 text-primary" /> Browser Alarm
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Input type="time" value={alarmTime} onChange={(e) => { setAlarmTime(e.target.value); setAlarmRinging(false); }} className="w-40" />
              <Button type="button" variant={alarmActive ? "secondary" : "default"} onClick={() => { setAlarmRinging(false); setAlarmActive((a) => !a); }} disabled={!alarmTime}>
                {alarmActive ? "Alarm Set (Cancel)" : "Set Alarm"}
              </Button>
            </div>
            {alarmRinging && (
              <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/15 p-2 text-xs font-semibold">
                Alarm triggered for {alarmTime}!
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              Note: Browser alarms require this tab to remain open and are subject to OS sleep/tab suspension.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">Time Zone Converter</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input type="time" value={sampleTime} onChange={(e) => setSampleTime(e.target.value)} />
              <GlassSelect value={convertFrom} onChange={(e) => setConvertFrom(e.target.value)} className="h-10 px-2 text-xs">
                {ZONES.map((z) => <option key={z.tz} value={z.tz}>{z.label}</option>)}
              </GlassSelect>
              <GlassSelect value={convertTo} onChange={(e) => setConvertTo(e.target.value)} className="h-10 px-2 text-xs">
                {ZONES.map((z) => <option key={z.tz} value={z.tz}>{z.label}</option>)}
              </GlassSelect>
            </div>
            <p className="text-sm">Converted time: <strong className="text-primary">{convertHourPreview()}</strong></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
