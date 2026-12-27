"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileUp,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GlassSelect } from "@/components/ui/glass-select";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type {
  InteractiveFileInfo,
  InteractiveOutput,
  InteractiveToolDef,
} from "@/lib/tools/interactive-types";

export function InteractiveUtilityWorkbench({
  tool,
}: {
  tool: InteractiveToolDef;
}) {
  const initialOptions = useMemo(() => {
    const out: Record<string, string | number | boolean> = {};
    for (const opt of tool.options ?? []) out[opt.id] = opt.defaultValue;
    return out;
  }, [tool.options]);

  const [input, setInput] = useState(tool.defaultInput);
  const [secondaryInput, setSecondaryInput] = useState(tool.defaultSecondaryInput ?? "");
  const [options, setOptions] = useState<Record<string, string | number | boolean>>(initialOptions);
  const [fileInfo, setFileInfo] = useState<InteractiveFileInfo | undefined>(undefined);
  const [result, setResult] = useState<InteractiveOutput>({});
  const [copied, setCopied] = useState(false);
  const [playingTone, setPlayingTone] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const openedRef = useRef(false);

  useEffect(() => {
    if (!openedRef.current) {
      openedRef.current = true;
      trackToolEvent("tool_opened", { tool_slug: tool.slug });
    }
  }, [tool.slug]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve(
      tool.process({ input, secondaryInput, options, fileInfo })
    )
      .then((out) => {
        if (!cancelled) setResult(out);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult({
            error: err instanceof Error ? err.message : "Could not process input.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [tool, input, secondaryInput, options, fileInfo]);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (!result.outputText) return;
    try {
      await navigator.clipboard.writeText(result.outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }, [result.outputText]);

  const handleDownload = useCallback(() => {
    if (!result.outputText) return;
    const blob = new Blob([result.outputText], {
      type: result.downloadMime ?? "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.downloadFileName ?? `${tool.slug}-output.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [result.outputText, result.downloadFileName, result.downloadMime, tool.slug]);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const slice = file.slice(0, 65536);
      const headerText = await slice.text();
      setFileInfo({ name: file.name, size: file.size, type: file.type, headerText });
    },
    []
  );

  const toggleTone = useCallback(() => {
    if (playingTone) {
      try {
        oscRef.current?.stop();
      } catch {
        // ignore
      }
      oscRef.current = null;
      setPlayingTone(false);
      return;
    }
    const freq = Math.max(20, Math.min(20000, Number(options.frequency ?? 440)));
    const wave = String(options.waveform ?? "sine") as OscillatorType;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = audioCtxRef.current ?? new Ctx();
    audioCtxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
    setPlayingTone(true);
  }, [playingTone, options]);

  return (
    <div className="space-y-4">
      <Card className="border-border/70 bg-card/90 shadow-sm">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-foreground">{tool.inputLabel}</span>
            <div className="flex flex-wrap items-center gap-2">
              {tool.exampleInput && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setInput(tool.exampleInput ?? "")}
                  className="h-8 gap-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Load example
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setInput("");
                  setSecondaryInput("");
                  setFileInfo(undefined);
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setInput(tool.defaultInput);
                  setSecondaryInput(tool.defaultSecondaryInput ?? "");
                  setOptions(initialOptions);
                  setFileInfo(undefined);
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>

          {tool.acceptFile && (
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border/80 bg-muted/30 px-4 py-3 text-sm hover:border-primary/50">
              <FileUp className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">
                {fileInfo
                  ? `${fileInfo.name} (${(fileInfo.size / 1024).toFixed(1)} KB)`
                  : "Select a local file to inspect (stays 100% in your browser)"}
              </span>
              <input
                type="file"
                accept={tool.acceptFile}
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          )}

          {tool.options && tool.options.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tool.options.map((opt) => (
                <div key={opt.id} className="space-y-1.5">
                  <label className="block text-xs font-medium text-muted-foreground">
                    {opt.label}
                  </label>
                  {opt.type === "select" ? (
                    <GlassSelect
                      value={String(options[opt.id] ?? opt.defaultValue)}
                      onChange={(e) => setOptions((p) => ({ ...p, [opt.id]: e.target.value }))}
                    >
                      {(opt.options ?? []).map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </GlassSelect>
                  ) : opt.type === "checkbox" ? (
                    <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-border/70 bg-background/60 px-3 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(options[opt.id])}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, [opt.id]: e.target.checked }))
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      <span>Enabled</span>
                    </label>
                  ) : (
                    <Input
                      type={opt.type === "number" ? "number" : "text"}
                      value={String(options[opt.id] ?? "")}
                      min={opt.min}
                      max={opt.max}
                      step={opt.step}
                      placeholder={opt.placeholder}
                      onChange={(e) =>
                        setOptions((p) => ({
                          ...p,
                          [opt.id]: opt.type === "number" ? Number(e.target.value) : e.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {tool.supportsTonePlayer && (
            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={toggleTone}
                variant={playingTone ? "destructive" : "default"}
                className="gap-2"
              >
                {playingTone ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playingTone ? "Stop Test Tone" : "Play Test Tone"}
              </Button>
            </div>
          )}

          <div className={tool.secondaryInputLabel ? "grid gap-4 md:grid-cols-2" : ""}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tool.inputPlaceholder}
              rows={7}
              aria-label={tool.inputLabel}
              className="w-full rounded-lg border border-border/70 bg-background/70 p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {tool.secondaryInputLabel && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  {tool.secondaryInputLabel}
                </label>
                <textarea
                  value={secondaryInput}
                  onChange={(e) => setSecondaryInput(e.target.value)}
                  placeholder={tool.secondaryInputPlaceholder}
                  rows={7}
                  aria-label={tool.secondaryInputLabel}
                  className="w-full rounded-lg border border-border/70 bg-background/70 p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {result.error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {result.error}
        </div>
      )}

      {result.metrics && result.metrics.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {result.metrics.map((m, idx) => (
            <Card
              key={`${m.label}-${idx}`}
              className={
                m.highlight
                  ? "border-primary/40 bg-primary/5"
                  : "border-border/70 bg-card/90"
              }
            >
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground">{m.label}</div>
                <div className="mt-1 break-words text-lg font-semibold text-foreground">
                  {m.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {result.previewSvg && (
        <Card className="border-border/70 bg-card/90">
          <CardContent className="flex flex-col items-center gap-3 p-4">
            <div className="text-xs font-medium text-muted-foreground">Live SVG Preview</div>
            <div
              className="max-w-full overflow-auto rounded border border-border/60 bg-white p-2"
              dangerouslySetInnerHTML={{ __html: result.previewSvg }}
            />
          </CardContent>
        </Card>
      )}

      {result.outputText !== undefined && (
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardContent className="space-y-3 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">Output</span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  disabled={!result.outputText}
                  className="h-8 gap-1.5 text-xs"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  disabled={!result.outputText}
                  className="h-8 gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
              </div>
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border/70 bg-muted/40 p-3 font-mono text-xs sm:text-sm text-foreground">
              {result.outputText || "—"}
            </pre>
            {result.note && (
              <p className="text-xs text-muted-foreground">{result.note}</p>
            )}
          </CardContent>
        </Card>
      )}

      {result.breakdown && result.breakdown.length > 0 && (
        <Card className="border-border/70 bg-card/90">
          <CardContent className="p-4 sm:p-6">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Breakdown</h3>
            <div className="divide-y divide-border/60 text-sm">
              {result.breakdown.map((row, idx) => (
                <div key={`${row.label}-${idx}`} className="flex justify-between gap-4 py-2">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="text-right font-medium text-foreground">{row.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
