import { NextResponse } from "next/server";
import { z } from "zod";
import { BlogStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { readingTime, slugify } from "@/lib/utils";
import { normalizeCoverImageUrl } from "@/lib/server/upload-cover";
import { isAdEligibleByQuality } from "@/lib/seo/crawl-policy";
import { defaultAdEligibleOnApprove } from "@/lib/seo/creator-quality";
import { getCreatorQualityForUser } from "@/lib/seo/creator-quality-db";
import { isAiFreePublishError } from "@/lib/seo/ai-free-content";
import {
  isRefinePublishError,
  refineForPublish,
} from "@/lib/seo/refine-for-publish";

const coverImageSchema = z
  .string()
  .optional()
  .transform((v) => {
    const s = v?.trim();
    if (!s) return undefined;
    return s;
  })
  .refine(
    (v) =>
      !v ||
      v.startsWith("/") ||
      v.startsWith("data:image/") ||
      /^https?:\/\//i.test(v),
    { message: "Cover must be an uploaded image, data URL, or http(s) link" }
  );

const UpdateSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  coverImage: coverImageSchema,
  category: z.string().optional(),
  tags: z
    .array(z.string())
    .optional()
    .transform((t) => (t ? t.slice(0, 5) : t)),
  premium: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z
    .string()
    .optional()
    .transform((v) => {
      const s = v?.trim();
      return s || undefined;
    })
    .refine((v) => !v || /^https?:\/\//i.test(v), {
      message: "Canonical URL must be http(s)",
    }),
  adEligible: z.boolean().optional(),
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED", "REJECTED", "ARCHIVED"]).optional(),
  scheduledFor: z.union([z.string(), z.null()]).optional(),
  seriesSlug: z
    .string()
    .optional()
    .transform((v) => {
      const s = v?.trim().toLowerCase().replace(/\s+/g, "-");
      return s || undefined;
    }),
  seriesPart: z.coerce.number().int().min(1).max(99).optional().nullable(),
});

async function connectTags(blogId: string, tagSlugs: string[]) {
  await prisma.blogTag.deleteMany({ where: { blogId } });
  for (const raw of tagSlugs) {
    const slug = slugify(raw);
    if (!slug) continue;
    const tag = await prisma.tag.upsert({
      where: { slug },
      create: { slug, name: raw.replace(/-/g, " ") },
      update: {},
    });
    await prisma.blogTag.create({
      data: { blogId, tagId: tag.id },
    });
  }
}

/** GET any blog for admin edit form. */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }
    const { id } = await ctx.params;
    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }
    return NextResponse.json({
      data: {
        id: blog.id,
        slug: blog.slug,
        title: blog.title,
        excerpt: blog.excerpt || "",
        content: blog.content,
        coverImage: blog.coverImage || "",
        category: blog.category?.slug || "",
        tags: blog.tags.map((t) => t.tag.slug).slice(0, 5),
        premium: blog.isPremium,
        metaTitle: blog.metaTitle || "",
        metaDescription: blog.metaDescription || "",
        canonicalUrl: blog.canonicalUrl || "",
        adEligible: blog.adEligible,
        status: blog.status,
        scheduledFor: blog.scheduledFor?.toISOString() ?? null,
        seriesSlug: blog.seriesSlug || "",
        seriesPart: blog.seriesPart,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    console.error("[admin blogs GET]", err);
    return NextResponse.json({ error: "Failed to load blog" }, { status: 500 });
  }
}

/** PATCH any blog (including published) — admin content edit in place. */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { id } = await ctx.params;
    const existing = await prisma.blog.findUnique({
      where: { id },
      include: { category: { select: { name: true, slug: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const parsed = UpdateSchema.parse(await req.json());
    let status = (parsed.status ?? existing.status) as BlogStatus;

    let scheduledFor: Date | null | undefined = undefined;
    if (parsed.scheduledFor !== undefined) {
      if (parsed.scheduledFor === null || parsed.scheduledFor === "") {
        scheduledFor = null;
      } else {
        const d = new Date(parsed.scheduledFor);
        if (Number.isNaN(d.getTime())) {
          return NextResponse.json({ error: "Invalid schedule date" }, { status: 400 });
        }
        if (d.getTime() <= Date.now() && status !== BlogStatus.PUBLISHED) {
          return NextResponse.json(
            { error: "Schedule time must be in the future" },
            { status: 400 }
          );
        }
        scheduledFor = d;
        status = BlogStatus.DRAFT;
      }
    }

    let categoryId: string | null | undefined = undefined;
    let categoryName = existing.category?.name ?? null;
    let categorySlug = existing.category?.slug ?? null;
    if (parsed.category !== undefined) {
      if (parsed.category) {
        const cat = await prisma.category.findUnique({
          where: { slug: parsed.category },
          select: { id: true, name: true, slug: true },
        });
        categoryId = cat?.id ?? null;
        categoryName = cat?.name ?? null;
        categorySlug = cat?.slug ?? parsed.category;
      } else {
        categoryId = null;
        categoryName = null;
        categorySlug = null;
      }
    }

    const coverImage = await normalizeCoverImageUrl(parsed.coverImage);
    const becomingPublished =
      status === BlogStatus.PUBLISHED && existing.status !== BlogStatus.PUBLISHED;

    let title = parsed.title;
    let excerpt = parsed.excerpt || "";
    let content = parsed.content;
    let metaDescription = parsed.metaDescription;

    // Mandatory refine + AI-free gate whenever content is going (or staying) live.
    if (status === BlogStatus.PUBLISHED) {
      try {
        const cleaned = await refineForPublish({
          title,
          excerpt,
          content,
          metaDescription,
          categoryName,
          categorySlug,
          searchIntent: existing.metaKeywords,
        });
        title = cleaned.title;
        excerpt = cleaned.excerpt || "";
        content = cleaned.content;
        metaDescription = cleaned.metaDescription ?? metaDescription;
      } catch (err) {
        if (isAiFreePublishError(err)) {
          return NextResponse.json(
            {
              error: err.message,
              code: err.code,
              hits: err.hits,
            },
            { status: 422 }
          );
        }
        if (isRefinePublishError(err)) {
          return NextResponse.json(
            { error: err.message, code: err.code, reason: err.reason },
            { status: 422 }
          );
        }
        throw err;
      }
    }

    const nextReadingTime = readingTime(content);
    const qualityOk = isAdEligibleByQuality({
      slug: existing.slug,
      readingTime: nextReadingTime,
    });
    let nextAdEligible = existing.adEligible;
    if (status !== BlogStatus.PUBLISHED) {
      nextAdEligible = false;
    } else if (typeof parsed.adEligible === "boolean") {
      nextAdEligible = parsed.adEligible && qualityOk;
    } else if (becomingPublished) {
      const creator = await getCreatorQualityForUser(existing.authorId);
      nextAdEligible = defaultAdEligibleOnApprove({
        qualityOk,
        creator,
        moderatorOverride: parsed.adEligible,
      });
    } else if (!qualityOk) {
      nextAdEligible = false;
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        coverImage,
        readingTime: nextReadingTime,
        status,
        isPremium: parsed.premium ?? existing.isPremium,
        metaTitle: parsed.metaTitle,
        metaDescription,
        canonicalUrl:
          parsed.canonicalUrl !== undefined ? parsed.canonicalUrl || null : undefined,
        adEligible: nextAdEligible,
        seriesSlug: parsed.seriesSlug ?? null,
        seriesPart: parsed.seriesSlug ? (parsed.seriesPart ?? 1) : null,
        ...(scheduledFor !== undefined ? { scheduledFor } : {}),
        ...(categoryId !== undefined ? { categoryId } : {}),
        ...(becomingPublished ? { publishedAt: existing.publishedAt ?? new Date() } : {}),
      },
    });

    if (parsed.tags) {
      await connectTags(blog.id, parsed.tags);
    }

    if (becomingPublished) {
      void import("@/lib/notifications/blog-published").then(({ dispatchBlogPublishedNotifications }) =>
        dispatchBlogPublishedNotifications(blog.id)
      );
    }

    revalidatePath("/admin/blogs");
    revalidatePath(`/admin/blogs/${blog.id}`);
    revalidatePath("/dashboard/blogs");
    revalidatePath(`/blog/${blog.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      ok: true,
      blog: { id: blog.id, slug: blog.slug, status: blog.status },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      const first = err.errors[0];
      return NextResponse.json(
        { error: first?.message || "Invalid input" },
        { status: 400 }
      );
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    console.error("[admin blogs PATCH]", err);
    return NextResponse.json({ error: "Failed to update blog" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "DB not configured" }, { status: 503 });
    }

    const { id } = await params;
    const blog = await prisma.blog.findUnique({ where: { id }, select: { id: true } });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.poll.deleteMany({ where: { blogId: id } }),
      prisma.readingHistory.deleteMany({ where: { blogId: id } }),
      prisma.articleFeedback.deleteMany({ where: { blogId: id } }),
      prisma.blog.delete({ where: { id } }),
    ]);

    revalidatePath("/admin/blogs");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    console.error("[admin blogs DELETE]", err);
    return NextResponse.json({ error: "Failed to delete blog" }, { status: 500 });
  }
}
