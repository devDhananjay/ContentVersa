import Link from "next/link";
import { BandAd } from "@/components/ads/band-ad";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { CricketNewsCard } from "@/components/sports/cricket-news-card";
import { buildMetadata } from "@/lib/seo";
import { hubBreadcrumbJsonLd, hubCollectionJsonLd } from "@/lib/seo/hub-seo";
import { getStoredCricketNewsList, getStoredCricketNewsReports } from "@/lib/sports/news-db";

export const dynamic = "force-dynamic";

const path = "/sports/news";
const name = "Latest Cricket News and Match Reports";
const description = "Read the latest cricket news, match reports and scorecard analysis on ContentVerse India.";

export async function generateMetadata() {
  const reports = await getStoredCricketNewsReports(1).catch(() => []);
  return buildMetadata({ title: name, description, path, noIndex: reports.length === 0 });
}

export default async function CricketNewsIndexPage() {
  const reports = await getStoredCricketNewsReports(200).catch(() => []);
  const featured = reports.length > 0 ? reports.slice(0, 12) : await getStoredCricketNewsList(12);
  const archive = reports.slice(12);

  return (
    <div className="container space-y-8 py-8 md:py-12">
      <HubJsonLd blocks={[hubCollectionJsonLd({ name, description, path }), hubBreadcrumbJsonLd(name, path)]} />
      <header className="space-y-3">
        <Link href="/sports" className="text-sm font-semibold text-primary hover:underline">Sports Hub</Link>
        <h1 className="font-display text-3xl font-extrabold md:text-4xl">{name}</h1>
        <p className="max-w-2xl text-muted-foreground">{description}</p>
      </header>
      {featured.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => <li key={item.id}><CricketNewsCard item={item} /></li>)}
        </ul>
      ) : (
        <p className="text-muted-foreground">Cricket reports will appear here as they are published.</p>
      )}
      {reports.length >= 6 && <BandAd slotKey="hub" placement="sports-news-archive" />}
      {archive.length > 0 && (
        <section aria-labelledby="cricket-news-archive" className="space-y-4">
          <h2 id="cricket-news-archive" className="font-display text-2xl font-bold">More cricket reports</h2>
          <ul className="divide-y rounded-xl border">
            {archive.map(({ id, headline, publishedAt }) => (
              <li key={id} className="flex flex-wrap items-baseline justify-between gap-2 p-4">
                <Link href={"/sports/news/" + id} prefetch={false} className="font-medium hover:underline">{headline}</Link>
                <time dateTime={publishedAt} className="text-sm text-muted-foreground">
                  {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(publishedAt))}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
