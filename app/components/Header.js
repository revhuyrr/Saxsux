"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import { ChevronRight, LogOut, Search, UserRound, X } from "lucide-react";

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const uid = Cookies.get("uid");
    if (!uid) return;
    fetch("/api/user-info", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid }),
    }).then((response) => response.json()).then((data) => {
      if (data.success) setUser(data.user);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) {
      setResults([]);
      setError("");
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/discover?search=${encodeURIComponent(value)}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Search is unavailable right now.");
        setResults(data.results || []);
      } catch (cause) {
        if (cause.name !== "AbortError") setError(cause.message || "Search is unavailable right now.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  useEffect(() => {
    const keyHandler = (event) => {
      if (event.key === "Escape") { setSearchOpen(false); setAccountOpen(false); }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
  }, []);

  const closeSearch = () => { setSearchOpen(false); setQuery(""); };
  const logout = async () => {
    try { await fetch("/api/auth/logout", { method: "POST" }); }
    finally { Cookies.remove("uid"); location.href = "/"; }
  };

  return (
    <>
      <header className="cx-inner-header">
        <Link href="/" className="cx-brand" aria-label="Chutxani home"><img src="/brand/chutxani-logo.png" alt="" className="cx-brand-mark" /><span>chutxani<span className="cx-brand-dot">.</span></span></Link>
        <nav className="cx-inner-nav" aria-label="Main navigation"><Link href="/" className="cx-inner-active">Discover</Link><Link href="/#catalog">Explore</Link><Link href="/account">My list</Link></nav>
        <div className="cx-inner-actions"><button className="cx-icon-button" onClick={() => setSearchOpen(true)} aria-label="Search anime"><Search size={18} /></button><div className="cx-account-wrap"><button className="cx-avatar" onClick={() => setAccountOpen((open) => !open)} aria-label="Open account menu">{user?.avatar ? <img src={user.avatar} alt="" /> : user?.username?.slice(0, 1)?.toUpperCase() || "R"}</button>{accountOpen && <div className="cx-account-menu">{user ? <><span className="cx-account-name">{user.username || "Your account"}</span><Link href="/account" onClick={() => setAccountOpen(false)}><UserRound size={15} /> Account <ChevronRight size={14} /></Link><button onClick={logout}><LogOut size={15} /> Sign out</button></> : <Link href="/login" onClick={() => setAccountOpen(false)}><UserRound size={15} /> Sign in <ChevronRight size={14} /></Link>}</div>}</div></div>
      </header>
      {searchOpen && <div className="cx-search-backdrop cx-inner-search" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSearch(); }}><section className="cx-search-panel" role="dialog" aria-modal="true" aria-label="Search anime"><div className="cx-search-top"><div><span className="cx-eyebrow cx-eyebrow-soft"><Search size={13} /> SEARCH THE CATALOG</span><h2>Find a series to watch</h2></div><button className="cx-icon-button" onClick={closeSearch} aria-label="Close search"><X size={18} /></button></div><label className="cx-search-field"><Search size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type an anime title…" /><kbd>ESC</kbd></label>{query.trim().length < 2 ? <p className="cx-search-hint">Type at least two letters to search.</p> : loading ? <p className="cx-search-hint">Searching AniList…</p> : error ? <p className="cx-search-hint cx-search-error">{error}</p> : results.length ? <div className="cx-search-results">{results.slice(0, 8).map((item) => <Link href={`/anime/${item.id}`} key={item.id} onClick={closeSearch} className="cx-search-result"><img src={item.coverImage?.large || item.coverImage?.extraLarge || "/icons/icon-192x192.png"} alt="" /><span><b>{item.title?.english || item.title?.userPreferred || item.title?.romaji || "Anime"}</b><small>{item.seasonYear || "Anime"}{item.averageScore ? ` · ${item.averageScore / 10}/10` : ""}</small></span><ChevronRight size={16} /></Link>)}</div> : <p className="cx-search-hint">No matches yet. Try another title.</p>}<div className="cx-search-bottom"><span>Catalog provided by AniList</span><button onClick={closeSearch}>Done</button></div></section></div>}
    </>
  );
}
