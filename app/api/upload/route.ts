import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage/save-upload";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

type AllowedRaster = "image/png" | "image/jpeg" | "image/webp" | "image/gif" | "image/avif";

const MIME_TO_EXT: Record<AllowedRaster, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

function detectRasterMime(buf: Buffer): AllowedRaster | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // GIF87a / GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return "image/gif";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // AVIF: ....ftypavif / ....ftypavis
  if (
    buf.subarray(4, 8).toString("ascii") === "ftyp" &&
    /^(avif|avis)$/i.test(buf.subarray(8, 12).toString("ascii"))
  ) {
    return "image/avif";
  }
  return null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to upload images." }, { status: 401 });
  }

  const ip = clientIpFromRequest(req);
  const limit = await checkRateLimitAsync(`upload:${user.sub}:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided in `file` field" },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 5 MB" },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectRasterMime(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: "Unsupported or invalid image file. Use PNG, JPEG, WebP, GIF or AVIF." },
        { status: 415 },
      );
    }

    const ext = MIME_TO_EXT[detected];
    const filename = `${Date.now().toString(36)}-${randomUUID().slice(0, 12)}.${ext}`;

    const { url } = await saveUploadedImage(buffer, filename, detected);
    return NextResponse.json({ ok: true, url, size: buffer.length, type: detected });
  } catch (err) {
    console.error("[upload] failed", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 },
    );
  }
}
