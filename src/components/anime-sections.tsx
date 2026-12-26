"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "./anime-card";
import { MediaList } from "@/types/miruro-api";
import { ROUTES } from "@/constants/routes";

type Props = {
  animeList: MediaList[];
  loading: boolean;
  title: string;
  eyebrow?: string;
  href?: string;
  ranked?: boolean;
  page?: number;
  hasNextPage?: boolean;
  onPageChange?: (newPage: number) => void;
};

const AnimeSections = ({
  animeList,
  loading,
  title: sectionTitle,
  eyebrow,
  href,
  ranked = false,
}: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  if (loading || !animeList?.length) return <LoadingSkeleton />;

  const headingContent = (
    <>
      <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
        {sectionTitle}
      </h2>
      {href && (
        <ChevronRight className="h-5 w-5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
      )}
    </>
  );

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
              {eyebrow}
            </p>
          )}
          {href ? (
            <Link
              href={href}
              className="group mt-0.5 inline-flex items-center gap-1.5"
            >
              {headingContent}
            </Link>
          ) : (
            <div className="mt-0.5 inline-flex items-center gap-1.5">
              {headingContent}
            </div>
          )}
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
        {animeList.map((anime, idx) => {
          const title =
            anime.title?.english ||
            anime.title?.romaji ||
            anime.title?.native ||
            "Untitled";
          const poster =
            anime.coverImage?.extraLarge || anime.coverImage?.large || "";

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
                episodes={anime.episodes}
                poster={poster}
                rank={ranked ? idx + 1 : undefined}
                href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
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
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6">
      <div className="mb-4 flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 animate-pulse rounded bg-zinc-800" />
          <div className="h-7 w-44 animate-pulse rounded bg-zinc-800" />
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

export default AnimeSections;
