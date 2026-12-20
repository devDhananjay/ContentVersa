"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Eye } from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { PdfPagePreview } from "./pdf-page-preview";

const MAX_PREVIEW_BYTES = 25 * 1024 * 1024;

export function DocumentPreview({ blob, name, result }: { blob: Blob; name?: string; result?: boolean }) {
  const hi = useLocale() === "hi";
  const [open, setOpen] = useState(true);
  const filename = name ?? (blob instanceof File ? blob.name : "");
  const isPdf = blob.type === "application/pdf" || (!blob.type && /\.pdf$/i.test(filename));
  const isImage = blob.type.startsWith("image/") || (!blob.type && /\.(jpe?g|png|gif|webp|bmp|svg|heic|tiff?)$/i.test(filename));
  const title = result
    ? hi ? "नतीजे का प्रीव्यू" : "Result preview"
    : hi ? "दस्तावेज़ का प्रीव्यू" : "Document preview";
  if (!isImage && !isPdf) return null;

  return (
    <details open={open} className="group min-w-0 rounded-2xl border bg-muted/20" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <Eye aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 break-words">{title}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
      </summary>
      {open && (
        <div className="space-y-2 border-t p-3">
          {filename && <p className="break-all text-xs text-muted-foreground">{filename}</p>}
          {blob.size > MAX_PREVIEW_BYTES ? (
            <p className="text-sm text-muted-foreground">
              {hi ? "प्रीव्यू के लिए फ़ाइल 25 MB या उससे छोटी होनी चाहिए।" : "Preview is available for files up to 25 MB."}
            </p>
          ) : isPdf ? <PdfPagePreview source={blob} /> : <ImagePreview source={blob} name={filename} />}
        </div>
      )}
    </details>
  );
}

export function DocumentPreviews({ files }: { files: readonly File[] }) {
  const hi = useLocale() === "hi";
  const [selection, setSelection] = useState<File>();
  const file = selection && files.includes(selection) ? selection : files[0];
  if (!file) return null;

  return (
    <div className="space-y-2">
      {files.length > 1 && (
        <label className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{hi ? "प्रीव्यू के लिए फ़ाइल" : "File to preview"}</span>
          <select
            className="min-h-11 min-w-0 max-w-full rounded-lg border bg-card px-3"
            value={files.indexOf(file)}
            onChange={(event) => setSelection(files[Number(event.currentTarget.value)])}
          >
            {files.map((item, index) => (
              <option key={`${index}-${item.name}`} value={index}>{index + 1}. {item.name}</option>
            ))}
          </select>
        </label>
      )}
      <DocumentPreview blob={file} />
    </div>
  );
}

function ImagePreview({ source, name }: { source: Blob; name: string }) {
  const hi = useLocale() === "hi";
  const [resource, setResource] = useState<{ source: Blob; url: string }>();
  const [failed, setFailed] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(source);
    setResource({ source, url });
    return () => URL.revokeObjectURL(url);
  }, [source]);
  const url = resource?.source === source ? resource.url : undefined;
  if (!url) return null;
  if (failed === url) return <p role="status" className="text-sm text-muted-foreground">{hi ? "इस इमेज का प्रीव्यू उपलब्ध नहीं है।" : "This image could not be previewed."}</p>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={name || (hi ? "इमेज का प्रीव्यू" : "Image preview")} onError={() => setFailed(url)} className="mx-auto max-h-80 max-w-full rounded-lg border bg-card object-contain" />
  );
}
