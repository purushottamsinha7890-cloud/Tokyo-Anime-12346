"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "./anime-card";
import { ROUTES } from "@/constants/routes";
import {
  getLocalHistory,
  LocalWatchProgress,
  subscribeLibrary,
} from "@/lib/library";
import { WatchHistory } from "@/hooks/use-get-bookmark";

type Props = {
  loading?: boolean;
};

type DisplayItem = {
  id: string;
  title: string;
  poster: string;
  episodeNumber: number;
  watchDetail: WatchHistory | null;
};

const ContinueWatching = ({ loading }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<DisplayItem[]>([]);

  useEffect(() => {
    const load = () => {
      const localHistory: LocalWatchProgress[] = getLocalHistory();
      if (localHistory.length > 0) {
        setItems(
          localHistory.map((h) => ({
            id: h.animeId,
            title: h.title,
            poster: h.poster,
            episodeNumber: h.episodeNumber || 1,
            watchDetail: {
              id: h.animeId,
              episodeId: String(h.episodeNumber || 1),
              episodeNumber: h.episodeNumber || 1,
              current: h.current,
              timestamp: h.duration,
              created: new Date(h.updatedAt).toISOString(),
            },
          })),
        );
        return;
      }

      // Fallback to legacy watched array if any exists
      try {
        const storedData = localStorage.getItem("watched");
        const watchedAnimes = storedData ? JSON.parse(storedData) : [];
        if (Array.isArray(watchedAnimes) && watchedAnimes.length > 0) {
          const mapped: DisplayItem[] = [...watchedAnimes]
            .reverse()
            .filter((entry) => entry?.anime?.id)
            .map((entry) => {
              const lastEp = Number(
                entry.episodes?.[entry.episodes.length - 1] ?? 1,
              );
              const epNum = Number.isFinite(lastEp) && lastEp > 0 ? lastEp : 1;
              return {
                id: String(entry.anime.id),
                title: String(entry.anime.title || "Untitled"),
                poster: String(entry.anime.poster || ""),
                episodeNumber: epNum,
                watchDetail: {
                  id: String(entry.anime.id),
                  episodeId: String(epNum),
                  episodeNumber: epNum,
                  current: 0,
                  timestamp: 0,
                  created: new Date().toISOString(),
                },
              };
            });
          setItems(mapped);
          return;
        }
      } catch {
        // Ignore malformed legacy storage
      }

      setItems([]);
    };

    load();
    return subscribeLibrary(load);
  }, []);

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  if (loading || !items.length) return null;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
            Pick Up Where You Left Off
          </p>
          <Link
            href={`${ROUTES.LIBRARY}?tab=history`}
            className="group mt-0.5 inline-flex items-center gap-1.5"
          >
            <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
              Continue Watching
            </h2>
            <ChevronRight className="h-5 w-5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack("left")}
            aria-label="Scroll left"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack("right")}
            aria-label="Scroll right"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="w-[41vw] min-w-[144px] max-w-[200px] sm:w-[172px] md:w-[186px] lg:w-[196px] shrink-0 snap-start"
          >
            <AnimeCard
              title={item.title}
              poster={item.poster}
              href={`${ROUTES.WATCH}?anime=${item.id}&ep=${item.episodeNumber}`}
              watchDetail={item.watchDetail}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default ContinueWatching;
