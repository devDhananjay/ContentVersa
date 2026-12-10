/**
 * Idempotent seed script for active UPSC CDS (I) 2027 & NDA & NA (I) 2027 DocVerse presets.
 * Run: npx tsx scripts/seed-exam-presets.ts
 */
import "./load-script-env";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { DEFAULT_ACTIVE_EXAM_PRESETS } from "@/lib/tools/exam-preset";

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL is not configured; skipping DB seed.");
    process.exit(1);
  }

  for (const preset of DEFAULT_ACTIVE_EXAM_PRESETS) {
    const key = `docverse.exam.${preset.id}`;
    const { id: _id, ...payload } = preset;
    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, valueJson: { ...payload, updatedBy: "seed-exam-presets" } as unknown as object },
      update: { valueJson: { ...payload, updatedBy: "seed-exam-presets" } as unknown as object },
    });
    console.info(`Seeded preset: ${preset.exam} (${preset.cycle}) -> ${key}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
