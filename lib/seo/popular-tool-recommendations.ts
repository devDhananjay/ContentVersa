import type { ContentRecommendation } from "@/lib/seo/content-recommendations";
import { directoryTools } from "@/lib/tools/directory";

const directoryByPath = new Map(directoryTools.map((tool) => [tool.path, tool]));

const quickTools: ContentRecommendation[] = [
  { href: "/tools/compress-pdf", en: "Compress PDF", hi: "PDF कंप्रेस करें" },
  { href: "/tools/docverse/compress-image-20kb", en: "Compress a photo to 20 KB", hi: "फ़ोटो 20 KB करें" },
  { href: "/tools/finance/ctc-salary-breakup", en: "Calculate take-home pay", hi: "इन-हैंड सैलरी निकालें" },
  { href: "/tools/merge-pdf", en: "Merge PDFs", hi: "PDF जोड़ें" },
  { href: "/tools/pnr-status", en: "Check PNR status", hi: "PNR स्टेटस देखें" },
  { href: "/tools/ifsc-finder", en: "Find an IFSC code", hi: "IFSC कोड खोजें" },
];
const quickToolByPath = new Map(quickTools.map((tool) => [tool.href, tool]));

export const TOOLS_DIRECTORY_RECOMMENDATION: ContentRecommendation = {
  href: "/tools/all", en: "Browse all tools", hi: "सभी टूल देखें",
};

export function getPopularFallbackTools(
  popularPaths: readonly string[],
  disabledPaths: ReadonlySet<string>,
): ContentRecommendation[] {
  const ranked = [...new Set([...popularPaths, ...quickToolByPath.keys()])]
    .filter((path) => !disabledPaths.has(path))
    .flatMap((path) => {
      const quickTool = quickToolByPath.get(path);
      if (quickTool) return [quickTool];
      const tool = directoryByPath.get(path);
      return tool ? [{ href: path, en: tool.title, hi: tool.title }] : [];
    })
    .slice(0, 3);

  return ranked.length ? ranked : [TOOLS_DIRECTORY_RECOMMENDATION];
}
