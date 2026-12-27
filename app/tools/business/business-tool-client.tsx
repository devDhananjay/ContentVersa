"use client";

import dynamic from "next/dynamic";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { businessCalcMap } from "@/lib/tools/business-tools";
import { BusinessDocumentMaker } from "./business-document-maker";
import { HsnSacFinder } from "./hsn-sac-finder";
import { LabelCardMaker } from "./label-card-maker";
import { SkuListingHelper } from "./sku-listing-helper";
import { UpiQrMaker } from "./upi-qr-maker";
import { SellerPayoutCheck } from "@/components/business/seller-payout-check";
import {
  DigitalKhataTool,
  EmailSignatureChequeTool,
  SalaryAndRentReceiptTool,
  SpreadsheetCsvCleanerTool,
} from "@/components/business/business-office-tools";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000BusinessCalc } from "@/lib/tools/packs/global1000/business";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000BusinessRenderer = dynamic(
  () => import("@/components/tools/global1000/business-renderer"),
  { ssr: false }
);
const g1000BizSlugs = new Set(global1000BusinessCalc.map((t) => t.slug));

export function BusinessToolClient({ slug }: { slug: string }) {
  if (slug === "marketplace-seller-payout") return <SellerPayoutCheck />;
  if (slug === "salary-rent-receipt") return <SalaryAndRentReceiptTool />;
  if (slug === "digital-khata-ledger") return <DigitalKhataTool />;
  if (slug === "spreadsheet-csv-cleaner") return <SpreadsheetCsvCleanerTool />;
  if (slug === "email-signature-cheque") return <EmailSignatureChequeTool />;
  if (slug === "invoice-generator") return <BusinessDocumentMaker />;
  if (slug === "upi-qr-generator") return <UpiQrMaker />;
  if (slug === "hsn-sac-finder") return <HsnSacFinder />;
  if (slug === "sku-listing-helper") return <SkuListingHelper />;
  if (slug === "product-label-business-card") return <LabelCardMaker />;
  const tool = businessCalcMap.get(slug);
  if (!tool) {
    if (g1000BizSlugs.has(slug)) return <Global1000BusinessRenderer slug={slug} />;
    const g3000 = getGlobal3000Meta(slug, "business");
    if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
    return <Global500ToolRenderer slug={slug} />;
  }
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
