export type VersieLanguage = "auto" | "en" | "hi";
export type VersieMessage = { role: "user" | "assistant"; content: string };
export type VersieLink = { label: string; href: string; description?: string };
export const MAX_VERSIE_ATTACHMENT_CHARS = 10_000;
export const MAX_VERSIE_MEDIA_BYTES = 512 * 1024;
export const VERSIE_MEDIA_TYPES = {
  ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp",
} as const;
export type VersieMediaType = (typeof VERSIE_MEDIA_TYPES)[keyof typeof VERSIE_MEDIA_TYPES];
export type VersieAttachment = { name: string; text: string } | { name: string; mimeType: VersieMediaType; data: string };

export function versieMediaType(name: string): VersieMediaType | undefined {
  const suffix = name.slice(name.lastIndexOf(".")).toLowerCase();
  return VERSIE_MEDIA_TYPES[suffix as keyof typeof VERSIE_MEDIA_TYPES];
}
export type VersieReply = {
  reply: string;
  links: VersieLink[];
  language: string;
  source: "gemini" | "openai" | "knowledge" | "tool" | "unavailable";
};
export type VersieEvent =
  | { type: "delta"; text: string }
  | { type: "done"; result: VersieReply }
  | { type: "error" };

export function isVersieLink(href: string) {
  return /^\/(?![\/\\])[^\s\\]*$/.test(href);
}

export async function* readStreamLines(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      if (buffer.length > 128_000) throw new Error("Reply stream line too large");
      for (const line of lines) {
        if (line.length > 128_000) throw new Error("Reply stream line too large");
        yield line.trimEnd();
      }
    }
    buffer += decoder.decode();
    if (buffer) yield buffer.trimEnd();
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

/** SSE frames may contain several data fields before their terminating blank line. */
export async function* readEventData(stream: ReadableStream<Uint8Array>) {
  let data = "";
  for await (const line of readStreamLines(stream)) {
    if (!line && data) {
      yield data;
      data = "";
    } else if (line.startsWith("data:")) {
      data += line.slice(5).replace(/^ /, "") + "\n";
      if (data.length > 128_000) throw new Error("Reply event too large");
    }
  }
  if (data) yield data;
}
