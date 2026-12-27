import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen } from "lucide-react";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import { getContinueReading } from "@/lib/data/reading-history";
import { shouldSkipImageOptimization } from "@/lib/upload";
import { getDictionary, t, tf } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";

export async function getHomeReadingProgress() {
  const session = await getCurrentUser().catch(() => null);
  const userId = session ? await resolveUserId(session).catch(() => null) : null;
  const visitorKey = (await cookies()).get("cv_reader")?.value;
  const items = await getContinueReading({ userId, visitorKey }, 8);
  return { items, userId };
}

/** Resume only articles the reader has already started. */
export async function ContinueReadingStrip({
  items,
  userId,
}: Awaited<ReturnType<typeof getHomeReadingProgress>>) {
  if (!items.length) return null;
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <section
      id="continue-reading"
      className="scroll-mt-[calc(var(--site-header-offset)+1rem)] border-y border-border/60"
      aria-labelledby="continue-reading-heading"
    >
      <div className="container py-10 md:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
              <BookOpen className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
                {t(dict, "home.continueEyebrow")}
              </p>
              <h2
                id="continue-reading-heading"
                className="mt-0.5 font-display text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {t(dict, "home.continueTitle")}
              </h2>
            </div>
          </div>
          {userId ? (
            <Link
              href="/dashboard/bookmarks"
              className="hidden items-center gap-1 text-sm font-semibold text-muted-foreground transition hover:text-foreground sm:inline-flex"
            >
              {t(dict, "home.continueLibrary")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/auth/sign-in?next=/"
              className="hidden items-center gap-1 text-sm font-semibold text-muted-foreground transition hover:text-foreground sm:inline-flex"
            >
              {t(dict, "home.continueSignIn")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
          {items.map((item) => (
            <Link
              key={item.blogId}
              href={`/blog/${item.slug}`}
              className="v2-raised v2-lift group relative w-[220px] shrink-0 snap-start overflow-hidden sm:w-[240px]"
            >
              <div className="relative aspect-[16/10] bg-muted">
                {item.coverImage ? (
                  <Image
                    src={item.coverImage}
                    alt=""
                    fill
                    sizes="240px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                    unoptimized={shouldSkipImageOptimization(item.coverImage)}
                  />
                ) : (
                  <div className="v2-aurora flex h-full items-center justify-center text-xs text-muted-foreground">
                    {t(dict, "home.continueArticle")}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-black/35">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${item.progress}%`,
                    }}
                  />
                </div>
              </div>
              <div className="p-3.5">
                <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug tracking-tight group-hover:text-primary sm:text-[0.95rem]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {tf(dict, "home.continueResume", { n: item.progress })}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-5 sm:hidden">
          <Link
            href={userId ? "/dashboard/bookmarks" : "/blogs"}
            className="v2-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold"
          >
            {userId ? t(dict, "home.continueLibrary") : t(dict, "home.continueBrowse")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
