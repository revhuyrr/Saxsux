"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, CalendarDays, ChevronRight, CirclePlay, Clock3, Compass, Search, Sparkles, Star, X } from "lucide-react";

const TABS = [
  { label: "Trending", sort: "TRENDING_DESC" },
  { label: "Popular", sort: "POPULARITY_DESC" },
  { label: "Top rated", sort: "SCORE_DESC" },
];
const GENRES = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci-Fi", "Slice of Life"];

function titleOf(anime) {
  return anime?.title?.english || anime?.title?.userPreferred || anime?.title?.romaji || "Untitled anime";
}

function imageOf(anime) {
  return anime?.coverImage?.extraLarge || anime?.coverImage?.large || anime?.bannerImage || "";
}

function AnimeCard({ anime, rank }) {
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : "—";
  return (
    <Link href={`/anime/${anime.id}`} className="cx-card" aria-label={`Open ${titleOf(anime)}`}>
      <div className="cx-card-image-wrap">
        {imageOf(anime) ? <img className="cx-card-image" src={imageOf(anime)} alt="" loading="lazy" /> : <div className="cx-image-placeholder"><Sparkles size={25} /></div>}
        {rank && <span className="cx-rank">{rank}</span>}
        <span className="cx-score"><Star size={12} fill="currentColor" /> {score}</span>
        <span className="cx-card-play"><CirclePlay size={30} fill="white" /></span>
      </div>
      <div className="cx-card-copy">
        <div className="cx-card-title">{titleOf(anime)}</div>
        <div className="cx-card-meta">{anime.format?.replaceAll("_", " ") || "ANIME"}<span>·</span>{anime.seasonYear || anime.status?.replaceAll("_", " ") || "Series"}</div>
      </div>
    </Link>
  );
}

export default function ChutxaniHome() {
  const [sort, setSort] = useState(TABS[0].sort);
  const [genre, setGenre] = useState("");
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [airing, setAiring] = useState([]);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  const loadCatalog = useCallback(async (selectedSort, selectedGenre) => {
    setLoading(true);
    setCatalogError("");
    const params = new URLSearchParams({ sort: selectedSort });
    if (selectedGenre) params.set("genre", selectedGenre);
    try {
      const response = await fetch(`/api/discover?${params.toString()}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load the catalog.");
      setCatalog(result.results || []);
    } catch (error) {
      setCatalogError(error.message || "Could not load the catalog.");
      setCatalog([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog(sort, genre);
  }, [sort, genre, loadCatalog]);

  useEffect(() => {
    let active = true;
    fetch("/api/onair", { method: "POST" })
      .then((response) => response.ok ? response.json() : [])
      .then((rows) => { if (active && Array.isArray(rows)) setAiring(rows.slice(0, 5)); })
      .catch(() => {});
    const installHandler = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const installedHandler = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", installHandler);
    window.addEventListener("appinstalled", installedHandler);
    return () => {
      active = false;
      window.removeEventListener("beforeinstallprompt", installHandler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) {
      setSearchResults([]);
      setSearchError("");
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const response = await fetch(`/api/discover?search=${encodeURIComponent(value)}`, { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Search is unavailable right now.");
        setSearchResults(result.results || []);
      } catch (error) {
        if (error.name !== "AbortError") setSearchError(error.message || "Search is unavailable right now.");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 320);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  const featured = catalog[0];
  const rest = useMemo(() => catalog.slice(featured ? 1 : 0), [catalog, featured]);
  const closeSearch = () => { setSearchOpen(false); setQuery(""); };
  const playInstallPrompt = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  return (
    <main className="chutxani-home">
      <header className="cx-header">
        <a href="#home" className="cx-brand" aria-label="Chutxani home">
          <img src="/brand/chutxani-logo.png" alt="" className="cx-brand-mark" />
          <span>chutxani<span className="cx-brand-dot">.</span></span>
        </a>
        <nav className="cx-desktop-nav" aria-label="Main navigation">
          <a className="cx-nav-active" href="#home">Discover</a>
          <a href="#catalog">Explore</a>
          <Link href="/about">About</Link>
        </nav>
        <div className="cx-header-actions">
          {installPrompt && <button className="cx-install" onClick={playInstallPrompt}>Install app</button>}
          {installed && <span className="cx-installed">App installed</span>}
          <button className="cx-icon-button cx-search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search anime"><Search size={19} /></button>
          <Link href="/account" className="cx-avatar" aria-label="Your account">R</Link>
        </div>
      </header>

      <section id="home" className="cx-hero-section">
        <div className="cx-hero-orb cx-orb-one" />
        <div className="cx-hero-orb cx-orb-two" />
        <div className="cx-hero-copy">
          <div className="cx-eyebrow"><Sparkles size={14} /> YOUR NEXT FAVORITE STARTS HERE</div>
          <h1>Stories worth<br /><span>staying up for.</span></h1>
          <p>Find your next world to get lost in. Discover series, keep your list close, and pick up right where the story left off.</p>
          <div className="cx-hero-actions">
            <a href="#catalog" className="cx-primary-button">Explore anime <ArrowRight size={17} /></a>
            <button className="cx-secondary-button" onClick={() => setSearchOpen(true)}><Search size={16} /> Find a series</button>
          </div>
          <div className="cx-trust-note"><span className="cx-live-dot" /> Fresh picks, updated from AniList</div>
        </div>
        <div className="cx-hero-art" aria-hidden="true">
          <div className="cx-glass-card cx-float-card cx-float-top"><span className="cx-card-icon"><Sparkles size={16} /></span><span><b>Find your next story</b><small>Curated for your mood</small></span></div>
          <div className="cx-logo-aura"><img src="/brand/chutxani-logo.png" alt="" /></div>
          <div className="cx-glass-card cx-float-card cx-float-bottom"><span className="cx-card-icon cx-card-icon-solid"><CirclePlay size={17} fill="currentColor" /></span><span><b>Episode night?</b><small>Your watchlist is waiting</small></span></div>
          <div className="cx-hero-sparkle cx-sparkle-a">✦</div><div className="cx-hero-sparkle cx-sparkle-b">✧</div>
        </div>
      </section>

      <section className="cx-quick-strip" aria-label="Explore shortcuts">
        <a href="#catalog" className="cx-quick-pill"><span className="cx-quick-icon"><Compass size={17} /></span><span><b>Discover</b><small>Hand-picked for you</small></span><ChevronRight size={15} /></a>
        <Link href="/account" className="cx-quick-pill"><span className="cx-quick-icon"><Bookmark size={17} /></span><span><b>Your list</b><small>Save what you love</small></span><ChevronRight size={15} /></Link>
        <a href="#airing" className="cx-quick-pill"><span className="cx-quick-icon"><CalendarDays size={17} /></span><span><b>On the calendar</b><small>See what's airing</small></span><ChevronRight size={15} /></a>
      </section>

      <section id="catalog" className="cx-catalog-section">
        <div className="cx-section-heading">
          <div><div className="cx-eyebrow cx-eyebrow-soft"><Sparkles size={13} /> THE GOOD STUFF</div><h2>Find your next obsession</h2><p>Browse what's catching everyone's eye right now.</p></div>
          <div className="cx-tabs" role="tablist" aria-label="Catalog sort">
            {TABS.map((tab) => <button key={tab.sort} role="tab" aria-selected={sort === tab.sort} className={sort === tab.sort ? "cx-tab cx-tab-active" : "cx-tab"} onClick={() => setSort(tab.sort)}>{tab.label}</button>)}
          </div>
        </div>
        <div className="cx-genres" aria-label="Filter by genre">
          <button className={!genre ? "cx-genre cx-genre-selected" : "cx-genre"} onClick={() => setGenre("")}>All genres</button>
          {GENRES.map((item) => <button key={item} className={genre === item ? "cx-genre cx-genre-selected" : "cx-genre"} onClick={() => setGenre(genre === item ? "" : item)}>{item}</button>)}
        </div>
        {loading ? <div className="cx-card-grid">{Array.from({ length: 8 }).map((_, i) => <div className="cx-skeleton" key={i}><div /><span /><small /></div>)}</div> : catalogError ? <div className="cx-empty-state"><Sparkles size={24} /><b>We couldn't reach the catalog.</b><span>{catalogError}</span><button className="cx-primary-button" onClick={() => loadCatalog(sort, genre)}>Try again <ArrowRight size={16} /></button></div> : !featured ? <div className="cx-empty-state"><b>No anime found for this filter yet.</b><span>Try another genre to keep exploring.</span></div> : (
          <>
            <Link href={`/anime/${featured.id}`} className="cx-featured-card">
              <div className="cx-featured-image" style={{ backgroundImage: `linear-gradient(90deg, rgba(31, 19, 30, .91) 0%, rgba(31, 19, 30, .58) 50%, rgba(31,19,30,.05) 100%), url("${featured.bannerImage || imageOf(featured)}")` }} />
              <div className="cx-featured-content"><span className="cx-featured-label"><Sparkles size={13} /> THIS ONE'S A MUST-SEE</span><h3>{titleOf(featured)}</h3><div className="cx-featured-meta"><span>{featured.format?.replaceAll("_", " ") || "SERIES"}</span><span>·</span><span>{featured.seasonYear || "New favorite"}</span>{featured.averageScore ? <><span>·</span><span><Star size={12} fill="currentColor" /> {featured.averageScore / 10}</span></> : null}</div><p>{(featured.description || "A story waiting to be discovered.").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 170)}{(featured.description || "").length > 170 ? "…" : ""}</p><span className="cx-featured-link">Meet the series <ArrowRight size={15} /></span></div>
              <span className="cx-featured-badge">Editor's pick</span>
            </Link>
            <div className="cx-card-grid">{rest.slice(0, 8).map((anime, index) => <AnimeCard anime={anime} rank={index + 2} key={anime.id} />)}</div>
            <div className="cx-more-row"><span>Made it to the end? There's always more.</span><button onClick={() => loadCatalog(sort, genre)}>Refresh picks <ArrowRight size={15} /></button></div>
          </>
        )}
      </section>

      <section id="airing" className="cx-airing-section">
        <div className="cx-airing-head"><div><div className="cx-eyebrow cx-eyebrow-soft"><Clock3 size={13} /> DON'T MISS THE NEXT EPISODE</div><h2>Coming up on your screen</h2></div><span className="cx-live-label"><i /> LIVE SCHEDULE</span></div>
        {airing.length ? <div className="cx-airing-list">{airing.map((item) => { const media = item.media || {}; const time = item.airingAt ? new Date(item.airingAt * 1000) : null; return <Link href={`/anime/${media.id || item.mediaId}`} className="cx-airing-row" key={item.id}><span className="cx-airing-date">{time ? time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "SOON"}</span><img src={media.coverImage?.large || "/brand/chutxani-logo.png"} alt="" loading="lazy" /><span className="cx-airing-title"><b>{media.title?.english || media.title?.romaji || "Anime airing soon"}</b><small>Episode {item.episode || "—"} · {media.episodes ? `${media.episodes} episodes total` : "New episode"}</small></span><ChevronRight size={17} /></Link>; })}</div> : <div className="cx-airing-placeholder"><span className="cx-quick-icon"><CalendarDays size={18} /></span><span><b>Your watch calendar will appear here</b><small>Live episode schedule is available when connected to the app server.</small></span></div>}
      </section>

      <footer className="cx-footer"><a href="#home" className="cx-brand cx-brand-footer"><img src="/brand/chutxani-logo.png" alt="" className="cx-brand-mark" /><span>chutxani<span className="cx-brand-dot">.</span></span></a><span>Made for anime nights and one-more-episode mornings.</span><div><Link href="/about">About</Link><Link href="/account">My account</Link></div></footer>

      {searchOpen && <div className="cx-search-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSearch(); }}><section className="cx-search-panel" role="dialog" aria-modal="true" aria-label="Search anime"><div className="cx-search-top"><div><span className="cx-eyebrow cx-eyebrow-soft"><Search size={13} /> SEARCH THE CATALOG</span><h2>What are you in the mood for?</h2></div><button className="cx-icon-button" onClick={closeSearch} aria-label="Close search"><X size={18} /></button></div><label className="cx-search-field"><Search size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try a title like Frieren…" /><kbd>ESC</kbd></label>{query.trim().length < 2 ? <p className="cx-search-hint">Type at least two letters to find a series.</p> : searching ? <p className="cx-search-hint">Looking for your next favorite…</p> : searchError ? <p className="cx-search-hint cx-search-error">{searchError}</p> : searchResults.length ? <div className="cx-search-results">{searchResults.slice(0, 8).map((anime) => <Link href={`/anime/${anime.id}`} key={anime.id} onClick={closeSearch} className="cx-search-result">{imageOf(anime) ? <img src={imageOf(anime)} alt="" /> : <span className="cx-quick-icon"><Sparkles size={16} /></span>}<span><b>{titleOf(anime)}</b><small>{anime.seasonYear || "Anime"}{anime.averageScore ? ` · ${anime.averageScore / 10}/10` : ""}</small></span><ChevronRight size={16} /></Link>)}</div> : <p className="cx-search-hint">No matches yet. Try a different title.</p>}<div className="cx-search-bottom"><span>Catalog information provided by AniList</span><button onClick={closeSearch}>Done</button></div></section></div>}

      <nav className="cx-mobile-nav" aria-label="Mobile navigation"><a className="cx-mobile-active" href="#home"><Compass size={18} /><span>Discover</span></a><a href="#catalog"><Sparkles size={18} /><span>Explore</span></a><button onClick={() => setSearchOpen(true)}><Search size={18} /><span>Search</span></button><Link href="/account"><Bookmark size={18} /><span>My list</span></Link></nav>
    </main>
  );
}
