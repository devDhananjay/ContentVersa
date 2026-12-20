import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BadgeCheck, Globe, Twitter } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BlogCard } from "@/components/blog/blog-card";
import { FollowButton } from "@/components/profile/follow-button";
import { ProfileReelsSection } from "@/components/profile/profile-reels-section";
import { AUTHORS, BLOGS, type Author, type Blog } from "@/lib/data/blogs";
import { getBlogsForProfile, PROFILE_POSTS_PER_PAGE } from "@/lib/data/blog-db";
import { getPublishedReelsForAuthor } from "@/lib/reels/data";
import { formatNumber, getInitials } from "@/lib/utils";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata, canonicalPageUrl } from "@/lib/seo";
import { isIndexableProfile } from "@/lib/seo/crawl-policy";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { LocaleLink } from "@/components/i18n/locale-link";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

function profilePageNumber(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function profilePath(username: string, page = 1) {
  const path = `/profile/${encodeURIComponent(username)}`;
  return page > 1 ? `${path}?page=${page}` : path;
}

export async function generateMetadata({ params, searchParams }: ProfilePageProps): Promise<Metadata> {
  const [{ username }, { page: rawPage }] = await Promise.all([params, searchParams]);
  const page = profilePageNumber(rawPage);
  const fromDb = await getBlogsForProfile(username, page);
  const user = fromDb?.user ?? AUTHORS.find((a) => a.username === username);
  const articleCount =
    fromDb?.total ??
    BLOGS.filter((b) => b.author.username === username).length;
  return buildMetadata({
    title: user ? `${user.name} (@${user.username}) – Author Profile${page > 1 ? ` – Page ${page}` : ""}` : "Profile",
    description: user?.bio,
    path: profilePath(username, page),
    image: user?.avatar,
    noIndex: !isIndexableProfile(articleCount) || (page > 1 && !fromDb?.blogs.length),
  });
}

export default async function ProfilePage({ params, searchParams }: ProfilePageProps) {
  const [{ username }, { page: rawPage }] = await Promise.all([params, searchParams]);
  const page = profilePageNumber(rawPage);
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const fromDb = await getBlogsForProfile(username, page);
  if (page > 1 && !fromDb?.blogs.length) notFound();

  let user: Author;
  let blogs: Blog[];
  let targetUserId: string | null = null;

  if (fromDb) {
    user = fromDb.user;
    blogs = fromDb.blogs;
    targetUserId = fromDb.userId;
  } else {
    const mockUser = AUTHORS.find((a) => a.username === username);
    if (!mockUser) return notFound();
    user = mockUser;
    blogs = BLOGS.filter((b) => b.author.username === user.username);
  }

  const blogCount = fromDb?.total ?? blogs.length;
  const totalViews = fromDb?.totalViews ?? blogs.reduce((s, b) => s + b.views, 0);
  const pageCount = Math.ceil(blogCount / PROFILE_POSTS_PER_PAGE);
  const profileReels = targetUserId
    ? await getPublishedReelsForAuthor(targetUserId, 24)
    : [];
  const profileUrl = canonicalPageUrl(`/profile/${user.username}`);
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: profileUrl,
    mainEntity: {
      "@type": "Person",
      "@id": `${profileUrl}#author`,
      name: user.name,
      alternateName: user.username,
      description: user.bio || undefined,
      url: profileUrl,
    },
  };

  return (
    <div>
      {locale === "en" && isIndexableProfile(blogCount) ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <div className="relative h-56 md:h-72 overflow-hidden bg-gradient-to-br from-neon-blue/20 via-neon-purple/20 to-neon-pink/20">
        <div className="absolute inset-0 grid-noise opacity-30" />
      </div>
      <div className="container -mt-20 relative">
        <PageBack href="/blogs" label={t(dict, "footer.blogs")} className="mb-4" />
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="flex items-end gap-5">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-neon-blue via-neon-purple to-neon-pink blur opacity-40" />
              <Avatar className="relative h-32 w-32 border-4 border-background">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </div>
            <div className="pb-2">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
                  {user.name}
                </h1>
                {user.verified && <BadgeCheck className="h-6 w-6 text-neon-cyan" />}
              </div>
              <p className="text-muted-foreground">@{user.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">Message</Button>
            <FollowButton
              username={user.username}
              targetUserId={targetUserId}
              initialFollowerCount={user.followers}
            />
          </div>
        </div>

        <div className="mt-6 max-w-2xl">
          <p className="text-lg text-foreground/90">{user.bio || "No bio yet."}</p>
        </div>

        <div className="mt-6 grid grid-cols-3 max-w-md gap-4">
          <div>
            <p className="font-display text-2xl font-extrabold">
              {formatNumber(user.followers)}
            </p>
            <p className="text-xs text-muted-foreground">Followers</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold">{blogCount}</p>
            <p className="text-xs text-muted-foreground">Blogs</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold">
              {formatNumber(totalViews)}
            </p>
            <p className="text-xs text-muted-foreground">Total views</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Badge variant="neon" className="gap-1.5">
            <Twitter className="h-3 w-3" /> @{user.username}
          </Badge>
          <Badge variant="secondary" className="gap-1.5">
            <Globe className="h-3 w-3" /> {user.username}.dev
          </Badge>
        </div>

        <ProfileReelsSection
          reels={profileReels}
          authorFirstName={user.name.split(" ")[0] || user.name}
        />

        <div className="mt-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight mb-6">
            Posts by {user.name.split(" ")[0]}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {blogs.length > 0 ? (
              blogs.map((b, i) => <BlogCard key={b.id} blog={b} index={i} />)
            ) : (
              <p className="text-muted-foreground col-span-3">
                {user.name} hasn&apos;t published anything yet.
              </p>
            )}
          </div>
          {fromDb && pageCount > 1 && (
            <nav aria-label={locale === "hi" ? "लेखों के पेज" : "Article pages"} className="mt-6 flex flex-wrap items-center justify-center gap-4">
              {page > 1 && (
                <Button asChild variant="outline">
                  <LocaleLink href={profilePath(user.username, page - 1)}>
                    {locale === "hi" ? "पिछला पेज" : "Previous page"}
                  </LocaleLink>
                </Button>
              )}
              <span className="text-sm text-muted-foreground">{page} / {pageCount}</span>
              {page < pageCount && (
                <Button asChild variant="outline">
                  <LocaleLink href={profilePath(user.username, page + 1)}>
                    {locale === "hi" ? "अगला पेज" : "Next page"}
                  </LocaleLink>
                </Button>
              )}
            </nav>
          )}
          <HubAdSense className="!px-0" />
        </div>
      </div>
    </div>
  );
}
