import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UsefulNewsArticle } from "@/components/news/useful-news-article";
import { NewsReadingLinks } from "@/components/news/news-reading-links";
import { ContentRecommendations } from "@/components/seo/content-recommendations";
import { ArticleAdSlot } from "@/components/ads/article-ad-slot";
import { getContentRecommendations } from "@/lib/seo/content-recommendations";
import { stripSourcePromoBoilerplate } from "@/lib/seo/news-promo-filter";
import { fetchToiArticleText } from "@/lib/seo/toi-article-fetch";
import { getNewsEditorialCover, isNewsIllustration } from "@/lib/seo/news-editorial-cover";
import { dedupeBriefingParagraphs, rewriteLocally } from "@/lib/seo/toi-news-rewrite";
import { readingTime } from "@/lib/utils";

export const metadata = {
  title: "Local news preview",
  robots: { index: false, follow: false },
};

const stories = [
  {
    key: "tech",
    label: "Technology",
    headline: "How Sundar Pichai uses Gemini before meeting other CEOs",
    excerpt: "A follow-up question helps Google’s chief prepare for conversations with other business leaders.",
    context: [
      "### Where the interview fits into Google’s Gemini strategy",
      "Pichai described the meeting-preparation example in [TIME’s April profile of Alphabet](https://time.com/collection/time100-most-influential-companies/2026/alphabet/). The detail that makes the exchange worth following is the second question. He is asking for another interpretation of what might matter to the person he is about to see. The answer gives him a line of inquiry for the meeting, where the other person can explain their own priorities.",
      "The company’s public roadmap shows how that personal use differs from the work Google wants its assistants to take on. At its [May 2026 developer conference](https://blog.google/innovation-and-ai/technology/developers-tools/google-io-2026-collection/), Google presented Gemini 3.5 Flash alongside Gemini Spark and new agent features in Search. Those announcements described assistants that could carry work across multiple steps. Pichai’s interview described a smaller task that takes place before a conversation and ends when he walks into the room.",
      "The dates matter in this story. The meeting anecdote was already public before I/O 2026. The December report drew attention to it again and also covered Pichai’s separate reaction to the launch video. The two episodes show different ways he discussed AI in public, from a private preparation habit to a joke about Google’s next conference.",
    ],
    link: "https://timesofindia.indiatimes.com/technology/tech-news/google-ceo-sundar-pichai-on-advice-he-takes-from-gemini-before-he-meets-other-ceos-that-he-says-makes-for-a-more-human-connection/articleshow/137065055.cms",
  },
  {
    key: "education",
    label: "Education",
    headline: "What the US work authorization backlog means for graduates",
    excerpt: "How the September snapshot counts applications and what it leaves open about individual cases.",
    context: [
      "### How to read the backlog count",
      "The reported September figure is a snapshot of pending initial applications at the end of the quarter. The [USCIS data library](https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data) publishes filing and decision figures alongside counts of applications still pending. Those measures answer different questions. A pending count shows how many cases were open on the reporting date. It does not show how long those cases had been open or when any one case would be decided.",
      "[USCIS guidance on Optional Practical Training](https://www.uscis.gov/node/50597) distinguishes ordinary post-completion OPT from the later extension available to eligible graduates in STEM fields. The queue for a first employment authorization and the queue for an extension cover applicants at different stages of the process.",
    ],
    link: "https://timesofindia.indiatimes.com/education/study-abroad/uscis-has-36891-pending-initial-opt-applications-why-indian-graduates-could-lose-months-of-their-12-month-work-authorisation-while-waiting-for-approval/articleshow/137031992.cms",
  },
  {
    key: "legal",
    label: "Consumer affairs",
    headline: "Tripura consumer commission upholds refund after disputed transactions",
    excerpt: "The appeal kept the refund in place and changed the compensation and litigation awards.",
    context: [
      "### What the appeal changed",
      "The refund and the two awards serve separate purposes. The refund covers the money withdrawn from the account, with interest. The other amounts cover the distress suffered by the customer and the costs of bringing the case. The state commission kept the finding against the bank but reduced the latter two awards. Together they total ₹30,000, made up of ₹20,000 in compensation and ₹10,000 in litigation costs.",
      "The [Reserve Bank of India’s customer protection guidance](https://www.rbi.org.in/commonman/Upload/English/Notification/PDFs/NOTI1506072017.PDF) explains why the timing of a report can matter in disputed electronic transactions. It distinguishes between bank fault, customer negligence and problems elsewhere in the payment system. The Tripura decision concerns the evidence and circumstances of this particular account.",
    ],
    link: "https://timesofindia.indiatimes.com/legal/news/man-loses-rs-59000-in-four-unauthorised-bank-transactions-consumer-court-orders-tripura-gramin-bank-to-refund-money-with-9-interest-pay-rs-30000-compensation/articleshow/137032229.cms",
  },
];

export default async function LocalNewsPreview({ searchParams }: {
  searchParams: Promise<{ story?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();

  const { story } = await searchParams;
  const selected = stories.find(({ key }) => key === story) ?? stories[0];
  const source = await fetchToiArticleText(selected.link);
  const article = source?.headline ? rewriteLocally({
    title: source.headline,
    description: source.description,
    articleBody: source.articleBody,
    publishedAt: source.datePublished,
    feedKey: "latest",
    link: selected.link,
  }, selected.key === "education" ? "education" : "lifestyle") : null;
  const content = article ? stripSourcePromoBoilerplate(dedupeBriefingParagraphs(article.content))
    .replace(/(?=\n\n## (?:Key takeaways|Related tools|Sources)\n)/, `\n\n${selected.context.join("\n\n")}`) : "";
  const cover = getNewsEditorialCover({ title: article?.title, sourceUrl: selected.link, coverImage: source?.imageUrl });
  const tools = getContentRecommendations({ title: article?.title, summary: article?.excerpt });
  const moreNews = stories.filter(({ key }) => key !== selected.key).map(({ key, headline, excerpt }) => ({
    href: `/news/preview?story=${key}`,
    title: headline,
    excerpt,
  }));

  return (
    <main className="container max-w-4xl py-8 md:py-12">
      <div className="mb-7 border-b border-border pb-5">
        <p className="mb-3 text-sm font-medium text-muted-foreground">Local news preview</p>
        <nav aria-label="Preview articles" className="flex flex-wrap gap-2">
          {stories.map(({ key, label }) => (
            <Link
              key={key}
              href={`/news/preview?story=${key}`}
              prefetch={false}
              aria-current={key === selected.key ? "page" : undefined}
              className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {article ? (
        <article>
          <header className="mb-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {selected.label} · {readingTime(content)} min read
            </p>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              {article.title}
            </h1>
          </header>
          <figure className="mb-7">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
              <Image
                src={cover}
                alt=""
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover"
                unoptimized
              />
            </div>
            <figcaption className="mt-2 text-xs text-muted-foreground">
              {isNewsIllustration(cover) ? "Editorial illustration" : selected.key === "legal" ? "Representative image via The Times of India" : "Image via The Times of India"}
            </figcaption>
          </figure>
          <UsefulNewsArticle
            content={content}
            midAd={<ArticleAdSlot preview />}
          />
          <NewsReadingLinks articles={moreNews} related={false} />
          <ContentRecommendations links={tools} fallbackLinks={[]} source="news-story" premium className="mt-7" />
        </article>
      ) : (
        <p role="status" className="text-muted-foreground">
          The original report is unavailable right now. Try another article or refresh this preview.
        </p>
      )}
    </main>
  );
}
