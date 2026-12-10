"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { businessCalcMap } from "@/lib/tools/business-tools";
import { BusinessDocumentMaker } from "./business-document-maker";
import { HsnSacFinder } from "./hsn-sac-finder";
import { LabelCardMaker } from "./label-card-maker";
import { SkuListingHelper } from "./sku-listing-helper";
import { UpiQrMaker } from "./upi-qr-maker";

export function BusinessToolClient({ slug }: { slug: string }) {
  if (slug === "invoice-generator") return <BusinessDocumentMaker />;
  if (slug === "upi-qr-generator") return <UpiQrMaker />;
  if (slug === "hsn-sac-finder") return <HsnSacFinder />;
  if (slug === "sku-listing-helper") return <SkuListingHelper />;
  if (slug === "product-label-business-card") return <LabelCardMaker />;
  const tool = businessCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
