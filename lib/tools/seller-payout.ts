export type MarketplaceId = "meesho" | "amazon" | "flipkart" | "shopify";

export type OrderStatusKind = "delivered" | "return" | "rto" | "cancelled";

export type SellerFeeAssumptions = {
  marketplace: MarketplaceId;
  commissionPct: number;
  fixedClosingFee: number;
  forwardShippingFee: number;
  reverseReturnPenalty: number;
  tcsTdsPct: number;
  feeGstPct: number;
  toleranceInr: number;
};

export const MARKETPLACE_DEFAULTS: Record<MarketplaceId, SellerFeeAssumptions> = {
  meesho: {
    marketplace: "meesho",
    commissionPct: 0,
    fixedClosingFee: 0,
    forwardShippingFee: 68,
    reverseReturnPenalty: 155,
    tcsTdsPct: 1,
    feeGstPct: 18,
    toleranceInr: 10,
  },
  amazon: {
    marketplace: "amazon",
    commissionPct: 12,
    fixedClosingFee: 25,
    forwardShippingFee: 65,
    reverseReturnPenalty: 95,
    tcsTdsPct: 1,
    feeGstPct: 18,
    toleranceInr: 10,
  },
  flipkart: {
    marketplace: "flipkart",
    commissionPct: 14,
    fixedClosingFee: 22,
    forwardShippingFee: 65,
    reverseReturnPenalty: 105,
    tcsTdsPct: 1,
    feeGstPct: 18,
    toleranceInr: 10,
  },
  shopify: {
    marketplace: "shopify",
    commissionPct: 2,
    fixedClosingFee: 0,
    forwardShippingFee: 70,
    reverseReturnPenalty: 85,
    tcsTdsPct: 0,
    feeGstPct: 18,
    toleranceInr: 10,
  },
};

export type ReconciledOrderRow = {
  orderId: string;
  sku: string;
  orderDate: string;
  status: OrderStatusKind;
  rawStatus: string;
  grossSale: number;
  reportedDeductions: number;
  expectedPayout: number;
  receivedPayout: number;
  variance: number;
  flag: "ok" | "unexpected_deduction" | "return_loss" | "rto" | "overpaid";
  reason: string;
};

export type ReconciliationSummary = {
  rows: ReconciledOrderRow[];
  totalOrders: number;
  deliveredOrders: number;
  returnOrders: number;
  rtoOrders: number;
  totalGrossSale: number;
  totalExpectedPayout: number;
  totalReceivedPayout: number;
  netVariance: number;
  unexpectedDeductionTotal: number;
  returnAndRtoLossTotal: number;
  flaggedCount: number;
  repeatedOrderIds: number;
};

export function parseCsvMatrix(text: string, strict = false): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (strict && inQuotes) throw new Error("Close the quoted value before importing the CSV.");
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function findColumn(headers: string[], candidates: string[]): number {
  for (const cand of candidates) {
    const idx = headers.findIndex((h) => h === cand || h.includes(cand));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function compareSellerOrderIds(ordersCsv: string, settlementCsv: string) {
  function collect(csv: string) {
    const [header, ...rows] = parseCsvMatrix(csv, true);
    const index = header?.map(normalizeHeader).findIndex((value) =>
      ["order_id", "amazon_order_id", "order_number", "order_no", "sub_order_no", "suborder_id"].includes(value),
    ) ?? -1;
    if (index < 0 || rows.length === 0) throw new Error("Both CSV files need an Order ID column and at least one order row.");
    const ids = new Set<string>();
    let blankRows = 0;
    for (const row of rows) {
      const id = row[index];
      if (id) ids.add(id);
      else blankRows += 1;
    }
    if (!ids.size) throw new Error("No order IDs were found.");
    return { ids, blankRows };
  }

  const orders = collect(ordersCsv);
  const settlements = collect(settlementCsv);
  const missing = [...orders.ids].filter((id) => !settlements.ids.has(id));
  return {
    matched: orders.ids.size - missing.length,
    missing,
    settlementOnly: [...settlements.ids].filter((id) => !orders.ids.has(id)),
    blankRows: orders.blankRows + settlements.blankRows,
  };
}

function parseMoney(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[₹,\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function classifyStatus(raw: string): OrderStatusKind {
  const s = raw.toLowerCase();
  if (/\brto\b|undelivered|return_to_origin/.test(s)) return "rto";
  if (/return|refund|reverse|replaced/.test(s)) return "return";
  if (/cancel/.test(s)) return "cancelled";
  return "delivered";
}

function expectedForOrder(
  grossSale: number,
  status: OrderStatusKind,
  fees: SellerFeeAssumptions,
): number {
  if (status === "cancelled") return 0;
  if (status === "rto") {
    // Most marketplaces waive forward shipping or only charge zero/minimal recovery on RTO; assume 0 net payout
    return 0;
  }
  if (status === "return") {
    const penaltyGst = fees.reverseReturnPenalty * (1 + fees.feeGstPct / 100);
    return Math.round(-penaltyGst * 100) / 100;
  }
  const comm = (grossSale * fees.commissionPct) / 100;
  const baseFees = comm + fees.fixedClosingFee + fees.forwardShippingFee;
  const feeWithGst = baseFees * (1 + fees.feeGstPct / 100);
  const tcsTds = (grossSale * fees.tcsTdsPct) / 100;
  return Math.round((grossSale - feeWithGst - tcsTds) * 100) / 100;
}

export function reconcileSettlementCsv(
  csvText: string,
  fees: SellerFeeAssumptions,
): { summary: ReconciliationSummary | null; error?: string } {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return { summary: null, error: "CSV must include a header row and at least one order row." };
  }

  const headers = matrix[0].map(normalizeHeader);
  const orderIdx = findColumn(headers, ["sub_order_no", "order_id", "order_no", "order", "suborder"]);
  const skuIdx = findColumn(headers, ["sku", "product_sku", "supplier_sku", "item"]);
  const dateIdx = findColumn(headers, ["order_date", "date", "settlement_date", "created_at"]);
  const statusIdx = findColumn(headers, ["status", "order_status", "reason", "transaction_type"]);
  const saleIdx = findColumn(headers, ["gross_sale", "selling_price", "order_amount", "sale_amount", "total_sale", "mrp"]);
  const payoutIdx = findColumn(headers, ["received_payout", "net_settlement", "settlement_amount", "final_settlement", "payout", "net_amount"]);
  const dedIdx = findColumn(headers, ["total_deductions", "deductions", "marketplace_fees", "charges", "fees"]);

  if (payoutIdx === -1 && saleIdx === -1) {
    return {
      summary: null,
      error: "Could not detect sale amount or settlement payout columns. Try the sample CSV or rename columns to order_id, status, selling_price, received_payout.",
    };
  }

  const rows: ReconciledOrderRow[] = [];
  const seenOrders = new Set<string>();
  const repeatedOrders = new Set<string>();
  for (let r = 1; r < matrix.length; r++) {
    const line = matrix[r];
    const sourceOrderId = orderIdx !== -1 ? line[orderIdx] : "";
    const orderId = sourceOrderId || `ROW-${r}`;
    if (sourceOrderId) {
      if (seenOrders.has(sourceOrderId)) repeatedOrders.add(sourceOrderId);
      seenOrders.add(sourceOrderId);
    }
    const sku = (skuIdx !== -1 ? line[skuIdx] : "") || "—";
    const orderDate = (dateIdx !== -1 ? line[dateIdx] : "") || "—";
    const rawStatus = (statusIdx !== -1 ? line[statusIdx] : "") || "Delivered";
    const status = classifyStatus(rawStatus);
    const grossSale = saleIdx !== -1 ? parseMoney(line[saleIdx]) : 0;
    const receivedPayout = payoutIdx !== -1 ? parseMoney(line[payoutIdx]) : 0;
    const reportedDeductions =
      dedIdx !== -1
        ? Math.abs(parseMoney(line[dedIdx]))
        : Math.max(0, Math.round((grossSale - receivedPayout) * 100) / 100);

    const expectedPayout = expectedForOrder(grossSale, status, fees);
    const variance = Math.round((receivedPayout - expectedPayout) * 100) / 100;

    let flag: ReconciledOrderRow["flag"] = "ok";
    let reason = "Within expected range";

    if (variance < -fees.toleranceInr) {
      flag = "unexpected_deduction";
      reason = `Received ₹${Math.abs(variance).toFixed(0)} less than expected`;
    } else if (status === "return") {
      flag = "return_loss";
      reason = "Customer return recovery deducted";
    } else if (status === "rto") {
      flag = "rto";
      reason = receivedPayout < 0 ? "Unexpected RTO deduction" : "RTO undelivered order";
    } else if (variance > fees.toleranceInr) {
      flag = "overpaid";
      reason = `Received ₹${variance.toFixed(0)} above estimate`;
    }

    rows.push({
      orderId,
      sku,
      orderDate,
      status,
      rawStatus,
      grossSale,
      reportedDeductions,
      expectedPayout,
      receivedPayout,
      variance,
      flag,
      reason,
    });
  }

  const deliveredOrders = rows.filter((r) => r.status === "delivered").length;
  const returnOrders = rows.filter((r) => r.status === "return").length;
  const rtoOrders = rows.filter((r) => r.status === "rto").length;
  const totalGrossSale = rows.reduce((acc, r) => acc + r.grossSale, 0);
  const totalExpectedPayout = rows.reduce((acc, r) => acc + r.expectedPayout, 0);
  const totalReceivedPayout = rows.reduce((acc, r) => acc + r.receivedPayout, 0);
  const netVariance = Math.round((totalReceivedPayout - totalExpectedPayout) * 100) / 100;
  const unexpectedDeductionTotal = rows
    .filter((r) => r.flag === "unexpected_deduction")
    .reduce((acc, r) => acc + Math.abs(r.variance), 0);
  const returnAndRtoLossTotal = rows
    .filter((r) => r.status === "return" || r.status === "rto")
    .reduce((acc, r) => acc + Math.abs(Math.min(0, r.receivedPayout)), 0);
  const flaggedCount = rows.filter((r) => r.flag !== "ok" && r.flag !== "overpaid").length;

  return {
    summary: {
      rows,
      totalOrders: rows.length,
      deliveredOrders,
      returnOrders,
      rtoOrders,
      totalGrossSale,
      totalExpectedPayout,
      totalReceivedPayout,
      netVariance,
      unexpectedDeductionTotal,
      returnAndRtoLossTotal,
      flaggedCount,
      repeatedOrderIds: repeatedOrders.size,
    },
  };
}

export function buildAuditReportCsv(summary: ReconciliationSummary): string {
  const headers = [
    "Order ID",
    "SKU",
    "Date",
    "Status",
    "Gross Sale (INR)",
    "Expected Payout (INR)",
    "Received Payout (INR)",
    "Variance (INR)",
    "Flag",
    "Notes",
  ];
  const lines = [
    headers,
    ...summary.rows.map((r) => [
      r.orderId,
      r.sku,
      r.orderDate,
      r.rawStatus,
      r.grossSale.toFixed(2),
      r.expectedPayout.toFixed(2),
      r.receivedPayout.toFixed(2),
      r.variance.toFixed(2),
      r.flag,
      r.reason,
    ]),
  ];
  return lines
    .map((row) => row.map((cell, index) => {
      // Preserve signed amounts in numeric columns while exporting imported IDs and labels as text.
      const value = index < 4 && /^[=+\-@\t\r\n]/.test(cell.trimStart()) ? `'${cell}` : cell;
      return `"${value.replace(/"/g, '""')}"`;
    }).join(","))
    .join("\n");
}

export const SAMPLE_SETTLEMENT_CSVS: Record<"meesho" | "amazon", string> = {
  meesho: [
    "Sub Order No,Order Date,SKU,Order Status,Selling Price,Total Deductions,Final Settlement",
    "MSH-90411-1,2026-12-01,KURTA-BLK-M,Delivered,599,86.24,512.76",
    "MSH-90412-1,2026-12-02,KURTA-BLK-L,Delivered,599,141.24,457.76",
    "MSH-90413-1,2026-12-03,SAREE-RED-01,Customer Return,799,981.90,-182.90",
    "MSH-90414-1,2026-12-04,DUPATTA-09,RTO,399,399.00,0.00",
    "MSH-90415-1,2026-12-05,KURTA-BLU-M,Delivered,599,86.24,512.76",
    "MSH-90416-1,2026-12-06,SAREE-RED-01,Delivered,799,192.00,607.00",
  ].join("\n"),
  amazon: [
    "Order ID,Order Date,SKU,Order Status,Selling Price,Marketplace Fees,Net Settlement",
    "404-1122334-1,2026-12-01,FLASK-750-BLK,Delivered,899,243.91,655.09",
    "404-1122335-1,2026-12-02,FLASK-750-SLV,Delivered,899,308.91,590.09",
    "404-1122336-1,2026-12-03,BOTTLE-1L,Customer Return,699,839.00,-140.00",
    "404-1122337-1,2026-12-04,FLASK-750-BLK,RTO,899,899.00,0.00",
    "404-1122338-1,2026-12-05,MUG-STEEL-2,Delivered,549,212.50,336.50",
  ].join("\n"),
};
