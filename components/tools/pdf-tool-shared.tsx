"use client";

import { useLocale } from "@/components/i18n/use-dictionary";
import { usePathname } from "next/navigation";
import * as React from "react";
import { AlertCircle, ArrowDown, ArrowUp, FileText, FileUp, ShieldCheck, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { PDF_MAX_BYTES, formatBytes } from "@/lib/tools/pdf-client";
import { clearWorkflowFile, readWorkflowFile, type StoredFileWorkflow } from "@/lib/tools/workflow-handoff";
import { DocumentPreview, DocumentPreviews } from "./document-preview";

export function PdfPrivacyNote() {
  const hi = useLocale() === "hi";
  return (
    <p className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
      <span>
        {hi ? `फ़ाइल आपके ब्राउज़र में प्रोसेस होती है। हर फ़ाइल की अधिकतम सीमा ${formatBytes(PDF_MAX_BYTES)} है।` :
          `Processing happens in your browser. Files are not uploaded to ContentVerse India servers. Max ${formatBytes(PDF_MAX_BYTES)} per file.`}
      </span>
    </p>
  );
}

export function FileList({
  files,
  onRemove,
  onMove,
  disabled,
}: {
  files: File[];
  onRemove: (index: number) => void;
  onMove?: (from: number, to: number) => void;
  disabled?: boolean;
}) {
  const hi = useLocale() === "hi";
  if (!files.length) return null;
  return (
    <ul className="space-y-2">
      {files.map((f, i) => (
        <li
          key={`${f.name}-${f.size}-${i}`}
          className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-sm"
        >
          <span className="min-w-0 truncate">
            {f.name}{" "}
            <span className="text-muted-foreground">({formatBytes(f.size)})</span>
          </span>
          <div className="flex shrink-0 items-center">
            {onMove && files.length > 1 && (
              <>
                <Button
                  type="button" variant="ghost" size="icon"
                  disabled={disabled || i === 0}
                  aria-label={hi ? `${f.name} ऊपर ले जाएँ` : `Move ${f.name} up`}
                  onClick={() => onMove(i, i - 1)}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button" variant="ghost" size="icon"
                  disabled={disabled || i === files.length - 1}
                  aria-label={hi ? `${f.name} नीचे ले जाएँ` : `Move ${f.name} down`}
                  onClick={() => onMove(i, i + 1)}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Button>
              </>
            )}
            <button
              type="button"
              disabled={disabled}
              aria-label={hi ? `${f.name} हटाएँ` : `Remove ${f.name}`}
              onClick={() => onRemove(i)}
              className="grid size-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PdfFilePicker({
  accept,
  multiple,
  files,
  setFiles,
  label,
  hint,
  reorderable = false,
  disabled,
}: {
  accept: string;
  multiple?: boolean;
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  label: string;
  hint?: string;
  reorderable?: boolean;
  disabled?: boolean;
}) {
  const hi = useLocale() === "hi";
  const pathname = usePathname();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  const [handoff, setHandoff] = React.useState<StoredFileWorkflow | null>(null);

  React.useEffect(() => {
    if (files.length > 0 || disabled) {
      setHandoff(null);
      return;
    }
    let cancelled = false;
    void readWorkflowFile(accept, pathname).then((found) => {
      if (!cancelled) setHandoff(found);
    });
    return () => {
      cancelled = true;
    };
  }, [accept, disabled, files.length, pathname]);

  const add = (list: FileList | File[] | null) => {
    if (!list || disabled) return;
    const arr = Array.from(list);
    setFiles((prev) => (multiple ? [...prev, ...arr] : arr.slice(0, 1)));
  };
  const addRef = React.useRef(add);
  addRef.current = add;

  React.useEffect(() => {
    // A file chosen before hydration stays in the input without firing the React change handler.
    const input = inputRef.current;
    const selected = Array.from(input?.files ?? []);
    if (!input || !selected.length || disabled) return;
    input.value = "";
    addRef.current(selected);
  }, [disabled]);

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          setDrag(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "flex min-h-48 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-foreground/20 bg-muted/30 px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          !disabled && "hover:border-foreground/45 hover:bg-muted/55",
          !disabled && drag && "border-foreground/60 bg-muted ring-2 ring-foreground/15",
          disabled && "opacity-60"
        )}
      >
        <span className="grid size-11 place-items-center rounded-xl border bg-card text-foreground shadow-sm" aria-hidden="true">
          <FileUp className="size-5" />
        </span>
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xs text-muted-foreground">
          {hint ?? (hi ? `फ़ाइल चुनें या यहाँ छोड़ें · अधिकतम ${formatBytes(PDF_MAX_BYTES)}` : `Click or drag & drop · max ${formatBytes(PDF_MAX_BYTES)}`)}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        disabled={disabled}
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
      {handoff && files.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs">
          <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
            <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">
              {hi
                ? `पिछले टूल की फ़ाइल उपलब्ध है: ${handoff.name} (${formatBytes(handoff.size)})`
                : `Continue with ${handoff.name} (${formatBytes(handoff.size)}) from previous tool`}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs"
              onClick={() => {
                const file = new File([handoff.blob], handoff.name, { type: handoff.type });
                add([file]);
                setHandoff(null);
              }}
            >
              {hi ? "इस फ़ाइल का उपयोग करें" : "Use this file"}
            </Button>
            <button
              type="button"
              aria-label={hi ? "खारिज करें" : "Dismiss"}
              onClick={() => {
                setHandoff(null);
                void clearWorkflowFile();
              }}
              className="rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <FileList
        files={files}
        disabled={disabled}
        onRemove={(index) => setFiles((prev) => prev.filter((_, i) => i !== index))}
        onMove={reorderable ? (from, to) => setFiles((prev) => {
          if (to < 0 || to >= prev.length || from < 0 || from >= prev.length) return prev;
          const next = [...prev];
          const [file] = next.splice(from, 1);
          next.splice(to, 0, file);
          return next;
        }) : undefined}
      />
      <DocumentPreviews files={files} />
    </div>
  );
}

export function PdfToolCard({
  title,
  children,
  busy,
  error,
  onRun,
  runLabel,
  disabled,
  result,
}: {
  title: string;
  children: React.ReactNode;
  busy: boolean;
  error: string | null;
  onRun: () => void;
  runLabel: string;
  disabled?: boolean;
  result?: Blob | null;
}) {
  const hi = useLocale() === "hi";
  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>{title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <PdfPrivacyNote />
          {children}
          {error ? (
            <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}
          <Button onClick={onRun} loading={busy} disabled={disabled}>
            {busy ? hi ? "प्रोसेस हो रहा है…" : "Working…" : runLabel}
          </Button>
          {result && <DocumentPreview blob={result} result />}
        </CardContent>
      </Card>
    </div>
  );
}
