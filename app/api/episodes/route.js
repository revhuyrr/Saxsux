import { NextResponse } from "next/server";

export const runtime = "nodejs";

function normalizeEpisodeId(id) {
  if (!id?.includes("$episode$")) return id;
  const [slug, episodePart] = id.split("$episode$");
  return `${slug}?ep=${episodePart}`;
}

function mergeEpisodeData(episodes, mapping = {}) {
  return episodes.map((episode) => {
    const number = Number(episode.number) || 0;
    const details = mapping?.[number] || {};
    return {
      episodeId: normalizeEpisodeId(episode.id),
      title: episode.title || details.title?.en || `Episode ${number}`,
      synopsis: details.summary || "No synopsis available.",
      image: details.image || "/placeholder.jpg",
      airDate: episode.createdAt || details.airDate || "Unknown Air Date",
      number,
    };
  });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const animeId = searchParams.get("animeId");
  if (!animeId) return NextResponse.json({ error: "Missing animeId" }, { status: 400 });

  const baseUrl = (process.env.NEXT_PUBLIC_CONSUMET_BASE_URL || "").replace(/\/+$/, "");
  const mapperUrl = (process.env.NEXT_PUBLIC_HIANIME_MAPPER_URL || "").replace(/\/+$/, "");

  try {
    const mappingPromise = fetch(`https://api.ani.zip/mappings?anilist_id=${encodeURIComponent(animeId)}`)
      .then((response) => response.ok ? response.json() : {})
      .catch(() => ({}));
    let episodes = [];

    if (baseUrl) {
      try {
        const response = await fetch(`${baseUrl}/meta/anilist/info/${encodeURIComponent(animeId)}`, { next: { revalidate: 1800 } });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data?.episodes)) episodes = data.episodes;
        }
      } catch {
        // Use the mapper fallback below when the configured catalog service is unavailable.
      }
    }

    if (!episodes.length && mapperUrl) {
      try {
        const response = await fetch(`${mapperUrl}/anime/info/${encodeURIComponent(animeId)}`, { next: { revalidate: 1800 } });
        const data = response.ok ? await response.json() : null;
        const list = data?.data?.episodesList;
        if (Array.isArray(list)) {
          const mapping = await mappingPromise;
          const mappedEpisodes = list.map((episode) => ({
            id: episode.id,
            number: Number(episode.number) || 0,
            title: episode.title,
            createdAt: episode.createdAt,
          }));
          return NextResponse.json({ episodes: mergeEpisodeData(mappedEpisodes, mapping?.episodes || {}) });
        }
      } catch {
        // Return the shared, actionable error below.
      }
    }

    if (!episodes.length) {
      return NextResponse.json({ error: "Episode data is unavailable. Configure a Consumet API or HiAnime mapper service." }, { status: 503 });
    }

    const mapping = await mappingPromise;
    return NextResponse.json({ episodes: mergeEpisodeData(episodes, mapping?.episodes || {}) }, {
      headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch episode data." }, { status: 502 });
  }
}
