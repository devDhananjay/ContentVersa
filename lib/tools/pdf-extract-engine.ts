import { decodePDFRawStream, PDFArray, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";

export const MAX_PDF_EXTRACT_PAGES = 100;
export const MAX_PDF_EXTRACT_CHARS = 500_000;
export class PdfInputError extends Error {}

function decodePdfLiteral(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function decodeHexString(hex: string): string {
  const clean = hex.replace(/\s+/g, "");
  if (!clean.length || clean.length % 2 !== 0) return "";
  // Handle UTF-16BE BOM or ASCII/Latin bytes (StandardFonts use 2-byte or 1-byte glyphs)
  let out = "";
  const isUtf16ZeroPadded = clean.length >= 4 && clean.slice(0, 2) === "00";
  const step = isUtf16ZeroPadded ? 4 : 2;
  for (let i = 0; i + step <= clean.length; i += step) {
    const code = Number.parseInt(clean.slice(i, i + step), 16);
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
    else if (code === 10 || code === 13) out += "\n";
  }
  return out;
}

function extractTextOperatorsFromStream(content: string): string {
  const chunks: string[] = [];
  // Match BT ... ET text blocks or standalone Tj/TJ operators
  const tokenRe = /\(((?:\\.|[^\\)])*)\)\s*Tj|<([0-9A-Fa-f\s]+)>\s*Tj|\[((?:\\.|[^\]])*)\]\s*TJ/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(content)) !== null) {
    if (m[1] !== undefined) {
      chunks.push(decodePdfLiteral(m[1]));
    } else if (m[2] !== undefined) {
      chunks.push(decodeHexString(m[2]));
    } else if (m[3] !== undefined) {
      const innerRe = /\(((?:\\.|[^\\)])*)\)|<([0-9A-Fa-f\s]+)>/g;
      let im: RegExpExecArray | null;
      let line = "";
      while ((im = innerRe.exec(m[3])) !== null) {
        line += im[1] !== undefined ? decodePdfLiteral(im[1]) : decodeHexString(im[2] || "");
      }
      if (line) chunks.push(line);
    }
  }
  return chunks.join(" ").replace(/\s+/g, " ").trim();
}

async function extractViaPdfParse(buffer: Buffer): Promise<{ text: string; pages: number } | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
      data: Buffer,
      opts?: { max?: number },
    ) => Promise<{ text?: string; numpages?: number }>;
    const parsed = await pdfParse(buffer, { max: MAX_PDF_EXTRACT_PAGES });
    const text = String(parsed.text || "")
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, MAX_PDF_EXTRACT_CHARS);
    return text ? { text, pages: Number(parsed.numpages) || 0 } : null;
  } catch {
    return null;
  }
}

async function extractViaPdfLibStreams(buffer: Buffer): Promise<{ text: string; pages: number } | null> {
  const doc = await PDFDocument.load(buffer, { throwOnInvalidObject: false, updateMetadata: false });
  const pages = doc.getPages();
  if (pages.length > MAX_PDF_EXTRACT_PAGES) {
    throw new PdfInputError(`Choose a PDF with at most ${MAX_PDF_EXTRACT_PAGES} pages.`);
  }
  const pageTexts: string[] = [];
  for (const page of pages) {
    const contents = page.node.get(PDFName.of("Contents"));
    const refs = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    const streams: string[] = [];
    for (const ref of refs) {
      const looked = doc.context.lookup(ref);
      if (looked instanceof PDFRawStream) {
        const bytes = decodePDFRawStream(looked).decode();
        streams.push(Buffer.from(bytes).toString("latin1"));
      }
    }
    const extracted = extractTextOperatorsFromStream(streams.join("\n"));
    if (extracted) pageTexts.push(extracted);
  }
  const text = pageTexts.join("\n\n").trim().slice(0, MAX_PDF_EXTRACT_CHARS);
  return text ? { text, pages: pages.length } : null;
}

export async function extractSelectablePdfText(buffer: Buffer): Promise<{ text: string; pages: number } | null> {
  // Verify page count and readability first with pdf-lib to bound parser work and reject encrypted/corrupt files
  let pageCount = 0;
  try {
    const doc = await PDFDocument.load(buffer, { throwOnInvalidObject: true, updateMetadata: false });
    pageCount = doc.getPageCount();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (/encrypt|password/i.test(msg)) {
      throw new PdfInputError("This PDF is password-protected. Unlock it with an authorized tool before extracting text.");
    }
    throw new PdfInputError("The PDF is corrupted or cannot be parsed.");
  }

  if (pageCount < 1 || pageCount > MAX_PDF_EXTRACT_PAGES) {
    throw new PdfInputError(`Choose a PDF with 1 to ${MAX_PDF_EXTRACT_PAGES} pages.`);
  }

  const viaPdfParse = await extractViaPdfParse(buffer);
  if (viaPdfParse) return viaPdfParse;

  return extractViaPdfLibStreams(buffer);
}
