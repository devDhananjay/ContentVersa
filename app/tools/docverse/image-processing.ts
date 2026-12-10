export const IMAGE_TYPES = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
} as const;

export type ImageMime = keyof typeof IMAGE_TYPES;
export type Fit = "contain" | "cover" | "stretch";
type Size = { width: number; height: number };

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_PIXELS = 16_000_000;
const MAX_EDGE = 6000;

export function checkImageSize(width: number, height: number) {
  if (![width, height].every((n) => Number.isInteger(n) && n > 0 && n <= MAX_EDGE) || width * height > MAX_PIXELS) {
    throw new Error("Use dimensions of 1–6000 pixels per side and up to 16 megapixels.");
  }
}

function readHeader(bytes: Uint8Array): (Size & { mime: ImageMime }) | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (offset: number, length: number) => String.fromCharCode(...bytes.subarray(offset, offset + length));

  if (bytes.length >= 24 && bytes[0] === 137 && text(1, 7) === "PNG\r\n\x1a\n" && text(12, 4) === "IHDR") {
    return { mime: "image/png", width: view.getUint32(16), height: view.getUint32(20) };
  }

  if (bytes.length >= 30 && text(0, 4) === "RIFF" && text(8, 4) === "WEBP") {
    const chunk = text(12, 4);
    if (chunk === "VP8X") {
      const uint24 = (i: number) => bytes[i] + (bytes[i + 1] << 8) + (bytes[i + 2] << 16);
      return { mime: "image/webp", width: 1 + uint24(24), height: 1 + uint24(27) };
    }
    if (chunk === "VP8L" && bytes[20] === 0x2f) {
      const bits = view.getUint32(21, true);
      return { mime: "image/webp", width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
    }
    if (chunk === "VP8 " && bytes[23] === 0x9d && bytes[24] === 1 && bytes[25] === 0x2a) {
      return { mime: "image/webp", width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
  }

  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return;
  const sizeMarkers = [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf];
  let position = 2;
  while (position + 3 < bytes.length && bytes[position] === 0xff) {
    while (bytes[position] === 0xff) position++;
    const marker = bytes[position++];
    if (marker === 0xda || marker === 0xd9 || position + 2 > bytes.length) break;
    const length = view.getUint16(position);
    if (length < 2 || position + length > bytes.length) break;
    if (sizeMarkers.includes(marker) && length >= 7) {
      return { mime: "image/jpeg", width: view.getUint16(position + 5), height: view.getUint16(position + 3) };
    }
    position += length;
  }
}

export async function inspectImage(file: File) {
  if (!file.size || file.size > MAX_BYTES) throw new Error("Choose an image up to 12 MB.");
  const header = readHeader(new Uint8Array(await file.arrayBuffer()));
  if (!header) throw new Error("Choose a valid JPG, PNG or WebP image.");
  checkImageSize(header.width, header.height);
  return header;
}

export async function openImage(file: File) {
  const header = await inspectImage(file);
  const bitmap = await createImageBitmap(file.slice(0, file.size, header.mime)).catch(() => {
    throw new Error("This image could not be opened.");
  });
  try {
    checkImageSize(bitmap.width, bitmap.height);
  } catch (error) {
    bitmap.close();
    throw error;
  }
  return bitmap;
}

function sanitizeSvgMarkup(raw: string) {
  if (/<script[\s>]/i.test(raw) || /<foreignObject[\s>]/i.test(raw) || /\son[a-z]+\s*=/i.test(raw) || /javascript:/i.test(raw)) {
    throw new Error("SVG files containing scripts or event handlers are not allowed.");
  }
  return raw;
}

function loadImageElement(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image format could not be decoded in your browser."));
    img.src = url;
  });
}

/** Decode JPG, PNG, WebP, SVG, BMP (or browser-supported image formats) into an ImageBitmap. */
export async function openExtendedImage(file: File): Promise<ImageBitmap> {
  if (!file.size || file.size > MAX_BYTES) throw new Error("Choose an image up to 12 MB.");
  const lower = file.name.toLowerCase();
  if (file.type === "image/svg+xml" || lower.endsWith(".svg")) {
    const raw = sanitizeSvgMarkup(await file.text());
    if (!raw.includes("<svg")) throw new Error("Choose a valid SVG image.");
    const url = URL.createObjectURL(new Blob([raw], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const img = await loadImageElement(url);
      const width = Math.min(MAX_EDGE, Math.max(1, Math.round(img.naturalWidth || 1024)));
      const height = Math.min(MAX_EDGE, Math.max(1, Math.round(img.naturalHeight || 1024)));
      checkImageSize(width, height);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.drawImage(img, 0, 0, width, height);
      const bitmap = await createImageBitmap(canvas);
      canvas.width = 0;
      canvas.height = 0;
      return bitmap;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const isBmp = bytes[0] === 0x42 && bytes[1] === 0x4d;
  if (isBmp || file.type === "image/bmp" || lower.endsWith(".bmp") || lower.endsWith(".tif") || lower.endsWith(".tiff") || lower.endsWith(".heic")) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(url);
      checkImageSize(img.naturalWidth, img.naturalHeight);
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return openImage(file);
}

export function drawImage(
  bitmap: ImageBitmap,
  size: Size,
  fit: Fit,
  background: string | null,
  focus = { x: 0.5, y: 0.5 },
  inset = 0,
  caption = "",
) {
  const { width, height } = size;
  checkImageSize(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image editing is unavailable in this browser.");
  context.imageSmoothingQuality = "high";
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }
  if (caption && Math.min(width, height) < 20) throw new Error("Increase the photo dimensions to fit a caption.");
  const band = caption ? Math.round(height * 0.15) : 0;
  const pictureHeight = height - band;
  const boxWidth = width * (1 - 2 * inset);
  const boxHeight = pictureHeight * (1 - 2 * inset);
  const ratioX = boxWidth / bitmap.width;
  const ratioY = boxHeight / bitmap.height;
  const scale = fit === "contain" ? Math.min(ratioX, ratioY) : Math.max(ratioX, ratioY);
  const drawWidth = fit === "stretch" ? boxWidth : bitmap.width * scale;
  const drawHeight = fit === "stretch" ? boxHeight : bitmap.height * scale;
  context.drawImage(bitmap, (width - drawWidth) * focus.x, (pictureHeight - drawHeight) * focus.y, drawWidth, drawHeight);
  if (band) {
    context.fillStyle = "#fff";
    context.fillRect(0, pictureHeight, width, band);
    context.fillStyle = "#111";
    context.font = `${Math.max(1, Math.floor(band * 0.45))}px sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(caption, width / 2, pictureHeight + band / 2, width * 0.9);
  }
  return canvas;
}

async function encode(canvas: HTMLCanvasElement, type: ImageMime, quality: number) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  if (blob?.type !== type) throw new Error(`This browser cannot export ${IMAGE_TYPES[type]}. Choose a different format.`);
  return blob;
}

export async function encodeImage(
  canvas: HTMLCanvasElement,
  type: ImageMime,
  quality: number,
  maxBytes?: number,
  minBytes = 0,
) {
  const original = await encode(canvas, type, quality);
  if (maxBytes == null || original.size <= maxBytes || type === "image/png") return original;

  let floor = 0;
  let ceiling = quality;
  let best = await encode(canvas, type, floor);
  if (best.size > maxBytes) return best;

  for (let step = 0; step < 8; step++) {
    const attempt = (floor + ceiling) / 2;
    const blob = await encode(canvas, type, attempt);
    if (blob.size <= maxBytes) {
      if (blob.size >= minBytes || best.size < minBytes) best = blob;
      floor = attempt;
    } else {
      ceiling = attempt;
    }
  }
  return best;
}

export async function makePhotoSheet(
  blob: Blob,
  widthMm: number,
  heightMm: number,
  paper: "a4" | "4x6" = "a4",
  maxCopies?: number,
) {
  const { PDFDocument } = await import("pdf-lib");
  const unit = 72 / 25.4;
  const pageWidth = (paper === "4x6" ? 101.6 : 210) * unit;
  const pageHeight = (paper === "4x6" ? 152.4 : 297) * unit;
  const width = widthMm * unit;
  const height = heightMm * unit;
  const margin = (paper === "4x6" ? 4 : 10) * unit;
  const gap = 3 * unit;
  const cols = Math.floor((pageWidth - 2 * margin + gap) / (width + gap));
  const rows = Math.floor((pageHeight - 2 * margin + gap) / (height + gap));
  if (!cols || !rows || rows * cols > 200) {
    throw new Error(`Choose a photo size that fits between 1 and 200 copies on a ${paper.toUpperCase()} sheet.`);
  }
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([pageWidth, pageHeight]);
  const photo = await pdf.embedJpg(await blob.arrayBuffer());
  const limit = maxCopies && maxCopies > 0 ? Math.min(maxCopies, rows * cols) : rows * cols;
  let placed = 0;
  for (let row = 0; row < rows && placed < limit; row++) {
    for (let col = 0; col < cols && placed < limit; col++) {
      page.drawImage(photo, {
        x: margin + col * (width + gap),
        y: pageHeight - margin - height - row * (height + gap),
        width,
        height,
      });
      placed++;
    }
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}

export async function makeA4Sheet(blob: Blob, widthMm: number, heightMm: number) {
  return makePhotoSheet(blob, widthMm, heightMm, "a4");
}

export type ParsedImageMetadata = {
  mime: string;
  width: number;
  height: number;
  sizeBytes: number;
  hasExif: boolean;
  hasGps: boolean;
  tags: Array<{ name: string; value: string }>;
};

export async function parseImageMetadata(file: File): Promise<ParsedImageMetadata> {
  const header = await inspectImage(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const tags: Array<{ name: string; value: string }> = [];
  let hasExif = false;
  let hasGps = false;

  if (header.mime === "image/jpeg") {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let pos = 2;
    while (pos + 4 < bytes.length && bytes[pos] === 0xff) {
      const marker = bytes[pos + 1];
      if (marker === 0xda || marker === 0xd9) break;
      const len = view.getUint16(pos + 2);
      if (len < 2 || pos + 2 + len > bytes.length) break;
      if (marker === 0xe1) {
        const sig = String.fromCharCode(...bytes.subarray(pos + 4, pos + 10));
        if (sig === "Exif\0\0") {
          hasExif = true;
          const tiffStart = pos + 10;
          const little = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
          const ifdOffset = view.getUint32(tiffStart + 4, little);
          const ifdPos = tiffStart + ifdOffset;
          if (ifdPos + 2 < bytes.length) {
            const count = view.getUint16(ifdPos, little);
            const TAG_NAMES: Record<number, string> = {
              0x010f: "Camera Make",
              0x0110: "Camera Model",
              0x0112: "Orientation",
              0x0131: "Software",
              0x0132: "Date/Time",
              0x8825: "GPS Data",
            };
            for (let i = 0; i < Math.min(count, 40); i++) {
              const entry = ifdPos + 2 + i * 12;
              if (entry + 12 > bytes.length) break;
              const tag = view.getUint16(entry, little);
              const type = view.getUint16(entry + 2, little);
              const numVals = view.getUint32(entry + 4, little);
              if (tag === 0x8825) {
                hasGps = true;
                tags.push({ name: "GPS IFD", value: "Present (location coordinates embedded)" });
              } else if (TAG_NAMES[tag]) {
                if (type === 2 && numVals > 0 && numVals < 128) {
                  const strOff = numVals <= 4 ? entry + 8 : tiffStart + view.getUint32(entry + 8, little);
                  if (strOff + numVals <= bytes.length) {
                    const txt = String.fromCharCode(...bytes.subarray(strOff, strOff + numVals - 1)).trim();
                    if (txt) tags.push({ name: TAG_NAMES[tag], value: txt });
                  }
                } else if (type === 3 && numVals === 1) {
                  tags.push({ name: TAG_NAMES[tag], value: String(view.getUint16(entry + 8, little)) });
                }
              }
            }
          }
        } else if (sig.startsWith("http:/")) {
          hasExif = true;
          tags.push({ name: "XMP Metadata", value: "Present" });
        }
      }
      pos += 2 + len;
    }
  } else if (header.mime === "image/png") {
    let pos = 8;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    while (pos + 8 < bytes.length) {
      const len = view.getUint32(pos);
      const chunk = String.fromCharCode(...bytes.subarray(pos + 4, pos + 8));
      if (chunk === "eXIf" || chunk === "tEXt" || chunk === "iTXt") {
        hasExif = true;
        tags.push({ name: `PNG ${chunk}`, value: `${len} bytes` });
      }
      if (chunk === "IEND") break;
      pos += 12 + len;
    }
  }

  return {
    mime: header.mime,
    width: header.width,
    height: header.height,
    sizeBytes: file.size,
    hasExif,
    hasGps,
    tags,
  };
}

export function drawEditedImage(bitmap: ImageBitmap, options: {
  rotation: number;
  flipX: boolean;
  flipY: boolean;
  brightness: number;
  contrast: number;
  blur?: number;
  watermark?: string;
  watermarkPosition?: "bottom-right" | "center" | "tiled";
  watermarkOpacity?: number;
  background: string | null;
}) {
  const {
    rotation,
    flipX,
    flipY,
    brightness,
    contrast,
    blur = 0,
    watermark = "",
    watermarkPosition = "bottom-right",
    watermarkOpacity = 35,
    background,
  } = options;
  const swap = rotation % 180 !== 0;
  const canvas = document.createElement("canvas");
  canvas.width = swap ? bitmap.height : bitmap.width;
  canvas.height = swap ? bitmap.width : bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image editing is unavailable in this browser.");

  context.save();
  if (blur > 0) context.filter = `blur(${Math.min(20, Math.max(0, blur))}px)`;
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(rotation * Math.PI / 180);
  context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  context.restore();

  if (brightness !== 100 || contrast !== 100) {
    const { width, height } = canvas;
    const pixels = context.getImageData(0, 0, width, height);
    const scale = brightness * contrast / 10_000;
    const offset = 127.5 * (1 - contrast / 100);
    for (let index = 0; index < pixels.data.length; index += 4) {
      pixels.data[index] = pixels.data[index] * scale + offset;
      pixels.data[index + 1] = pixels.data[index + 1] * scale + offset;
      pixels.data[index + 2] = pixels.data[index + 2] * scale + offset;
    }
    context.putImageData(pixels, 0, 0);
  }

  if (background) {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "source-over";
  }

  const label = watermark.trim();
  if (label) {
    const fontSize = Math.max(14, Math.round(Math.min(canvas.width, canvas.height) * 0.05));
    context.save();
    context.font = `600 ${fontSize}px sans-serif`;
    context.fillStyle = `rgba(255, 255, 255, ${Math.min(1, Math.max(0.05, watermarkOpacity / 100))})`;
    context.strokeStyle = `rgba(15, 23, 42, ${Math.min(0.8, Math.max(0.05, watermarkOpacity / 100))})`;
    context.lineWidth = Math.max(1, Math.round(fontSize * 0.08));
    if (watermarkPosition === "tiled") {
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate(-Math.PI / 6);
      const stepX = Math.max(180, fontSize * (label.length * 0.7 + 3));
      const stepY = Math.max(90, fontSize * 3.5);
      for (let y = -canvas.height; y <= canvas.height; y += stepY) {
        for (let x = -canvas.width; x <= canvas.width; x += stepX) {
          context.strokeText(label, x, y);
          context.fillText(label, x, y);
        }
      }
    } else if (watermarkPosition === "center") {
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.strokeText(label, canvas.width / 2, canvas.height / 2, canvas.width * 0.86);
      context.fillText(label, canvas.width / 2, canvas.height / 2, canvas.width * 0.86);
    } else {
      const pad = Math.max(12, Math.round(fontSize * 0.75));
      context.textAlign = "right";
      context.textBaseline = "bottom";
      context.strokeText(label, canvas.width - pad, canvas.height - pad, canvas.width * 0.8);
      context.fillText(label, canvas.width - pad, canvas.height - pad, canvas.width * 0.8);
    }
    context.restore();
  }
  return canvas;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Write JPEG JFIF or PNG pHYs DPI metadata into an encoded image Blob. */
export async function embedImageDpi(blob: Blob, dpi: number): Promise<Blob> {
  const targetDpi = Math.min(2400, Math.max(36, Math.round(dpi)));
  if (blob.type === "image/jpeg") {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff && bytes[3] === 0xe0 && bytes[6] === 0x4a && bytes[7] === 0x46 && bytes[8] === 0x49 && bytes[9] === 0x46) {
      const out = new Uint8Array(bytes);
      out[13] = 1; // dots per inch
      out[14] = (targetDpi >> 8) & 0xff;
      out[15] = targetDpi & 0xff;
      out[16] = (targetDpi >> 8) & 0xff;
      out[17] = targetDpi & 0xff;
      return new Blob([out], { type: "image/jpeg" });
    }
    const app0 = new Uint8Array([
      0xff, 0xe0, 0x00, 0x10,
      0x4a, 0x46, 0x49, 0x46, 0x00,
      0x01, 0x01, 0x01,
      (targetDpi >> 8) & 0xff, targetDpi & 0xff,
      (targetDpi >> 8) & 0xff, targetDpi & 0xff,
      0x00, 0x00,
    ]);
    const out = new Uint8Array(bytes.length + app0.length);
    out.set(bytes.subarray(0, 2), 0);
    out.set(app0, 2);
    out.set(bytes.subarray(2), 2 + app0.length);
    return new Blob([out], { type: "image/jpeg" });
  }
  if (blob.type === "image/png") {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (bytes.length < 33) return blob;
    const ppm = Math.round(targetDpi / 0.0254);
    const chunk = new Uint8Array(21);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, 9);
    chunk[4] = 0x70; chunk[5] = 0x48; chunk[6] = 0x59; chunk[7] = 0x73; // pHYs
    view.setUint32(8, ppm);
    view.setUint32(12, ppm);
    chunk[16] = 1; // meter
    view.setUint32(17, crc32(chunk.subarray(4, 17)));
    const insertAt = 33; // right after IHDR
    const out = new Uint8Array(bytes.length + chunk.length);
    out.set(bytes.subarray(0, insertAt), 0);
    out.set(chunk, insertAt);
    out.set(bytes.subarray(insertAt), insertAt + chunk.length);
    return new Blob([out], { type: "image/png" });
  }
  return blob;
}

export function cropBitmap(
  bitmap: ImageBitmap,
  area: { x: number; y: number; width: number; height: number },
  outputSize?: { width: number; height: number },
) {
  const sx = Math.max(0, Math.round(area.x));
  const sy = Math.max(0, Math.round(area.y));
  const sw = Math.max(1, Math.min(bitmap.width - sx, Math.round(area.width)));
  const sh = Math.max(1, Math.min(bitmap.height - sy, Math.round(area.height)));
  const dw = outputSize?.width ? Math.round(outputSize.width) : sw;
  const dh = outputSize?.height ? Math.round(outputSize.height) : sh;
  checkImageSize(dw, dh);
  const canvas = document.createElement("canvas");
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvas;
}

/** Edge-connected flood-fill or global color distance removal for uniform backgrounds. */
export function removeSolidBackground(
  bitmap: ImageBitmap,
  options: { tolerance: number; edgeOnly: boolean; replacement: string | null },
) {
  checkImageSize(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.drawImage(bitmap, 0, 0);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = img;
  const sampleOffsets = [0, (width - 1) * 4, ((height - 1) * width) * 4, ((height * width) - 1) * 4];
  let refR = 0, refG = 0, refB = 0, opaqueSamples = 0;
  for (const off of sampleOffsets) {
    if (data[off + 3] > 10) {
      refR += data[off]; refG += data[off + 1]; refB += data[off + 2];
      opaqueSamples++;
    }
  }
  if (opaqueSamples > 0) {
    refR /= opaqueSamples; refG /= opaqueSamples; refB /= opaqueSamples;
  } else {
    refR = 255; refG = 255; refB = 255;
  }
  const maxDistSq = Math.pow(Math.max(5, options.tolerance) * 2.55, 2) * 3;
  const isBg = (idx: number) => {
    const p = idx * 4;
    if (data[p + 3] <= 10) return true;
    const dr = data[p] - refR;
    const dg = data[p + 1] - refG;
    const db = data[p + 2] - refB;
    return dr * dr + dg * dg + db * db <= maxDistSq;
  };

  if (options.edgeOnly) {
    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0, tail = 0;
    const push = (idx: number) => {
      if (!visited[idx] && isBg(idx)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };
    for (let x = 0; x < width; x++) {
      push(x);
      push((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
      push(y * width);
      push(y * width + (width - 1));
    }
    while (head < tail) {
      const cur = queue[head++];
      data[cur * 4 + 3] = 0;
      const x = cur % width;
      const y = (cur - x) / width;
      if (x > 0) push(cur - 1);
      if (x + 1 < width) push(cur + 1);
      if (y > 0) push(cur - width);
      if (y + 1 < height) push(cur + width);
    }
  } else {
    for (let i = 0; i < width * height; i++) {
      if (isBg(i)) data[i * 4 + 3] = 0;
    }
  }

  ctx.putImageData(img, 0, 0);
  if (options.replacement) {
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = options.replacement;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
  }
  return canvas;
}
