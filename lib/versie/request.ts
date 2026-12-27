import { z } from "zod";

import { MAX_VERSIE_ATTACHMENT_CHARS, MAX_VERSIE_MEDIA_BYTES, versieMediaType } from "./protocol";

const MAX_REQUEST_BYTES = 160_000 + Math.ceil(MAX_VERSIE_MEDIA_BYTES / 3) * 4;
const attachmentName = z.string().min(1).max(120).regex(/^[^/\\\u0000-\u001f]+$/u);

const media = z.object({
  name: attachmentName,
  mimeType: z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]),
  data: z.string().min(8).max(Math.ceil(MAX_VERSIE_MEDIA_BYTES / 3) * 4),
}).strict().superRefine((file, ctx) => {
  const bytes = Buffer.from(file.data, "base64");
  const validEncoding = bytes.length <= MAX_VERSIE_MEDIA_BYTES && bytes.toString("base64") === file.data;
  const ascii = (start: number, end: number) => bytes.toString("ascii", start, end);
  const matchesType = {
    "application/pdf": ascii(0, 5) === "%PDF-" && bytes.subarray(-2048).includes(Buffer.from("%%EOF")),
    "image/jpeg": bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])) && bytes.subarray(-2).equals(Buffer.from([255, 217])),
    "image/png": bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && ascii(12, 16) === "IHDR",
    "image/webp": ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP",
  };
  if (!validEncoding || file.mimeType !== versieMediaType(file.name) || !matchesType[file.mimeType]) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid attachment bytes" });
  }
});

export const versieChatFields = {
  versie: z.literal(2).optional(),
  language: z.enum(["auto", "en", "hi"]).optional(),
  dictated: z.boolean().optional(),
  attachment: z.union([
    z.object({
      name: attachmentName.regex(/\.(?:txt|csv|md)$/i),
      text: z.string().min(1).max(MAX_VERSIE_ATTACHMENT_CHARS).refine(text => !text.includes("\u0000") && Boolean(text.trim())),
    }).strict(),
    media,
  ]).optional(),
};

export class ChatRequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function readChatJson(req: Request) {
  if (Number(req.headers.get("content-length")) > MAX_REQUEST_BYTES) {
    throw new ChatRequestError(413, "Chat request too large");
  }
  const reader = req.body?.getReader();
  if (!reader) throw new ChatRequestError(400, "Request body required");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) throw new ChatRequestError(413, "Chat request too large");
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch (error) {
    if (error instanceof ChatRequestError) throw error;
    throw new ChatRequestError(400, "Invalid JSON");
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
