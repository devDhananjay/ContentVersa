import { BlogStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendSponsoredProposal } from "@/lib/notifications/send-proposal";

async function main() {
  const apply = process.argv.includes("--apply");

  const sender =
    (await prisma.user.findFirst({
      where: { role: { in: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MODERATOR] } },
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true, role: true },
    })) ?? null;

  if (!sender) {
    console.error("No admin/moderator user found to attribute sentById.");
    process.exit(1);
  }

  const pendingBlogs = await prisma.blog.findMany({
    where: { status: BlogStatus.PENDING },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      author: { select: { id: true, name: true, email: true } },
      proposalSends: { select: { id: true }, take: 1 },
    },
  });

  const unsentByBlog = pendingBlogs.filter((b) => b.proposalSends.length === 0);
  const seenEmails = new Set<string>();
  const unsent = unsentByBlog.filter((b) => {
    const email = (b.author.email || "").trim().toLowerCase();
    if (!email || seenEmails.has(email)) return false;
    seenEmails.add(email);
    return true;
  });
  console.log(
    `Pending blogs total=${pendingBlogs.length}, unsent_blogs=${unsentByBlog.length}, unique_authors_to_email=${unsent.length}`
  );

  if (!apply) {
    for (const b of unsent) {
      console.log(`DRY_RUN: ${b.id} | "${b.title}" | author=${b.author.name ?? "(none)"} <${b.author.email}>`);
    }
    return;
  }

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const b of unsent) {
    const res = await sendSponsoredProposal({
      blogId: b.id,
      sentById: sender.id,
      skipIfAlreadySent: true,
    });
    if (res.ok && res.skipped) {
      skipped++;
      console.log(`SKIPPED: ${b.id} (${b.title})`);
    } else if (res.ok) {
      sent++;
      console.log(`SENT: ${b.id} -> ${res.to} (Dear ${res.authorName || "Creator"})`);
    } else {
      failed++;
      console.log(`FAILED: ${b.id} (${b.author.email}) -> ${res.error}`);
    }
  }

  console.log(`DONE: sent=${sent}, skipped=${skipped}, failed=${failed}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
