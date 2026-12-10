"use client";

import { DesignCssWorkbench } from "./design-css-workbench";
import { EncodingHashWorkbench } from "./encoding-hash-workbench";
import { JsonDataWorkbench } from "./json-data-workbench";
import { ProgrammingWorkbench } from "./programming-workbench";

export function DevToolClient({ slug }: { slug: string }) {
  if (slug === "json-tools") return <JsonDataWorkbench />;
  if (slug === "encoding-hash-tools") return <EncodingHashWorkbench />;
  if (slug === "programming-tools") return <ProgrammingWorkbench />;
  if (slug === "design-css-tools") return <DesignCssWorkbench />;
  return null;
}
