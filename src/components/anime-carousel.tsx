"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimeCard from "./anime-card";
import { IAnime } from "@/types/anime";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

type Props = {
  anime: IAnime[];
  title: string;
  eyebrow?: string;
  className?: string;
};

const AnimeCarousel = ({ anime, title, eyebrow, className }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!anime?.length) return null;

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section className={cn("w-full py-6", className)}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-0.5 text-[22px] sm:text-2xl font-bold tracking-tight text-white">
            {title}
          </h2>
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
        {anime.map((ani, idx) => (
          <div
            key={`${ani.id}-${idx}`}
            className="w-[41vw] min-w-[144px] max-w-[200px] sm:w-[172px] md:w-[186px] lg:w-[196px] shrink-0 snap-start"
          >
            <AnimeCard
              title={ani.name}
              format={ani.type}
              episodes={ani.episodes?.sub || ani.episodes?.dub || null}
              href={`${ROUTES.ANIME_DETAILS}/${ani.id}`}
              poster={ani.poster}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default AnimeCarousel;
