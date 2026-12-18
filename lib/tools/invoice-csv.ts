import { parseCsvMatrix } from "./seller-payout";

export type InvoiceLineItem = {
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  discountPct: number;
  taxPct: number;
};

export const MAX_INVOICE_ITEMS = 100;
export const MAX_INVOICE_CSV_BYTES = 256 * 1024;
export const INVOICE_CSV_TEMPLATE = "description,hsn,qty,rate,discount_pct,tax_pct\nExample service,998314,2,1000,0,18\n";

export function importInvoiceItems(text: string, capacity: number): InvoiceLineItem[] {
  const [header, ...rows] = parseCsvMatrix(text, true);
  if (!header || !rows.length) throw new Error("Add a header and at least one line item.");
  if (rows.length > capacity) throw new Error(`This invoice has room for ${capacity} more line item(s).`);

  const columns = header.map((cell) => cell.toLowerCase());
  const keys = ["description", "hsn", "qty", "rate", "discount_pct", "tax_pct"];
  if (new Set(columns).size !== columns.length || keys.some((key) => !columns.includes(key))) {
    throw new Error("Use the six template column names. Each column name must appear once.");
  }
  const indices = keys.map((key) => columns.indexOf(key));

  return rows.map((row, index) => {
    const [description, hsn, qtyText, rateText, discountText, taxText] = indices.map((i) => row[i] ?? "");
    const qty = Number(qtyText);
    const rate = Number(rateText);
    const discountPct = Number(discountText);
    const taxPct = Number(taxText);
    const numbers = [qtyText, rateText, discountText, taxText];
    if (row.length !== columns.length || !description || description.length > 250 || hsn.length > 32 ||
        !qtyText || !rateText || numbers.some((value) => value && !/^\d+(?:\.\d+)?$/.test(value)) ||
        ![qty, rate, discountPct, taxPct, qty * rate].every(Number.isFinite) ||
        qty <= 0 || discountPct > 100 || taxPct > 100) {
      throw new Error(`CSV row ${index + 2} has an invalid description, quantity, rate or percentage.`);
    }
    return { description, hsn, qty, rate, discountPct, taxPct };
  });
}
