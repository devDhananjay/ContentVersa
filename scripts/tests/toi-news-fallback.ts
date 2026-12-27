import assert from "node:assert/strict";
import { test } from "node:test";
import type { Prisma } from "@prisma/client";
import { wordCount } from "@/lib/seo/article-quality";
import { toiReportingArticleId } from "@/lib/seo/toi-article-fetch";
import { toiSourceKey } from "@/lib/seo/toi-rss";
import { parseUsefulNewsSections, usefulNewsNarrative } from "@/lib/seo/useful-news-format";

test("TOI keeps local briefing length, keyword metadata and fresh RSS coverage", async (t) => {
  const env = {
    DATABASE_URL: "postgresql://test:test@localhost/test",
    TOI_FEED_AUTHORIZED: "true",
    TOI_NEWS_SKIP_GEMINI: "true",
    OPENAI_API_KEY: "test-openai",
    GROQ_API_KEY: "test-groq",
  };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }

  const origin = "https://timesofindia.indiatimes.com";
  const publishedAt = new Date(Date.now() - 86_400_000);
  const stories = [
    { title: "Local library opens a new reading room", path: "/city/library/articleshow/101.cms" },
    { title: "Community exhibit opens on Saturday", path: "/city/exhibit/articleshow/102.cms" },
    { title: "New gallery schedule announced by organisers", path: "/city/gallery/articleshow/103.cms" },
    { title: "Summer reading programme opens on Monday", path: "/city/programme/articleshow/104.cms" },
    { title: "Numerology prediction for the coming year", path: "/astrology/numerology-tarot/year/articleshow/105.cms" },
  ];
  const sourceUrl = origin + stories[0].path;
  const sourcePhoto = "https://static.toiimg.com/thumb/msid-12345,width-1280,height-720,overlay-toi_sw,x_pad-1200/photo.jpg";
  const cleanPhoto = "https://static.toiimg.com/thumb/msid-12345,width-1280,height-720/photo.jpg";
  const quote = "We called for extra desk space when the room opened";

  const publishedBriefings = ["briefing", "archive"].map((slug) => ({
    id: slug,
    slug,
    title: `Published ${slug}`,
    excerpt: null,
    coverImage: slug === "briefing" ? sourcePhoto : null,
    metaKeywords: `${toiSourceKey(slug === "briefing" ? sourceUrl : `${origin}/city/archive/articleshow/100.cms`)}, toi-rewrite, toi-feed:latest`,
    publishedAt,
    createdAt: publishedAt,
    category: null,
  }));
  const create = t.mock.fn(async ({ data }: Prisma.BlogCreateArgs) => {
    assert.equal(data.status, "DRAFT");
    assert.equal(data.coverImage, cleanPhoto);
    const keywords = data.metaKeywords?.split(", ") ?? [];
    assert.equal(keywords.length, 13);
    assert.ok(keywords.includes(toiSourceKey(sourceUrl)));
    assert.ok(keywords.includes("toi-provider:local"));
    assert.ok(keywords.includes("toi-feed:latest"));
    assert.deepEqual(keywords.slice(-4, -1), ["India news", "ContentVerse", "Live news"]);
    const narrative = usefulNewsNarrative(data.content);
    assert.ok(wordCount(narrative) >= 320 && narrative.length >= 1200);
    const sections = parseUsefulNewsSections(data.content);
    assert.ok(sections);
    assert.ok(sections.keyTakeaways);
    assert.equal(sections.officialSource, "");
    assert.ok(sections.sources.includes(sourceUrl));
    assert.match(sections.sources, /Original reporting by The Times of India/);
    assert.ok(sections.whatHappened.includes(`“${quote}”`));
    assert.match(sections.whatHappened, /^### Reserving a desk\n\nDuring session 1/m);
    assert.match(sections.whatHappened, /^### How visitors checked in\n\nThe library offered guided visits/m);
    assert.doesNotMatch(data.content, /See our unrelated events guide/);
    assert.doesNotMatch(data.content, /999 attendees|a fabricated announcement/);
  });
  const globals = globalThis as typeof globalThis & { prisma?: unknown };
  const previousPrisma = globals.prisma;
  globals.prisma = {
    user: { findUnique: async () => ({ id: "owner" }) },
    blog: {
      findFirst: async () => null,
      findUnique: async () => null,
      findMany: async () => publishedBriefings,
      create,
    },
    category: { upsert: async () => ({ id: "category" }) },
    tag: { upsert: async ({ where }: Prisma.TagUpsertArgs) => ({ id: where.slug }) },
  };
  t.after(() => { globals.prisma = previousPrisma; });
  const { runToiNewsIngest } = await import("@/lib/seo/toi-news-ingest");
  const { getNewsDesk, getRelatedNewsBriefings } = await import("@/lib/data/live-news");

  const { rewriteToiHeadline } = await import("@/lib/seo/toi-news-rewrite");
  const rss = stories.map(({ title, path }) => `<item><title>${title}</title><link>${origin}${path}</link><pubDate>${new Date().toUTCString()}</pubDate></item>`).join("");
  const body = [
    `Library coordinator Noor Patel said, “${quote}”.`,
    ...Array.from({ length: 28 }, (_, i) =>
      `During session ${i + 1}, volunteers showed visitors how to reserve a reading desk and find books in the new community collection.`,
    ),
  ].join(" ");
  let aiResponse: "offline" | "short" | "number" | "quote" | "verified" = "offline";
  const fetchMock = t.mock.method(globalThis, "fetch", async (input: Parameters<typeof fetch>[0]) => {
    const url = new URL(String(input));
    if (url.hostname === "api.openai.com") {
      if (aiResponse === "offline") throw new Error("Network unavailable");
      const { title } = stories[0];
      const content = aiResponse === "number" ? `${body} The library welcomed 999 attendees.`
        : aiResponse === "quote" ? `${body} Noor Patel said “a fabricated announcement”.`
        : aiResponse === "verified" ? body
        : "Volunteers opened a reading room where visitors can reserve seats and browse the community collection.";
      return Response.json({ choices: [{ message: { content: JSON.stringify({ title, content }) } }] });
    }
    if (url.hostname === "api.groq.com") return new Response("Invalid JSON");
    if (url.href === `${origin}/rssfeedmostrecent.cms`) return new Response(rss);
    if (url.origin === origin && url.pathname.startsWith("/rssfeed")) return new Response("<rss />");
    const story = url.origin === origin
      ? stories.find(({ path }) => toiReportingArticleId(origin + path) === toiReportingArticleId(url.href))
      : undefined;
    if (story === stories[2]) {
      return new Response(`<meta property="og:description" content="${body}">`);
    }
    if (story && story !== stories[4]) {
      const articleBody = story === stories[1] ? body.slice(0, 260) : body
        .replace(". During session 1,", ".Reserving a deskDuring session 1,")
        + "How visitors checked inThe library offered guided visits.See our unrelated events guide";
      const canonicalUrl = story === stories[3] ? sourceUrl : origin + story.path;
      return new Response([
        `<script type="application/ld+json">${JSON.stringify({
          "@type": "NewsArticle", articleBody, headline: story.title, url: canonicalUrl, thumbnailUrl: sourcePhoto,
        })}</script>`,
        "<h2>Reserving a desk</h2>",
        '<span class="br"></span><span class="strong">How visitors checked in</span><span class="br"></span>',
        '<a href="/reading?utm_source=contentofinterest">See our unrelated events guide</a>',
      ].join(""));
    }
    assert.fail(`Unexpected fetch to ${url}`);
  });

  const options = { feedKeys: ["latest"], force: true, publish: false };
  const expected = {
    scanned: 5, created: 1, skipped: 1, failed: 3, published: 0,
    slugs: ["local-library-opens-a-new-reading-room"], notifiedStories: 0, notifiedUsers: 0,
  };
  assert.deepEqual(await runToiNewsIngest(options), expected);
  assert.equal(create.mock.callCount(), 1);
  assert.ok(fetchMock.mock.calls.every(({ arguments: [url] }) => !String(url).includes("articleshow/105.cms")));

  aiResponse = "short";
  assert.deepEqual(await runToiNewsIngest(options), expected);
  assert.equal(create.mock.callCount(), 2);
  for (const response of ["number", "quote", "verified"] as const) {
    aiResponse = response;
    const result = await rewriteToiHeadline({
      title: stories[0].title, link: sourceUrl, articleBody: body, feedKey: "latest",
    }, "lifestyle");
    assert.ok(result.ok);
    assert.equal(result.article.provider, response === "verified" ? "openai" : "local");
  }

  process.env.TOI_FEED_AUTHORIZED = "false";
  const desk = await getNewsDesk(5);
  assert.equal(desk.items[0]?.title, stories[1].title);
  assert.ok(desk.items.some(({ title, hasBriefing }) => title === publishedBriefings[0].title && hasBriefing));
  assert.ok(desk.items.every(({ title }) => title !== stories[0].title && title !== stories[4].title));
  assert.equal(desk.items.find(({ id }) => id === "briefing")?.imageUrl, cleanPhoto);
  assert.ok(desk.items.every(({ imageUrl }) => !imageUrl?.includes("overlay-toi")));
  const more = await getRelatedNewsBriefings(publishedBriefings[0]);
  assert.deepEqual(more.articles.map(({ href }) => href), ["/blog/archive"]);
});
