"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToolCompletionControls, useToolCompletionAlert } from "@/components/tools/tool-completion-alert";
import { useLocale } from "@/components/i18n/use-dictionary";
import { formatTimer, useCountdownTimer } from "@/lib/tools/use-countdown-timer";
import { useToolDeadline } from "@/lib/tools/use-tool-deadline";

const ZONES = [
  { label: "IST (India · Asia/Kolkata)", tz: "Asia/Kolkata" },
  { label: "UTC", tz: "UTC" },
  { label: "New York (America/New_York)", tz: "America/New_York" },
  { label: "London (Europe/London)", tz: "Europe/London" },
  { label: "Dubai (Asia/Dubai)", tz: "Asia/Dubai" },
  { label: "Singapore (Asia/Singapore)", tz: "Asia/Singapore" },
];

export function ClockTimerWorkbench() {
  const hi = useLocale() === "hi";
  const alert = useToolCompletionAlert();
  const [now, setNow] = useState<Date | null>(null);
  const [swAccumMs, setSwAccumMs] = useState(0);
  const [swStartMs, setSwStartMs] = useState<number | null>(null);
  const [swNow, setSwNow] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const [minutes, setMinutes] = useState("5");
  const [seconds, setSeconds] = useState("0");
  const [alarmTime, setAlarmTime] = useState("");
  const [alarmAt, setAlarmAt] = useState<number | null>(null);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [convertFrom, setConvertFrom] = useState("Asia/Kolkata");
  const [convertTo, setConvertTo] = useState("America/New_York");
  const [sampleTime, setSampleTime] = useState("10:00");
  const timesUp = hi ? "टाइमर पूरा हुआ!" : "Timer complete!";
  const timer = useCountdownTimer(300, () => alert.notify(timesUp), alert.prepareAudio);
  const swElapsedMs = swStartMs === null ? swAccumMs : swAccumMs + (Math.max(swNow, swStartMs) - swStartMs);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (swStartMs === null) return;
    const id = window.setInterval(() => setSwNow(performance.now()), 100);
    return () => window.clearInterval(id);
  }, [swStartMs]);

  useToolDeadline(alarmAt, () => {
    setAlarmRinging(true);
    setAlarmAt(null);
    alert.notify(hi ? "आपका अलार्म बज रहा है" : "Your alarm is ringing");
  });

  function toggleStopwatch() {
    const time = performance.now();
    if (swStartMs !== null) {
      setSwAccumMs(swAccumMs + time - swStartMs);
      setSwStartMs(null);
    } else {
      setSwNow(time);
      setSwStartMs(time);
    }
  }

  function setCountdown(nextMinutes: string, nextSeconds: string) {
    setMinutes(nextMinutes);
    setSeconds(nextSeconds);
    const mins = Math.min(599, Math.max(0, Math.floor(Number(nextMinutes)) || 0));
    const secs = Math.min(59, Math.max(0, Math.floor(Number(nextSeconds)) || 0));
    timer.reset(mins * 60 + secs);
  }

  function toggleAlarm() {
    setAlarmRinging(false);
    if (alarmAt !== null) {
      setAlarmAt(null);
      return;
    }
    if (!alarmTime) return;
    alert.prepareAudio();
    const [hour, minute] = alarmTime.split(":").map(Number);
    const current = new Date();
    const target = new Date(current);
    target.setHours(hour, minute, 0, 0);
    if (target.getTime() <= current.getTime()) target.setDate(target.getDate() + 1);
    setAlarmAt(target.getTime());
  }

  function convertHourPreview(): string {
    const [hh, mm] = sampleTime.split(":").map(Number);
    if (!now || !Number.isFinite(hh) || !Number.isFinite(mm)) return "—";
    const sourceFormat = new Intl.DateTimeFormat("en-US", {
      timeZone: convertFrom,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    function wallTime(timestamp: number) {
      const parts = sourceFormat.formatToParts(timestamp);
      const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
      return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    }
    const sourceDate = new Date(wallTime(now.getTime()));
    const requested = sourceDate.setUTCHours(hh, mm, 0, 0);
    const approximate = requested - (wallTime(requested) - requested);
    const targetUtc = requested - (wallTime(approximate) - approximate);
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
          <h2 className="font-semibold">{hi ? "लाइव IST और विश्व घड़ी" : "Live IST and world clocks"}</h2>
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
            <h2 className="font-semibold">{hi ? "स्टॉपवॉच और लैप" : "Stopwatch and laps"}</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">
              {formatTimer(Math.floor(swElapsedMs / 1000))}.{Math.floor(swElapsedMs / 100) % 10}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={toggleStopwatch}>{swStartMs !== null ? hi ? "रोकें" : "Pause" : hi ? "शुरू करें" : "Start"}</Button>
              <Button type="button" variant="outline" disabled={swStartMs === null || laps.length >= 50} onClick={() => {
                if (swStartMs !== null) setLaps((items) => [...items, swAccumMs + performance.now() - swStartMs]);
              }}>{hi ? "लैप दर्ज करें" : "Record lap"}</Button>
              <Button type="button" variant="outline" onClick={() => { setSwStartMs(null); setSwAccumMs(0); setLaps([]); }}>{hi ? "रीसेट" : "Reset"}</Button>
            </div>
            {laps.length > 0 && (
              <ol aria-label={hi ? "लैप समय" : "Lap times"} className="max-h-40 space-y-1 overflow-auto text-sm tabular-nums">
                {laps.map((time, index) => (
                  <li key={index} className="flex justify-between rounded-lg border px-3 py-1.5">
                    <span>{hi ? "लैप" : "Lap"} {index + 1}</span>
                    <span>{((time - (laps[index - 1] ?? 0)) / 1000).toFixed(1)} s</span>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">{hi ? "काउंटडाउन टाइमर" : "Countdown timer"}</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">{formatTimer(timer.seconds)}</p>
            <progress aria-label={hi ? "बचा समय" : "Countdown remaining"} className="h-2 w-full accent-primary" max={timer.setting || 1} value={timer.seconds} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="grid gap-1 text-xs">{hi ? "मिनट" : "Minutes"}<Input type="number" min="0" max="599" value={minutes} disabled={timer.running} onChange={(e) => setCountdown(e.target.value, seconds)} className="w-20" /></label>
              <label className="grid gap-1 text-xs">{hi ? "सेकंड" : "Seconds"}<Input type="number" min="0" max="59" value={seconds} disabled={timer.running} onChange={(e) => setCountdown(minutes, e.target.value)} className="w-20" /></label>
              <Button type="button" disabled={!timer.setting} onClick={timer.toggle}>{timer.running ? hi ? "रोकें" : "Pause" : timer.done ? hi ? "फिर शुरू करें" : "Start again" : hi ? "शुरू करें" : "Start"}</Button>
              <Button type="button" variant="outline" onClick={() => timer.reset()}>{hi ? "रीसेट" : "Reset"}</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 5, 25].map((value) => (
                <Button type="button" key={value} size="sm" variant="outline" onClick={() => setCountdown(String(value), "0")}>
                  {value}{hi ? " मिनट" : "m"}
                </Button>
              ))}
            </div>
            {timer.done && <p role="status" className="rounded-xl border border-primary/25 bg-primary/5 p-3 text-sm font-semibold">{timesUp}</p>}
          </CardContent>
        </Card>
      </div>

      <ToolCompletionControls alert={alert} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <BellRing className="h-4 w-4 text-primary" /> {hi ? "ब्राउज़र अलार्म" : "Browser alarm"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Input type="time" value={alarmTime} onChange={(e) => { setAlarmTime(e.target.value); setAlarmAt(null); setAlarmRinging(false); }} aria-label={hi ? "अलार्म का समय" : "Alarm time"} className="w-40" />
              <Button type="button" variant={alarmAt !== null ? "secondary" : "default"} onClick={toggleAlarm} disabled={!alarmTime}>
                {alarmAt !== null ? hi ? "अलार्म रद्द करें" : "Cancel alarm" : hi ? "अलार्म सेट करें" : "Set alarm"}
              </Button>
            </div>
            {alarmAt !== null && <p className="text-sm text-muted-foreground">{hi ? "अलार्म" : "Alarm set for"} {new Date(alarmAt).toLocaleString(hi ? "hi-IN" : "en-IN")}.</p>}
            {alarmRinging && (
              <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/15 p-2 text-xs font-semibold">
                {hi ? `अलार्म बजा · ${alarmTime}` : `Alarm ringing · ${alarmTime}`}
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              {hi ? "अलार्म के लिए टैब खुला रखें। डिवाइस स्लीप होने पर अलर्ट देर से आ सकता है।" : "Keep this tab open. Device sleep or browser suspension can delay alerts."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <h2 className="font-semibold">{hi ? "टाइम ज़ोन बदलें" : "Time zone converter"}</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input type="time" value={sampleTime} onChange={(e) => setSampleTime(e.target.value)} />
              <GlassSelect value={convertFrom} onChange={(e) => setConvertFrom(e.target.value)} className="h-10 px-2 text-xs">
                {ZONES.map((z) => <option key={z.tz} value={z.tz}>{z.label}</option>)}
              </GlassSelect>
              <GlassSelect value={convertTo} onChange={(e) => setConvertTo(e.target.value)} className="h-10 px-2 text-xs">
                {ZONES.map((z) => <option key={z.tz} value={z.tz}>{z.label}</option>)}
              </GlassSelect>
            </div>
            <p className="text-sm">{hi ? "बदला हुआ समय" : "Converted time"} · <strong className="text-primary">{convertHourPreview()}</strong></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
