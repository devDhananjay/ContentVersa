/**
 * Dry-run & cleanup script for third-party promo/boilerplate lines in published articles.
 * Usage:
 *   npx tsx scripts/cleanup-news-promo-boilerplate.ts           # Dry-run report only (safe)
 *   npx tsx scripts/cleanup-news-promo-boilerplate.ts --apply   # Apply updates after approval
 */
import "dotenv/config";
import { PrismaClient, BlogStatus } from "@prisma/client";
import { findPromoLines, stripSourcePromoBoilerplate } from "../lib/seo/news-promo-filter";

async function main() {
  const apply = process.argv.includes("--apply");
  const prisma = new PrismaClient();
  try {
    const blogs = await prisma.blog.findMany({
      where: { status: BlogStatus.PUBLISHED },
      select: { id: true, slug: true, title: true, excerpt: true, content: true },
      orderBy: { publishedAt: "desc" },
    });

    const affected: Array<{ id: string; slug: string; title: string; matchedLines: string[] }> = [];
    for (const b of blogs) {
      const matched = [
        ...findPromoLines(b.excerpt || ""),
        ...findPromoLines(b.content || ""),
      ];
      if (matched.length > 0) {
        affected.push({ id: b.id, slug: b.slug, title: b.title, matchedLines: matched.slice(0, 5) });
      }
    }

    console.log(
      JSON.stringify(
        {
          mode: apply ? "APPLY" : "DRY_RUN",
          totalPublishedScanned: blogs.length,
          affectedArticles: affected.length,
          sample: affected.slice(0, 15),
        },
        null,
        2
      )
    );

    if (apply && affected.length > 0) {
      let updated = 0;
      for (const item of affected) {
        const row = blogs.find((b) => b.id === item.id);
        if (!row) continue;
        await prisma.blog.update({
          where: { id: row.id },
          data: {
            excerpt: row.excerpt ? stripSourcePromoBoilerplate(row.excerpt) : row.excerpt,
            content: stripSourcePromoBoilerplate(row.content || ""),
          },
        });
        updated++;
      }
      console.log(`Updated ${updated} articles.`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Cleanup script failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
