"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

export function FilePicker({ accept, hint, multiple, disabled, label, onFiles }: {
  accept: string;
  hint: string;
  multiple?: boolean;
  disabled: boolean;
  label?: string;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className={`space-y-2 rounded-lg border border-dashed p-4 ${dragging ? "border-primary bg-primary/5" : "border-border"}`}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) onFiles(Array.from(event.dataTransfer.files));
      }}
    >
      <label className="block space-y-2 text-sm font-medium">
        <span>{label ?? (multiple ? "Choose or drop files" : "Choose or drop a file")}</span>
        <Input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            onFiles(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
        />
      </label>
      <p className="text-sm text-muted-foreground">{hint}</p>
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
