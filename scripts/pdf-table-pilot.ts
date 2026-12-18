import { readFile, stat } from "node:fs/promises";
import { alignedTableCsv, extractAlignedPdfTable } from "../lib/tools/pdf-table-pilot";

async function main() {
  const [path, page = "1"] = process.argv.slice(2);
  if (!path) throw new Error("Usage: npx tsx scripts/pdf-table-pilot.ts input.pdf [page]");
  const metadata = await stat(path);
  if (!metadata.isFile() || metadata.size > 5 * 1024 * 1024) throw new Error("Choose a local PDF file up to 5 MB.");
  const result = await extractAlignedPdfTable(await readFile(path), Number(page));
  process.stdout.write(alignedTableCsv(result));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Failed to read this PDF.");
  process.exitCode = 1;
});
