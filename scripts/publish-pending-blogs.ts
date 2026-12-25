import { BlogStatus, SubmissionDecision } from "@prisma/client";
import { prisma } from "@/lib/prisma";

async function main() {
  const pending = await prisma.blog.findMany({
    where: { status: BlogStatus.PENDING },
    select: { id: true, slug: true, title: true },
  });

  console.log(`Found ${pending.length} PENDING blogs to publish.`);
  if (!pending.length) return;

  const ids = pending.map((b) => b.id);
  const now = new Date();

  const [updatedBlogs, updatedSubs] = await prisma.$transaction([
    prisma.blog.updateMany({
      where: { id: { in: ids }, status: BlogStatus.PENDING },
      data: {
        status: BlogStatus.PUBLISHED,
        publishedAt: now,
        updatedAt: now,
      },
    }),
    prisma.submissionQueue.updateMany({
      where: { blogId: { in: ids }, decision: SubmissionDecision.PENDING },
      data: {
        decision: SubmissionDecision.APPROVED,
        reviewedAt: now,
      },
    }),
  ]);

  console.log(
    `PUBLISHED: blogs=${updatedBlogs.count}, submissions_approved=${updatedSubs.count}`
  );
  for (const b of pending.slice(0, 10)) {
    console.log(`  - /blog/${b.slug} ("${b.title}")`);
  }
  if (pending.length > 10) {
    console.log(`  ... and ${pending.length - 10} more.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
