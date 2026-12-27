import fs from "fs";
import path from "path";
import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import { GLOBAL3000_META } from "@/lib/tools/packs/global3000/manifest";
import type { CalcToolDef } from "@/lib/tools/verse-types";
import type { InteractiveToolDef } from "@/lib/tools/interactive-types";

async function main() {
  const existing = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "docs/EXISTING_TOOL_INVENTORY.json"), "utf8")
  ) as { tools: Array<{ slug: string; path: string; name: string }> };

  const existingSlugs = new Set(existing.tools.map((t) => t.slug));
  const existingTitles = new Set(existing.tools.map((t) => t.name.trim().toLowerCase()));

  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();
  const packIds = new Set<string>();

  for (const meta of GLOBAL3000_META) {
    if (existingSlugs.has(meta.slug)) {
      errors.push(`Slug collides with existing tool: ${meta.slug}`);
    }
    if (seenSlugs.has(meta.slug)) {
      errors.push(`Duplicate global3000 slug: ${meta.slug}`);
    }
    seenSlugs.add(meta.slug);

    const normTitle = meta.title.trim().toLowerCase();
    if (existingTitles.has(normTitle)) {
      errors.push(`Title collides with existing tool: ${meta.title}`);
    }
    if (seenTitles.has(normTitle)) {
      errors.push(`Duplicate global3000 title: ${meta.title}`);
    }
    seenTitles.add(normTitle);

    if (!meta.title || meta.title.length < 4) errors.push(`Invalid title for ${meta.slug}`);
    if (!meta.description || meta.description.length < 20) errors.push(`Short description for ${meta.slug}`);
    if (!meta.keywords?.length) errors.push(`Missing keywords for ${meta.slug}`);
    packIds.add(meta.packId);
  }

  let calcTested = 0;
  let interTested = 0;
  const loadedBySlug = new Map<string, { packId: string; kind: "calc" | "interactive" }>();

  for (const packId of packIds) {
    const mod = await import(`../lib/tools/packs/global3000/packs/${packId}`);
    const calcs = (mod.calc as CalcToolDef[] | undefined) ?? [];
    const inters = (mod.interactive as InteractiveToolDef[] | undefined) ?? [];

    for (const tool of calcs) {
      calcTested++;
      loadedBySlug.set(tool.slug, { packId, kind: "calc" });
      const defaults: Record<string, string | number | boolean> = {};
      const zeros: Record<string, string | number | boolean> = {};
      for (const f of tool.fields) {
        defaults[f.id] = f.defaultValue;
        zeros[f.id] = f.type === "number" ? 0 : f.type === "checkbox" ? false : "";
      }
      for (const [label, input] of [["default", defaults], ["empty", {}], ["zero", zeros]] as const) {
        try {
          const res = tool.compute(input);
          const first = res?.metrics?.[0];
          if (
            !first?.label ||
            first.value === undefined ||
            String(first.value).includes("NaN") ||
            String(first.value).includes("Infinity")
          ) {
            errors.push(`Calc ${tool.slug} (${label}) invalid metric: ${JSON.stringify(first)}`);
          }
        } catch (e) {
          errors.push(`Calc ${tool.slug} (${label}) threw: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }

    for (const tool of inters) {
      interTested++;
      loadedBySlug.set(tool.slug, { packId, kind: "interactive" });
      const opts: Record<string, string | number | boolean> = {};
      for (const o of tool.options ?? []) opts[o.id] = o.defaultValue;
      for (const [label, inp] of [["default", tool.defaultInput], ["empty", ""]] as const) {
        try {
          const out = await Promise.resolve(
            tool.process({ input: inp, secondaryInput: tool.defaultSecondaryInput ?? "", options: opts })
          );
          if (
            out == null ||
            (typeof out.outputText !== "string" &&
              !out.metrics?.length &&
              typeof out.previewSvg !== "string" &&
              typeof out.error !== "string")
          ) {
            errors.push(`Interactive ${tool.slug} (${label}) returned empty InteractiveOutput`);
          }
        } catch (e) {
          errors.push(`Interactive ${tool.slug} (${label}) threw: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }

  for (const meta of GLOBAL3000_META) {
    const loaded = loadedBySlug.get(meta.slug);
    if (!loaded) {
      errors.push(`Missing implementation for manifest slug: ${meta.slug} (pack: ${meta.packId})`);
    } else if (loaded.packId !== meta.packId || loaded.kind !== meta.kind) {
      errors.push(`Mismatch for ${meta.slug}: manifest(${meta.packId}/${meta.kind}) vs pack(${loaded.packId}/${loaded.kind})`);
    }
  }

  const catalog = getUnifiedToolCatalog();
  const totalNonHubTools = catalog.filter((t) => !t.id.startsWith("hub-")).length;

  console.log(
    JSON.stringify(
      {
        status: errors.length ? "FAIL" : "PASS",
        global3000MetaCount: GLOBAL3000_META.length,
        packCount: packIds.size,
        calcTested,
        interTested,
        totalCatalogEntries: catalog.length,
        totalNonHubTools,
        errorCount: errors.length,
        errors: errors.slice(0, 50),
      },
      null,
      2
    )
  );

  if (errors.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
