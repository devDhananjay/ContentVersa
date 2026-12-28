export async function GET(req: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (!/^[1-9]\d{0,9}$/.test(id)) return new Response(null, { status: 404 });
  const size = new URL(req.url).searchParams.get("size") ?? "64x64";
  if (kind !== "portrait" && (kind !== "photo" || !["64x64", "192x192", "360x202", "640x360"].includes(size))) {
    return new Response(null, { status: 404 });
  }
  const urls = kind === "portrait"
    ? [`https://a.espncdn.com/i/headshots/cricket/players/full/${id}.png`]
    : (size === "192x192" ? [size, "64x64"] : [size]).map((variant) =>
        `https://static.cricbuzz.com/a/img/v1/${variant}/i1/c${id}/i.jpg`);
  for (const [index, url] of urls.entries()) {
    try {
      const image = await fetch(url, { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(5_000) });
      const contentType = image.headers.get("content-type")?.split(";")[0] ?? "";
      if (!image.ok || !["image/png", "image/jpeg", "image/webp"].includes(contentType)) continue;
      return new Response(image.body, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": index === 0
            ? "public, max-age=86400, stale-while-revalidate=604800"
            : "public, max-age=300",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      // A smaller portrait can still render if the larger variant times out.
    }
  }
  return new Response(null, { status: 404 });
}
