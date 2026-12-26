"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Home,
  Clapperboard,
  Tv,
  Compass,
  Library,
  Search,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import useDebounce from "@/hooks/use-debounce";
import { useSearchAnime } from "@/query/search-anime";

const FloatingDock = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const debouncedQuery = useDebounce(query, 280);
  const { data: suggestions, isLoading } = useSearchAnime(debouncedQuery);

  const activeType = (searchParams.get("type") || "").toLowerCase();

  useEffect(() => {
    if (searchOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const items = [
    {
      label: "Home",
      href: ROUTES.HOME,
      icon: Home,
      active: pathname === ROUTES.HOME,
    },
    {
      label: "Movies",
      href: `${ROUTES.SEARCH}?type=movie`,
      icon: Clapperboard,
      active: pathname === ROUTES.SEARCH && activeType === "movie",
    },
    {
      label: "TV Shows",
      href: `${ROUTES.SEARCH}?type=tv`,
      icon: Tv,
      active: pathname === ROUTES.SEARCH && activeType === "tv",
    },
    {
      label: "Browse",
      href: `${ROUTES.SEARCH}?q=`,
      icon: Compass,
      active:
        pathname === ROUTES.SEARCH &&
        activeType !== "movie" &&
        activeType !== "tv",
    },
    {
      label: "Library",
      href: ROUTES.LIBRARY,
      icon: Library,
      active: pathname === ROUTES.LIBRARY,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setQuery("");
    if (trimmed) {
      router.push(`${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`${ROUTES.SEARCH}?q=`);
    }
  };

  // Keep dock unobtrusive on the video player page on small screens
  const isWatchPage = pathname.startsWith("/anime/watch");

  return (
    <>
      {searchOpen && (
        <div
          className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 sm:pt-28 px-4"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search anime"
        >
          <div
            className="w-full max-w-xl bg-zinc-950/95 border border-white/15 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10"
            >
              <Search className="w-5 h-5 text-sky-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search anime, movies, or shows..."
                className="flex-1 bg-transparent text-white placeholder:text-zinc-500 text-base outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  router.push(`${ROUTES.SEARCH}?q=`);
                }}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 transition-colors"
                title="Advanced filters"
                aria-label="Advanced filters"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 transition-colors"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            <div className="max-h-[55vh] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="py-8 text-center text-sm text-zinc-500">
                  Start typing to search TokyoAnime
                </div>
              ) : isLoading || (!suggestions && debouncedQuery) ? (
                <div className="space-y-2 p-1">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-16 rounded-2xl bg-zinc-900 animate-pulse"
                    />
                  ))}
                </div>
              ) : suggestions && suggestions.length > 0 ? (
                <div className="space-y-1">
                  {suggestions.slice(0, 8).map((anime) => (
                    <Link
                      key={anime.id}
                      href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                      }}
                      className="flex items-center gap-3.5 p-2 rounded-2xl hover:bg-white/10 transition-colors"
                    >
                      <div className="w-12 h-16 rounded-xl overflow-hidden bg-zinc-900 shrink-0">
                        {anime.poster && (
                          <img
                            src={anime.poster}
                            alt={anime.name || "Anime poster"}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate">
                          {anime.name || anime.jname}
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5 truncate">
                          {[anime.type, ...(anime.moreInfo || []).slice(0, 2)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="w-full mt-2 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-semibold text-sm transition-colors"
                  >
                    See all results for &ldquo;{query.trim()}&rdquo;
                  </button>
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-zinc-400">
                  No anime found for &ldquo;{query.trim()}&rdquo;
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!isWatchPage && (
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-3 sm:bottom-5 inset-x-0 z-[90] flex items-center justify-center gap-2 sm:gap-3 px-2.5 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 p-1.5 rounded-full bg-zinc-900/75 backdrop-blur-2xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.68)] max-w-full overflow-x-auto no-scrollbar">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center min-w-[56px] sm:min-w-[68px] h-[48px] sm:h-[52px] px-2.5 sm:px-3.5 rounded-full transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                    item.active
                      ? "bg-white/14 text-sky-400"
                      : "text-zinc-300 hover:text-white hover:bg-white/5",
                  )}
                >
                  <Icon
                    className={cn(
                      "w-[19px] h-[19px] sm:w-5 sm:h-5",
                      item.active ? "text-sky-400" : "text-zinc-300",
                    )}
                    strokeWidth={item.active ? 2.3 : 1.9}
                  />
                  <span
                    className={cn(
                      "text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5",
                      item.active ? "text-sky-400" : "text-zinc-300",
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search anime"
            className="pointer-events-auto shrink-0 flex items-center justify-center w-[56px] h-[56px] sm:w-[60px] sm:h-[60px] rounded-full bg-zinc-900/75 hover:bg-zinc-800/85 backdrop-blur-2xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.68)] text-white transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Search className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
          </button>
        </nav>
      )}
    </>
  );
};

export default FloatingDock;
