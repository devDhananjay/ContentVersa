import type { PDFDocument, PDFPage } from "pdf-lib";

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_PAGES = 250;

export async function openLocalPdf(file: File) {
  if (!file.size || file.size > MAX_BYTES) throw new Error("Choose a PDF up to 25 MB.");
  if (await file.slice(0, 5).text() !== "%PDF-") throw new Error("Choose a valid PDF.");
  const { PDFDocument } = await import("pdf-lib");
  const document = await PDFDocument.load(await file.arrayBuffer(), { throwOnInvalidObject: true, updateMetadata: false }).catch(() => {
    throw new Error("The PDF could not be opened. Make sure it is readable and unlocked.");
  });
  const count = document.getPageCount();
  if (count < 1 || count > MAX_PAGES) throw new Error("Choose a PDF with 1–250 pages.");
  return document;
}

function visiblePage(page: PDFPage) {
  const { x, y, width, height } = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  switch (rotation) {
    case 90: return { width: height, height: width, rotation, at: (left: number, bottom: number) => ({ x: x + width - bottom, y: y + left }) };
    case 180: return { width, height, rotation, at: (left: number, bottom: number) => ({ x: x + width - left, y: y + height - bottom }) };
    case 270: return { width: height, height: width, rotation, at: (left: number, bottom: number) => ({ x: x + bottom, y: y + height - left }) };
    default: return { width, height, rotation: 0, at: (left: number, bottom: number) => ({ x: x + left, y: y + bottom }) };
  }
}

export type PdfStampOptions = {
  watermark: string;
  pageNumbers: boolean;
  start: number;
  signature?: { image: Blob; page: number };
  clearProperties: boolean;
};

export async function stampPdf(source: PDFDocument, options: PdfStampOptions) {
  const { PDFDocument, StandardFonts, PDFName, degrees, rgb } = await import("pdf-lib");
  const output = await PDFDocument.create({ updateMetadata: false });
  if (!options.clearProperties) {
    const { getTitle, getAuthor, getSubject, getCreator, getProducer } = source;
    const supported = [
      [getTitle.call(source), (value: string) => output.setTitle(value)],
      [getAuthor.call(source), (value: string) => output.setAuthor(value)],
      [getSubject.call(source), (value: string) => output.setSubject(value)],
      [getCreator.call(source), (value: string) => output.setCreator(value)],
      [getProducer.call(source), (value: string) => output.setProducer(value)],
    ] as const;
    supported.forEach(([value, setter]) => { if (value !== undefined) setter(value); });
  }
  const pages = await output.copyPages(source, source.getPageIndices());
  const font = options.watermark || options.pageNumbers ? await output.embedFont(StandardFonts.Helvetica) : null;
  if (font && options.watermark) {
    try {
      font.encodeText(options.watermark);
    } catch {
      throw new Error("This PDF watermark supports Latin text. Use letters, numbers and common punctuation.");
    }
  }
  const signature = options.signature && await output.embedPng(await options.signature.image.arrayBuffer());
  if (options.signature && (!Number.isInteger(options.signature.page) || options.signature.page < 1 || options.signature.page > pages.length)) {
    throw new Error(`Choose a signature page from 1 to ${pages.length}.`);
  }

  for (const [index, page] of pages.entries()) {
    page.node.delete(PDFName.of("Annots"));
    page.node.delete(PDFName.of("AA"));
    if (options.clearProperties) {
      // Removes the page-level XMP reference. Embedded image and attachment data are outside this option.
      page.node.delete(PDFName.of("Metadata"));
    }
    output.addPage(page);
    const view = visiblePage(page);
    const margin = Math.min(22, view.width * 0.05, view.height * 0.05);

    if (font && options.watermark) {
      const angle = 30;
      const unitWidth = font.widthOfTextAtSize(options.watermark, 1);
      const size = Math.min(48, view.width * 0.76 / (unitWidth + 1), view.height * 0.70 / (0.5 * unitWidth + 1));
      const width = unitWidth * size;
      page.drawText(options.watermark, {
        ...view.at((view.width - width * Math.cos(Math.PI / 6)) / 2, (view.height - width / 2) / 2),
        rotate: degrees(view.rotation + angle), font, size, color: rgb(0.18, 0.22, 0.3), opacity: 0.25,
      });
    }
    if (font && options.pageNumbers) {
      const text = String(index + options.start);
      const size = Math.min(12, view.width / 10, view.height / 10);
      const width = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        ...view.at((view.width - width) / 2, margin), rotate: degrees(view.rotation), font, size, color: rgb(0.15, 0.15, 0.15),
      });
    }
    if (signature && options.signature?.page === index + 1) {
      const scale = Math.min(Math.min(view.width * 0.3, 150) / signature.width, Math.min(view.height * 0.16, 70) / signature.height);
      const width = signature.width * scale;
      const height = signature.height * scale;
      page.drawImage(signature, {
        ...view.at(view.width - margin - width, margin + (options.pageNumbers ? 16 : 0)),
        rotate: degrees(view.rotation), width, height,
      });
    }
  }

  return new Blob([new Uint8Array(await output.save())], { type: "application/pdf" });
}
