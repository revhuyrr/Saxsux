import { NextResponse } from "next/server";

const ANILIST_URL = "https://graphql.anilist.co";

const QUERY = `
  query Discover($page: Int, $perPage: Int, $search: String, $sort: [MediaSort], $genre: String) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, isAdult: false, search: $search, sort: $sort, genre: $genre) {
        id
        title { romaji english native userPreferred }
        coverImage { extraLarge large }
        bannerImage
        description(asHtml: false)
        averageScore
        seasonYear
        episodes
        format
        status
        genres
        popularity
        nextAiringEpisode { episode airingAt }
        trailer { id site }
      }
    }
  }
`;

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const search = (params.get("search") || "").trim().slice(0, 100);
  const genre = (params.get("genre") || "").trim().slice(0, 32);
  const requestedSort = params.get("sort");
  const allowedSorts = new Set([
    "TRENDING_DESC",
    "POPULARITY_DESC",
    "SCORE_DESC",
    "START_DATE_DESC",
  ]);
  const sort = allowedSorts.has(requestedSort) ? requestedSort : "TRENDING_DESC";
  const page = Math.max(1, Math.min(20, Number.parseInt(params.get("page") || "1", 10) || 1));

  try {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: QUERY,
        variables: { page, perPage: 24, search: search || null, sort: [sort], genre: genre || null },
      }),
      next: { revalidate: search ? 60 : 900 },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Anime catalog is temporarily unavailable." }, { status: 502 });
    }
    const payload = await response.json();
    if (payload.errors?.length) {
      return NextResponse.json({ error: "Anime catalog could not complete this request." }, { status: 502 });
    }

    const results = payload.data?.Page?.media || [];
    return NextResponse.json({ results }, {
      headers: { "Cache-Control": search ? "private, max-age=30" : "public, s-maxage=900, stale-while-revalidate=3600" },
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the anime catalog. Please try again." }, { status: 502 });
  }
}
