import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { financeToolsMap } from "../../lib/tools/finance-tools";
import { imagesToPdf } from "../../lib/tools/pdf-client";

async function main() {
  const rentVsBuy = financeToolsMap.get("rent-vs-buy");
  assert.ok(rentVsBuy);
  const inputs = Object.fromEntries(rentVsBuy.fields.map((field) => [field.id, field.defaultValue]));
  const comparison = rentVsBuy.compute({
    ...inputs, price: 600_000, downPct: 20, loanRate: 0, loanYears: 2,
    monthlyRent: 10_000, rentHike: 0, investReturn: 0, appreciation: 0,
    horizon: 3, purchaseCosts: 30_000, ownershipCosts: 1_000,
  });
  assert.deepEqual(comparison.schedule?.rows, [
    [1, 120_000, 240_000, 360_000, 282_000],
    [2, 120_000, 0, 600_000, 414_000],
    [3, 120_000, 0, 600_000, 306_000],
  ]);
  assert.match(comparison.metrics[2].label, /2y/);
  assert.equal(rentVsBuy.compute(inputs).schedule?.rows.length, 15);
  assert.ok(rentVsBuy.compute({ ...inputs, horizon: 500 }).error);

  const singlePixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l7sAAAAASUVORK5CYII=";
  const small = new File([Uint8Array.from(Buffer.from(singlePixel, "base64"))], "small.png", { type: "image/png" });
  const large = new File([Uint8Array.from(await readFile("public/icon-192.png"))], "icon.png", { type: "image/png" });
  const original = await PDFDocument.load(await imagesToPdf([large, small]));
  assert.deepEqual(original.getPages().map((page) => page.getSize()), [
    { width: 192, height: 192 }, { width: 1, height: 1 },
  ]);
  for (const [pageSize, width, height] of [
    ["a4-portrait", 595.28, 841.89],
    ["a4-landscape", 841.89, 595.28],
  ] as const) {
    const pdf = await PDFDocument.load(await imagesToPdf([small, large], pageSize));
    assert.deepEqual(pdf.getPages().map((page) => page.getSize()), [{ width, height }, { width, height }]);
  }
  await assert.rejects(imagesToPdf([]), /Add at least one/);
  console.log("Verified year-by-year assumptions, loan payoff, original PDF page order and both A4 sizes.");
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
