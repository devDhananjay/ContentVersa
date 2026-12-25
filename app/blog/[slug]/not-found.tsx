import Link from "next/link";
import { FileQuestion, Newspaper, Search, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BlogNotFound() {
  return (
    <div className="container max-w-2xl py-16 text-center space-y-6">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileQuestion className="h-7 w-7" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Article not found
        </h1>
        <p className="text-muted-foreground">
          This article may have been moved, archived, or the link has a typo. Explore the latest India news, guides, and free tools below.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/news" className="gap-2">
            <Newspaper className="h-4 w-4" />
            Live News
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/blogs" className="gap-2">
            All Articles
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/tools" className="gap-2">
            <Wrench className="h-4 w-4" />
            510+ Free Tools
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/search" className="gap-2">
            <Search className="h-4 w-4" />
            Search
          </Link>
        </Button>
      </div>
    </div>
  );
}
