import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { BlogCard } from "@/components/blog/blog-card";
import { Button } from "@/components/ui/button";
import type { Blog } from "@/lib/data/blogs";

interface SportsBlogSectionProps {
  blogs: Blog[];
}

export function SportsBlogSection({ blogs }: SportsBlogSectionProps) {
  return (
    <section>
      <div className="flex items-end justify-between mb-6">
        <div>
          <span className="text-sm font-semibold uppercase tracking-widest text-neon-purple">
            From our writers
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight mt-1">
            Sports <span className="text-gradient">Editorial</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Analysis, opinion and culture from the ContentVerse India community
          </p>
        </div>
        <Link href="/category/sports" className="hidden md:block">
          <Button variant="outline" size="sm" className="gap-2">
            All sports blogs <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {blogs.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {blogs.map((blog, i) => (
            <BlogCard key={blog.id} blog={blog} index={i} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center space-y-3">
          <PenLine className="h-7 w-7 mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Explore live cricket match schedules, NRR calculators, and India sports briefings.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/tools/lifestyle/cricket-net-run-rate">
              <Button variant="outline" size="sm">Cricket NRR Calculator</Button>
            </Link>
            <Link href="/news">
              <Button variant="gradient" size="sm">India Sports News</Button>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
