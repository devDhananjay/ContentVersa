import { PDFDocument } from "pdf-lib";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_PAGES = 10;
const MAX_ROWS = 200;
const MAX_COLUMNS = 12;

type TextItem = { str: string; transform: number[] };
type PdfPage = { getTextContent: () => Promise<{ items: TextItem[] }> };

/** Local pilot for PDFs with one machine-readable, consistently aligned table per page. */
export async function extractAlignedPdfTable(pdf: Buffer, targetPage: number): Promise<string[][]> {
  if (pdf.length > MAX_BYTES || !Number.isInteger(targetPage) || targetPage < 1 || targetPage > MAX_PAGES) {
    throw new Error("Choose a PDF up to 5 MB and a page from 1 to 10.");
  }
  const document = await PDFDocument.load(pdf, { updateMetadata: false });
  if (document.getPageCount() > MAX_PAGES || targetPage > document.getPageCount()) {
    throw new Error("Choose an existing page in a PDF with at most 10 pages.");
  }
  const rows: Array<{ y: number; cells: Array<{ x: number; value: string }> }> = [];
  const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (input: Uint8Array, options: {
    max: number;
    pagerender: (page: PdfPage) => Promise<string>;
  }) => Promise<unknown>;
  let pageNumber = 0;
  // The bundled PDF.js parser expects a zero-offset byte array, while Buffers can be slab views.
  await pdfParse(Uint8Array.from(pdf), {
    max: targetPage,
    async pagerender(page) {
      pageNumber++;
      if (pageNumber !== targetPage) return "";
      const { items } = await page.getTextContent();
      for (const item of items) {
        const value = item.str.trim();
        if (!value) continue;
        const [, , , , x, y] = item.transform;
        const row = rows.find((candidate) => Math.abs(candidate.y - y) < 2);
        if (row) row.cells.push({ x, value });
        else rows.push({ y, cells: [{ x, value }] });
        if (rows.length > MAX_ROWS || (row && row.cells.length > MAX_COLUMNS)) {
          throw new Error("The selected page has too many rows or columns for this pilot.");
        }
      }
      return "";
    },
  });

  rows.sort((a, b) => b.y - a.y);
  for (const row of rows) row.cells.sort((a, b) => a.x - b.x);
  const columns = rows[0]?.cells;
  if (rows.length < 2 || !columns || columns.length < 2 ||
      rows.some((row) => row.cells.length !== columns.length ||
        row.cells.some((cell, index) => Math.abs(cell.x - columns[index].x) > 4))) {
    throw new Error("Could not reliably identify consistent table rows and columns. Review the PDF manually.");
  }
  return rows.map((row) => row.cells.map((cell) => cell.value));
}

export function alignedTableCsv(rows: string[][]): string {
  return rows.map((row) => row.map((cell) => {
    const unsafeFormula = /^[=+@-]/.test(cell) && !/^-?\d+(?:\.\d+)?$/.test(cell);
    return `"${(unsafeFormula ? `'${cell}` : cell).replace(/"/g, '""')}"`;
  }).join(",")).join("\r\n") + "\r\n";
}
