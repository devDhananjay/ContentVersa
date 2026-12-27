import fs from "fs";

interface ExistingTool {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  path: string;
  category: string;
  alternativeNames: string[];
}

interface PlannedTool {
  id: string;
  name: string;
  slug: string;
  path: string;
  hub: string;
  category: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  batch: number;
}

const STOP_WORDS = new Set([
  "calculator", "calc", "converter", "generator", "estimator", "planner",
  "checker", "analyzer", "tracker", "builder", "tool", "online", "free",
  "india", "indian", "for", "and", "with", "the", "to", "from", "in", "of",
  "a", "an", "by", "per", "vs", "comparison", "compare",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

const existingInv = JSON.parse(
  fs.readFileSync("docs/existing-tools-inventory.json", "utf8")
) as { tools: ExistingTool[] };

const masterPlan = JSON.parse(
  fs.readFileSync("docs/new-tools-master-plan.json", "utf8")
) as { tools: PlannedTool[] };

const existingSlugs = new Set(existingInv.tools.map((t) => t.slug));
const existingPaths = new Set(existingInv.tools.map((t) => t.path));
const existingNames = new Set(
  existingInv.tools.flatMap((t) => [t.name.toLowerCase(), t.shortName.toLowerCase()])
);

const errors: string[] = [];
const warnings: Array<{ newTool: string; existingTool: string; similarity: number }> = [];

const seenNewSlugs = new Set<string>();
const seenNewPaths = new Set<string>();
const seenNewIds = new Set<string>();
const seenNewNames = new Set<string>();

for (const tool of masterPlan.tools) {
  if (seenNewIds.has(tool.id)) errors.push(`Duplicate new ID: ${tool.id}`);
  seenNewIds.add(tool.id);

  if (existingSlugs.has(tool.slug)) errors.push(`Slug collides with existing tool: ${tool.slug}`);
  if (seenNewSlugs.has(tool.slug)) errors.push(`Duplicate new slug: ${tool.slug}`);
  seenNewSlugs.add(tool.slug);

  if (existingPaths.has(tool.path)) errors.push(`Path collides with existing tool: ${tool.path}`);
  if (seenNewPaths.has(tool.path)) errors.push(`Duplicate new path: ${tool.path}`);
  seenNewPaths.add(tool.path);

  const nameL = tool.name.toLowerCase();
  if (existingNames.has(nameL)) errors.push(`Exact name collides with existing tool: ${tool.name}`);
  if (seenNewNames.has(nameL)) errors.push(`Duplicate new name: ${tool.name}`);
  seenNewNames.add(nameL);

  const newTokens = tokenize(tool.name);
  for (const ex of existingInv.tools) {
    const exTokens = tokenize(ex.shortName || ex.name);
    const sim = jaccard(newTokens, exTokens);
    if (sim >= 0.75) {
      warnings.push({
        newTool: `${tool.slug} (${tool.name})`,
        existingTool: `${ex.slug} (${ex.shortName})`,
        similarity: Number(sim.toFixed(2)),
      });
    }
  }
}

const report = {
  validatedAt: new Date().toISOString(),
  existingToolsCount: existingInv.tools.length,
  proposedNewToolsCount: masterPlan.tools.length,
  hardErrorsCount: errors.length,
  hardErrors: errors,
  highSimilarityWarningsCount: warnings.length,
  highSimilarityWarnings: warnings,
  status: errors.length === 0 ? "PASS" : "FAIL",
};

fs.writeFileSync("docs/duplicate-validation-report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  status: report.status,
  existing: report.existingToolsCount,
  proposed: report.proposedNewToolsCount,
  hardErrors: report.hardErrorsCount,
  warnings: report.highSimilarityWarningsCount,
}, null, 2));

if (errors.length > 0) {
  console.error("Hard errors:", errors.slice(0, 20));
  process.exit(1);
}
