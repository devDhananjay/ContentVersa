import type { VerseHubSlug } from "../../verse-types";

export type Global3000Kind = "calc" | "interactive";

export interface Global3000ToolMeta {
  slug: string;
  hub: VerseHubSlug;
  packId: string;
  kind: Global3000Kind;
  title: string;
  description: string;
  keywords: string[];
  region?: string;
  subcategory?: string;
}
