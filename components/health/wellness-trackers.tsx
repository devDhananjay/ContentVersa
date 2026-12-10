"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Droplets, Moon, Play, Pause, RotateCcw, Scale, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";

type WellnessState = {
  waterMlByDay: Record<string, number>;
  weights: Array<{ date: string; kg: number }>;
  sleeps: Array<{ date: string; hours: number }>;
};

const KEY = "cv_health_wellness_v1";

export function WellnessTrackersTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [data, setData] = useState<WellnessState>({ waterMlByDay: {}, weights: [], sleeps: [] });
  const [weightKg, setWeightKg] = useState("70");
  const [sleepHrs, setSleepHrs] = useState("7.5");
  const loaded = useRef(false);

  // Workout interval timer (timestamp-accurate)
  const [intervalSec, setIntervalSec] = useState(45);
  const [endMs, setEndMs] = useState<number | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "wellness-trackers", module_hub: "health" });
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData(JSON.parse(raw) as WellnessState);
    } catch {
      // ignore
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  useEffect(() => {
    if (endMs == null) return;
    const id = setInterval(() => {
      setTick((t) => t + 1);
      if (Date.now() >= endMs) {
        setEndMs(null);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endMs]);

  const remaining = endMs != null ? Math.max(0, Math.ceil((endMs - Date.now()) / 1000)) : intervalSec;
  const todayWater = data.waterMlByDay[today] ?? 0;

  function addWater(ml: number) {
    setData((prev) => ({
      ...prev,
      waterMlByDay: { ...prev.waterMlByDay, [today]: Math.max(0, (prev.waterMlByDay[today] ?? 0) + ml) },
    }));
    trackToolEvent("tool_completed", { tool_slug: "wellness-trackers", module_hub: "health" });
  }

  function logWeight(e: React.FormEvent) {
    e.preventDefault();
    const kg = Number(weightKg);
    if (!Number.isFinite(kg) || kg <= 10 || kg > 350) return;
    setData((prev) => ({ ...prev, weights: [{ date: today, kg }, ...prev.weights].slice(0, 30) }));
    trackToolEvent("tool_completed", { tool_slug: "wellness-trackers", module_hub: "health" });
  }

  function logSleep(e: React.FormEvent) {
    e.preventDefault();
    const hours = Number(sleepHrs);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return;
    setData((prev) => ({ ...prev, sleeps: [{ date: today, hours }, ...prev.sleeps].slice(0, 30) }));
    trackToolEvent("tool_completed", { tool_slug: "wellness-trackers", module_hub: "health" });
  }

  function exportWellness() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contentverse-wellness-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function deleteAllWellness() {
    setData({ waterMlByDay: {}, weights: [], sleeps: [] });
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <Droplets className="h-4 w-4 text-sky-500" /> Daily Water Intake Tracker
            </h2>
            <p className="text-2xl font-bold">{(todayWater / 1000).toFixed(2)} L <span className="text-xs font-normal text-muted-foreground">({todayWater} ml today)</span></p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => addWater(250)}>+250 ml (Glass)</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => addWater(500)}>+500 ml (Bottle)</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => addWater(-250)}>-250 ml</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <h2 className="font-semibold">Workout Interval Timer</h2>
            <p className="font-mono text-3xl font-bold tabular-nums">{remaining} s</p>
            <div className="flex flex-wrap gap-2">
              <Input type="number" min="5" max="600" className="w-24" value={intervalSec} onChange={(e) => { setEndMs(null); setIntervalSec(Math.max(5, Number(e.target.value) || 45)); }} />
              <Button type="button" size="sm" onClick={() => (endMs != null ? setEndMs(null) : setEndMs(Date.now() + intervalSec * 1000))} className="gap-1">
                {endMs != null ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {endMs != null ? "Pause" : "Start"}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setEndMs(null)}>
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <Scale className="h-4 w-4 text-primary" /> Weight Log
            </h2>
            <form onSubmit={logWeight} className="flex gap-2">
              <Input type="number" step="0.1" min="20" max="300" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
              <Button type="submit" size="sm">Log (kg)</Button>
            </form>
            {data.weights.length > 0 && (
              <ul className="max-h-32 overflow-auto text-xs text-muted-foreground space-y-1">
                {data.weights.slice(0, 5).map((w, i) => <li key={i}>{w.date}: <strong>{w.kg} kg</strong></li>)}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4 sm:p-5">
            <h2 className="inline-flex items-center gap-1.5 font-semibold">
              <Moon className="h-4 w-4 text-indigo-400" /> Sleep Log
            </h2>
            <form onSubmit={logSleep} className="flex gap-2">
              <Input type="number" step="0.5" min="1" max="20" value={sleepHrs} onChange={(e) => setSleepHrs(e.target.value)} />
              <Button type="submit" size="sm">Log (hrs)</Button>
            </form>
            {data.sleeps.length > 0 && (
              <ul className="max-h-32 overflow-auto text-xs text-muted-foreground space-y-1">
                {data.sleeps.slice(0, 5).map((s, i) => <li key={i}>{s.date}: <strong>{s.hours} hrs</strong></li>)}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-4 text-xs">
        <span className="text-muted-foreground">
          Privacy: All wellness logs stay strictly in your browser&apos;s local storage and are never sent to our servers. Informational wellness tracking only — not medical advice.
        </span>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={exportWellness}><Download className="mr-1 h-3.5 w-3.5" /> Export JSON</Button>
          <Button type="button" size="sm" variant="ghost" onClick={deleteAllWellness} className="text-destructive"><Trash2 className="mr-1 h-3.5 w-3.5" /> Delete Data</Button>
        </div>
      </div>
    </div>
  );
}
