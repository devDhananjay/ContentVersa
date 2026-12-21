"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TextResult } from "../text/text-result";
import { downloadName, FilePicker, useObjectUrl } from "./file-controls";
import { inspectImage, openImage } from "./image-processing";

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_TEXT = Math.ceil(MAX_BYTES / 3) * 4 + 4000;

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The image could not be encoded."));
    reader.readAsDataURL(blob);
  });
}

async function fromBase64(input: string) {
  const text = input.trim();
  const declared = /^data:(image\/(?:jpeg|png|webp));base64,/i.exec(text);
  const encoded = text.slice(declared?.[0].length ?? 0).replace(/\s+/g, "");
  if (!encoded || encoded.length > MAX_TEXT || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new Error("Enter a JPG, PNG or WebP Base64 string up to 3 MB decoded.");
  }
  let decoded: string;
  try {
    decoded = atob(encoded);
  } catch {
    throw new Error("This Base64 string is invalid.");
  }
  if (decoded.length > MAX_BYTES) throw new Error("The decoded image must be 3 MB or smaller.");
  const file = new File([Uint8Array.from(decoded, (character) => character.charCodeAt(0))], "decoded-image");
  const { mime } = await inspectImage(file);
  if (declared && declared[1].toLowerCase() !== mime) throw new Error("The declared format does not match the image.");
  const bitmap = await openImage(file);
  bitmap.close();
  return file.slice(0, file.size, mime);
}

export function ImageBase64() {
  const [decode, setDecode] = useState(false);
  const [input, setInput] = useState("");
  const [source, setSource] = useState<File>();
  const [textResult, setTextResult] = useState("");
  const [bitmapResult, setBitmapResult] = useState<Blob | null>(null);
  const [name, setName] = useState("decoded-image");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = useObjectUrl(bitmapResult);

  function clearResult() {
    setTextResult("");
    setBitmapResult(null);
    setError("");
  }

  async function convert() {
    clearResult();
    setBusy(true);
    try {
      if (decode) {
        setBitmapResult(await fromBase64(input));
      } else if (source) {
        if (source.size > MAX_BYTES) throw new Error("Choose an image up to 3 MB.");
        const { mime } = await inspectImage(source);
        const bitmap = await openImage(source);
        bitmap.close();
        setTextResult(await toDataUrl(source.slice(0, source.size, mime)));
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  }

  function extension(mime: string) {
    return mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void convert(); }}>
          <fieldset className="space-y-4" disabled={busy}>
            <label className="block max-w-sm space-y-2 text-sm font-medium">
              <span>Conversion</span>
              <GlassSelect aria-label="Conversion" value={decode ? "decode" : "encode"} className="h-10 w-full px-3" onChange={(event) => {
                setDecode(event.target.value === "decode");
                clearResult();
              }}>
                <option value="encode">Image to Base64</option>
                <option value="decode">Base64 to image</option>
              </GlassSelect>
            </label>
            {decode ? (
              <label className="block space-y-2 text-sm font-medium">
                <span>Base64 data</span>
                <Textarea rows={7} maxLength={MAX_TEXT} value={input} onChange={(event) => { setInput(event.target.value); clearResult(); }} required spellCheck={false} />
              </label>
            ) : (
              <FilePicker accept="image/jpeg,image/png,image/webp" hint={source?.name ?? "One JPG, PNG or WebP image up to 3 MB."} disabled={busy} preview={source} onFiles={(files) => {
                clearResult();
                setSource(files.length === 1 ? files[0] : undefined);
                if (files.length > 1) setError("Choose one image.");
              }} />
            )}
            <div className="flex gap-2">
              <Button type="submit" loading={busy} disabled={decode ? !input.trim() : !source}>Convert</Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => { setInput(""); setSource(undefined); clearResult(); }}>Reset</Button>
            </div>
          </fieldset>
        </form>
        {busy && <p role="status" className="text-sm text-muted-foreground">Converting image</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {textResult && <TextResult value={textResult} />}
        {url && bitmapResult && (
          <section className="space-y-3" aria-label="Decoded image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Decoded image preview" className="max-h-64 max-w-full rounded-lg border object-contain" />
            <label className="block space-y-2 text-sm font-medium"><span>Download filename</span><Input maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
            <Button asChild><a href={url} download={downloadName(name, extension(bitmapResult.type))}>Download decoded image</a></Button>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
