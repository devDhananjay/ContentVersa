import { ToolNextSteps } from "@/components/tools/tool-next-steps";
import { ToolJsonLd } from "@/components/seo/tool-json-ld";
import { ToolPageShell } from "@/components/tools/tool-page-shell";
import { ToolRenderer } from "@/components/tools/tool-renderer";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { getToolBySlugOrThrow } from "@/lib/tools/tools-seo";
import type { ToolSlug } from "@/lib/tools/registry";

export function ToolPageView({ slug }: { slug: ToolSlug }) {
  const tool = getToolBySlugOrThrow(slug);
  return (
    <>
      <ToolJsonLd tool={tool} />
      <ToolPageShell slug={slug} performance={<ToolSearchPerformance path={`/tools/${slug}`} />} nextSteps={<ToolNextSteps path={`/tools/${slug}`} />}>
        <ToolRenderer slug={slug} />
      </ToolPageShell>
    </>
  );
}
