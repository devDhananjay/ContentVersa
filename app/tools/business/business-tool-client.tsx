"use client";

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
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
