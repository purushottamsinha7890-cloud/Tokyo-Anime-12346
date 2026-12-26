"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "./anime-card";
import { ROUTES } from "@/constants/routes";
import { useGetRecentAnime } from "@/query/get-recent-anime";

type Props = {
  loading?: boolean;
};

const LatestEpisodesAnime = ({ loading: initialLoading }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useGetRecentAnime(1, 20);
  const episodesList = data?.results || [];

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  if (isLoading || initialLoading || !episodesList.length) {
    return <LoadingSkeleton />;
  }

  return (
    <section className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-6 pb-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
            Just Dropped
          </p>
          <Link
            href="/search?sort=recently-updated"
            className="group mt-0.5 inline-flex items-center gap-1.5"
          >
            <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
              Latest Episodes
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
        {episodesList.map((anime, idx) => {
          const title =
            anime.title?.english ||
            anime.title?.romaji ||
            anime.title?.native ||
            "Untitled";
          const poster =
            anime.coverImage?.extraLarge || anime.coverImage?.large || "";
          const epNum =
            anime.nextAiringEpisode && anime.nextAiringEpisode.episode > 1
              ? anime.nextAiringEpisode.episode - 1
              : anime.episodes || 1;

          return (
            <div
              key={`${anime.id}-${idx}`}
              className="w-[41vw] min-w-[144px] max-w-[200px] sm:w-[172px] md:w-[186px] lg:w-[196px] shrink-0 snap-start"
            >
              <AnimeCard
                title={title}
                format={anime.format}
                duration={anime.duration}
                year={anime.seasonYear}
                episodes={epNum}
                poster={poster}
                href={`${ROUTES.WATCH}?anime=${anime.id}&ep=${epNum}`}
                episodeCard
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};

const LoadingSkeleton = () => {
  return (
    <section className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-6 pb-8">
      <div className="mb-4 flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-zinc-800" />
          <div className="h-7 w-48 animate-pulse rounded bg-zinc-800" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-9 animate-pulse rounded-full bg-zinc-800" />
          <div className="h-9 w-9 animate-pulse rounded-full bg-zinc-800" />
        </div>
      </div>
      <div className="no-scrollbar flex gap-3.5 sm:gap-4 overflow-hidden">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="w-[41vw] min-w-[144px] max-w-[200px] sm:w-[172px] md:w-[186px] lg:w-[196px] shrink-0"
          >
            <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-zinc-800/80" />
            <div className="mt-2.5 h-4 w-4/5 animate-pulse rounded bg-zinc-800/80" />
            <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-zinc-800/60" />
          </div>
        ))}
      </div>
    </section>
  );
};

export default LatestEpisodesAnime;
