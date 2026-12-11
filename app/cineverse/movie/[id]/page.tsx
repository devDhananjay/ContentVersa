import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchMovieDetail } from "@/lib/cineverse/tmdb-extras";
import { buildMetadata } from "@/lib/seo";
import { isIndexableMovieOverview } from "@/lib/cineverse/movie-seo";
import { MovieDetailView } from "@/components/cineverse/movie-detail-view";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const movie = await fetchMovieDetail(id);
  if (!movie) return buildMetadata({ title: "Movie not found", noIndex: true });

  const castHint = movie.cast
    .slice(0, 3)
    .map((c) => c.name)
    .join(", ");

  // AdSense-safe: only index movies with a real overview (raise bar vs thin TMDB shells).
  const streaming = movie.providers.some((provider) => provider.type === "stream");
  const details = [
    movie.ottReleaseDate ? "OTT Release Date" : streaming ? "Where to Watch in India" : "Story",
    movie.cast.length ? "Cast" : undefined,
    movie.trailers.length && !movie.ottReleaseDate && !streaming ? "Trailers" : undefined,
  ].filter(Boolean).join(", ");

  return buildMetadata({
    title: `${movie.title} – ${details}`,
    description:
      movie.overview ||
      `Explore ${movie.title} on CineVerse${castHint ? `, featuring ${castHint}` : ""}.`,
    path: `/cineverse/movie/${id}`,
    image: movie.backdropUrl ?? movie.posterUrl,
    imageAlt: movie.title,
    noIndex: !isIndexableMovieOverview(movie.overview),
    keywords: [
      `${movie.title} OTT Release Date`,
      `${movie.title} cast`,
      `${movie.title} where to watch`,
      `${movie.title} trailer`,
      `${movie.title} review`,
      ...(castHint ? [`${movie.title} ${castHint}`] : []),
      "CineVerse India",
    ],
  });
}

export default async function CineverseMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const movie = await fetchMovieDetail(id);
  if (!movie) notFound();

  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <MovieDetailView movie={movie} backLabel={t(dict, "nav.cineverse")} />
  );
}
