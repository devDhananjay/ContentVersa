import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { educationCalcMap } from "../../lib/tools/education-tools";
import { calculateEmi } from "../../lib/tools/emi-sip";
import { importInvoiceItems, INVOICE_CSV_TEMPLATE } from "../../lib/tools/invoice-csv";
import { compressPdf } from "../../lib/tools/pdf-client";
import { buildAuditReportCsv, compareSellerOrderIds, MARKETPLACE_DEFAULTS, reconcileSettlementCsv } from "../../lib/tools/seller-payout";
import { DEFAULT_ACTIVE_EXAM_PRESETS, isActiveExamPreset } from "../../lib/tools/exam-preset";
import { calculatePilotContribution } from "../../lib/admin/pilot-economics";
import { extractAlignedPdfTable } from "../../lib/tools/pdf-table-pilot";

async function main() {
  const attendance = educationCalcMap.get("attendance-calculator")!;
  assert.match(attendance.compute({ attended: 70, total: 100, target: 75 }).metrics[1].value, /next 20 /);
  assert.match(attendance.compute({ attended: 58, total: 99, target: 58 }).metrics[1].value, /up to 1 /);
  assert.ok(attendance.compute({ attended: -1, total: 100, target: 75 }).error);
  assert.ok(attendance.compute({ attended: 70.5, total: 100, target: 75 }).error);
  assert.deepEqual(calculateEmi({ principal: 12000, annualRate: 0, tenureMonths: 12 }),
    { emi: 1000, totalPayment: 12000, totalInterest: 0 });
  assert.equal(calculateEmi({ principal: 12000, annualRate: NaN, tenureMonths: 12 }), null);

  const preset = DEFAULT_ACTIVE_EXAM_PRESETS[0];
  assert.equal(isActiveExamPreset(preset, preset.validThrough), true);
  assert.equal(isActiveExamPreset(preset, "2030-01-01"), false);

  const [invoice] = importInvoiceItems(INVOICE_CSV_TEMPLATE, 5);
  assert.deepEqual(invoice, { description: "Example service", hsn: "998314", qty: 2, rate: 1000, discountPct: 0, taxPct: 18 });
  assert.throws(() => importInvoiceItems(INVOICE_CSV_TEMPLATE, 0), /room/);
  assert.throws(() => importInvoiceItems(INVOICE_CSV_TEMPLATE.replace(",1000,", ",-1,"), 5), /row 2/);
  assert.throws(() => importInvoiceItems(INVOICE_CSV_TEMPLATE + '"unterminated', 5), /quoted/);

  const settlement = reconcileSettlementCsv(
    "Order ID,SKU,Status,Selling Price,Net Settlement\nA,+test,Delivered,500,400\nA,+test,Return,500,-20",
    MARKETPLACE_DEFAULTS.amazon,
  ).summary!;
  assert.equal(settlement.totalReceivedPayout, 380);
  assert.equal(settlement.repeatedOrderIds, 1);
  assert.match(buildAuditReportCsv(settlement), /"'\+test"/);
  assert.match(buildAuditReportCsv(settlement), /"-20\.00"/);
  assert.deepEqual(
    compareSellerOrderIds("Order ID\nA\nB\nA", "Order ID\nA\nC\nA"),
    { matched: 1, missing: ["B"], settlementOnly: ["C"], blankRows: 0 },
  );
  assert.deepEqual(
    calculatePilotContribution({ billedAccounts: 100, monthlyPrice: 200, paymentReservePct: 10, variableCostPerAccount: 30, fixedCost: 3000 }),
    { gross: 20000, reserve: 2000, variable: 3000, contribution: 12000, breakEvenAccounts: 20 },
  );

  const document = await PDFDocument.create();
  const page = document.addPage();
  const font = await document.embedFont(StandardFonts.Helvetica);
  document.setTitle("Release fixture");
  page.drawText("Selectable release fixture", { x: 100, y: 500, font });
  const field = document.getForm().createTextField("reference");
  field.setText("Fixture value");
  field.addToPage(page, { x: 100, y: 430, width: 200, height: 30 });
  const original = await document.save({ useObjectStreams: false });
  const compressed = await compressPdf(new File([Uint8Array.from(original)], "fixture.pdf", { type: "application/pdf" }));
  const restored = await PDFDocument.load(compressed.bytes);
  assert.equal(restored.getPageCount(), 1);
  assert.equal(restored.getTitle(), "Release fixture");
  assert.equal(restored.getForm().getTextField("reference").getText(), "Fixture value");
  const tableDoc = await PDFDocument.create();
  const tablePage = tableDoc.addPage();
  const tableFont = await tableDoc.embedFont(StandardFonts.Helvetica);
  const expectedRows = [["Order", "Amount"], ["A1", "120.00"], ["A2", "-25.00"]];
  for (const [row, cells] of expectedRows.entries()) {
    for (const [column, text] of cells.entries()) {
      tablePage.drawText(text, { x: 100 + column * 160, y: 600 - row * 30, font: tableFont });
    }
  }
  assert.deepEqual(await extractAlignedPdfTable(Buffer.from(await tableDoc.save({ useObjectStreams: false })), 1), expectedRows);
  await assert.rejects(extractAlignedPdfTable(Buffer.from(original), 1), /consistent table/);

  const handlers = new Map<string, (event: { request: Request; respondWith: (response: Promise<Response>) => void }) => void>();
  let cachedPages = 0;
  let policy = "private, no-store";
  let offline = false;
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: { location: { origin: "https://test.invalid" }, addEventListener: handlers.set.bind(handlers) },
    URL, Response,
    caches: { open: async () => ({ put: async () => { cachedPages++; }, match: async () => undefined }) },
    fetch: async () => {
      if (offline) throw new Error("offline");
      const response = new Response("Tool", { headers: { "cache-control": policy } });
      Object.defineProperty(response, "type", { value: "basic" });
      return response;
    },
  });
  async function navigate(path: string) {
    let result: Promise<Response> | undefined;
    const request = new Request(`https://test.invalid${path}`);
    Object.defineProperty(request, "mode", { value: "navigate" });
    handlers.get("fetch")!({ request, respondWith: (response) => { result = response; } });
    return result;
  }
  assert.equal((await navigate("/tools"))?.status, 200);
  assert.equal(cachedPages, 0);
  policy = "public, max-age=60";
  assert.equal(await navigate("/tools?account=fixture"), undefined);
  assert.equal((await navigate("/tools"))?.status, 200);
  assert.equal(cachedPages, 1);
  offline = true;
  assert.equal((await navigate("/tools"))?.status, 503);
  console.log("Growth phase fixtures passed");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
