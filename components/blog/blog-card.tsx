"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Eye, Heart, MessageCircle } from "lucide-react";
import { BookmarkButton } from "@/components/blog/bookmark-button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatNumber, getInitials, timeAgo } from "@/lib/utils";
import { CATEGORIES } from "@/lib/data/categories";
import type { Blog } from "@/lib/data/blogs";
import { cn } from "@/lib/utils";
import { resolveBlogCoverImage, shouldSkipImageOptimization } from "@/lib/upload";

interface BlogCardProps {
  blog: Blog;
  variant?: "default" | "horizontal" | "compact" | "featured" | "recommended";
  index?: number;
  /** Skip scroll-triggered fade-in (use on listing pages). */
  eager?: boolean;
}

export function BlogCard({
  blog,
  variant = "default",
  index = 0,
  eager = false,
}: BlogCardProps) {
  const category = CATEGORIES.find((c) => c.slug === blog.category);
  const coverSrc = resolveBlogCoverImage(blog.coverImage);
  const [imgSrc, setImgSrc] = React.useState(coverSrc);
  React.useEffect(() => {
    setImgSrc(coverSrc);
  }, [coverSrc]);
  const coverUnoptimized = shouldSkipImageOptimization(imgSrc);

  if (variant === "featured") {
    return (
      <article
        className="group relative col-span-1 h-full min-h-[280px] overflow-hidden rounded-3xl border bg-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-neon md:col-span-2 md:row-span-2 md:min-h-0"
      >
        <Link href={`/blog/${blog.slug}`} className="absolute inset-0 block">
          <Image
            src={imgSrc}
            alt={blog.title}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            unoptimized={coverUnoptimized}
            onError={() => setImgSrc("/og-default.jpg")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge variant="gradient" className="shadow-lg">Featured</Badge>
            {category && (
              <Badge variant="neon" className="bg-black/40 backdrop-blur">
                {category.name}
              </Badge>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 text-white">
            <h2 className="font-display text-xl md:text-3xl font-semibold leading-[1.2] tracking-[-0.01em] mb-2 line-clamp-3 group-hover:text-gradient transition-all duration-300">
              {blog.title}
            </h2>
            <p className="text-sm text-white/80 line-clamp-2 max-w-2xl mb-4">
              {blog.excerpt}
            </p>
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border-2 border-white/20">
                <AvatarImage src={blog.author.avatar} alt={blog.author.name} />
                <AvatarFallback>{getInitials(blog.author.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{blog.author.name}</p>
                <p className="text-xs text-white/60 flex items-center gap-2">
                  <Clock className="h-3 w-3" /> {blog.readingTime} min read · {timeAgo(blog.publishedAt)}
                </p>
              </div>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article
        className="group flex gap-4 rounded-2xl p-3 hover:bg-muted/40 transition-colors"
      >
        <Link href={`/blog/${blog.slug}`} className="relative shrink-0">
          <div className="relative h-24 w-24 md:h-28 md:w-28 overflow-hidden rounded-xl">
            <Image src={imgSrc} alt={blog.title} fill sizes="120px" className="object-cover" unoptimized={coverUnoptimized} onError={() => setImgSrc("/og-default.jpg")} />
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            {category && (
              <Badge variant="secondary" className="text-[10px]">
                {category.name}
              </Badge>
            )}
            <span>{timeAgo(blog.publishedAt)}</span>
          </div>
          <Link href={`/blog/${blog.slug}`}>
            <h3 className="font-display font-semibold text-base leading-snug line-clamp-2 group-hover:text-gradient transition-colors">
              {blog.title}
            </h3>
          </Link>
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" /> {formatNumber(blog.views)}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3 w-3" /> {formatNumber(blog.likes)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {blog.readingTime}m
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <Link
        href={`/blog/${blog.slug}`}
        className="group flex items-start gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors"
      >
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
          <Image src={imgSrc} alt={blog.title} fill sizes="64px" className="object-cover" unoptimized={coverUnoptimized} onError={() => setImgSrc("/og-default.jpg")} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-medium text-sm line-clamp-2 leading-snug group-hover:text-foreground">
            {blog.title}
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            {blog.author.name} · {blog.readingTime}m
          </p>
        </div>
      </Link>
    );
  }

  const recommended = variant === "recommended";
  void index;
  void eager;
  return (
    <article
      className={recommended
        ? "group relative h-full min-w-0 overflow-hidden rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_10px_24px_-14px_rgba(112,76,32,0.4)] motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:from-[#22232b] dark:to-card dark:hover:border-[#d8b98e]/50"
        : "group relative overflow-hidden rounded-2xl border bg-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-neon-purple/40 hover:shadow-neon"}
    >
      <Link href={`/blog/${blog.slug}`} prefetch={recommended ? false : undefined} className={recommended ? "flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" : "block"}>
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={imgSrc}
            alt={blog.title}
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className={recommended ? "object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" : "object-cover transition-transform duration-700 ease-out group-hover:scale-110"}
            unoptimized={coverUnoptimized}
            onError={() => setImgSrc("/og-default.jpg")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute top-3 left-3 flex gap-2">
            {category && (
              <Badge
                className={recommended
                ? "border border-white/60 bg-[#fffaf0]/95 text-[#70491d] shadow-sm backdrop-blur"
                : cn(
                  "bg-gradient-to-r text-white border-0 shadow-lg",
                  category.color
                )}
              >
                {category.name}
              </Badge>
            )}
            {blog.premium && <Badge variant="orange">Premium</Badge>}
            {blog.trending && <Badge variant="pink">🔥 Trending</Badge>}
          </div>
          <BookmarkButton
            blogRef={blog.slug}
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-black/40 backdrop-blur text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            iconClassName="h-4 w-4"
          />
        </div>

        <div className={recommended ? "flex flex-1 flex-col p-4 sm:p-5" : "p-5"}>
          <h3 className={recommended
            ? "mb-2 font-display text-lg font-semibold leading-snug line-clamp-2 text-foreground transition-colors group-hover:text-[#94601f] dark:group-hover:text-[#f0c992]"
            : "font-display font-bold text-lg leading-snug line-clamp-2 mb-2 group-hover:text-gradient transition-all"}>
            {blog.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {blog.excerpt}
          </p>

          <div className={recommended ? "mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#ece4d8] pt-3 dark:border-white/10" : "flex items-center justify-between"}>
            <div className="flex items-center gap-2 min-w-0">
              <Avatar className="h-8 w-8">
                <AvatarImage src={blog.author.avatar} alt={blog.author.name} />
                <AvatarFallback>{getInitials(blog.author.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{blog.author.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {timeAgo(blog.publishedAt)} · {blog.readingTime}m
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" /> {formatNumber(blog.views)}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" /> {formatNumber(blog.likes)}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3 w-3" /> {formatNumber(blog.comments)}
              </span>
            </div>
          </div>
          {recommended && (
            <div className="mt-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#94601f] dark:text-[#e8bf87]">
              <span>Read article</span>
              <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
