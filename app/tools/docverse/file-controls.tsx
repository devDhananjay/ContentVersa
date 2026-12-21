"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { cn } from "@/lib/utils";
import { DocumentPreviews } from "@/components/tools/document-preview";

export function FilePicker({ accept, hint, multiple, disabled, label, onFiles, preview, loading = false }: {
  accept: string;
  hint: string;
  multiple?: boolean;
  disabled: boolean;
  label?: string;
  onFiles: (files: File[]) => void;
  preview?: File | readonly File[] | null;
  loading?: boolean;
}) {
  const id = useId();
  const hi = useLocale() === "hi";
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;

  useEffect(() => {
    // A file chosen before hydration stays in the input without firing the React change handler.
    const input = inputRef.current;
    const files = Array.from(input?.files ?? []);
    if (!input || !files.length || disabled) return;
    input.value = "";
    onFilesRef.current(files);
  }, [disabled]);
  const prompt = label ?? (hi
    ? (multiple ? "फ़ाइलें चुनें या यहाँ छोड़ें" : "फ़ाइल चुनें या यहाँ छोड़ें")
    : (multiple ? "Choose or drop files" : "Choose or drop a file"));

  return (
    <div className="min-w-0 space-y-3">
      <div
        className={cn(
          "relative flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-foreground/20 bg-muted/30 px-4 py-4 text-center transition-colors sm:min-h-48 sm:py-6 focus-within:ring-2 focus-within:ring-ring",
          !disabled && "hover:border-foreground/45 hover:bg-muted/55",
          !disabled && dragging && "border-foreground/60 bg-muted ring-2 ring-foreground/15",
          disabled && "opacity-60",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) onFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-label={prompt}
          aria-describedby={`${id}-hint`}
          className="sr-only"
          onChange={(event) => {
            onFiles(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
        />
        <span className="grid size-11 place-items-center rounded-xl border bg-card text-foreground shadow-sm" aria-hidden="true">
          {loading ? <LoaderCircle className="size-5 motion-safe:animate-spin" /> : <Upload className="size-5" />}
        </span>
        <label htmlFor={id} className={cn("font-semibold after:absolute after:inset-0 after:rounded-2xl", !disabled && "cursor-pointer")}>
          {prompt}
        </label>
        <p id={`${id}-hint`} className="max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">{hint}</p>
        {loading && <p role="status" className="text-sm font-medium">{hi ? "फ़ाइल पढ़ी जा रही है…" : "Reading file…"}</p>}
      </div>
      {preview && <DocumentPreviews files={preview instanceof File ? [preview] : preview} />}
    </div>
  );
}

export function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} bytes` : `${(bytes / 1024).toFixed(1)} KB`;
}

export function downloadName(name: string, extension: string) {
  const cleaned = name.trim().replace(/\.[a-z0-9]{1,5}$/i, "").replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").slice(0, 100);
  return `${cleaned || "contentverse"}.${extension}`;
}

export function useObjectUrl(blob: Blob | null) {
  const [resource, setResource] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setResource({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return resource?.blob === blob ? resource?.url : undefined;
}
