import type { CineMovie, CineverseHubData } from "./types";

type TmdbRow = {
  id: number;
  title: string;
  overview?: string;
  vote_average?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
};

function tmdbHeaders(): Record<string, string> | null {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  if (!token) return null;
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
}

function tmdbUrl(path: string, params?: Record<string, string>): string | null {
  const headers = tmdbHeaders();
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!headers && !apiKey) return null;

  const base = `https://api.themoviedb.org/3${path}`;
  const qs = new URLSearchParams(params ?? {});
  if (!headers && apiKey) qs.set("api_key", apiKey);
  const query = qs.toString();
  return query ? `${base}?${query}` : base;
}

function mapMovie(row: TmdbRow): CineMovie {
  return {
    id: String(row.id),
    title: row.title,
    overview: row.overview?.trim() ?? "",
    rating: row.vote_average ? Number(row.vote_average.toFixed(1)) : undefined,
    releaseDate: row.release_date || undefined,
    posterUrl: row.poster_path
      ? `https://image.tmdb.org/t/p/w342${row.poster_path}`
      : undefined,
    backdropUrl: row.backdrop_path
      ? `https://image.tmdb.org/t/p/w780${row.backdrop_path}`
      : undefined,
    href: `/cineverse/movie/${row.id}`,
  };
}

async function fetchTmdbList(
  path: string,
  params: Record<string, string>,
  limit: number,
  signal?: AbortSignal,
): Promise<CineMovie[]> {
  const url = tmdbUrl(path, params);
  if (!url) return [];

  const headers = tmdbHeaders() ?? { Accept: "application/json" };
  const res = await fetch(url, {
    headers,
    signal,
    next: { revalidate: 900 },
  });
  if (!res.ok) return [];

  const data = (await res.json()) as { results?: TmdbRow[] };
  return (data.results ?? []).slice(0, limit).map(mapMovie);
}

export async function fetchCineverseHubData(signal?: AbortSignal): Promise<CineverseHubData> {
  const region = "IN";
  const [trending, nowPlaying, upcoming] = await Promise.all([
    fetchTmdbList("/trending/movie/day", {}, 12, signal),
    fetchTmdbList("/movie/now_playing", { region, language: "en-US" }, 10, signal),
    fetchTmdbList("/movie/upcoming", { region, language: "en-US" }, 10, signal),
  ]);

  return {
    trending,
    nowPlaying,
    upcoming,
    updatedAt: new Date().toISOString(),
  };
}

/** Fetch movie details for existing TMDB IDs. */
export async function fetchTmdbMoviesByIds(ids: string[], signal?: AbortSignal): Promise<CineMovie[]> {
  if (!ids.length) return [];
  const unique = [...new Set(ids)];
  const movies = await Promise.all(
    unique.map(async (id) => {
      const url = tmdbUrl(`/movie/${id}`, { language: "en-US" });
      if (!url) return null;
      const headers = tmdbHeaders() ?? { Accept: "application/json" };
      try {
        const res = await fetch(url, { headers, signal, next: { revalidate: 3600 } });
        if (!res.ok) return null;
        const row = (await res.json()) as TmdbRow;
        return String(row.id) === id && row.title ? mapMovie(row) : null;
      } catch {
        return null;
      }
    })
  );
  return movies.filter((m): m is CineMovie => m !== null);
}

/** Search movies by title via TMDB. */
export async function searchTmdbMovies(
  query: string,
  limit = 12,
): Promise<CineMovie[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  return fetchTmdbList(
    "/search/movie",
    {
      query: q,
      language: "en-US",
      region: "IN",
      include_adult: "false",
    },
    limit,
  );
}

type TmdbSearchRow =
  | (TmdbRow & { media_type: "movie" })
  | { media_type: "person"; name: string; known_for?: Array<TmdbRow & { media_type: string }> };

export async function searchTmdbFilmAndCast(query: string, signal: AbortSignal) {
  const url = tmdbUrl("/search/multi", { query, language: "en-US", include_adult: "false" });
  if (!url) return [];

  const response = await fetch(url, {
    headers: tmdbHeaders() ?? { Accept: "application/json" },
    next: { revalidate: 900 },
    signal,
  });
  if (!response.ok) throw new Error("TMDB search failed");

  const payload = await response.json() as { results?: TmdbSearchRow[] };
  return (payload.results ?? []).slice(0, 12).flatMap((row) => {
    if (row.media_type === "movie" && row.id && row.title) {
      return [{ movie: mapMovie(row), castName: "" }];
    }
    if (row.media_type !== "person" || !row.name) return [];
    return (row.known_for ?? []).filter((film) => film.media_type === "movie" && film.id && film.title)
      .map((film) => ({ movie: mapMovie(film), castName: row.name }));
  });
}
