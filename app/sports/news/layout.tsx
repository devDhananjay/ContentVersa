import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cricket News",
  description: "Latest cricket news, match reports and Team India updates on ContentVerse India Sports Hub.",
});

export default function SportsNewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
