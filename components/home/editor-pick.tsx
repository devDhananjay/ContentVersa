"use client";

import Link from "next/link";
import Image from "next/image";
import { Crown, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Blog } from "@/lib/data/blogs";
import { resolveBlogCoverImage } from "@/lib/upload";
import { formatNumber, getInitials, timeAgo } from "@/lib/utils";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { tf } from "@/lib/i18n/get-dictionary";

export function EditorPick({ blogs }: { blogs: Blog[] }) {
  const { t, dict } = useDictionary();
  if (!blogs.length) return null;

  return (
    <section
      id="editor-picks"
      className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-12 md:py-16"
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="v2-eyebrow inline-flex items-center gap-1.5">
            <Crown className="h-3.5 w-3.5" />
            {t("home.editorEyebrow")}
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight md:text-4xl">
            {t("home.editorTitleBefore")}{" "}
            <span className="text-gradient italic">{t("home.editorTitleAccent")}</span>
          </h2>
        </div>
        <Link href="/blogs?sort=editor" className="hidden sm:block">
          <Button variant="outline" className="gap-2 rounded-full">
            {t("home.editorSeeAll")} <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {blogs.map((b) => (
          <article
            key={b.id}
            className="v2-raised v2-lift group flex flex-col overflow-hidden"
          >
            <div className="relative aspect-[16/10] shrink-0 bg-muted/50">
              {b.coverImage ? (
                <Image
                  src={resolveBlogCoverImage(b.coverImage)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-accent/20" />
              )}
              <Badge
                variant="orange"
                className="absolute left-3 top-3 shadow-sm"
              >
                <Crown className="mr-1 h-3 w-3" /> {t("home.editorPickBadge")}
              </Badge>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <Link href={`/blog/${b.slug}`}>
                <h3 className="font-display text-xl font-semibold leading-snug tracking-tight line-clamp-2 group-hover:text-primary">
                  {b.title}
                </h3>
              </Link>
              <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                {b.excerpt}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar className="h-8 w-8">
                    {b.author.avatar ? (
                      <AvatarImage src={b.author.avatar} alt={b.author.name} />
                    ) : null}
                    <AvatarFallback>{getInitials(b.author.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">{b.author.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {timeAgo(b.publishedAt)} · {b.readingTime}m
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {tf(dict, "home.editorReads", { n: formatNumber(b.views) })}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 sm:hidden">
        <Link href="/blogs?sort=editor">
          <Button variant="gradient" className="w-full gap-2">
            {t("home.editorSeeAllPicks")} <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
